import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { ConfessionCard } from "@/components/confession-card";
import { CommentDialog } from "@/components/comment-dialog";
import { useToast } from "@/hooks/use-toast";
import type { ConfessionWithDetails } from "@shared/schema";
import { Loader2 } from "lucide-react";
import { useLocation } from "wouter";

export default function Home() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [commentingConfessionId, setCommentingConfessionId] = useState<string | null>(null);

  // Get or create current user session
  const { data: currentUser } = useQuery({
    queryKey: ["/api/users/current"],
  });

  // Fetch confessions
  const { data: confessions, isLoading } = useQuery<ConfessionWithDetails[]>({
    queryKey: ["/api/confessions"],
  });

  // Like mutation
  const likeMutation = useMutation({
    mutationFn: async (confessionId: string) => {
      return apiRequest("POST", `/api/confessions/${confessionId}/like`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/confessions"] });
    },
  });

  // Comment mutation
  const commentMutation = useMutation({
    mutationFn: async ({ confessionId, content }: { confessionId: string; content: string }) => {
      return apiRequest("POST", `/api/confessions/${confessionId}/comments`, { content });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/confessions"] });
      toast({
        title: "Comment posted",
        description: "Your comment has been added anonymously.",
      });
    },
  });

  const handleLike = (confessionId: string) => {
    likeMutation.mutate(confessionId);
  };

  const handleComment = (confessionId: string) => {
    setCommentingConfessionId(confessionId);
  };

  const handleCommentSubmit = (content: string) => {
    if (commentingConfessionId) {
      commentMutation.mutate({ 
        confessionId: commentingConfessionId, 
        content 
      });
    }
  };

  const handleMessage = (userId: string) => {
    setLocation(`/inbox?user=${userId}`);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" data-testid="loading-spinner" />
      </div>
    );
  }

  return (
    <>
      <div className="container mx-auto max-w-2xl px-4 py-6 pb-24 md:pb-6">
        {/* Empty State */}
        {(!confessions || confessions.length === 0) && (
          <div className="text-center py-12">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4">
              <svg
                className="w-8 h-8 text-primary"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                />
              </svg>
            </div>
            <h3 className="text-xl font-semibold mb-2">No confessions yet</h3>
            <p className="text-muted-foreground mb-4">
              Be the first to share something anonymously!
            </p>
          </div>
        )}

        {/* Confession Feed */}
        <div className="space-y-4" data-testid="confession-feed">
          {confessions?.map((confession) => (
            <ConfessionCard
              key={confession.id}
              confession={confession}
              onLike={handleLike}
              onComment={handleComment}
              onMessage={handleMessage}
              showComments={true}
            />
          ))}
        </div>
      </div>

      {/* Comment Dialog */}
      <CommentDialog
        open={commentingConfessionId !== null}
        onOpenChange={(open) => !open && setCommentingConfessionId(null)}
        onSubmit={handleCommentSubmit}
        isPending={commentMutation.isPending}
      />
    </>
  );
}
