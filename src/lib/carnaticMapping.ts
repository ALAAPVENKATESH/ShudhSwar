/**
 * Carnatic Music Swara Mapping
 * 
 * In Carnatic music, the 12 semitones are mapped to swaras (notes).
 * The base pitch (Shruti or Tonic) is selected by the musician.
 * 
 * Frequency ratios use Just Intonation, which differs from Equal Temperament.
 * Carnatic music traditionally uses these ratio-based intervals.
 */

// Shruti names with their frequencies (based on A4 = 440Hz as reference)
export interface ShrutiOption {
  name: string;
  frequency: number;
}

export const SHRUTI_OPTIONS: ShrutiOption[] = [
  { name: 'C', frequency: 261.63 },
  { name: 'C#', frequency: 277.18 },
  { name: 'D', frequency: 293.66 },
  { name: 'D#', frequency: 311.13 },
  { name: 'E', frequency: 329.63 },
  { name: 'F', frequency: 349.23 },
  { name: 'F#', frequency: 369.99 },
  { name: 'G', frequency: 392.00 },
  { name: 'G#', frequency: 415.30 },
  { name: 'A', frequency: 440.00 },
  { name: 'A#', frequency: 466.16 },
  { name: 'B', frequency: 493.88 },
];

/**
 * Carnatic Swara definitions
 * 
 * The 7 swaras (Sa, Ri, Ga, Ma, Pa, Da, Ni) with their variants:
 * - Sa (Shadjam): Always 1:1 ratio - the tonic
 * - Ri (Rishabham): R1, R2, R3 - minor 2nd, major 2nd, augmented 2nd
 * - Ga (Gandharam): G1, G2, G3 - minor 3rd, major 3rd, augmented 3rd (G1=R2, G2=R3)
 * - Ma (Madhyamam): M1, M2 - perfect 4th, augmented 4th
 * - Pa (Panchamam): Always 3:2 ratio - perfect 5th
 * - Da (Dhaivatam): D1, D2, D3 - minor 6th, major 6th, augmented 6th
 * - Ni (Nishadam): N1, N2, N3 - minor 7th, major 7th, augmented 7th (N1=D2, N2=D3)
 * 
 * For simplicity in MVP, we use the 12 chromatic swaras
 */
export interface Swara {
  name: string;
  shortName: string;
  variantCode: string; // R1, R2, R3, G1, G2, G3, etc. - universal notation
  hindustaniName: string; // Hindustani equivalent name
  semitones: number; // Semitones from Shruti
  ratio: number; // Just intonation ratio (for display)
  color: string; // For UI visualization
}

export const SWARAS: Swara[] = [
  { name: 'Shadjam', shortName: 'Sa', variantCode: 'S', hindustaniName: 'Sa', semitones: 0, ratio: 1, color: 'primary' },
  { name: 'Shuddha Rishabham', shortName: 'Ri', variantCode: 'R1', hindustaniName: 'Komal Re', semitones: 1, ratio: 16/15, color: 'muted' },
  { name: 'Chatushruti Rishabham', shortName: 'Ri', variantCode: 'R2', hindustaniName: 'Shuddha Re', semitones: 2, ratio: 9/8, color: 'muted' },
  { name: 'Sadharana Gandharam', shortName: 'Ga', variantCode: 'G1', hindustaniName: 'Komal Ga', semitones: 3, ratio: 6/5, color: 'muted' },
  { name: 'Antara Gandharam', shortName: 'Ga', variantCode: 'G2', hindustaniName: 'Shuddha Ga', semitones: 4, ratio: 5/4, color: 'muted' },
  { name: 'Shuddha Madhyamam', shortName: 'Ma', variantCode: 'M1', hindustaniName: 'Shuddha Ma', semitones: 5, ratio: 4/3, color: 'accent' },
  { name: 'Prati Madhyamam', shortName: 'Ma', variantCode: 'M2', hindustaniName: 'Teevra Ma', semitones: 6, ratio: 45/32, color: 'accent' },
  { name: 'Panchamam', shortName: 'Pa', variantCode: 'P', hindustaniName: 'Pa', semitones: 7, ratio: 3/2, color: 'primary' },
  { name: 'Shuddha Dhaivatam', shortName: 'Da', variantCode: 'D1', hindustaniName: 'Komal Dha', semitones: 8, ratio: 8/5, color: 'muted' },
  { name: 'Chatushruti Dhaivatam', shortName: 'Da', variantCode: 'D2', hindustaniName: 'Shuddha Dha', semitones: 9, ratio: 5/3, color: 'muted' },
  { name: 'Kaisiki Nishadam', shortName: 'Ni', variantCode: 'N1', hindustaniName: 'Komal Ni', semitones: 10, ratio: 9/5, color: 'muted' },
  { name: 'Kakali Nishadam', shortName: 'Ni', variantCode: 'N2', hindustaniName: 'Shuddha Ni', semitones: 11, ratio: 15/8, color: 'muted' },
];

