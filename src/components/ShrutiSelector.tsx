import { memo } from 'react';
import { SHRUTI_OPTIONS, ShrutiOption } from '@/lib/carnaticMapping';
import { cn } from '@/lib/utils';

interface ShrutiSelectorProps {
  selectedShruti: ShrutiOption;
  onSelect: (shruti: ShrutiOption) => void;
  disabled?: boolean;
}

const ShrutiSelector = memo(function ShrutiSelector({
  selectedShruti,
  onSelect,
  disabled = false,
}: ShrutiSelectorProps) {
  return (
    <div className="flex flex-col gap-3">
      <label className="text-sm text-muted-foreground tracking-wide uppercase">
        Shruti (Tonic)
      </label>
      
      <div className="flex flex-wrap gap-2 justify-center">
        {SHRUTI_OPTIONS.map((shruti) => {
          const isSelected = shruti.name === selectedShruti.name;
          const isSharp = shruti.name.includes('#');
          
          return (
            <button
              key={shruti.name}
              onClick={() => onSelect(shruti)}
              disabled={disabled}
              className={cn(
                "relative px-4 py-2 rounded-lg font-mono text-sm transition-all duration-200",
                "border focus:outline-none focus:ring-2 focus:ring-primary/50",
                isSelected ? [
                  "bg-primary text-primary-foreground border-primary",
                  "shadow-lg shadow-primary/20",
                ] : [
                  "bg-secondary/50 text-secondary-foreground border-border",
                  "hover:bg-secondary hover:border-primary/30",
                ],
                isSharp && !isSelected && "text-muted-foreground",
                disabled && "opacity-50 cursor-not-allowed"
              )}
            >
              {shruti.name}
              
              {/* Frequency tooltip on hover */}
              <span className={cn(
                "absolute -bottom-6 left-1/2 -translate-x-1/2 text-xs text-muted-foreground",
                "opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap",
                isSelected && "opacity-100"
              )}>
                {shruti.frequency.toFixed(1)} Hz
              </span>
            </button>
          );
        })}
      </div>
      
      {/* Selected shruti info */}
      <p className="text-center text-sm text-muted-foreground mt-1">
        Sa = {selectedShruti.name} ({selectedShruti.frequency.toFixed(2)} Hz)
      </p>
    </div>
  );
});

export default ShrutiSelector;
