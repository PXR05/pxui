let audioCtx = null;
let noiseBuf = null;
let installed = false;
let lastValueMap = new WeakMap();

function getCtx() {
  if (typeof window === 'undefined') return null;
  const Ctor = window.AudioContext || window.webkitAudioContext;
  if (!Ctor) return null;
  if (!audioCtx) {
    try {
      audioCtx = new Ctor({ latencyHint: 'interactive' });
    } catch {
      try {
        audioCtx = new Ctor();
      } catch {
        return null;
      }
    }
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function getNoiseBuffer(ctx) {
  if (noiseBuf && noiseBuf.sampleRate === ctx.sampleRate) return noiseBuf;
  const len = Math.floor(ctx.sampleRate * 0.024);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) {
    const env = Math.exp(-i / (len * 0.22));
    data[i] = (Math.random() * 2 - 1) * env;
  }
  noiseBuf = buf;
  return buf;
}

export function isSoundEnabled() {
  if (typeof document === 'undefined') return false;
  const attr = document.documentElement.getAttribute('data-px-sound');
  if (attr === null || attr === 'off' || attr === 'false') return false;
  if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches && attr !== 'force') {
    return false;
  }
  return true;
}

export function setSoundEnabled(enabled) {
  if (typeof document === 'undefined') return;
  if (enabled) {
    document.documentElement.setAttribute('data-px-sound', 'on');
    getCtx();
  } else {
    document.documentElement.removeAttribute('data-px-sound');
  }
}

function synthClick({
  clickFreq = 2600,
  clickQ = 2.2,
  clickGain = 0.22,
  clickDur = 0.011,
  bodyFreq = 520,
  bodyEndFreq = 180,
  bodyGain = 0.14,
  bodyDur = 0.018,
  bodyType = 'triangle',
  delay = 0,
} = {}) {
  if (!isSoundEnabled()) return;
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime + delay;

  if (clickGain > 0) {
    const src = ctx.createBufferSource();
    src.buffer = getNoiseBuffer(ctx);
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(clickFreq, now);
    filter.Q.setValueAtTime(clickQ, now);
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(clickGain, now);
    nGain.gain.exponentialRampToValueAtTime(0.0001, now + clickDur);
    src.connect(filter);
    filter.connect(nGain);
    nGain.connect(ctx.destination);
    src.start(now);
    src.stop(now + clickDur + 0.004);
  }

  if (bodyGain > 0) {
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = bodyType;
    osc.frequency.setValueAtTime(bodyFreq, now);
    if (bodyEndFreq !== bodyFreq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, bodyEndFreq), now + bodyDur);
    }
    amp.gain.setValueAtTime(0.0001, now);
    amp.gain.linearRampToValueAtTime(bodyGain, now + 0.0012);
    amp.gain.exponentialRampToValueAtTime(0.0001, now + bodyDur);
    osc.connect(amp);
    amp.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + bodyDur + 0.004);
  }
}

export function playTick() {
  synthClick({
    clickFreq: 2800,
    clickQ: 2.0,
    clickGain: 0.24,
    clickDur: 0.01,
    bodyFreq: 640,
    bodyEndFreq: 220,
    bodyGain: 0.14,
    bodyDur: 0.016,
    bodyType: 'triangle',
  });
}

export function playToggle(on = true) {
  synthClick({
    clickFreq: on ? 3100 : 2100,
    clickQ: 2.4,
    clickGain: 0.24,
    clickDur: 0.011,
    bodyFreq: on ? 480 : 620,
    bodyEndFreq: on ? 860 : 280,
    bodyGain: 0.17,
    bodyDur: 0.024,
    bodyType: 'triangle',
  });
}

export function playStep(dir = 1) {
  synthClick({
    clickFreq: dir >= 0 ? 3400 : 2400,
    clickQ: 3.2,
    clickGain: 0.18,
    clickDur: 0.008,
    bodyFreq: dir >= 0 ? 780 : 540,
    bodyEndFreq: dir >= 0 ? 920 : 420,
    bodyGain: 0.1,
    bodyDur: 0.012,
    bodyType: 'sine',
  });
}

export function playOpen() {
  synthClick({
    clickFreq: 2400,
    clickQ: 1.8,
    clickGain: 0.16,
    clickDur: 0.012,
    bodyFreq: 380,
    bodyEndFreq: 720,
    bodyGain: 0.15,
    bodyDur: 0.032,
    bodyType: 'triangle',
  });
}

export function playClose() {
  synthClick({
    clickFreq: 1900,
    clickQ: 2.0,
    clickGain: 0.16,
    clickDur: 0.01,
    bodyFreq: 560,
    bodyEndFreq: 240,
    bodyGain: 0.14,
    bodyDur: 0.026,
    bodyType: 'triangle',
  });
}

export function playAlert() {
  synthClick({
    clickFreq: 1600,
    clickQ: 1.6,
    clickGain: 0.18,
    clickDur: 0.014,
    bodyFreq: 360,
    bodyEndFreq: 240,
    bodyGain: 0.18,
    bodyDur: 0.05,
    bodyType: 'sawtooth',
  });
}

const CLICK_SELECTOR =
  '.px-btn, .px-checkbox, .px-radio, .header-ctrl, .substrate-btn, .cfg-theme-btn, [role="tab"]';

export function installSoundLayer() {
  if (typeof document === 'undefined' || installed) return;
  installed = true;

  document.addEventListener('pointerdown', (e) => {
    if (!isSoundEnabled()) return;
    if (e.button !== 0) return;
    const el = e.target instanceof Element ? e.target : null;
    if (!el) return;
    if (el.closest('px-switch, px-toggle, px-knob, px-fader, px-xy-pad, px-led-matrix')) return;
    const target = el.closest(CLICK_SELECTOR);
    if (!target || target.hasAttribute('disabled') || target.getAttribute('aria-disabled') === 'true') return;
    playTick();
  }, { passive: true });

  document.addEventListener('keydown', (e) => {
    if (!isSoundEnabled()) return;
    if (e.repeat || (e.key !== 'Enter' && e.key !== ' ')) return;
    const el = e.target instanceof Element ? e.target : null;
    if (!el) return;
    if (el.closest('px-switch, px-toggle')) return;
    const target = el.closest(CLICK_SELECTOR);
    if (!target || target.hasAttribute('disabled')) return;
    playTick();
  }, { passive: true });

  document.addEventListener('px-change', (e) => {
    if (!isSoundEnabled()) return;
    const el = e.target instanceof Element ? e.target : null;
    const tag = el?.tagName?.toLowerCase();
    if (tag === 'px-switch' || tag === 'px-toggle') {
      playToggle(Boolean(e.detail?.checked ?? e.detail?.pressed));
    } else if (tag === 'px-number-field' || tag === 'px-knob' || tag === 'px-fader') {
      const nextVal = Number(e.detail?.value ?? 0);
      const prevVal = lastValueMap.get(el);
      const dir = prevVal === undefined ? 1 : nextVal >= prevVal ? 1 : -1;
      lastValueMap.set(el, nextVal);
      playStep(dir);
    } else if (tag === 'px-led-matrix' || tag === 'px-xy-pad' || tag === 'px-select' || tag === 'px-combobox') {
      playTick();
    }
  });

  document.addEventListener('px-open', () => playOpen());
  document.addEventListener('px-close', () => playClose());
  document.addEventListener('px-select', () => playTick());
}
