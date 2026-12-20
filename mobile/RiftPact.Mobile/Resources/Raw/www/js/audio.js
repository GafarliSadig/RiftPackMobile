// Web Audio API ilə prosedural səs effektləri (100% internetsiz)
class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.gemPitchStep = 0;
    this.lastGemTime = 0;
    this.grazePitchStep = 0;
    this.lastGrazeTime = 0;
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      try { if (AudioCtx) this.ctx = new AudioCtx(); } catch { this.muted = true; }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  playTone(freq, endFreq, duration, type = 'sine', volume = 0.11) {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }

    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.onended = () => { osc.disconnect(); gain.disconnect(); };
    osc.start(now);
    osc.stop(now + duration);
  }

  playClick() { this.playTone(540, 420, 0.045, 'triangle', 0.06); }

  playUnlock() {
    [523.25, 659.25, 783.99, 1046.5].forEach((n, i) => {
      setTimeout(() => this.playTone(n, n * 1.04, 0.18, 'triangle', 0.11), i * 55);
    });
  }

  playMissionClaim() {
    [659.25, 880, 1174.66].forEach((n, i) => {
      setTimeout(() => this.playTone(n, n * 1.05, 0.16, 'sine', 0.11), i * 55);
    });
  }

  playError() { this.playTone(190, 120, 0.14, 'sawtooth', 0.09); }

  playWeapon(weaponId, isRift = false) {
    if (weaponId === 'shotgun') {
      this.playTone(240, 55, 0.14, 'sawtooth', 0.10);
    } else if (weaponId === 'laser' || weaponId === 'railgun') {
      this.playTone(isRift ? 1480 : 1150, 280, 0.12, 'sine', 0.08);
    } else if (weaponId === 'missile') {
      this.playTone(360, 620, 0.15, 'triangle', 0.08);
    } else if (weaponId === 'nova') {
      this.playTone(460, 140, 0.18, 'triangle', 0.09);
    } else if (weaponId === 'arc') {
      this.playTone(980, 390, 0.09, 'sawtooth', 0.06);
    } else {
      const s = isRift ? 960 : 680;
      const e = isRift ? 280 : 180;
      this.playTone(s + Math.random() * 80, e, 0.08, 'triangle', 0.065);
    }
  }

  playHit(isCrit = false) {
    if (isCrit) this.playTone(1120, 420, 0.09, 'sawtooth', 0.085);
    else this.playTone(260, 90, 0.05, 'sine', 0.045);
  }

  playGraze() {
    const now = performance.now();
    if (now - this.lastGrazeTime < 450) {
      this.grazePitchStep = Math.min(this.grazePitchStep + 1, 10);
    } else {
      this.grazePitchStep = 0;
    }
    this.lastGrazeTime = now;
    const f = 920 * Math.pow(1.07, this.grazePitchStep);
    this.playTone(f, f * 1.35, 0.075, 'sine', 0.09);
  }

  playExplosion(big = false) {
    this.playTone(big ? 135 : 180, 26, big ? 0.48 : 0.2, 'sawtooth', big ? 0.22 : 0.105);
  }

  playCacheBreak() {
    [523.25, 783.99, 1046.5, 1318.5].forEach((n, i) => {
      setTimeout(() => this.playTone(n, n * 1.06, 0.2, 'sine', 0.12), i * 45);
    });
  }

  playGem() {
    const now = performance.now();
    if (now - this.lastGemTime < 350) {
      this.gemPitchStep = Math.min(this.gemPitchStep + 1, 14);
    } else {
      this.gemPitchStep = 0;
    }
    this.lastGemTime = now;
    const baseFreq = 440 * Math.pow(1.06, this.gemPitchStep);
    this.playTone(baseFreq, baseFreq * 1.25, 0.085, 'sine', 0.075);
  }

  playDash() { this.playTone(220, 740, 0.16, 'sine', 0.11); }

  playFever() {
    [392, 523.25, 659.25, 880].forEach((note, i) => {
      setTimeout(() => this.playTone(note, note * 1.04, 0.2, 'triangle', 0.09), i * 55);
    });
  }

  playRiftActivate() {
    this.playTone(420, 48, 0.42, 'sawtooth', 0.19);
    setTimeout(() => this.playTone(300, 1280, 0.36, 'triangle', 0.12), 110);
  }

  playEvolution() {
    [440, 554.37, 659.25, 880, 1108.73, 1318.5].forEach((n, i) => {
      setTimeout(() => this.playTone(n, n * 1.05, 0.32, 'triangle', 0.13), i * 65);
    });
  }

  playLevelUp() {
    [523.25, 659.25, 783.99, 1046.5].forEach((n, idx) => {
      setTimeout(() => this.playTone(n, n * 1.05, 0.22, 'triangle', 0.12), idx * 65);
    });
  }

  playStageClear() {
    [587.33, 739.99, 880, 1174.66].forEach((n, idx) => {
      setTimeout(() => this.playTone(n, n * 1.03, 0.24, 'triangle', 0.12), idx * 70);
    });
  }

  playBossWarn() {
    this.playTone(165, 110, 0.28, 'sawtooth', 0.15);
    setTimeout(() => this.playTone(165, 110, 0.32, 'sawtooth', 0.15), 260);
  }

  playDamage() { this.playTone(150, 45, 0.25, 'sawtooth', 0.2); }
}

window.SoundFX = new SoundEngine();