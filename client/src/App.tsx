import { Switch, Route } from "wouter";
import { queryClient, apiRequest } from "./lib/queryClient";
import { QueryClientProvider, useMutation } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/lib/theme-provider";
import { Navigation } from "@/components/navigation";
import { useToast } from "@/hooks/use-toast";
import Home from "@/pages/home";
import Inbox from "@/pages/inbox";
import NotFound from "@/pages/not-found";

function Router() {
  const { toast } = useToast();

  // Post confession mutation
  const postConfessionMutation = useMutation({
    mutationFn: async (content: string) => {
      return apiRequest("POST", "/api/confessions", { content });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/confessions"] });
      toast({
        title: "Confession posted",
        description: "Your confession has been shared anonymously.",
      });
    },
  });

  const handlePostConfession = (content: string) => {
    postConfessionMutation.mutate(content);
  };

  return (
    <>
      <Navigation 
        onPostConfession={handlePostConfession}
        isPending={postConfessionMutation.isPending}
      />
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/inbox" component={Inbox} />
        <Route component={NotFound} />
      </Switch>
    </>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider defaultTheme="dark">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
