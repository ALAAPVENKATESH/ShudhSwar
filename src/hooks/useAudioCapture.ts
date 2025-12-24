import { useState, useRef, useCallback, useEffect } from 'react';
import { detectPitch, PitchSmoother, PitchResult } from '@/lib/pitchDetection';

export interface AudioCaptureState {
  isListening: boolean;
  isSilent: boolean;
  error: string | null;
  hasPermission: boolean;
  actualSampleRate: number;
}

// Noise gate configuration
const NOISE_GATE_THRESHOLD = 0.01; // RMS threshold for silence detection
const SILENCE_DURATION_MS = 300; // Time before declaring silence

interface UseAudioCaptureOptions {
  bufferSize?: number;
  onPitch?: (result: PitchResult) => void;
}

/**
 * Custom hook for capturing audio from the microphone and detecting pitch
 * 
 * Uses native sample rate for best accuracy, with larger buffer for low frequency detection
 */
export function useAudioCapture(options: UseAudioCaptureOptions = {}) {
  const {
    bufferSize = 8192, // Very large buffer for maximum accuracy
    onPitch,
  } = options;

  const [state, setState] = useState<AudioCaptureState>({
    isListening: false,
    isSilent: true,
    error: null,
    hasPermission: false,
    actualSampleRate: 44100,
  });

  // Silence detection refs
  const lastSoundTimeRef = useRef<number>(0);
  const isSilentRef = useRef<boolean>(true);

  // Audio nodes refs
  const audioContextRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const smootherRef = useRef<PitchSmoother>(new PitchSmoother(3, 80));
  const animationFrameRef = useRef<number | null>(null);
  const isProcessingRef = useRef<boolean>(false);

  // Clean up function
  const cleanup = useCallback(() => {
    isProcessingRef.current = false;
    
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }

    if (analyserRef.current) {
      analyserRef.current.disconnect();
      analyserRef.current = null;
    }

    if (sourceRef.current) {
      sourceRef.current.disconnect();
      sourceRef.current = null;
    }

    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }

    if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }

    smootherRef.current.reset();
  }, []);

  // Start listening
  const startListening = useCallback(async () => {
    try {
      cleanup();

      // Request microphone access with settings optimized for pitch detection
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          channelCount: 1,
          echoCancellation: false, // Disable - can affect pitch
          noiseSuppression: false, // Disable - can affect harmonics
          autoGainControl: false,  // Disable - we handle levels ourselves
          sampleRate: { ideal: 48000 }, // Higher sample rate for better accuracy
        },
      });

      streamRef.current = stream;

      // Create audio context with default (native) sample rate
      const audioContext = new AudioContext();
      audioContextRef.current = audioContext;
      
      const actualSampleRate = audioContext.sampleRate;
      console.log('Audio sample rate:', actualSampleRate);

      // Create source from stream
      const source = audioContext.createMediaStreamSource(stream);
      sourceRef.current = source;

      // Use AnalyserNode for getting time-domain data
      const analyser = audioContext.createAnalyser();
      analyser.fftSize = bufferSize * 2; // fftSize must be power of 2
      analyserRef.current = analyser;
      
      source.connect(analyser);
      
      // Buffer for time-domain data
      const dataArray = new Float32Array(analyser.fftSize);
      
      isProcessingRef.current = true;

      // Calculate RMS (Root Mean Square) for volume level
      const calculateRMS = (buffer: Float32Array): number => {
        let sum = 0;
        for (let i = 0; i < buffer.length; i++) {
          sum += buffer[i] * buffer[i];
        }
        return Math.sqrt(sum / buffer.length);
      };

      // Process audio in animation frame for smooth UI updates
      const processAudio = () => {
        if (!isProcessingRef.current || !analyserRef.current) return;
        
        // Get time-domain data
        analyserRef.current.getFloatTimeDomainData(dataArray);
        
        // Calculate RMS for noise gate
        const rms = calculateRMS(dataArray);
        const now = Date.now();
        
        // Noise gate logic
        if (rms > NOISE_GATE_THRESHOLD) {
          lastSoundTimeRef.current = now;
          if (isSilentRef.current) {
            isSilentRef.current = false;
            setState(prev => ({ ...prev, isSilent: false }));
          }
        } else if (now - lastSoundTimeRef.current > SILENCE_DURATION_MS) {
          if (!isSilentRef.current) {
            isSilentRef.current = true;
            setState(prev => ({ ...prev, isSilent: true }));
            // Clear pitch display on silence
            smootherRef.current.reset();
            if (onPitch) {
              onPitch({ frequency: 0, confidence: 0, timestamp: Date.now() });
            }
          }
        }
        
        // Only process pitch when not silent
        if (!isSilentRef.current) {
          // Run pitch detection with actual sample rate
          const result = detectPitch(dataArray, actualSampleRate);
          
          if (result.frequency > 0 && result.confidence > 0.6) {
            // Smooth the pitch with confidence weighting
            const smoothedFrequency = smootherRef.current.smooth(result.frequency, result.confidence);
            if (onPitch) {
              onPitch({
                ...result,
                frequency: smoothedFrequency,
              });
            }
          } else if (result.confidence < 0.4) {
            // Clear on noise
            smootherRef.current.smooth(-1, 0);
            if (onPitch) {
              onPitch(result);
            }
          }
        }
        
        animationFrameRef.current = requestAnimationFrame(processAudio);
      };
      
      animationFrameRef.current = requestAnimationFrame(processAudio);

      // Reset silence detection
      lastSoundTimeRef.current = Date.now();
      isSilentRef.current = true;

      setState({
        isListening: true,
        isSilent: true,
        error: null,
        hasPermission: true,
        actualSampleRate,
      });
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      
      let userFriendlyError = 'Failed to access microphone';
      if (errorMessage.includes('NotAllowedError') || errorMessage.includes('Permission denied')) {
        userFriendlyError = 'Microphone permission denied. Please allow access to continue.';
      } else if (errorMessage.includes('NotFoundError')) {
        userFriendlyError = 'No microphone found. Please connect a microphone.';
      }

      setState(prev => ({
        ...prev,
        isListening: false,
        error: userFriendlyError,
        hasPermission: false,
      }));

      console.error('Audio capture error:', err);
    }
  }, [bufferSize, onPitch, cleanup]);

  // Stop listening
  const stopListening = useCallback(() => {
    cleanup();
    setState(prev => ({
      ...prev,
      isListening: false,
    }));
  }, [cleanup]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      cleanup();
    };
  }, [cleanup]);

  return {
    ...state,
    startListening,
    stopListening,
  };
}
