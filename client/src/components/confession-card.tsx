import { useState } from "react";
import { Heart, MessageCircle, Send } from "lucide-react";
import { AnonymousAvatar } from "./anonymous-avatar";
import { Button } from "@/components/ui/button";
import { formatRelativeTime, cn } from "@/lib/utils";
import type { ConfessionWithDetails } from "@shared/schema";

interface ConfessionCardProps {
  confession: ConfessionWithDetails;
  onLike: (confessionId: string) => void;
  onComment: (confessionId: string) => void;
  onMessage: (userId: string) => void;
  showComments?: boolean;
}

export function ConfessionCard({ 
  confession, 
  onLike, 
  onComment,
  onMessage,
  showComments = false 
}: ConfessionCardProps) {
  const [isLiked, setIsLiked] = useState(confession.isLikedByCurrentUser || false);
  const [isAnimating, setIsAnimating] = useState(false);

  const handleLike = () => {
    setIsLiked(!isLiked);
    setIsAnimating(true);
    setTimeout(() => setIsAnimating(false), 300);
    onLike(confession.id);
  };

  return (
    <div className="group">
      <div className="bg-card border border-card-border rounded-xl p-4 md:p-6 transition-all hover:shadow-lg hover:scale-[1.01]">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <AnonymousAvatar 
            gradientSeed={confession.userGradientSeed} 
            size="md"
            showId 
          />
          <span className="text-xs text-muted-foreground">
            {formatRelativeTime(confession.createdAt)}
          </span>
        </div>

        {/* Content */}
        <p className="text-base md:text-lg font-normal leading-relaxed text-foreground mb-4">
          {confession.content}
        </p>

        {/* Interaction Bar */}
        <div className="flex items-center gap-6 pt-2 border-t border-border/50">
          <Button
            variant="ghost"
            size="sm"
            className={cn(
              "gap-2 hover-elevate active-elevate-2",
              isLiked && "text-chart-2"
            )}
            onClick={handleLike}
            data-testid={`button-like-${confession.id}`}
          >
            <Heart 
              className={cn(
                "h-4 w-4 transition-all",
                isLiked && "fill-current",
                isAnimating && "scale-125"
              )} 
            />
            <span className="text-sm font-medium">
              {confession.likesCount + (isLiked && !confession.isLikedByCurrentUser ? 1 : 0)}
            </span>
          </Button>

          <Button
            variant="ghost"
            size="sm"
            className="gap-2 hover-elevate active-elevate-2"
            onClick={() => onComment(confession.id)}
            data-testid={`button-comment-${confession.id}`}
          >
            <MessageCircle className="h-4 w-4" />
            <span className="text-sm font-medium">{confession.commentsCount}</span>
          </Button>

          <Button
            variant="ghost"
            size="sm"
            className="gap-2 hover-elevate active-elevate-2 ml-auto"
            onClick={() => onMessage(confession.userId)}
            data-testid={`button-message-${confession.id}`}
          >
            <Send className="h-4 w-4" />
            <span className="text-sm font-medium">Message</span>
          </Button>
        </div>

        {/* Comments Section */}
        {showComments && confession.comments && confession.comments.length > 0 && (
          <div className="mt-4 pt-4 border-t border-border/50 space-y-3">
            {confession.comments.map((comment) => (
              <div key={comment.id} className="flex gap-3 pl-4 border-l-2 border-primary/30">
                <AnonymousAvatar 
                  gradientSeed={comment.userGradientSeed} 
                  size="sm"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm leading-snug text-foreground">{comment.content}</p>
                  <span className="text-xs text-muted-foreground">
                    {formatRelativeTime(comment.createdAt)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
