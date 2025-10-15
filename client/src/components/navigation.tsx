import { Home, Mail, Moon, Sun } from "lucide-react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { useTheme } from "@/lib/theme-provider";
import { PostConfessionDialog } from "./post-confession-dialog";
import { cn } from "@/lib/utils";

interface NavigationProps {
  onPostConfession: (content: string) => void;
  isPending?: boolean;
  unreadCount?: number;
}

export function Navigation({ onPostConfession, isPending, unreadCount = 0 }: NavigationProps) {
  const [location] = useLocation();
  const { theme, toggleTheme } = useTheme();

  return (
    <>
      {/* Desktop Navigation */}
      <header className="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <Link href="/" className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
              <span className="text-lg font-bold text-primary-foreground">C</span>
            </div>
            <span className="text-xl font-bold hidden sm:inline">Confess</span>
          </Link>

          <nav className="flex items-center gap-2">
            <Link href="/">
              <Button 
                variant={location === "/" ? "secondary" : "ghost"}
                size="sm"
                className="gap-2"
                data-testid="link-home"
              >
                <Home className="h-4 w-4" />
                <span className="hidden sm:inline">Home</span>
              </Button>
            </Link>

            <Link href="/inbox">
              <Button 
                variant={location === "/inbox" ? "secondary" : "ghost"}
                size="sm"
                className="gap-2 relative"
                data-testid="link-inbox"
              >
                <Mail className="h-4 w-4" />
                <span className="hidden sm:inline">Inbox</span>
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-chart-2 text-xs font-semibold text-white flex items-center justify-center">
                    {unreadCount > 9 ? "9+" : unreadCount}
                  </span>
                )}
              </Button>
            </Link>

            <PostConfessionDialog onSubmit={onPostConfession} isPending={isPending} />

            <Button
              variant="ghost"
              size="icon"
              onClick={toggleTheme}
              data-testid="button-theme-toggle"
              aria-label="Toggle theme"
            >
              {theme === "dark" ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </Button>
          </nav>
        </div>
      </header>

      {/* Mobile Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 md:hidden border-t border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="flex items-center justify-around h-16 px-4">
          <Link href="/">
            <Button 
              variant={location === "/" ? "secondary" : "ghost"}
              size="icon"
              className={cn(
                "flex flex-col gap-1 h-auto py-2",
                location === "/" && "bg-secondary"
              )}
              data-testid="mobile-link-home"
            >
              <Home className="h-5 w-5" />
              <span className="text-xs">Home</span>
            </Button>
          </Link>

          <Link href="/inbox">
            <Button 
              variant={location === "/inbox" ? "secondary" : "ghost"}
              size="icon"
              className={cn(
                "flex flex-col gap-1 h-auto py-2 relative",
                location === "/inbox" && "bg-secondary"
              )}
              data-testid="mobile-link-inbox"
            >
              <Mail className="h-5 w-5" />
              <span className="text-xs">Inbox</span>
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 h-4 w-4 rounded-full bg-chart-2 text-xs font-semibold text-white flex items-center justify-center">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              )}
            </Button>
          </Link>
        </div>
      </nav>
    </>
  );
}
