// Procedural Ambient Synthesizer using Web Audio API
// Runs entirely client-side, lightweight, and requires no external audio assets.

export type SoundStyle = 'zen_garden' | 'deep_space' | 'warm_solfeggio' | 'aura_gratitude';

export class AuraAudioSynth {
  private audioCtx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private filter: BiquadFilterNode | null = null;
  private lfo: OscillatorNode | null = null;
  private lfoGain: GainNode | null = null;
  private isPlaying: boolean = false;
  private schedulerId: any = null;
  private volume: number = 0.2; // 0 to 1
  private currentStyle: SoundStyle = 'zen_garden';
  private activeOscillators: { osc1: OscillatorNode; osc2: OscillatorNode; gain: GainNode }[] = [];

  // Frequencies for soothing scales
  private readonly SCALES: Record<SoundStyle, number[]> = {
    // C Major Pentatonic / Cmaj9 (uplifting, bright, minimalist)
    zen_garden: [130.81, 146.83, 164.81, 196.00, 220.00, 261.63, 293.66, 329.63, 392.00, 440.00],
    // F# / B Lydian (cosmic, expansive, mysterious)
    deep_space: [92.50, 110.00, 138.59, 146.83, 185.00, 220.00, 277.18, 293.66, 369.99, 440.00],
    // 528Hz Solfeggio / Ancient healing frequencies (deep, resonance-focused)
    warm_solfeggio: [132.00, 176.00, 198.00, 264.00, 352.00, 396.00, 528.00, 704.00, 792.00],
    // 528Hz & 432Hz Solfeggio harmonized (warm, rewarding post-checkout chord resolution)
    aura_gratitude: [108.00, 135.00, 162.00, 216.00, 270.00, 324.00, 432.00, 540.00, 648.00]
  };

  constructor() {
    // Delayed initialization until user interaction to comply with browser autoplay policies
  }

  public start(style: SoundStyle = 'zen_garden', vol: number = 0.2) {
    if (this.isPlaying) return;
    
    this.currentStyle = style;
    this.volume = vol;

    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContextClass) {
        console.warn('Web Audio API not supported in this browser.');
        return;
      }
      this.audioCtx = new AudioContextClass();
      
      // Master Gain Node
      this.masterGain = this.audioCtx.createGain();
      this.masterGain.gain.setValueAtTime(this.volume, this.audioCtx.currentTime);

      // Low Pass Filter for warmth (cuts high-frequency harshness)
      this.filter = this.audioCtx.createBiquadFilter();
      this.filter.type = 'lowpass';
      this.filter.frequency.setValueAtTime(350, this.audioCtx.currentTime);
      this.filter.Q.setValueAtTime(1.5, this.audioCtx.currentTime);

      // Create slow LFO to modulate filter cutoff (creates organic, shifting wind-like movement)
      this.lfo = this.audioCtx.createOscillator();
      this.lfo.type = 'sine';
      this.lfo.frequency.setValueAtTime(0.08, this.audioCtx.currentTime); // 12.5 seconds per cycle

      this.lfoGain = this.audioCtx.createGain();
      this.lfoGain.gain.setValueAtTime(120, this.audioCtx.currentTime); // sweep filter +- 120Hz

      // Connections
      this.lfo.connect(this.lfoGain);
      this.lfoGain.connect(this.filter.frequency); // Modulate filter frequency!
      
      this.filter.connect(this.masterGain);
      this.masterGain.connect(this.audioCtx.destination);

      // Start LFO
      this.lfo.start();

      this.isPlaying = true;

