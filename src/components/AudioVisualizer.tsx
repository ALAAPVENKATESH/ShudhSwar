import { memo } from 'react';
import { cn } from '@/lib/utils';

interface AudioVisualizerProps {
  isListening: boolean;
  frequency: number;
}

const BARS = 5;

const AudioVisualizer = memo(function AudioVisualizer({
  isListening,
  frequency,
}: AudioVisualizerProps) {
  // Calculate animation intensity based on frequency presence
  const hasSignal = frequency > 0;
  
  return (
    <div className="flex items-center justify-center gap-1 h-8">
      {Array.from({ length: BARS }).map((_, i) => {
        // Stagger animation delays for wave effect
        const delay = i * 0.1;
        const isCenter = i === Math.floor(BARS / 2);
        
        return (
          <div
            key={i}
            className={cn(
              "w-1 rounded-full transition-all duration-150",
              isListening && hasSignal
                ? "bg-primary listening-indicator"
                : isListening
                  ? "bg-muted-foreground/30 h-2"
                  : "bg-muted-foreground/20 h-1"
            )}
            style={{
              height: isListening && hasSignal 
                ? isCenter ? '100%' : '60%'
                : undefined,
              animationDelay: `${delay}s`,
            }}
          />
        );
      })}
    </div>
  );
});

export default AudioVisualizer;
