import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";

interface CommentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (content: string) => void;
  isPending?: boolean;
}

export function CommentDialog({ 
  open, 
  onOpenChange, 
  onSubmit, 
  isPending 
}: CommentDialogProps) {
  const [content, setContent] = useState("");
  const maxLength = 300;

  const handleSubmit = () => {
    if (content.trim() && content.length <= maxLength) {
      onSubmit(content.trim());
      setContent("");
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Add a Comment</DialogTitle>
          <DialogDescription>
            Share your thoughts and connect with this confession anonymously.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="relative">
            <Textarea
              placeholder="Share your thoughts anonymously..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="min-h-24 resize-none text-sm focus-visible:ring-2 focus-visible:ring-primary"
              maxLength={maxLength}
              autoFocus
              data-testid="input-comment-content"
            />
            <div className="absolute bottom-2 right-2 text-xs text-muted-foreground">
              {content.length}/{maxLength}
            </div>
          </div>
          <Button 
            onClick={handleSubmit}
            disabled={!content.trim() || isPending}
            className="w-full"
            data-testid="button-submit-comment"
          >
            {isPending ? "Posting..." : "Post Comment"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
