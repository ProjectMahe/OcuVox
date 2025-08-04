"use client";

import { cn } from "@/lib/utils";

interface WaveformProps {
  isAnimating: boolean;
}

export function Waveform({ isAnimating }: WaveformProps) {
  return (
    <div className="flex items-center justify-center gap-1 h-10 w-40">
      <div className={cn("w-1 bg-primary/50 rounded-full", isAnimating ? "animate-wave" : "h-2")}></div>
      <div className={cn("w-1 bg-primary rounded-full", isAnimating ? "animate-wave" : "h-2")} style={{ animationDelay: '0.1s' }}></div>
      <div className={cn("w-1 bg-primary/50 rounded-full", isAnimating ? "animate-wave" : "h-2")} style={{ animationDelay: '0.2s' }}></div>
      <div className={cn("w-1 bg-primary rounded-full", isAnimating ? "animate-wave" : "h-2")} style={{ animationDelay: '0.3s' }}></div>
      <div className={cn("w-1 bg-primary/50 rounded-full", isAnimating ? "animate-wave" : "h-2")} style={{ animationDelay: '0.4s' }}></div>
      <style jsx>{`
        @keyframes wave {
          0%, 100% { height: 0.5rem; }
          50% { height: 2.5rem; }
        }
        .animate-wave {
          animation: wave 1.2s infinite ease-in-out;
        }
      `}</style>
    </div>
  );
}
