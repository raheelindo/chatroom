import { useState, useEffect, useRef } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { AnonymousAvatar } from "@/components/anonymous-avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Send, Loader2 } from "lucide-react";
import { formatRelativeTime, cn } from "@/lib/utils";
import type { Conversation, MessageWithUser, AnonymousUser } from "@shared/schema";
import { useLocation } from "wouter";

export default function Inbox() {
  const [location] = useLocation();
  const searchParams = new URLSearchParams(location.split('?')[1]);
  const userParam = searchParams.get('user');
  
  const [selectedUserId, setSelectedUserId] = useState<string | null>(userParam);
  const [messageContent, setMessageContent] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Get current user
  const { data: currentUser } = useQuery<AnonymousUser>({
    queryKey: ["/api/users/current"],
  });

  // Get conversations
  const { data: conversations, isLoading: conversationsLoading } = useQuery<Conversation[]>({
    queryKey: ["/api/messages/conversations"],
  });

  // Get messages for selected conversation
  const { data: messages, isLoading: messagesLoading } = useQuery<MessageWithUser[]>({
    queryKey: ["/api/messages", selectedUserId],
    enabled: !!selectedUserId,
  });

  // Send message mutation
  const sendMessageMutation = useMutation({
    mutationFn: async ({ toUserId, content }: { toUserId: string; content: string }) => {
      return apiRequest("POST", "/api/messages", { toUserId, content });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/messages", selectedUserId] });
      queryClient.invalidateQueries({ queryKey: ["/api/messages/conversations"] });
      setMessageContent("");
    },
  });

  const handleSendMessage = () => {
    if (messageContent.trim() && selectedUserId) {
      sendMessageMutation.mutate({
        toUserId: selectedUserId,
        content: messageContent.trim(),
      });
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Set selected user from URL param
  useEffect(() => {
    if (userParam) {
      setSelectedUserId(userParam);
    }
  }, [userParam]);

  if (conversationsLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" data-testid="loading-spinner" />
      </div>
    );
  }

  return (
    <div className="container mx-auto h-[calc(100vh-4rem)] md:h-[calc(100vh-4rem)] flex">
      {/* Conversations List */}
      <div className={cn(
        "w-full md:w-80 border-r border-border flex-shrink-0",
        selectedUserId && "hidden md:block"
      )}>
        <div className="p-4 border-b border-border">
          <h2 className="text-lg font-semibold">Messages</h2>
        </div>
        <div className="overflow-y-auto h-[calc(100%-60px)]">
          {(!conversations || conversations.length === 0) && (
            <div className="p-8 text-center">
              <p className="text-muted-foreground text-sm">No conversations yet</p>
            </div>
          )}
          {conversations?.map((conv) => (
            <button
              key={conv.otherUserId}
              onClick={() => setSelectedUserId(conv.otherUserId)}
              className={cn(
                "w-full p-4 flex items-center gap-3 hover-elevate active-elevate-2 border-b border-border/50 text-left transition-colors",
                selectedUserId === conv.otherUserId && "bg-secondary"
              )}
              data-testid={`conversation-${conv.otherUserId}`}
            >
              <AnonymousAvatar gradientSeed={conv.otherUserGradientSeed} size="md" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{conv.lastMessage}</p>
                <p className="text-xs text-muted-foreground">
                  {formatRelativeTime(conv.lastMessageTime)}
                </p>
              </div>
              {conv.unreadCount > 0 && (
                <span className="h-5 w-5 rounded-full bg-primary text-xs font-semibold text-primary-foreground flex items-center justify-center">
                  {conv.unreadCount}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Messages */}
      <div className={cn(
        "flex-1 flex flex-col",
        !selectedUserId && "hidden md:flex"
      )}>
        {!selectedUserId ? (
          <div className="flex-1 flex items-center justify-center text-muted-foreground">
            <p>Select a conversation to start messaging</p>
          </div>
        ) : (
          <>
            {/* Messages Header */}
            <div className="p-4 border-b border-border flex items-center gap-3">
              <Button
                variant="ghost"
                size="sm"
                className="md:hidden"
                onClick={() => setSelectedUserId(null)}
              >
                ← Back
              </Button>
              {conversations?.find(c => c.otherUserId === selectedUserId) && (
                <AnonymousAvatar 
                  gradientSeed={conversations.find(c => c.otherUserId === selectedUserId)!.otherUserGradientSeed} 
                  size="md"
                  showId
                />
              )}
            </div>

            {/* Messages List */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3" data-testid="messages-container">
              {messagesLoading ? (
                <div className="flex items-center justify-center h-full">
                  <Loader2 className="h-6 w-6 animate-spin text-primary" />
                </div>
              ) : (
                <>
                  {messages?.map((message) => {
                    const isCurrentUser = message.fromUserId === currentUser?.id;
                    return (
                      <div
                        key={message.id}
                        className={cn(
                          "flex gap-2",
                          isCurrentUser ? "justify-end" : "justify-start"
                        )}
                      >
                        {!isCurrentUser && (
                          <AnonymousAvatar gradientSeed={message.fromUserGradientSeed} size="sm" />
                        )}
                        <div
                          className={cn(
                            "max-w-[70%] rounded-xl px-4 py-2",
                            isCurrentUser
                              ? "bg-primary text-primary-foreground"
                              : "bg-card border border-card-border"
                          )}
                        >
                          <p className="text-sm">{message.content}</p>
                          <p className={cn(
                            "text-xs mt-1",
                            isCurrentUser ? "text-primary-foreground/70" : "text-muted-foreground"
                          )}>
                            {formatRelativeTime(message.createdAt)}
                          </p>
                        </div>
                        {isCurrentUser && (
                          <AnonymousAvatar gradientSeed={message.fromUserGradientSeed} size="sm" />
                        )}
                      </div>
                    );
                  })}
                  <div ref={messagesEndRef} />
                </>
              )}
            </div>

            {/* Message Input */}
            <div className="p-4 border-t border-border">
              <div className="flex gap-2">
                <Input
                  placeholder="Type a message..."
                  value={messageContent}
                  onChange={(e) => setMessageContent(e.target.value)}
                  onKeyPress={handleKeyPress}
                  disabled={sendMessageMutation.isPending}
                  data-testid="input-message"
                />
                <Button
                  onClick={handleSendMessage}
                  disabled={!messageContent.trim() || sendMessageMutation.isPending}
                  size="icon"
                  data-testid="button-send-message"
                >
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
