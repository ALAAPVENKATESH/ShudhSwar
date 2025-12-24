import { memo } from 'react';
import { SwaraMatch, getDeviationStatus } from '@/lib/carnaticMapping';
import { cn } from '@/lib/utils';

interface MinimalSwaraDisplayProps {
  match: SwaraMatch | null;
  isListening: boolean;
  isSilent: boolean;
}

const MinimalSwaraDisplay = memo(function MinimalSwaraDisplay({ 
  match, 
  isListening,
  isSilent
}: MinimalSwaraDisplayProps) {
  const deviation = match ? getDeviationStatus(match.cents) : null;
  
  // Calculate deviation bar position (0-100%, 50% = center/perfect)
  const deviationPosition = match 
    ? Math.max(0, Math.min(100, 50 + (match.cents / 100) * 50))
    : 50;

  // Show "Listening..." state when mic is on but no sound detected
  const showListeningState = isListening && isSilent;

  return (
    <div className="flex flex-col items-center gap-6">
      {/* Deviation Bar - Horizontal at top */}
      <div className="w-full max-w-xs">
        <div className={cn(
          "relative h-3 rounded-full overflow-hidden transition-all duration-300",
          isListening && match 
            ? deviation?.status === 'perfect' 
              ? 'bg-swara-perfect' 
              : deviation?.status === 'settling'
                ? 'bg-primary/80'
                : 'bg-muted-foreground/50'
            : 'bg-muted'
        )}>
          {/* Moving indicator */}
          {isListening && match && (
            <div 
              className={cn(
                "absolute top-1/2 w-5 h-5 rounded-full -translate-y-1/2 -translate-x-1/2 transition-all duration-100",
                "bg-background border-2 border-foreground/50 shadow-lg"
              )}
              style={{ left: `${deviationPosition}%` }}
            />
          )}
        </div>
        
        {/* Meaningful deviation label */}
        <p className={cn(
          "text-center mt-2 text-sm transition-opacity duration-300",
          showListeningState ? 'opacity-0' : 'opacity-100'
        )}>
          {match && deviation ? (
            <span className={cn(
              "font-medium",
              deviation.status === 'perfect' ? 'text-swara-perfect' : 'text-muted-foreground'
            )}>
              {deviation.label}
              {deviation.showCents && (
                <span className="ml-1.5 font-mono text-xs opacity-70">
                  ({match.cents > 0 ? '+' : ''}{Math.round(match.cents)}¢)
                </span>
              )}
            </span>
          ) : (
            <span className="text-muted-foreground/50">—</span>
          )}
        </p>
      </div>

      {/* Main Swara Display */}
      <div className="relative flex flex-col items-center min-h-[160px] justify-center">
        {/* Listening indicator */}
        {showListeningState && (
          <div className="flex flex-col items-center gap-3 animate-pulse">
            <div className="flex gap-1">
              <span className="w-2 h-8 bg-amber-500/40 rounded-full animate-[pulse_1s_ease-in-out_infinite]" />
              <span className="w-2 h-12 bg-amber-500/60 rounded-full animate-[pulse_1s_ease-in-out_0.2s_infinite]" />
              <span className="w-2 h-6 bg-amber-500/40 rounded-full animate-[pulse_1s_ease-in-out_0.4s_infinite]" />
              <span className="w-2 h-10 bg-amber-500/50 rounded-full animate-[pulse_1s_ease-in-out_0.6s_infinite]" />
              <span className="w-2 h-4 bg-amber-500/30 rounded-full animate-[pulse_1s_ease-in-out_0.8s_infinite]" />
            </div>
            <p className="text-lg text-muted-foreground">Listening...</p>
          </div>
        )}

        {/* Upper octave dots */}
        {!showListeningState && match && match.octave > 0 && (
          <div className="flex gap-1.5 mb-2">
            {Array.from({ length: Math.min(match.octave, 3) }).map((_, i) => (
              <span 
                key={i} 
                className="w-2 h-2 rounded-full bg-amber-500"
              />
            ))}
          </div>
        )}
        
        {!showListeningState && (
          <div className="flex items-baseline">
            <h2 className={cn(
              "text-8xl md:text-9xl font-semibold tracking-tight transition-all duration-200 font-serif",
              isListening && match ? 'text-amber-500' : 'text-muted-foreground/30'
            )}>
              {match?.swara.shortName || '—'}
            </h2>
            
            {/* Variant code subscript */}
            {match && match.swara.variantCode.length > 1 && (
              <sub className={cn(
                "text-3xl md:text-4xl font-bold transition-all duration-200 ml-1",
                isListening ? 'text-muted-foreground' : 'text-muted-foreground/30'
              )}>
                {match.swara.variantCode.slice(1)}
              </sub>
            )}
          </div>
        )}
        
        {/* Lower octave dots */}
        {!showListeningState && match && match.octave < 0 && (
          <div className="flex gap-1.5 mt-2">
            {Array.from({ length: Math.min(Math.abs(match.octave), 3) }).map((_, i) => (
              <span 
                key={i} 
                className="w-2 h-2 rounded-full bg-amber-500"
              />
            ))}
          </div>
        )}

        {/* Hindustani name */}
        {!showListeningState && match && match.swara.hindustaniName !== match.swara.shortName && (
          <p className="text-sm text-muted-foreground mt-2">
            {match.swara.hindustaniName}
          </p>
        )}
      </div>
    </div>
  );
});

export default MinimalSwaraDisplay;
