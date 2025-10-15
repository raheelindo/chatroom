import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";

interface PostConfessionDialogProps {
  onSubmit: (content: string) => void;
  isPending?: boolean;
}

export function PostConfessionDialog({ onSubmit, isPending }: PostConfessionDialogProps) {
  const [open, setOpen] = useState(false);
  const [content, setContent] = useState("");
  const maxLength = 500;

  const handleSubmit = () => {
    if (content.trim() && content.length <= maxLength) {
      onSubmit(content.trim());
      setContent("");
      setOpen(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button 
          className="gap-2"
          data-testid="button-new-confession"
        >
          <Plus className="h-4 w-4" />
          <span className="hidden sm:inline">New Confession</span>
          <span className="sm:hidden">Post</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Share Your Confession</DialogTitle>
          <DialogDescription>
            Express yourself anonymously in a safe space. Your identity remains completely private.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="relative">
            <Textarea
              placeholder="What's on your mind? Share anonymously..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="min-h-32 resize-none text-base focus-visible:ring-2 focus-visible:ring-primary"
              maxLength={maxLength}
              data-testid="input-confession-content"
            />
            <div className="absolute bottom-2 right-2 text-xs text-muted-foreground">
              {content.length}/{maxLength}
            </div>
          </div>
          <Button 
            onClick={handleSubmit}
            disabled={!content.trim() || isPending}
            className="w-full py-3"
            data-testid="button-submit-confession"
          >
            {isPending ? "Posting..." : "Post Confession"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
