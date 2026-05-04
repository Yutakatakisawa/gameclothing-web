import { SIMPLE_BANKS, type BankId } from './constants';
import type { ActiveVoice, AudioEngine, ModName, PlayOptions } from './types';

export function makeNoise(ctx: AudioContext, duration: number): AudioBuffer {
  const len = Math.max(64, Math.floor(ctx.sampleRate * duration));
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  return buf;
}

export function makeDistCurve(amount: number): Float32Array<ArrayBuffer> {
  const n = 4096;
  const c = new Float32Array(new ArrayBuffer(n * 4));
  const k = amount;
  for (let i = 0; i < n; i++) {
    const x = (i * 2) / n - 1;
    c[i] = ((3 + k) * x * 20 * (Math.PI / 180)) / (Math.PI + k * Math.abs(x));
  }
  return c;
}

export function initAudio(): AudioEngine {
  const AC =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  const ctx = new AC();

  const masterFilter = ctx.createBiquadFilter();
  masterFilter.type = 'lowpass';
  masterFilter.frequency.value = 20000;
  const masterGain = ctx.createGain();
  masterGain.gain.value = 0.7;
  masterFilter.connect(masterGain).connect(ctx.destination);

  // 出力音声の解析用 AnalyserNode（masterGain から side-chain として観測のみ）
  // fftSize=256 → 128 bins, 44.1kHz サンプル時 1 bin ≈ 172Hz、bins 0-2 で 0〜516Hz（キックの主帯域）をカバー
  const analyser = ctx.createAnalyser();
  analyser.fftSize = 256;
  analyser.smoothingTimeConstant = 0.4;
  masterGain.connect(analyser);

  const fxBus = ctx.createGain();
  fxBus.connect(masterFilter);

  const delay = ctx.createDelay(2.0);
  delay.delayTime.value = 0.28;
  const dfb = ctx.createGain();
  dfb.gain.value = 0.42;
  delay.connect(dfb).connect(delay);
  const delayWet = ctx.createGain();
  delayWet.gain.value = 0;
  fxBus.connect(delay);
  delay.connect(delayWet).connect(masterFilter);

  const reverb = ctx.createConvolver();
  const irLen = ctx.sampleRate * 1.6;
  const ir = ctx.createBuffer(2, irLen, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = ir.getChannelData(ch);
    for (let i = 0; i < irLen; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / irLen, 2.5);
  }
  reverb.buffer = ir;
  const reverbWet = ctx.createGain();
  reverbWet.gain.value = 0;
  fxBus.connect(reverb).connect(reverbWet).connect(masterFilter);

  const drive = ctx.createWaveShaper();
  drive.curve = makeDistCurve(40);
  drive.oversample = '4x';
  const driveWet = ctx.createGain();
  driveWet.gain.value = 0;
  fxBus.connect(drive).connect(driveWet).connect(masterFilter);

  const lofiF = ctx.createBiquadFilter();
  lofiF.type = 'lowpass';
  lofiF.frequency.value = 3500;
  const lofi = ctx.createWaveShaper();
  const cc = new Float32Array(new ArrayBuffer(256 * 4));
  for (let i = 0; i < 256; i++) {
    const x = (i / 256) * 2 - 1;
    cc[i] = Math.round(x * 8) / 8;
  }
  lofi.curve = cc;
  const lofiWet = ctx.createGain();
  lofiWet.gain.value = 0;
  fxBus.connect(lofiF).connect(lofi).connect(lofiWet).connect(masterFilter);

  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -28;
  comp.knee.value = 6;
  comp.ratio.value = 12;
  comp.attack.value = 0.005;
  comp.release.value = 0.1;
  const compWet = ctx.createGain();
  compWet.gain.value = 0;
  fxBus.connect(comp).connect(compWet).connect(masterFilter);

  const tDelay = ctx.createDelay(0.05);
  tDelay.delayTime.value = 0.004;
  const tLfo = ctx.createOscillator();
  tLfo.frequency.value = 4.5;
  const tLfoG = ctx.createGain();
  tLfoG.gain.value = 0.0006;
  tLfo.connect(tLfoG).connect(tDelay.delayTime);
  const tShape = ctx.createWaveShaper();
  tShape.curve = makeDistCurve(8);
  const tapeWet = ctx.createGain();
  tapeWet.gain.value = 0;
  fxBus.connect(tDelay).connect(tShape).connect(tapeWet).connect(masterFilter);
  tLfo.start();

  const wDelay = ctx.createDelay(0.05);
  wDelay.delayTime.value = 0.022;
  const wLfo = ctx.createOscillator();
  wLfo.frequency.value = 0.7;
  const wLfoG = ctx.createGain();
  wLfoG.gain.value = 0.005;
  wLfo.connect(wLfoG).connect(wDelay.delayTime);
  const wideWet = ctx.createGain();
  wideWet.gain.value = 0;
  fxBus.connect(wDelay).connect(wideWet).connect(masterFilter);
  wLfo.start();

  return {
    ctx,
    masterGain,
    masterFilter,
    fxBus,
    delayWet,
    reverbWet,
    driveWet,
    lofiWet,
    compWet,
    tapeWet,
    wideWet,
    analyser,
  };
}

