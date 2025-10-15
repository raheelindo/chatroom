import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// Generate a unique gradient based on seed
export function getGradientFromSeed(seed: number): string {
  const hue1 = (seed * 137.508) % 360;
  const hue2 = (hue1 + 60) % 360;
  const hue3 = (hue1 + 120) % 360;
  
  return `conic-gradient(from ${seed % 360}deg, hsl(${hue1}, 70%, 60%), hsl(${hue2}, 70%, 60%), hsl(${hue3}, 70%, 60%), hsl(${hue1}, 70%, 60%))`;
}

// Get anonymous ID from gradient seed
export function getAnonymousId(seed: number): string {
  const adjectives = ["Secret", "Hidden", "Mystery", "Shadow", "Silent", "Quiet", "Whisper", "Echo", "Ghost", "Phantom"];
  const nouns = ["Soul", "Voice", "Heart", "Mind", "Spirit", "Dream", "Hope", "Wish", "Truth", "Story"];
  
  const adj = adjectives[seed % adjectives.length];
  const noun = nouns[Math.floor(seed / 10) % nouns.length];
  const num = (seed % 999).toString().padStart(3, '0');
  
  return `${adj}${noun}${num}`;
}

// Format timestamp to relative time
export function formatRelativeTime(date: Date | string): string {
  const now = new Date();
  const then = new Date(date);
  const seconds = Math.floor((now.getTime() - then.getTime()) / 1000);
  
  if (seconds < 60) return "just now";
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;
  return `${Math.floor(seconds / 604800)}w ago`;
}
