import { useState, useCallback } from 'react';
import { useAudioCapture } from '@/hooks/useAudioCapture';
import { useTanpura } from '@/hooks/useTanpura';
import { SHRUTI_OPTIONS, ShrutiOption, mapToSwara, SwaraMatch } from '@/lib/carnaticMapping';
import { PitchResult } from '@/lib/pitchDetection';
import MinimalSwaraDisplay from '@/components/MinimalSwaraDisplay';
import NoteGrid from '@/components/NoteGrid';
import TanpuraButton from '@/components/TanpuraButton';
import TanpuraPlayer from '@/components/TanpuraPlayer';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Mic, MicOff, Music } from 'lucide-react';
import { cn } from '@/lib/utils';

const Index = () => {
  const [selectedShruti, setSelectedShruti] = useState<ShrutiOption>(SHRUTI_OPTIONS[0]);
  const [currentFrequency, setCurrentFrequency] = useState(0);
  const [currentMatch, setCurrentMatch] = useState<SwaraMatch | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Tanpura drone for tuner tab
  const tanpura = useTanpura({ shrutiFrequency: selectedShruti.frequency });

  // Handle pitch detection results
  const handlePitch = useCallback((result: PitchResult) => {
    if (result.frequency > 0 && result.confidence > 0.5) {
      setCurrentFrequency(result.frequency);
      const match = mapToSwara(result.frequency, selectedShruti.frequency);
      setCurrentMatch(match);
    } else {
      if (result.confidence < 0.3) {
        setCurrentFrequency(0);
        setCurrentMatch(null);
      }
    }
  }, [selectedShruti]);

  const { 
    isListening, 
    isSilent,
    error, 
    startListening, 
    stopListening 
  } = useAudioCapture({
    onPitch: handlePitch,
  });

  const handleToggleListening = async () => {
    if (isListening) {
      stopListening();
      setCurrentFrequency(0);
      setCurrentMatch(null);
    } else {
      setIsLoading(true);
      await startListening();
      setIsLoading(false);
    }
  };

  const handleShrutiChange = (shruti: ShrutiOption) => {
    setSelectedShruti(shruti);
    if (currentFrequency > 0) {
      const match = mapToSwara(currentFrequency, shruti.frequency);
      setCurrentMatch(match);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Header */}
      <header className="py-4 px-4 flex items-center justify-center">
        <h1 className="text-xl font-semibold text-foreground tracking-tight font-serif">
          ShudhSwar
        </h1>
      </header>

      {/* Tabs */}
      <Tabs defaultValue="tuner" className="flex-1 flex flex-col">
        <TabsList className="mx-auto mb-4">
          <TabsTrigger value="tuner" className="gap-2">
            <Mic className="w-4 h-4" />
            Tuner
          </TabsTrigger>
          <TabsTrigger value="tanpura" className="gap-2">
            <Music className="w-4 h-4" />
            Tanpura
          </TabsTrigger>
        </TabsList>

        {/* Tuner Tab */}
        <TabsContent value="tuner" className="flex-1 flex flex-col m-0">
          <div className="flex-1 flex flex-col">
            {/* Golden Visual Header - matches Tanpura */}
            <div className="relative h-48 bg-gradient-to-b from-amber-900/40 via-amber-800/30 to-background overflow-hidden">
              <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-amber-600/20 via-amber-900/10 to-transparent" />
              <div className="absolute inset-0 flex items-center justify-center">
                <MinimalSwaraDisplay
                  match={currentMatch}
                  isListening={isListening}
                  isSilent={isSilent}
                />
              </div>
              <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-amber-500/50 to-transparent" />
              
              {/* Tanpura Toggle */}
              <div className="absolute top-4 right-4">
                <TanpuraButton 
                  isPlaying={tanpura.isPlaying} 
                  onClick={tanpura.toggle} 
                />
              </div>
            </div>

            {/* Main Content */}
            <main className="flex-1 flex flex-col items-center justify-center px-4 gap-6">
              {/* Error */}
              {error && (
                <p className="text-sm text-destructive">{error}</p>
              )}

              {/* Frequency Display */}
              <p className="font-mono text-lg text-muted-foreground">
                {currentFrequency > 0 
                  ? `${currentFrequency.toFixed(1)} Hz` 
                  : '—'}
              </p>

              {/* Listening Button */}
              <button
                onClick={handleToggleListening}
                disabled={isLoading}
                className={cn(
                  "w-14 h-14 rounded-full",
                  "flex items-center justify-center",
                  "transition-all duration-200",
                  isListening ? [
                    "bg-amber-600 text-white",
                    "shadow-lg shadow-amber-600/30",
                  ] : [
                    "bg-secondary text-secondary-foreground border border-border",
                    "hover:bg-secondary/80",
                  ],
                  isLoading && "opacity-50 cursor-not-allowed"
                )}
                aria-label={isListening ? 'Stop' : 'Start'}
              >
                {isListening ? (
                  <Mic className="w-6 h-6" />
                ) : (
                  <MicOff className="w-6 h-6" />
                )}
              </button>
            </main>

            {/* Footer - Note Grid */}
            <footer className="py-6 px-4">
              <p className="text-center text-xs text-muted-foreground mb-4 uppercase tracking-wider">
                Shruti · Sa = {selectedShruti.name}
              </p>
              <NoteGrid
                selectedShruti={selectedShruti}
                onSelect={handleShrutiChange}
                disabled={isLoading}
              />
            </footer>
          </div>
        </TabsContent>

        {/* Tanpura Tab */}
        <TabsContent value="tanpura" className="flex-1 flex flex-col m-0">
          <TanpuraPlayer />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Index;
