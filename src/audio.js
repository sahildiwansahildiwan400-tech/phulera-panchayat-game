// Procedural Web Audio engine — zero external files, instant mobile playback after first tap
export class GameAudio {
  constructor() {
    this.ctx = null;
    this.enabled = true;
    this.master = null;
    this.engineOsc = null;
    this.engineGain = null;
    this.fanTimer = 0;
    this.stepTimer = 0;
    this.cricketTimer = 0;
  }

  unlock() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.enabled ? 0.55 : 0;
      this.master.connect(this.ctx.destination);
      this._initEngine();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  setEnabled(on) {
    this.enabled = on;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(on ? 0.55 : 0, this.ctx.currentTime, 0.04);
    }
  }

  _initEngine() {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();
    osc.type = 'sawtooth';
    osc2.type = 'triangle';
    osc.frequency.value = 54;
    osc2.frequency.value = 108;
    filter.type = 'lowpass';
    filter.frequency.value = 220;
    gain.gain.value = 0;
    osc.connect(filter);
    osc2.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    osc.start();
    osc2.start();
    this.engineOsc = osc;
    this.engineOsc2 = osc2;
    this.engineFilter = filter;
    this.engineGain = gain;
  }

  updateBikeEngine(riding, speedRatio = 0) {
    if (!this.ctx || !this.engineGain) return;
    const now = this.ctx.currentTime;
    const targetGain = riding && this.enabled ? 0.08 + speedRatio * 0.08 : 0;
    const baseFreq = 46 + speedRatio * 88;
    this.engineGain.gain.setTargetAtTime(targetGain, now, 0.06);
    this.engineOsc.frequency.setTargetAtTime(baseFreq, now, 0.05);
    this.engineOsc2.frequency.setTargetAtTime(baseFreq * 2.02, now, 0.05);
    this.engineFilter.frequency.setTargetAtTime(180 + speedRatio * 420, now, 0.06);
  }

  updateAmbience(dt, distToFan, isNight, isWalking, isSprinting) {
    if (!this.ctx || !this.enabled || this.ctx.state !== 'running') return;

    // Iconic squeaking pedestal fan ("chui-chui") when near Panchayat office!
    if (distToFan < 16) {
      this.fanTimer -= dt;
      if (this.fanTimer <= 0) {
        const vol = Math.max(0, 1 - distToFan / 16) * 0.055;
        this.playFanSqueak(vol);
        this.fanTimer = 1.45;
      }
    }

    // Soft footsteps
    if (isWalking) {
      this.stepTimer -= dt;
      if (this.stepTimer <= 0) {
        this.playFootstep();
        this.stepTimer = isSprinting ? 0.25 : 0.36;
      }
    } else {
      this.stepTimer = 0.08;
    }

    // Night crickets for Bhuta Ped mission
    if (isNight) {
      this.cricketTimer -= dt;
      if (this.cricketTimer <= 0) {
        this.playCricket();
        this.cricketTimer = 1.8 + Math.random() * 1.8;
      }
    }
  }

  playFanSqueak(volume = 0.05) {
    if (!this.ctx || !this.enabled) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1550, now);
    osc.frequency.exponentialRampToValueAtTime(2200, now + 0.09);
    osc.frequency.exponentialRampToValueAtTime(1400, now + 0.2);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(volume, now + 0.04);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
    osc.connect(g);
    g.connect(this.master);
    osc.start(now);
    osc.stop(now + 0.23);
  }

  playFootstep() {
    if (!this.ctx || !this.enabled) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(120 + Math.random() * 35, now);
    osc.frequency.exponentialRampToValueAtTime(52, now + 0.06);
    g.gain.setValueAtTime(0.07, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
    osc.connect(g);
    g.connect(this.master);
    osc.start(now);
    osc.stop(now + 0.07);
  }

  playHorn() {
    if (!this.ctx || !this.enabled) return;
    const now = this.ctx.currentTime;
    [0, 0.22].forEach((offset) => {
      const o1 = this.ctx.createOscillator();
      const o2 = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o1.type = 'sawtooth';
      o2.type = 'square';
      o1.frequency.setValueAtTime(420, now + offset);
      o2.frequency.setValueAtTime(525, now + offset);
      g.gain.setValueAtTime(0.001, now + offset);
      g.gain.linearRampToValueAtTime(0.11, now + offset + 0.015);
      g.gain.linearRampToValueAtTime(0.09, now + offset + 0.14);
      g.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.18);
      const filt = this.ctx.createBiquadFilter();
      filt.type = 'lowpass';
      filt.frequency.value = 1200;
      o1.connect(filt);
      o2.connect(filt);
      filt.connect(g);
      g.connect(this.master);
      o1.start(now + offset);
      o2.start(now + offset);
      o1.stop(now + offset + 0.19);
      o2.stop(now + offset + 0.19);
    });
  }

  playChatPing() {
    if (!this.ctx || !this.enabled) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, now);
    osc.frequency.setValueAtTime(1180, now + 0.06);
    g.gain.setValueAtTime(0.14, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    osc.connect(g);
    g.connect(this.master);
    osc.start(now);
    osc.stop(now + 0.23);
  }

  playPickup() {
    if (!this.ctx || !this.enabled) return;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((f, i) => {
      const now = this.ctx.currentTime + i * 0.07;
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = 'triangle';
      o.frequency.value = f;
      g.gain.setValueAtTime(0.18, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      o.connect(g);
      g.connect(this.master);
      o.start(now);
      o.stop(now + 0.25);
    });
  }

  playJump() {
    if (!this.ctx || !this.enabled) return;
    const now = this.ctx.currentTime;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(180, now);
    o.frequency.exponentialRampToValueAtTime(420, now + 0.14);
    g.gain.setValueAtTime(0.12, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    o.connect(g);
    g.connect(this.master);
    o.start(now);
    o.stop(now + 0.17);
  }

  playSpook() {
    if (!this.ctx || !this.enabled) return;
    const now = this.ctx.currentTime;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(160, now);
    o.frequency.exponentialRampToValueAtTime(72, now + 0.85);
    const f = this.ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = 340;
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.18, now + 0.1);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.9);
    o.connect(f);
    f.connect(g);
    g.connect(this.master);
    o.start(now);
    o.stop(now + 0.92);
  }

  playCricket() {
    if (!this.ctx || !this.enabled) return;
    const now = this.ctx.currentTime;
    for (let i = 0; i < 3; i++) {
      const t = now + i * 0.08;
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = 'sine';
      o.frequency.value = 3900 + Math.random() * 200;
      g.gain.setValueAtTime(0.015, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
      o.connect(g);
      g.connect(this.master);
      o.start(t);
      o.stop(t + 0.06);
    }
  }

  playVictory() {
    if (!this.ctx || !this.enabled) return;
    // Joyful village dholak-inspired celebration melody!
    const melody = [
      [523, 0], [659, 0.14], [784, 0.28], [659, 0.42],
      [784, 0.56], [880, 0.7], [1046, 0.86], [1046, 1.06],
      [988, 1.24], [880, 1.38], [1046, 1.54]
    ];
    melody.forEach(([f, delay]) => {
      const t = this.ctx.currentTime + delay;
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = 'triangle';
      o.frequency.value = f;
      g.gain.setValueAtTime(0.18, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
      o.connect(g);
      g.connect(this.master);
      o.start(t);
      o.stop(t + 0.24);
    });
    // Dholak bass thumps
    [0, 0.28, 0.56, 0.84, 1.12, 1.4].forEach((delay) => {
      const t = this.ctx.currentTime + delay;
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(135, t);
      o.frequency.exponentialRampToValueAtTime(56, t + 0.16);
      g.gain.setValueAtTime(0.28, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
      o.connect(g);
      g.connect(this.master);
      o.start(t);
      o.stop(t + 0.2);
    });
  }

  playFail() {
    if (!this.ctx || !this.enabled) return;
    [320, 260, 195].forEach((f, i) => {
      const t = this.ctx.currentTime + i * 0.18;
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = 'sawtooth';
      o.frequency.value = f;
      const fl = this.ctx.createBiquadFilter();
      fl.type = 'lowpass';
      fl.frequency.value = 600;
      g.gain.setValueAtTime(0.14, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
      o.connect(fl);
      fl.connect(g);
      g.connect(this.master);
      o.start(t);
      o.stop(t + 0.26);
    });
  }

  playCrash(heavy = false) {
    if (!this.ctx || !this.enabled) return;
    const now = this.ctx.currentTime;
    // Low metallic thud
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(heavy ? 140 : 180, now);
    o.frequency.exponentialRampToValueAtTime(34, now + (heavy ? 0.34 : 0.22));
    const fl = this.ctx.createBiquadFilter();
    fl.type = 'lowpass';
    fl.frequency.value = heavy ? 520 : 680;
    g.gain.setValueAtTime(heavy ? 0.34 : 0.22, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + (heavy ? 0.38 : 0.24));
    o.connect(fl);
    fl.connect(g);
    g.connect(this.master);
    o.start(now);
    o.stop(now + 0.4);

    // Crisp noise crunch burst
    const bufLen = Math.floor(this.ctx.sampleRate * 0.18);
    const buf = this.ctx.createBuffer(1, bufLen, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufLen; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufLen);
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buf;
    const ng = this.ctx.createGain();
    ng.gain.setValueAtTime(heavy ? 0.26 : 0.16, now);
    ng.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    noise.connect(ng);
    ng.connect(this.master);
    noise.start(now);
  }
}
