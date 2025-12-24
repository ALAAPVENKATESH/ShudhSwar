import { useState, useCallback, useRef, useEffect } from 'react';
import { Play, Pause, RotateCcw } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Slider } from '@/components/ui/slider';

const NOTES = [
  { name: 'C', frequency: 261.63 },
  { name: 'C#', frequency: 277.18, sharp: true },
  { name: 'D', frequency: 293.66 },
  { name: 'D#', frequency: 311.13, sharp: true },
  { name: 'E', frequency: 329.63 },
  { name: 'F', frequency: 349.23 },
  { name: 'F#', frequency: 369.99, sharp: true },
  { name: 'G', frequency: 392.00 },
  { name: 'G#', frequency: 415.30, sharp: true },
  { name: 'A', frequency: 440.00 },
  { name: 'A#', frequency: 466.16, sharp: true },
  { name: 'B', frequency: 493.88 },
];

const NOTE_TO_FILE: Record<string, string> = {
  'C': 'C',
  'C#': 'Csharp',
  'D': 'D',
  'D#': 'Dsharp',
  'E': 'E',
  'F': 'F',
  'F#': 'Fsharp',
  'G': 'G',
  'G#': 'Gsharp',
  'A': 'A',
  'A#': 'Asharp',
  'B': 'B',
};

const TanpuraPlayer = () => {
  const [selectedNote, setSelectedNote] = useState(NOTES[0]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.7);
  const [tempo, setTempo] = useState(0.5);
  const [finePitch, setFinePitch] = useState(0);
  
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const sourceRef = useRef<MediaElementAudioSourceNode | null>(null);

  const stopAudio = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.src = '';
      audioRef.current = null;
    }
    if (sourceRef.current) {
      sourceRef.current.disconnect();
      sourceRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
    gainNodeRef.current = null;
  }, []);

  const startAudio = useCallback(async () => {
    stopAudio();
    
    try {
      const fileNote = NOTE_TO_FILE[selectedNote.name];
      const audioUrl = `/audio/tanpura_${fileNote}.mp3`;
      
      const audio = new Audio();
      audio.crossOrigin = 'anonymous';
      audio.loop = true;
      audio.src = audioUrl;
      // Apply tempo by adjusting playback rate
      audio.playbackRate = 0.5 + tempo;
      audioRef.current = audio;

      const ctx = new AudioContext();
      audioContextRef.current = ctx;

      await new Promise<void>((resolve, reject) => {
        audio.oncanplaythrough = () => resolve();
        audio.onerror = () => reject(new Error('Failed to load audio'));
        audio.load();
      });

      const source = ctx.createMediaElementSource(audio);
      sourceRef.current = source;

      const gainNode = ctx.createGain();
      gainNode.gain.value = volume;
      gainNodeRef.current = gainNode;

      source.connect(gainNode);
      gainNode.connect(ctx.destination);

      await audio.play();
      setIsPlaying(true);
    } catch (error) {
      console.error('Failed to play tanpura:', error);
    }
  }, [selectedNote, volume, tempo, stopAudio]);

  const togglePlay = useCallback(() => {
    if (isPlaying) {
      stopAudio();
      setIsPlaying(false);
    } else {
      startAudio();
    }
  }, [isPlaying, startAudio, stopAudio]);

  const handleNoteChange = useCallback((note: typeof NOTES[0]) => {
    setSelectedNote(note);
    if (isPlaying) {
      // Restart with new note
      setTimeout(() => startAudio(), 50);
    }
  }, [isPlaying, startAudio]);

  // Update volume in real-time
  useEffect(() => {
    if (gainNodeRef.current) {
      gainNodeRef.current.gain.value = volume;
    }
  }, [volume]);

  // Update tempo (playback rate) in real-time
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = 0.5 + tempo;
    }
  }, [tempo]);

  // Cleanup on unmount
  useEffect(() => {
    return () => stopAudio();
  }, [stopAudio]);

  return (
    <div className="flex-1 flex flex-col">
      {/* Golden Tanpura Visual Header */}
      <div className="relative h-48 bg-gradient-to-b from-amber-900/40 via-amber-800/30 to-background overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-amber-600/20 via-amber-900/10 to-transparent" />
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="flex items-center gap-8 text-foreground">
            <span className="text-sm font-medium opacity-70">
              {(tempo * 5).toFixed(1)} KATTAI
            </span>
            <div className="flex flex-col items-center">
              <span className="text-4xl font-bold tracking-tight">{selectedNote.name}</span>
              <span className="text-xs text-muted-foreground mt-1">
                {(selectedNote.frequency + finePitch).toFixed(1)} Hz
              </span>
            </div>
            <span className="text-sm font-medium opacity-70">
              KALI {Math.round(2 + tempo * 2)}
            </span>
          </div>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-amber-500/50 to-transparent" />
      </div>

      {/* Controls */}
      <div className="flex-1 flex flex-col items-center justify-start px-6 py-8 gap-8">
        {/* Play Controls */}
        <div className="flex items-center gap-6">
          <button
            onClick={() => {
              setFinePitch(0);
              setTempo(0.5);
              setVolume(0.7);
            }}
            className="w-10 h-10 rounded-full flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
            aria-label="Reset"
          >
            <RotateCcw className="w-5 h-5" />
          </button>
          
          <button
            onClick={togglePlay}
            className={cn(
              "w-14 h-14 rounded-full flex items-center justify-center transition-all",
              isPlaying
                ? "bg-amber-600 text-white shadow-lg shadow-amber-600/30"
                : "bg-secondary text-secondary-foreground border border-border hover:bg-secondary/80"
            )}
            aria-label={isPlaying ? 'Pause' : 'Play'}
          >
            {isPlaying ? (
              <Pause className="w-6 h-6" />
            ) : (
              <Play className="w-6 h-6 ml-0.5" />
            )}
          </button>
          
        </div>

        {/* Sliders */}
        <div className="w-full max-w-xs space-y-6">
          <div className="space-y-2">
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>−</span>
              <span className="uppercase tracking-wider">Fine Pitch</span>
              <span>+</span>
            </div>
            <Slider
              value={[finePitch]}
              onValueChange={([v]) => setFinePitch(v)}
              min={-10}
              max={10}
              step={0.1}
              className="w-full"
            />
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>−</span>
              <span className="uppercase tracking-wider">Tempo</span>
              <span>+</span>
            </div>
            <Slider
              value={[tempo]}
              onValueChange={([v]) => setTempo(v)}
              min={0}
              max={1}
              step={0.01}
              className="w-full"
            />
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>−</span>
              <span className="uppercase tracking-wider">Volume</span>
              <span>+</span>
            </div>
            <Slider
              value={[volume]}
              onValueChange={([v]) => setVolume(v)}
              min={0}
              max={1}
              step={0.01}
              className="w-full"
            />
          </div>
        </div>
      </div>

      {/* Note Selector */}
      <div className="py-6 px-4">
        <p className="text-center text-xs text-muted-foreground mb-4 uppercase tracking-wider">
          Select Swara
        </p>
        <div className="grid grid-cols-6 gap-2 max-w-sm mx-auto">
          {NOTES.map((note) => (
            <button
              key={note.name}
              onClick={() => handleNoteChange(note)}
              className={cn(
                "py-3 rounded-lg text-sm font-medium transition-all",
                selectedNote.name === note.name
                  ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20"
                  : "bg-secondary text-secondary-foreground hover:bg-secondary/80 border border-border"
              )}
            >
              {note.name}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default TanpuraPlayer;
