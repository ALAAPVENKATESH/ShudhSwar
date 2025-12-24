import { memo } from 'react';
import { SwaraMatch, getDeviationStatus } from '@/lib/carnaticMapping';
import { cn } from '@/lib/utils';

interface SwaraDisplayProps {
  match: SwaraMatch | null;
  frequency: number;
  isListening: boolean;
}

const SwaraDisplay = memo(function SwaraDisplay({ 
  match, 
  frequency, 
  isListening 
}: SwaraDisplayProps) {
  const deviation = match ? getDeviationStatus(match.cents) : null;
  
  // Calculate deviation bar position (0-100%, 50% = center/perfect)
  const deviationPosition = match 
    ? Math.max(0, Math.min(100, 50 + (match.cents / 100) * 50))
    : 50;

  return (
    <div className="flex flex-col items-center gap-8 animate-fade-in">
      {/* Main Swara Display */}
      <div className="relative flex flex-col items-center">
        {/* Glow effect behind swara */}
        {isListening && match && (
          <div 
            className={cn(
              "absolute inset-0 rounded-full blur-3xl transition-all duration-300",
              deviation?.status === 'perfect' ? 'bg-swara-perfect/30' :
              deviation?.status === 'settling' ? 'bg-primary/20' :
              'bg-muted/20'
            )}
            style={{ transform: 'scale(2)' }}
          />
        )}
        
        {/* Swara name with octave dots */}
        <div className="relative flex flex-col items-center">
          {/* Upper octave dots */}
          {match && match.octave > 0 && (
            <div className="flex gap-1 mb-1">
              {Array.from({ length: Math.min(match.octave, 3) }).map((_, i) => (
                <span 
                  key={i} 
                  className="w-2 h-2 rounded-full bg-primary"
                />
              ))}
            </div>
          )}
          
          <div className="flex items-baseline gap-2">
            <h2 className={cn(
              "swara-display text-8xl md:text-9xl font-semibold tracking-tight transition-all duration-200",
              isListening && match ? 'text-primary' : 'text-muted-foreground/30'
            )}>
              {match?.swara.shortName || '—'}
            </h2>
            
            {/* Variant code (R1, G2, M1, etc.) */}
            {match && match.swara.variantCode.length > 1 && (
              <span className={cn(
                "text-4xl md:text-5xl font-bold transition-all duration-200",
                isListening ? 'text-accent-foreground/80' : 'text-muted-foreground/30'
              )}>
                {match.swara.variantCode.slice(1)}
              </span>
            )}
          </div>
          
          {/* Lower octave dots */}
          {match && match.octave < 0 && (
            <div className="flex gap-1 mt-1">
              {Array.from({ length: Math.min(Math.abs(match.octave), 3) }).map((_, i) => (
                <span 
                  key={i} 
                  className="w-2 h-2 rounded-full bg-primary"
                />
              ))}
            </div>
          )}
        </div>
        
        {/* Full names - Carnatic and Hindustani */}
        {match && (
          <div className="flex flex-col items-center gap-1 mt-3 animate-fade-in">
            <p className="text-lg text-muted-foreground">
              {match.swara.name}
            </p>
            {match.swara.hindustaniName !== match.swara.shortName && (
              <p className="text-sm text-muted-foreground/70">
                {match.swara.hindustaniName}
              </p>
            )}
          </div>
        )}
      </div>

      {/* Frequency Display */}
      <div className="flex flex-col items-center gap-1">
        <p className="font-mono text-3xl md:text-4xl tracking-wider">
          {frequency > 0 ? (
            <>
              <span className="text-foreground">{frequency.toFixed(1)}</span>
              <span className="text-muted-foreground ml-2">Hz</span>
            </>
          ) : (
            <span className="text-muted-foreground/50">— Hz</span>
          )}
        </p>
        
        {match && (
          <p className="font-mono text-sm text-muted-foreground">
            Target: {match.targetFrequency.toFixed(1)} Hz
          </p>
        )}
      </div>

      {/* Deviation Bar */}
      <div className="w-full max-w-md px-4">
        <div className="deviation-bar">
          {/* Center marker */}
          <div className="absolute left-1/2 top-0 w-0.5 h-full bg-foreground/50 -translate-x-1/2" />
          
          {/* Moving indicator */}
          <div 
            className={cn(
              "absolute top-1/2 w-4 h-4 rounded-full -translate-y-1/2 -translate-x-1/2 transition-all duration-100",
              "border-2 border-background shadow-lg",
              isListening && match 
                ? deviation?.status === 'perfect' 
                  ? 'bg-swara-perfect' 
                  : deviation?.status === 'settling'
                    ? 'bg-primary'
                    : 'bg-muted-foreground'
                : 'bg-muted-foreground/30'
            )}
            style={{ left: `${deviationPosition}%` }}
          />
        </div>
        
        {/* Labels */}
        <div className="flex justify-between mt-2 text-xs text-muted-foreground font-mono">
          <span>-50¢</span>
          <span className={cn(
            "transition-colors",
            deviation?.status === 'perfect' && 'text-swara-perfect'
          )}>
            {deviation?.label || '0¢'}
          </span>
          <span>+50¢</span>
        </div>
      </div>
    </div>
  );
});

export default SwaraDisplay;