// ============================================================
// DRUM SYNTHESIS
// ============================================================
export function synthDrum(
  ctx: AudioContext,
  fxBus: GainNode,
  type: string,
  pitchAdj = 0,
  durMul = 1,
): void {
  const c = ctx;
  const t = c.currentTime;
  const detune = pitchAdj;
  if (type === 'KICK') {
    const o = c.createOscillator();
    const g = c.createGain();
    o.frequency.setValueAtTime(150, t);
    o.frequency.exponentialRampToValueAtTime(40, t + 0.08 * durMul);
    try { o.detune.value = detune; } catch {}
    g.gain.setValueAtTime(0.5, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.4 * durMul);
    o.connect(g).connect(fxBus);
    o.start(t);
    o.stop(t + 0.4 * durMul + 0.05);
    const cs = c.createBufferSource();
    cs.buffer = makeNoise(c, 0.005);
    const cg = c.createGain();
    cg.gain.setValueAtTime(0.25, t);
    cg.gain.exponentialRampToValueAtTime(0.001, t + 0.008);
    cs.connect(cg).connect(fxBus);
    cs.start(t);
  } else if (type === 'SNARE') {
    const ns = c.createBufferSource();
    ns.buffer = makeNoise(c, 0.18 * durMul);
    const nf = c.createBiquadFilter();
    nf.type = 'highpass';
    nf.frequency.value = 1200;
    const ng = c.createGain();
    ng.gain.setValueAtTime(0.4, t);
    ng.gain.exponentialRampToValueAtTime(0.001, t + 0.15 * durMul);
    ns.connect(nf).connect(ng).connect(fxBus);
    ns.start(t);
    const o = c.createOscillator();
    const og = c.createGain();
    o.type = 'triangle';
    o.frequency.value = 200;
    try { o.detune.value = detune; } catch {}
    og.gain.setValueAtTime(0.25, t);
    og.gain.exponentialRampToValueAtTime(0.001, t + 0.08 * durMul);
    o.connect(og).connect(fxBus);
    o.start(t);
    o.stop(t + 0.1 * durMul);
  } else if (type === 'CLAP') {
    for (let i = 0; i < 3; i++) {
      const off = i * 0.012;
      const ns = c.createBufferSource();
      ns.buffer = makeNoise(c, 0.025);
      const nf = c.createBiquadFilter();
      nf.type = 'bandpass';
      nf.frequency.value = 1500;
      nf.Q.value = 1.4;
      const ng = c.createGain();
      ng.gain.setValueAtTime(0.32, t + off);
      ng.gain.exponentialRampToValueAtTime(0.001, t + off + 0.04);
      ns.connect(nf).connect(ng).connect(fxBus);
      ns.start(t + off);
    }
    const fs = c.createBufferSource();
    fs.buffer = makeNoise(c, 0.18);
    const ff = c.createBiquadFilter();
    ff.type = 'bandpass';
    ff.frequency.value = 1100;
    const fg = c.createGain();
    fg.gain.setValueAtTime(0.18, t + 0.04);
    fg.gain.exponentialRampToValueAtTime(0.001, t + 0.18 * durMul);
    fs.connect(ff).connect(fg).connect(fxBus);
    fs.start(t + 0.04);
  } else if (type === 'HAT' || type === 'OPEN') {
    const dur = type === 'HAT' ? 0.05 : 0.28;
    const ns = c.createBufferSource();
    ns.buffer = makeNoise(c, dur * durMul);
    const f = c.createBiquadFilter();
    f.type = 'highpass';
    f.frequency.value = 7000;
    const g = c.createGain();
    g.gain.setValueAtTime(0.28, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur * durMul);
    ns.connect(f).connect(g).connect(fxBus);
    ns.start(t);
  } else if (type === 'RIDE') {
    const ns = c.createBufferSource();
    ns.buffer = makeNoise(c, 0.6 * durMul);
    const f = c.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = 5000;
    f.Q.value = 0.5;
    const g = c.createGain();
    g.gain.setValueAtTime(0.22, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.55 * durMul);
    ns.connect(f).connect(g).connect(fxBus);
    ns.start(t);
  } else if (type === 'RIM') {
    const o = c.createOscillator();
    const og = c.createGain();
    o.type = 'square';
    o.frequency.value = 320;
    try { o.detune.value = detune; } catch {}
    og.gain.setValueAtTime(0.3, t);
    og.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
    o.connect(og).connect(fxBus);
    o.start(t);
    o.stop(t + 0.06);
  } else if (type === 'TOM') {
    const o = c.createOscillator();
    const g = c.createGain();
    o.frequency.setValueAtTime(180, t);
    o.frequency.exponentialRampToValueAtTime(80, t + 0.15 * durMul);
    try { o.detune.value = detune; } catch {}
    g.gain.setValueAtTime(0.4, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.4 * durMul);
    o.connect(g).connect(fxBus);
    o.start(t);
    o.stop(t + 0.4 * durMul + 0.05);
  } else if (type === 'PERC') {
    const car = c.createOscillator();
    const mod = c.createOscillator();
    const modGain = c.createGain();
    car.frequency.value = 800;
    mod.frequency.value = 1400;
    modGain.gain.value = 600;
    try { car.detune.value = detune; } catch {}
    mod.connect(modGain).connect(car.frequency);
    const g = c.createGain();
    g.gain.setValueAtTime(0.3, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.25 * durMul);
    car.connect(g).connect(fxBus);
    car.start(t);
    mod.start(t);
    car.stop(t + 0.3 * durMul);
    mod.stop(t + 0.3 * durMul);
  } else if (type === 'CYM') {
    const ns = c.createBufferSource();
    ns.buffer = makeNoise(c, 1.0 * durMul);
    const f = c.createBiquadFilter();
    f.type = 'highpass';
    f.frequency.value = 5500;
    const g = c.createGain();
    g.gain.setValueAtTime(0.28, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.9 * durMul);
    ns.connect(f).connect(g).connect(fxBus);
    ns.start(t);
  } else if (type === '808') {
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = 'sine';
    o.frequency.value = 50;
    try { o.detune.value = detune; } catch {}
    g.gain.setValueAtTime(0.5, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.8 * durMul);
    o.connect(g).connect(fxBus);
    o.start(t);
    o.stop(t + 0.85 * durMul);
  } else if (type === 'FX') {
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(200, t);
    o.frequency.exponentialRampToValueAtTime(2000, t + 0.3 * durMul);
    try { o.detune.value = detune; } catch {}
    g.gain.setValueAtTime(0.18, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.32 * durMul);
    o.connect(g).connect(fxBus);
    o.start(t);
    o.stop(t + 0.35 * durMul);
  }
}

