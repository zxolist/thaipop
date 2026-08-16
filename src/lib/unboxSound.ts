// Lightweight Web Audio unbox sounds (no external files)
// JoyPop-style satisfying clicks, whooshes and rare chimes

let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!audioCtx) {
    const win = window as Window &
      typeof globalThis & {
        webkitAudioContext?: typeof AudioContext;
        AudioContext?: typeof AudioContext;
      };
    const Ctx = win.AudioContext || win.webkitAudioContext;
    if (Ctx) {
      audioCtx = new Ctx();
    }
  }
  return audioCtx;
}

function playTone(freq: number, duration: number, type: OscillatorType = "sine", volume = 0.3) {
  const ctx = getCtx();
  if (!ctx) return;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const filter = ctx.createBiquadFilter();

  osc.type = type;
  osc.frequency.value = freq;

  filter.type = "lowpass";
  filter.frequency.value = 2200;

  gain.gain.value = volume;

  const now = ctx.currentTime;

  // gentle envelope
  gain.gain.setValueAtTime(volume, now);
  gain.gain.linearRampToValueAtTime(0.0001, now + duration);

  const noise = ctx.createBufferSource();
  if (type === "square") {
    // add a tiny noise burst for "tear/foil" feel
    const buffer = ctx.createBuffer(1, ctx.sampleRate * duration, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    noise.buffer = buffer;
    const noiseGain = ctx.createGain();
    noiseGain.gain.value = 0.08;
    const noiseFilter = ctx.createBiquadFilter();
    noiseFilter.type = "bandpass";
    noiseFilter.frequency.value = 1800;
    noise.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(ctx.destination);
    noise.start(now);
    noise.stop(now + duration);
  }

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + duration);
}

export const unboxSound = {
  shake() {
    playTone(170, 0.16, "sine", 0.16);
    setTimeout(() => playTone(145, 0.12, "triangle", 0.12), 70);
    setTimeout(() => playTone(190, 0.1, "sine", 0.1), 150);
  },
  open() {
    playTone(400, 0.08, "sine", 0.22);
    setTimeout(() => playTone(620, 0.12, "square", 0.12), 50);
    setTimeout(() => playTone(280, 0.14, "triangle", 0.1), 90);
  },
  spinTick() {
    playTone(920 + Math.random() * 80, 0.028, "square", 0.07);
  },
  revealCommon() {
    playTone(700, 0.2, "sine", 0.2);
    setTimeout(() => playTone(840, 0.14, "triangle", 0.1), 50);
  },
  revealRare() {
    playTone(880, 0.16, "sine", 0.26);
    setTimeout(() => playTone(1100, 0.22, "sine", 0.18), 60);
    setTimeout(() => playTone(1320, 0.18, "triangle", 0.1), 130);
  },
  revealLegendary() {
    // Rising fanfare — weight + sparkle
    playTone(520, 0.18, "sine", 0.28);
    setTimeout(() => playTone(780, 0.16, "sine", 0.24), 70);
    setTimeout(() => playTone(1040, 0.22, "sine", 0.22), 140);
    setTimeout(() => playTone(1480, 0.4, "triangle", 0.16), 220);
    setTimeout(() => playTone(1760, 0.25, "sine", 0.1), 320);
  },
  foilTear() {
    playTone(980, 0.06, "square", 0.14);
    setTimeout(() => playTone(1320, 0.08, "square", 0.1), 35);
    setTimeout(() => playTone(760, 0.1, "triangle", 0.08), 70);
  },
};
