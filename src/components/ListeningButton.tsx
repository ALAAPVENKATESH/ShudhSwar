import { memo } from 'react';
import { Mic, MicOff, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ListeningButtonProps {
  isListening: boolean;
  isLoading?: boolean;
  onClick: () => void;
  disabled?: boolean;
}

const ListeningButton = memo(function ListeningButton({
  isListening,
  isLoading = false,
  onClick,
  disabled = false,
}: ListeningButtonProps) {
  return (
    <button
      onClick={onClick}
      disabled={disabled || isLoading}
      className={cn(
        "relative group",
        "w-20 h-20 md:w-24 md:h-24 rounded-full",
        "flex items-center justify-center",
        "transition-all duration-300 transform",
        "focus:outline-none focus:ring-4 focus:ring-primary/30",
        isListening ? [
          "bg-primary text-primary-foreground",
          "shadow-xl shadow-primary/30",
          "animate-glow-pulse",
          "hover:scale-105",
        ] : [
          "bg-secondary text-secondary-foreground",
          "border-2 border-border",
          "hover:bg-secondary/80 hover:border-primary/50",
          "hover:scale-105",
        ],
        (disabled || isLoading) && "opacity-50 cursor-not-allowed hover:scale-100"
      )}
      aria-label={isListening ? 'Stop listening' : 'Start listening'}
    >
      {/* Animated rings when listening */}
      {isListening && (
        <>
          <span className="absolute inset-0 rounded-full bg-primary/20 animate-ping" />
          <span className="absolute inset-[-8px] rounded-full border-2 border-primary/30 pulse-ring" />
          <span className="absolute inset-[-16px] rounded-full border border-primary/20 pulse-ring" style={{ animationDelay: '0.5s' }} />
        </>
      )}
      
      {/* Icon */}
      {isLoading ? (
        <Loader2 className="w-8 h-8 md:w-10 md:h-10 animate-spin" />
      ) : isListening ? (
        <Mic className="w-8 h-8 md:w-10 md:h-10" />
      ) : (
        <MicOff className="w-8 h-8 md:w-10 md:h-10" />
      )}
    </button>
  );
});

export default ListeningButton;