export function synthSimple(
  ctx: AudioContext,
  fxBus: GainNode,
  bank: BankId,
  padId: number,
  pitchAdj: number,
  durMul: number,
  options: PlayOptions = {},
): ActiveVoice | null {
  if (bank === 'A') return null;
  const cfg = SIMPLE_BANKS[bank];
  const c = ctx;
  const t = c.currentTime;
  const f = cfg.freqs[padId - 1];
  let src: AudioBufferSourceNode | OscillatorNode;
  let srcF: BiquadFilterNode;
  if (cfg.wave === 'noise') {
    const bs = c.createBufferSource();
    bs.buffer = makeNoise(c, cfg.dur * durMul);
    try { bs.detune.value = pitchAdj; } catch {}
    src = bs;
    srcF = c.createBiquadFilter();
    srcF.type = 'bandpass';
    srcF.frequency.value = f * 2;
    srcF.Q.value = 4;
  } else {
    const o = c.createOscillator();
    o.type = cfg.wave;
    o.frequency.value = f;
    try { o.detune.value = pitchAdj; } catch {}
    src = o;
    srcF = c.createBiquadFilter();
    srcF.type = 'lowpass';
    srcF.frequency.value = cfg.fc;
  }
  const env = c.createGain();
  if (options.loop) {
    env.gain.setValueAtTime(0.0001, t);
    env.gain.exponentialRampToValueAtTime(0.14, t + 0.02);
    src.connect(srcF).connect(env).connect(fxBus);
    src.start(t);
    return { source: src, env };
  }
  env.gain.setValueAtTime(0.0001, t);
  env.gain.exponentialRampToValueAtTime(0.18, t + 0.005);
  env.gain.exponentialRampToValueAtTime(0.0001, t + cfg.dur * durMul);
  src.connect(srcF).connect(env).connect(fxBus);
  src.start(t);
  src.stop(t + cfg.dur * durMul + 0.05);
  return null;
}

