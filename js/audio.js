// Procedural Web Audio API sound effects engine — v2.0 (guns, flame, tesla, thunder, boss, ping)
class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.noiseBuffer = null;
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.noiseBuffer = this._createNoiseBuffer(1.6);
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  _createNoiseBuffer(duration) {
    const sampleRate = this.ctx.sampleRate;
    const length = Math.floor(sampleRate * duration);
    const buffer = this.ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  _playNoise(duration, filterFreq, filterType, gainVal, decay = 1) {
    if (this.muted || !this.ctx || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.setValueAtTime(filterFreq, now);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration * decay);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    src.start(now);
    src.stop(now + duration);
  }

  _playTone(freqStart, freqEnd, duration, type = 'sine', gainVal = 0.2) {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);
    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  shoot(weaponId) {
    this.init();
    if (this.muted || !this.ctx) return;
    if (weaponId === 'pistol') {
      this._playNoise(0.11, 1600, 'bandpass', 0.24);
      this._playTone(210, 55, 0.08, 'triangle', 0.22);
    } else if (weaponId === 'shotgun') {
      this._playNoise(0.28, 750, 'lowpass', 0.42);
      this._playTone(135, 34, 0.22, 'sawtooth', 0.34);
    } else if (weaponId === 'rifle') {
      this._playNoise(0.09, 2100, 'bandpass', 0.22);
      this._playTone(250, 75, 0.065, 'square', 0.14);
    } else if (weaponId === 'sniper') {
      this._playNoise(0.32, 1200, 'bandpass', 0.4);
      this._playTone(340, 42, 0.26, 'sawtooth', 0.3);
    } else if (weaponId === 'flamethrower') {
      this._playNoise(0.11, 620, 'bandpass', 0.18);
      this._playTone(140, 90, 0.08, 'sawtooth', 0.07);
    } else if (weaponId === 'tesla') {
      this._playTone(1250, 280, 0.14, 'sawtooth', 0.18);
      this._playTone(840, 1620, 0.1, 'square', 0.12);
      this._playNoise(0.12, 3200, 'highpass', 0.18);
    } else if (weaponId === 'turret') {
      this._playNoise(0.06, 2600, 'highpass', 0.11);
      this._playTone(360, 120, 0.055, 'square', 0.08);
    }
  }

  emptyClick() {
    this.init();
    this._playTone(900, 620, 0.035, 'square', 0.09);
  }

  reload() {
    this.init();
    if (this.muted || !this.ctx) return;
    this._playTone(420, 680, 0.07, 'triangle', 0.12);
    setTimeout(() => this._playTone(720, 520, 0.08, 'square', 0.1), 160);
  }

  melee() {
    this.init();
    this._playNoise(0.14, 1400, 'bandpass', 0.2);
    this._playTone(320, 95, 0.11, 'sine', 0.15);
  }

  hit(crit = false) {
    this.init();
    if (crit) this._playTone(780, 1250, 0.07, 'triangle', 0.14);
    this._playNoise(0.055, 950, 'lowpass', 0.14);
  }

  zombieDie(isBrute = false) {
    this.init();
    this._playTone(isBrute ? 110 : 175, 42, isBrute ? 0.35 : 0.2, 'sawtooth', isBrute ? 0.22 : 0.13);
  }

  bossRoar() {
    this.init();
    this._playTone(92, 36, 0.85, 'sawtooth', 0.38);
    this._playNoise(0.75, 380, 'lowpass', 0.32);
    setTimeout(() => this._playTone(75, 30, 0.65, 'sawtooth', 0.3), 180);
  }

  spit() {
    this.init();
    this._playTone(540, 210, 0.13, 'sine', 0.13);
    this._playNoise(0.09, 1900, 'bandpass', 0.12);
  }

  molotovBreak() {
    this.init();
    this._playNoise(0.22, 3400, 'highpass', 0.28);
    this._playNoise(0.42, 650, 'lowpass', 0.34);
    this._playTone(180, 65, 0.28, 'sawtooth', 0.16);
  }

  minePlace() {
    this.init();
    this._playTone(620, 980, 0.08, 'square', 0.13);
  }

  shockwave() {
    this.init();
    this._playTone(960, 110, 0.42, 'sawtooth', 0.26);
    this._playTone(440, 1480, 0.25, 'square', 0.16);
    this._playNoise(0.35, 2400, 'highpass', 0.26);
  }

  thunder() {
    this.init();
    this._playNoise(1.35, 190, 'lowpass', 0.34);
    this._playTone(72, 24, 1.1, 'triangle', 0.22);
  }

  ping() {
    this.init();
    this._playTone(980, 1420, 0.1, 'sine', 0.14);
    setTimeout(() => this._playTone(1420, 1680, 0.12, 'sine', 0.11), 85);
  }

  combo() {
    this.init();
    this._playTone(520, 880, 0.12, 'triangle', 0.14);
    setTimeout(() => this._playTone(880, 1320, 0.16, 'triangle', 0.14), 90);
  }

  playerHurt() {
    this.init();
    this._playTone(170, 65, 0.22, 'sawtooth', 0.28);
    this._playNoise(0.16, 520, 'lowpass', 0.24);
  }

  woodCrack() {
    this.init();
    this._playNoise(0.14, 900, 'bandpass', 0.24);
    this._playTone(140, 55, 0.11, 'square', 0.14);
  }

  repair() {
    this.init();
    this._playTone(280, 110, 0.07, 'triangle', 0.22);
    this._playNoise(0.06, 2200, 'highpass', 0.14);
    setTimeout(() => this._playTone(540, 760, 0.08, 'sine', 0.12), 75);
  }

  explosion() {
    this.init();
    this._playNoise(0.65, 340, 'lowpass', 0.55);
    this._playTone(95, 22, 0.55, 'sawtooth', 0.42);
  }

  dash() {
    this.init();
    this._playNoise(0.16, 1800, 'bandpass', 0.18);
    this._playTone(240, 520, 0.12, 'sine', 0.1);
  }

  pickup() {
    this.init();
    this._playTone(580, 920, 0.11, 'sine', 0.15);
    setTimeout(() => this._playTone(880, 1320, 0.12, 'sine', 0.12), 70);
  }

  buy() {
    this.init();
    this._playTone(520, 780, 0.08, 'triangle', 0.16);
    setTimeout(() => this._playTone(780, 1170, 0.13, 'triangle', 0.16), 85);
  }

  waveStart() {
    this.init();
    this._playTone(130, 110, 0.55, 'sawtooth', 0.22);
    setTimeout(() => this._playTone(165, 145, 0.65, 'sawtooth', 0.2), 220);
  }

  waveClear() {
    this.init();
    this._playTone(392, 440, 0.16, 'triangle', 0.16);
    setTimeout(() => this._playTone(523, 587, 0.2, 'triangle', 0.16), 140);
    setTimeout(() => this._playTone(659, 784, 0.32, 'triangle', 0.18), 280);
  }

  ability() {
    this.init();
    this._playTone(360, 720, 0.14, 'triangle', 0.18);
    setTimeout(() => this._playTone(540, 1080, 0.18, 'sine', 0.16), 70);
  }

  crateDrop() {
    this.init();
    this._playTone(760, 260, 0.36, 'sine', 0.14);
    setTimeout(() => this._playNoise(0.22, 420, 'lowpass', 0.28), 320);
  }

  crateOpen() {
    this.init();
    this._playTone(480, 720, 0.08, 'square', 0.12);
    setTimeout(() => this._playTone(660, 990, 0.14, 'triangle', 0.18), 90);
    setTimeout(() => this._playTone(990, 1320, 0.18, 'sine', 0.16), 190);
  }

  achievement() {
    this.init();
    this._playTone(523, 587, 0.12, 'triangle', 0.15);
    setTimeout(() => this._playTone(659, 784, 0.14, 'triangle', 0.16), 110);
    setTimeout(() => this._playTone(1046, 1174, 0.28, 'sine', 0.18), 230);
  }
}

window.SFX = new SoundEngine();
