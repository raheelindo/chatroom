import { getGradientFromSeed, getAnonymousId } from "@/lib/utils";

interface AnonymousAvatarProps {
  gradientSeed: number;
  size?: "sm" | "md" | "lg";
  showId?: boolean;
}

export function AnonymousAvatar({ 
  gradientSeed, 
  size = "md",
  showId = false 
}: AnonymousAvatarProps) {
  const gradient = getGradientFromSeed(gradientSeed);
  const anonymousId = getAnonymousId(gradientSeed);
  const firstLetter = anonymousId[0];
  
  const sizeClasses = {
    sm: "h-8 w-8 text-xs",
    md: "h-10 w-10 text-sm",
    lg: "h-12 w-12 text-base",
  };
  
  return (
    <div className="flex items-center gap-2">
      <div 
        className={`${sizeClasses[size]} rounded-full flex items-center justify-center font-semibold text-white shadow-md`}
        style={{ background: gradient }}
        aria-label={`Anonymous user ${anonymousId}`}
      >
        {firstLetter}
      </div>
      {showId && (
        <span className="text-sm font-medium tracking-wide uppercase text-muted-foreground">
          {anonymousId}
        </span>
      )}
    </div>
  );
}
