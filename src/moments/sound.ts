/**
 * Procedural Web Audio synthesizer for tactile physical feedback.
 * Layers short bandpass noise bursts over resonant oscillators via a DynamicsCompressorNode.
 * Awaits async ctx.resume() so the very first user gesture fires cleanly without dropping audio.
 */
export class SoundEngine {
  private ctx: AudioContext | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private enabled = false;

  isEnabled(): boolean {
    return this.enabled;
  }

  setEnabled(next: boolean): void {
    this.enabled = next;
    if (next) {
      void this.ensureReady().then((ready) => {
        if (ready) this.playChime();
      });
    }
  }

  private async ensureReady(): Promise<boolean> {
    if (typeof window === 'undefined') return false;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return false;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.compressor = this.ctx.createDynamicsCompressor();
      this.compressor.threshold.setValueAtTime(-16, this.ctx.currentTime);
      this.compressor.knee.setValueAtTime(14, this.ctx.currentTime);
      this.compressor.ratio.setValueAtTime(4, this.ctx.currentTime);
      this.compressor.attack.setValueAtTime(0.002, this.ctx.currentTime);
      this.compressor.release.setValueAtTime(0.08, this.ctx.currentTime);
      this.compressor.connect(this.ctx.destination);

      const sampleRate = this.ctx.sampleRate;
      const len = Math.floor(sampleRate * 0.08);
      this.noiseBuffer = this.ctx.createBuffer(1, len, sampleRate);
      const data = this.noiseBuffer.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (sampleRate * 0.015));
      }
    }

    if (this.ctx.state === 'suspended') {
      try {
        await this.ctx.resume();
      } catch {
        return false;
      }
    }
    return this.ctx.state === 'running';
  }

  private playBurst(
    freq: number,
    endFreq: number,
    duration: number,
    noiseFreq: number,
    noiseGainVal: number,
    bodyGainVal: number,
    type: OscillatorType = 'sine',
    delaySec = 0
  ): void {
    if (!this.enabled) return;
    void this.ensureReady().then((ok) => {
      if (!ok || !this.ctx || !this.compressor) return;
      const t = this.ctx.currentTime + delaySec;

      const osc = this.ctx.createOscillator();
      const bodyGain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(Math.max(40, freq), t);
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), t + duration);

      bodyGain.gain.setValueAtTime(0.0001, t);
      bodyGain.gain.linearRampToValueAtTime(bodyGainVal, t + 0.004);
      bodyGain.gain.exponentialRampToValueAtTime(0.0001, t + duration);

      osc.connect(bodyGain);
      bodyGain.connect(this.compressor);
      osc.start(t);
      osc.stop(t + duration + 0.01);

      if (this.noiseBuffer && noiseGainVal > 0) {
        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(noiseFreq, t);
        filter.Q.setValueAtTime(2.6, t);

        const nGain = this.ctx.createGain();
        nGain.gain.setValueAtTime(noiseGainVal, t);
        nGain.gain.exponentialRampToValueAtTime(0.0001, t + Math.min(duration, 0.035));

        src.connect(filter);
        filter.connect(nGain);
        nGain.connect(this.compressor);
        src.start(t);
        src.stop(t + 0.045);
      }
    });
  }

  playTick(pitch = 1): void {
    this.playBurst(980 * pitch, 340 * pitch, 0.026, 2800 * pitch, 0.14, 0.08, 'triangle');
  }

  playSnap(up = true): void {
    const start = up ? 480 : 360;
    const end = up ? 760 : 210;
    this.playBurst(start, end, 0.045, 2200, 0.12, 0.11, 'triangle');
  }

  playSquash(intensity = 1): void {
    const amp = Math.min(1.4, Math.max(0.4, intensity));
    this.playBurst(185, 92, 0.075, 760, 0.07 * amp, 0.14 * amp, 'sine');
  }

  playTwang(velocity = 1): void {
    const base = 330 + Math.min(260, Math.abs(velocity) * 24);
    this.playBurst(base, base * 0.94, 0.14, 1800, 0.04, 0.11, 'triangle');
  }

  playBloop(freq = 320): void {
    this.playBurst(freq, freq * 1.48, 0.085, 1100, 0.03, 0.1, 'sine');
  }

  playChime(): void {
    this.playBurst(587.33, 587.33, 0.12, 2400, 0.02, 0.07, 'sine', 0);
    this.playBurst(880, 880, 0.16, 2800, 0.02, 0.08, 'sine', 0.055);
  }
}

export const sharedSoundEngine = new SoundEngine();