      // Instantly schedule first note, then start periodic scheduling
      this.playSootheChord();
      this.schedulerId = setInterval(() => {
        this.playSootheChord();
      }, 5000);

    } catch (e) {
      console.error('Failed to initialize AudioContext:', e);
    }
  }

  public setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.masterGain && this.audioCtx) {
      this.masterGain.gain.linearRampToValueAtTime(this.volume, this.audioCtx.currentTime + 0.2);
    }
  }

  public setStyle(style: SoundStyle) {
    this.currentStyle = style;
    if (this.isPlaying) {
      this.playSootheChord(); // Play immediately to shift the mood
    }
  }

  private playSootheChord() {
    if (!this.audioCtx || !this.filter || !this.isPlaying) return;

    const scale = this.SCALES[this.currentStyle];
    const now = this.audioCtx.currentTime;

    // Pick 2 harmonious notes to form a soft dyad/interval
    const note1Index = Math.floor(Math.random() * scale.length);
    let note2Index = Math.floor(Math.random() * scale.length);
    while (note2Index === note1Index && scale.length > 1) {
      note2Index = Math.floor(Math.random() * scale.length);
    }

    const freq1 = scale[note1Index];
    const freq2 = scale[note2Index];

    this.triggerNote(freq1, now, 5.0);
    // Slight offset on the second note for a nice harp/strum effect
    this.triggerNote(freq2, now + 0.4, 4.6);
  }

  private triggerNote(freq: number, startTime: number, duration: number) {
    if (!this.audioCtx || !this.filter || !this.isPlaying) return;

    // Triangle oscillator for a pure flute/bell sound
    const osc1 = this.audioCtx.createOscillator();
    osc1.type = 'triangle';
    osc1.frequency.setValueAtTime(freq, startTime);

    // Warm, detuned sawtooth oscillator for organic analog texture
    const osc2 = this.audioCtx.createOscillator();
    osc2.type = 'sawtooth';
    osc2.frequency.setValueAtTime(freq + (Math.random() * 0.4 - 0.2), startTime); // detune slightly

    const noteGain = this.audioCtx.createGain();
    
    // Smooth ADSR (Attack Decay Sustain Release) envelope
    noteGain.gain.setValueAtTime(0, startTime);
    // Slow Attack
    noteGain.gain.linearRampToValueAtTime(0.04, startTime + 2.2); // soft entry
    // Decay & Sustain
    noteGain.gain.setValueAtTime(0.04, startTime + duration - 2.5);
    // Slow Release
    noteGain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

    // Mix detuned oscillators
    const osc1Gain = this.audioCtx.createGain();
    osc1Gain.gain.setValueAtTime(0.7, startTime); // dominant triangle
    
    const osc2Gain = this.audioCtx.createGain();
    osc2Gain.gain.setValueAtTime(0.2, startTime); // very quiet sawtooth for texture

    osc1.connect(osc1Gain);
    osc2.connect(osc2Gain);

    osc1Gain.connect(noteGain);
    osc2Gain.connect(noteGain);

    noteGain.connect(this.filter);

    // Start & Stop triggers
    osc1.start(startTime);
    osc2.start(startTime);

    osc1.stop(startTime + duration);
    osc2.stop(startTime + duration);

    const activeObj = { osc1, osc2, gain: noteGain };
    this.activeOscillators.push(activeObj);

    // Cleanup resources after note finishes playing
    setTimeout(() => {
      try {
        osc1.disconnect();
        osc2.disconnect();
        osc1Gain.disconnect();
        osc2Gain.disconnect();
        noteGain.disconnect();
        this.activeOscillators = this.activeOscillators.filter(o => o !== activeObj);
      } catch (err) {
        // Safe to ignore if already stopped
      }
    }, (startTime - this.audioCtx.currentTime + duration + 1) * 1000);
  }

  public stop() {
    if (!this.isPlaying) return;

    clearInterval(this.schedulerId);
    this.schedulerId = null;

    if (this.lfo) {
      try { this.lfo.stop(); } catch {}
      this.lfo.disconnect();
    }
    if (this.lfoGain) this.lfoGain.disconnect();

    this.activeOscillators.forEach(o => {
      try { o.osc1.stop(); } catch {}
      try { o.osc2.stop(); } catch {}
      try { o.osc1.disconnect(); } catch {}
      try { o.osc2.disconnect(); } catch {}
      try { o.gain.disconnect(); } catch {}
    });
    this.activeOscillators = [];

    if (this.filter) this.filter.disconnect();
    if (this.masterGain) this.masterGain.disconnect();
    if (this.audioCtx) {
      this.audioCtx.close();
    }

    this.audioCtx = null;
    this.masterGain = null;
    this.filter = null;
    this.lfo = null;
    this.lfoGain = null;
    this.isPlaying = false;
  }

  public getIsPlaying(): boolean {
    return this.isPlaying;
  }

  public triggerGratitudeTransition() {
    if (!this.isPlaying) {
      // If not playing, let's start it in gratitude mode softly!
      this.start('aura_gratitude', 0.15);
      
      // Stop playing gratitude scale and shutdown after 30 seconds to be gentle
      setTimeout(() => {
        if (this.isPlaying && this.currentStyle === 'aura_gratitude') {
          this.stop();
        }
      }, 30000);
    } else {
      // If already playing, save current style, shift to gratitude, play immediate soothing chord, and revert after 30 seconds
      const previousStyle = this.currentStyle;
      this.setStyle('aura_gratitude');
      
      // Trigger a beautiful high-pitched chime immediately!
      const now = this.audioCtx!.currentTime;
      this.triggerNote(528, now, 6.0); // 528Hz Solfeggio bell
      this.triggerNote(1056, now + 0.15, 5.5); // octave chime
      
      setTimeout(() => {
        if (this.isPlaying && this.currentStyle === 'aura_gratitude') {
          this.setStyle(previousStyle);
        }
      }, 30000);
    }
  }
}

// Single persistent instance to share audio state throughout React
export const audioSynth = new AuraAudioSynth();