/**
 * Calculate cents deviation
 * 
 * Cents = 1200 * log2(f1 / f2)
 * 100 cents = 1 semitone
 * 
 * @param detected - Detected frequency
 * @param target - Target frequency
 * @returns Deviation in cents (positive = sharp, negative = flat)
 */
export function calculateCents(detected: number, target: number): number {
  if (detected <= 0 || target <= 0) return 0;
  return 1200 * Math.log2(detected / target);
}

export interface SwaraMatch {
  swara: Swara;
  targetFrequency: number;
  cents: number; // Deviation in cents
  octave: number; // Which octave (0 = base, -1 = lower, 1 = higher)
}

/**
 * Map a detected frequency to the nearest Carnatic swara
 * 
 * Algorithm:
 * 1. Calculate semitones from shruti (using log2)
 * 2. Handle octaves (0-11 semitones per octave)
 * 3. Find nearest swara
 * 4. Calculate cents deviation
 * 
 * @param frequency - Detected frequency in Hz
 * @param shrutiFrequency - Base shruti frequency in Hz
 * @returns Matched swara with deviation information
 */
export function mapToSwara(frequency: number, shrutiFrequency: number): SwaraMatch | null {
  if (frequency <= 0 || shrutiFrequency <= 0) {
    return null;
  }
  
  // Calculate semitones from shruti using equal temperament formula
  // semitones = 12 * log2(f / shruti)
  const totalSemitones = 12 * Math.log2(frequency / shrutiFrequency);
  
  // Calculate octave and position within octave
  // octave = floor(semitones / 12)
  const octave = Math.floor(totalSemitones / 12);
  
  // Position within octave (0-11.99...)
  let semitonesInOctave = totalSemitones - (octave * 12);
  
  // Handle negative values (frequencies below shruti)
  if (semitonesInOctave < 0) {
    semitonesInOctave += 12;
  }
  
  // Find nearest swara
  const roundedSemitones = Math.round(semitonesInOctave) % 12;
  const swara = SWARAS[roundedSemitones];
  
  // Calculate target frequency for this swara in the detected octave
  const targetFrequency = shrutiFrequency * Math.pow(2, octave + swara.semitones / 12);
  
  // Calculate cents deviation
  const cents = calculateCents(frequency, targetFrequency);
  
  return {
    swara,
    targetFrequency,
    cents,
    octave,
  };
}

/**
 * Get swara display info based on cents deviation
 * Uses musical, respectful language instead of harsh terms
 */
export function getDeviationStatus(cents: number): {
  status: 'perfect' | 'settling' | 'drifting';
  label: string;
  showCents: boolean;
} {
  const absCents = Math.abs(cents);
  const direction = cents < 0 ? 'flat' : 'sharp';
  const roundedCents = Math.round(cents);
  const centsDisplay = `${roundedCents > 0 ? '+' : ''}${roundedCents}¢`;
  
  if (absCents <= 3) {
    // Perfect - no need to show cents
    return { status: 'perfect', label: 'holding', showCents: false };
  } else if (absCents <= 8) {
    // Almost perfect - gentle nudge
    return { 
      status: 'perfect', 
      label: `almost there`, 
      showCents: true 
    };
  } else if (absCents <= 15) {
    // Settling - slight adjustment needed
    return { 
      status: 'settling', 
      label: `slightly ${direction}`, 
      showCents: true 
    };
  } else if (absCents <= 30) {
    // Drifting - noticeable deviation
    return { 
      status: 'drifting', 
      label: `drifting ${direction}`, 
      showCents: true 
    };
  } else {
    // Significant drift
    return { 
      status: 'drifting', 
      label: `settling...`, 
      showCents: true 
    };
  }
}