export function reverseBuffer(
  ctx: AudioContext,
  buf: AudioBuffer,
  cache: WeakMap<AudioBuffer, AudioBuffer>,
): AudioBuffer {
  const cached = cache.get(buf);
  if (cached) return cached;
  const newBuf = ctx.createBuffer(buf.numberOfChannels, buf.length, buf.sampleRate);
  for (let ch = 0; ch < buf.numberOfChannels; ch++) {
    const od = buf.getChannelData(ch);
    const nd = newBuf.getChannelData(ch);
    for (let i = 0; i < od.length; i++) nd[i] = od[od.length - 1 - i];
  }
  cache.set(buf, newBuf);
  return newBuf;
}

export function playCustomSample(
  ctx: AudioContext,
  fxBus: GainNode,
  buf: AudioBuffer,
  options: PlayOptions,
  mods: Record<ModName, boolean>,
  pitch: number,
  reversedCache: WeakMap<AudioBuffer, AudioBuffer>,
  activeSamples: Set<ActiveVoice>,
): ActiveVoice {
  const c = ctx;
  const t = c.currentTime;
  const useBuf = mods.rev ? reverseBuffer(c, buf, reversedCache) : buf;
  const src = c.createBufferSource();
  src.buffer = useBuf;
  src.loop = !!options.loop;
  src.playbackRate.value = mods.half ? 0.5 : 1.0;
  try { src.detune.value = (pitch - 0.5) * 2400; } catch {}
  const env = c.createGain();
  env.gain.value = 0.55;
  src.connect(env).connect(fxBus);
  src.start(t);
  const obj: ActiveVoice = { source: src, env };
  activeSamples.add(obj);
  src.onended = () => activeSamples.delete(obj);
  if (!options.loop) src.stop(t + useBuf.duration / src.playbackRate.value + 0.05);
  return obj;
}
