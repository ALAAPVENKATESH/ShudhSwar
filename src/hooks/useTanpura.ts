import { useRef, useState, useCallback, useEffect } from 'react';

interface TanpuraOptions {
  shrutiFrequency: number;
  volume?: number;
}

// Map shruti frequencies to their corresponding note names for audio files
const SHRUTI_TO_NOTE: Record<number, string> = {
  261.63: 'C',      // C
  277.18: 'Csharp', // C#
  293.66: 'D',      // D
  311.13: 'Dsharp', // D#
  329.63: 'E',      // E
  349.23: 'F',      // F
  369.99: 'Fsharp', // F#
  392.00: 'G',      // G
  415.30: 'Gsharp', // G#
  440.00: 'A',      // A
  466.16: 'Asharp', // A#
  493.88: 'B',      // B
};

// All 12 notes now have local audio files
const AVAILABLE_NOTES = ['C', 'Csharp', 'D', 'Dsharp', 'E', 'F', 'Fsharp', 'G', 'Gsharp', 'A', 'Asharp', 'B'];

// Find closest note for a given frequency
function getClosestNote(frequency: number): string {
  let closestNote = 'C';
  let minDiff = Infinity;
  
  for (const [freq, note] of Object.entries(SHRUTI_TO_NOTE)) {
    const diff = Math.abs(parseFloat(freq) - frequency);
    if (diff < minDiff) {
      minDiff = diff;
      closestNote = note;
    }
  }
  
  return closestNote;
}

// Check if we have a local audio file for this note
function hasLocalAudio(note: string): boolean {
  return AVAILABLE_NOTES.includes(note);
}

export function useTanpura({ shrutiFrequency, volume = 0.5 }: TanpuraOptions) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const sourceRef = useRef<MediaElementAudioSourceNode | null>(null);

  const createTanpura = useCallback(async () => {
    if (audioRef.current) return;

    setIsLoading(true);

    try {
      const note = getClosestNote(shrutiFrequency);
      
      // If we don't have local audio for this note, use synthesized fallback
      if (!hasLocalAudio(note)) {
        console.log('No local audio for note:', note, '- using synthesized tanpura');
        createSynthesizedTanpura();
        return;
      }
      
      const audioUrl = `/audio/tanpura_${note}.mp3`;
      
      console.log('Loading tanpura for note:', note, 'URL:', audioUrl);

      // Create audio element
      const audio = new Audio();
      audio.crossOrigin = 'anonymous';
      audio.loop = true;
      audio.src = audioUrl;
      audioRef.current = audio;

      // Create audio context for volume control
      const ctx = new AudioContext();
      audioContextRef.current = ctx;

      // Wait for audio to be ready
      await new Promise<void>((resolve, reject) => {
        audio.oncanplaythrough = () => resolve();
        audio.onerror = () => reject(new Error('Failed to load tanpura audio'));
        audio.load();
      });

      // Connect to audio context for volume control
      const source = ctx.createMediaElementSource(audio);
      sourceRef.current = source;

      const gainNode = ctx.createGain();
      gainNode.gain.value = volume;
      gainNodeRef.current = gainNode;

      source.connect(gainNode);
      gainNode.connect(ctx.destination);

      // Start playing
      await audio.play();
      setIsPlaying(true);
    } catch (error) {
      console.error('Failed to load tanpura:', error);
      // Fallback to synthesized sound if loading fails
      createSynthesizedTanpura();
    } finally {
      setIsLoading(false);
    }
  }, [shrutiFrequency, volume]);

  // Fallback synthesized tanpura using Karplus-Strong
  const createSynthesizedTanpura = useCallback(() => {
    const ctx = new AudioContext();
    audioContextRef.current = ctx;

    const masterGain = ctx.createGain();
    masterGain.gain.value = volume;
    masterGain.connect(ctx.destination);
    gainNodeRef.current = masterGain;

    const saFreq = shrutiFrequency;
    const paFreq = shrutiFrequency * 1.5;
    const lowerSa = shrutiFrequency / 2;

    const notes = [
      { freq: saFreq, gain: 0.4 },
      { freq: paFreq, gain: 0.3 },
      { freq: lowerSa, gain: 0.5 },
    ];

    const oscillators: OscillatorNode[] = [];

    notes.forEach(({ freq, gain }) => {
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      
      const oscGain = ctx.createGain();
      oscGain.gain.value = gain * 0.5;
      oscGain.connect(masterGain);

      osc1.type = 'sine';
      osc2.type = 'sine';
      
      osc1.frequency.value = freq;
      osc2.frequency.value = freq * 1.002;

      osc1.connect(oscGain);
      osc2.connect(oscGain);

      const harmonic = ctx.createOscillator();
      harmonic.type = 'sine';
      harmonic.frequency.value = freq * 2;
      const harmGain = ctx.createGain();
      harmGain.gain.value = gain * 0.15;
      harmGain.connect(masterGain);
      harmonic.connect(harmGain);

      osc1.start();
      osc2.start();
      harmonic.start();

      oscillators.push(osc1, osc2, harmonic);
    });

    setIsPlaying(true);
  }, [shrutiFrequency, volume]);

  const start = useCallback(async () => {
    await createTanpura();
  }, [createTanpura]);

  const stop = useCallback(() => {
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
    setIsPlaying(false);
  }, []);

  const setVolume = useCallback((newVolume: number) => {
    if (gainNodeRef.current) {
      gainNodeRef.current.gain.value = newVolume;
    }
  }, []);

  // Update when shruti changes
  useEffect(() => {
    if (isPlaying) {
      stop();
      const timeout = setTimeout(() => {
        start();
      }, 100);
      return () => clearTimeout(timeout);
    }
  }, [shrutiFrequency]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stop();
    };
  }, [stop]);

  return {
    isPlaying,
    isLoading,
    start,
    stop,
    toggle: isPlaying ? stop : start,
    setVolume,
  };
}
