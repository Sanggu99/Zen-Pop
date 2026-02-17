class AudioService {
  private context: AudioContext | null = null;
  private masterGain: GainNode | null = null;

  constructor() {
    // Lazy initialization handled in init()
  }

  public init() {
    if (!this.context) {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      this.context = new AudioContextClass();
      this.masterGain = this.context.createGain();
      this.masterGain.gain.value = 0.3; // Initial volume
      this.masterGain.connect(this.context.destination);
    }
    if (this.context.state === 'suspended') {
      this.context.resume();
    }
  }

  public playPop(pitchModulation: number = 1.0) {
    if (!this.context || !this.masterGain) return;

    const t = this.context.currentTime;
    const osc = this.context.createOscillator();
    const gain = this.context.createGain();

    osc.connect(gain);
    gain.connect(this.masterGain);

    // "Pyok" sound synthesis: Triangle wave for a "chiptune/cute" squeak feel
    osc.type = 'triangle';
    
    // Higher base frequency (800-1000Hz) for the "Pyok" start
    const frequency = (800 + Math.random() * 200) * pitchModulation;
    
    osc.frequency.setValueAtTime(frequency, t);
    // Very fast drop to create the "squeak" transient
    osc.frequency.exponentialRampToValueAtTime(frequency * 0.1, t + 0.08);

    // Envelope: Instant attack, very short decay
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(1, t + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.01, t + 0.1);

    osc.start(t);
    osc.stop(t + 0.1);
  }

  public playGoldenChime() {
    if (!this.context || !this.masterGain) return;
    const t = this.context.currentTime;

    const freqs = [523.25, 659.25, 783.99, 1046.50]; // C Major chord
    freqs.forEach((f, i) => {
      const osc = this.context!.createOscillator();
      const gain = this.context!.createGain();
      
      osc.type = 'sine'; // Keep sine for the chime to sound dreamy
      osc.frequency.setValueAtTime(f, t + i * 0.1);
      
      osc.connect(gain);
      gain.connect(this.masterGain!);
      
      gain.gain.setValueAtTime(0, t + i * 0.1);
      gain.gain.linearRampToValueAtTime(0.3, t + i * 0.1 + 0.1);
      gain.gain.exponentialRampToValueAtTime(0.01, t + i * 0.1 + 1.5);
      
      osc.start(t + i * 0.1);
      osc.stop(t + i * 0.1 + 1.5);
    });
  }
}

export const audioService = new AudioService();
