import { memo } from 'react';
import { SHRUTI_OPTIONS, ShrutiOption } from '@/lib/carnaticMapping';
import { cn } from '@/lib/utils';

interface NoteGridProps {
  selectedShruti: ShrutiOption;
  onSelect: (shruti: ShrutiOption) => void;
  disabled?: boolean;
}

const NoteGrid = memo(function NoteGrid({
  selectedShruti,
  onSelect,
  disabled = false,
}: NoteGridProps) {
  return (
    <div className="grid grid-cols-4 gap-3 max-w-xs mx-auto">
      {SHRUTI_OPTIONS.map((shruti) => {
        const isSelected = shruti.name === selectedShruti.name;
        
        return (
          <button
            key={shruti.name}
            onClick={() => onSelect(shruti)}
            disabled={disabled}
            className={cn(
              "w-14 h-14 rounded-full font-mono text-base font-medium",
              "flex items-center justify-center",
              "transition-all duration-200",
              "focus:outline-none focus:ring-2 focus:ring-primary/50",
              isSelected ? [
                "bg-primary text-primary-foreground",
                "shadow-lg shadow-primary/30",
                "scale-105",
              ] : [
                "bg-secondary text-secondary-foreground",
                "hover:bg-secondary/80 hover:scale-105",
              ],
              disabled && "opacity-50 cursor-not-allowed"
            )}
          >
            {shruti.name}
          </button>
        );
      })}
    </div>
  );
});

export default NoteGrid;
