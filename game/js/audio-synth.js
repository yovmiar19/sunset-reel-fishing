// Every sound is synthesised with WebAudio: no audio files, no network.
export class LakeAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.ambientOn = false;
  }

  wake() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.5;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
    this.startAmbient();
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master) this.master.gain.value = this.muted ? 0 : 0.5;
    return this.muted;
  }

  tone(freq, dur, type = 'sine', vol = 0.2, slideTo = null, delay = 0) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(gain).connect(this.master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  noise(dur, vol = 0.2, filterFreq = 1200, delay = 0) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + delay;
    const len = Math.floor(this.ctx.sampleRate * dur);
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = filterFreq;
    const gain = this.ctx.createGain();
    gain.gain.value = vol;
    src.connect(filter).connect(gain).connect(this.master);
    src.start(t0);
  }

  castWhoosh() { this.noise(0.35, 0.25, 900); }
  splash(big = false) {
    this.noise(big ? 0.55 : 0.3, big ? 0.4 : 0.22, big ? 700 : 1100);
    this.tone(big ? 180 : 320, 0.25, 'sine', 0.12, 90);
  }
  nibble() { this.tone(660, 0.09, 'sine', 0.1, 440); }
  bitePlip() {
    this.tone(980, 0.12, 'sine', 0.28, 520);
    this.tone(1470, 0.16, 'sine', 0.2, 880, 0.07);
  }
  hookSet() { this.noise(0.15, 0.3, 2000); this.tone(240, 0.18, 'triangle', 0.25, 480); }
  reelClick() { this.tone(1900 + Math.random() * 500, 0.03, 'square', 0.045); }
  tensionCreak(level) { this.tone(90 + level * 1.6, 0.12, 'sawtooth', 0.05 + level * 0.0006); }
  lineSnap() { this.noise(0.2, 0.4, 3200); this.tone(1400, 0.3, 'sawtooth', 0.15, 200); }
  escape() { this.tone(520, 0.35, 'triangle', 0.18, 196); }
  catchJingle(rarity = 1) {
    const base = [523, 659, 784, 1047];
    base.forEach((f, i) => this.tone(f, 0.32, 'triangle', 0.22, null, i * 0.11));
    if (rarity >= 4) [1319, 1568].forEach((f, i) =>
      this.tone(f, 0.5, 'triangle', 0.22, null, 0.44 + i * 0.13));
  }
  coin() { this.tone(1568, 0.1, 'square', 0.08); this.tone(2093, 0.22, 'square', 0.08, null, 0.07); }
  buy() { this.coin(); this.tone(784, 0.25, 'triangle', 0.18, null, 0.12); }
  denied() { this.tone(220, 0.2, 'square', 0.12, 185); }
  questDone() { [784, 988, 1175].forEach((f, i) => this.tone(f, 0.3, 'triangle', 0.2, null, i * 0.1)); }
  birdChirp() {
    const f = 2400 + Math.random() * 1200;
    this.tone(f, 0.09, 'sine', 0.05, f * 1.3);
    this.tone(f * 1.1, 0.08, 'sine', 0.04, f * 0.9, 0.12);
  }

  startAmbient() {
    if (this.ambientOn || !this.ctx) return;
    this.ambientOn = true;
    // Gentle looping water: filtered noise with a slow breathing LFO.
    const len = this.ctx.sampleRate * 3;
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      last = last * 0.96 + (Math.random() * 2 - 1) * 0.04;
      data[i] = last * 2.4;
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 520;
    const gain = this.ctx.createGain();
    gain.gain.value = 0.16;
    const lfo = this.ctx.createOscillator();
    lfo.frequency.value = 0.14;
    const lfoGain = this.ctx.createGain();
    lfoGain.gain.value = 0.06;
    lfo.connect(lfoGain).connect(gain.gain);
    src.connect(filter).connect(gain).connect(this.master);
    src.start();
    lfo.start();
    setInterval(() => { if (!this.muted && Math.random() < 0.6) this.birdChirp(); }, 7000);
  }
}
