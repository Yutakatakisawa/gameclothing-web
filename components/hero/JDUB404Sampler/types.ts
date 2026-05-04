import type { BankId } from './constants';

export type FxName =
  | 'filter'
  | 'delay'
  | 'reverb'
  | 'drive'
  | 'lofi'
  | 'comp'
  | 'tape'
  | 'wide';

export type ModName = 'roll' | 'rev' | 'half';
export type KnobName = 'vol' | 'tone' | 'mix' | 'pitch';
export type ModeAction =
  | 'bank-prev'
  | 'bank-next'
  | 'load'
  | 'hold'
  | 'oneshot'
  | 'trigger'
  | 'stop'
  | 'tap'
  | 'start'
  | 'rec'
  | 'delete';

export interface ActiveVoice {
  source: AudioBufferSourceNode | OscillatorNode;
  env: GainNode;
}

export interface SimpleBankConfig {
  readonly wave: 'sawtooth' | 'triangle' | 'noise';
  readonly dur: number;
  readonly fc: number;
  readonly freqs: readonly number[];
}

export interface AudioEngine {
  ctx: AudioContext;
  masterGain: GainNode;
  masterFilter: BiquadFilterNode;
  fxBus: GainNode;
  delayWet: GainNode;
  reverbWet: GainNode;
  driveWet: GainNode;
  lofiWet: GainNode;
  compWet: GainNode;
  tapeWet: GainNode;
  wideWet: GainNode;
  // 出力音声の解析用（ロゴの脈動など視覚エフェクト向け、masterGain から side-chain で接続）
  analyser: AnalyserNode;
}

export interface SamplerState {
  bank: BankId;
  bpm: number;
  knobs: Record<KnobName, number>;
  fx: Record<FxName, boolean>;
  mods: Record<ModName, boolean>;
  holdMode: boolean;
  oneShotMode: boolean;
  heldPads: Set<number>;
  tapTimes: number[];
  demoTimer: ReturnType<typeof setInterval> | null;
  customSamples: Record<BankId, Map<number, AudioBuffer>>;
  customLabels: Record<BankId, Map<number, string>>;
  reversedCache: WeakMap<AudioBuffer, AudioBuffer>;
  recorder: MediaRecorder | null;
  recChunks: Blob[];
  isRecording: boolean;
}

export interface PlayOptions {
  loop?: boolean;
}
