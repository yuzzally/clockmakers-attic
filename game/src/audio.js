// The Clockmaker's Attic: every sound is synthesised with WebAudio.
// One job: small named sounds, no audio files, no network. The context is
// created lazily on the first user gesture, so browsers allow it.

export class SoundBox {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.muted = false;
  }

  // Build the context on demand; safe to call on every gesture.
  ensure() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return true;
    }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.5;
      this.master.connect(this.ctx.destination);
      return true;
    } catch {
      return false;
    }
  }

  setMuted(muted) {
    this.muted = muted;
    if (this.master) this.master.gain.value = muted ? 0 : 0.5;
  }

  // One short oscillator blip: frequency, length, wave shape, volume.
  blip(freq, dur, type, vol, slideTo) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(vol || 0.2, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  // UI click.
  click() {
    this.blip(720, 0.07, 'triangle', 0.16, 540);
  }

  // A clock tick, dry and wooden.
  tick() {
    this.blip(1900, 0.04, 'square', 0.07);
    this.blip(1200, 0.05, 'square', 0.05);
  }

  // The owl's hoot: two soft falling notes.
  hoot() {
    this.blip(420, 0.22, 'sine', 0.22, 300);
    setTimeout(() => this.blip(380, 0.3, 'sine', 0.2, 260), 240);
  }

  // A gear squeaking dry, then settling.
  squeak() {
    this.blip(900, 0.28, 'sawtooth', 0.05, 1500);
  }

  // Oil finding its way in: a soft gliss down.
  oilPour() {
    this.blip(500, 0.35, 'sine', 0.14, 180);
    setTimeout(() => this.blip(300, 0.25, 'sine', 0.1, 140), 180);
  }

  // A drawer sliding open.
  drawer() {
    this.blip(180, 0.3, 'triangle', 0.14, 320);
  }

  // The winding key turning: a ratchet of tiny clicks.
  wind() {
    for (let i = 0; i < 5; i += 1) {
      setTimeout(() => this.blip(1400 + i * 120, 0.05, 'square', 0.09), i * 90);
    }
  }

  // The clock striking three: three deep chimes.
  strike() {
    for (let i = 0; i < 3; i += 1) {
      setTimeout(() => {
        this.blip(523, 0.9, 'sine', 0.22);
        this.blip(784, 0.9, 'sine', 0.12);
      }, i * 650);
    }
  }

  // Dawn breaking: a slow rising major chord.
  dawn() {
    const notes = [262, 330, 392, 523];
    notes.forEach((f, i) => {
      setTimeout(() => this.blip(f, 1.6, 'sine', 0.12), i * 160);
    });
  }
}
