import { memo } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { cn } from '@/lib/utils';

interface TanpuraButtonProps {
  isPlaying: boolean;
  onClick: () => void;
}

const TanpuraButton = memo(function TanpuraButton({
  isPlaying,
  onClick,
}: TanpuraButtonProps) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex items-center gap-2 px-4 py-2 rounded-full",
        "text-sm font-medium transition-all duration-200",
        "border focus:outline-none focus:ring-2 focus:ring-primary/30",
        isPlaying ? [
          "bg-primary/20 text-primary border-primary/30",
        ] : [
          "bg-secondary/50 text-muted-foreground border-border",
          "hover:bg-secondary hover:text-foreground",
        ]
      )}
      aria-label={isPlaying ? 'Stop Tanpura' : 'Start Tanpura'}
    >
      {isPlaying ? (
        <Volume2 className="w-4 h-4" />
      ) : (
        <VolumeX className="w-4 h-4" />
      )}
      <span>Tanpura</span>
    </button>
  );
});

export default TanpuraButton;
