'use client';

import { useEffect, useRef } from 'react';
import styles from './JDUB404Sampler.module.css';
import {
  BANK_CATS,
  BANK_IDS,
  BANK_LABELS,
  PAD_KEY_MAP,
  PRELOADED_SAMPLES,
  type BankId,
} from './constants';
import {
  initAudio,
  playCustomSample,
  synthDrum,
  synthSimple,
} from './audio-engine';
import { setSamplerAnalyser } from './audio-bus';
import type {
  ActiveVoice,
  AudioEngine,
  FxName,
  KnobName,
  ModName,
  ModeAction,
  SamplerState,
} from './types';

interface Props {
  /** 外側で --scale を強制したい場合に指定（ミニ表示で固定スケールを使うため） */
  scaleOverride?: number;
}

export default function JDUB404Sampler({ scaleOverride }: Props = {}) {
  const deviceRef = useRef<HTMLDivElement>(null);
  const scrBankRef = useRef<HTMLSpanElement>(null);
  const scrCatRef = useRef<HTMLSpanElement>(null);
  const scrInfoRef = useRef<HTMLSpanElement>(null);
  const scrBpmRef = useRef<HTMLSpanElement>(null);
  const scrTitleRef = useRef<HTMLDivElement>(null);
  const recDotRef = useRef<HTMLSpanElement>(null);
  const padGridRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const padRefs = useRef<Map<number, HTMLButtonElement>>(new Map());
  const knobRefs = useRef<Map<KnobName, HTMLDivElement>>(new Map());
  const fxBtnRefs = useRef<Map<FxName, HTMLButtonElement>>(new Map());
  const modeBtnRefs = useRef<Map<ModeAction, HTMLButtonElement>>(new Map());
  const sideBtnRefs = useRef<Map<ModName, HTMLButtonElement>>(new Map());
  const bankLedRefs = useRef<Map<BankId, HTMLDivElement>>(new Map());

  const stateRef = useRef<SamplerState>({
    bank: 'A',
    bpm: 92.5,
    knobs: { vol: 0.7, tone: 1.0, mix: 0.5, pitch: 0.5 },
    fx: {
      filter: false, delay: false, reverb: false, drive: false,
      lofi: false, comp: false, tape: false, wide: false,
    },
    mods: { roll: false, rev: false, half: false },
    holdMode: false,
    oneShotMode: false,
    heldPads: new Set<number>(),
    tapTimes: [],
    demoTimer: null,
    customSamples: {
      A: new Map<number, AudioBuffer>(),
      B: new Map<number, AudioBuffer>(),
      C: new Map<number, AudioBuffer>(),
      D: new Map<number, AudioBuffer>(),
    },
    customLabels: {
      A: new Map<number, string>(),
      B: new Map<number, string>(),
      C: new Map<number, string>(),
      D: new Map<number, string>(),
    },
    reversedCache: new WeakMap<AudioBuffer, AudioBuffer>(),
    recorder: null,
    recChunks: [],
    isRecording: false,
  });

  const engineRef = useRef<AudioEngine | null>(null);

  useEffect(() => {
    const state = stateRef.current;
    const activeLoops = new Map<number, ActiveVoice>();
    const activeSamples = new Set<ActiveVoice>();
    // Map<padId, ActiveVoice>：パッド再生中のサンプルを追跡し、再度押すと停止できるようにする
    const activePadSamples = new Map<number, ActiveVoice>();
    let lcdFlashTimer: ReturnType<typeof setTimeout> | null = null;
    // DELETE 二段階確認: 1 回目押下で待機 → 3 秒以内に 2 回目で実行
    let deletePending = false;
    let deletePendingTimer: ReturnType<typeof setTimeout> | null = null;

    function ensureCtx(): AudioContext | null {
      if (!engineRef.current) {
        engineRef.current = initAudio();
        // 解析器を audio-bus 経由で外部購読者（脈動ロゴなど）に公開
        setSamplerAnalyser(engineRef.current.analyser);
        loadPreloaded();
      }
      const eng = engineRef.current;
      if (eng.ctx.state === 'suspended') {
        void eng.ctx.resume();
      }
      return eng.ctx;
    }

    async function loadPreloaded() {
      const eng = engineRef.current;
      if (!eng) return;
      for (const [key, cfg] of Object.entries(PRELOADED_SAMPLES)) {
        const [bank, padIdStr] = key.split(':') as [BankId, string];
        const padId = parseInt(padIdStr, 10);
        try {
          const res = await fetch(cfg.url);
          const ab = await res.arrayBuffer();
          const buf = await eng.ctx.decodeAudioData(ab);
          state.customSamples[bank].set(padId, buf);
          if (cfg.label) state.customLabels[bank].set(padId, cfg.label.toUpperCase().slice(0, 8));
        } catch {
          console.warn('Preload failed:', cfg.url);
        }
      }
      refreshPadLabels();
    }

    function playPad(padId: number, options: { loop?: boolean } = {}): ActiveVoice | null {
      ensureCtx();
      const eng = engineRef.current;
      if (!eng) return null;
      const buf = state.customSamples[state.bank].get(padId);
      if (buf) {
        return playCustomSample(
          eng.ctx,
          eng.fxBus,
          buf,
          options,
          state.mods,
          state.knobs.pitch,
          state.reversedCache,
          activeSamples,
        );
      }
      const pitchAdj =
        (state.knobs.pitch - 0.5) * 2400 +
        (state.mods.half ? -1200 : 0) +
        (state.mods.rev ? -200 : 0);
      const durMul = state.mods.half ? 1.6 : 1.0;
      if (state.bank === 'A') {
        const drumType = BANK_LABELS.A[padId - 1];
        synthDrum(eng.ctx, eng.fxBus, drumType, pitchAdj, durMul);
        return null;
      }
      return synthSimple(eng.ctx, eng.fxBus, state.bank, padId, pitchAdj, durMul, options);
    }

    function cueStopAll() {
      const eng = engineRef.current;
      if (!eng) return;
      // Stop all active sample playbacks (loaded MP3s)
      activeSamples.forEach((obj) => {
        try {
          obj.env.gain.cancelScheduledValues(eng.ctx.currentTime);
          obj.env.gain.setTargetAtTime(0.0001, eng.ctx.currentTime, 0.04);
          setTimeout(() => { try { obj.source.stop(); } catch {} }, 200);
        } catch {}
      });
      activeSamples.clear();
      // Clear pad-tracking map and visual indicators
      activePadSamples.forEach((_, id) => {
        padRefs.current.get(id)?.classList.remove(styles.held);
      });
      activePadSamples.clear();
      // Release all hold loops
      Array.from(state.heldPads).forEach(stopHeld);
      // Stop demo sequencer
      if (state.demoTimer) {
        clearInterval(state.demoTimer);
        state.demoTimer = null;
        modeBtnRefs.current.get('start')?.classList.remove(styles.toggled);
      }
      flashLcd('■ ALL STOP');
    }

    function stopPadSample(id: number) {
      const obj = activePadSamples.get(id);
      const eng = engineRef.current;
      if (!obj || !eng) return;
      try {
        obj.env.gain.cancelScheduledValues(eng.ctx.currentTime);
        obj.env.gain.setTargetAtTime(0.0001, eng.ctx.currentTime, 0.04);
        setTimeout(() => { try { obj.source.stop(); } catch {} }, 200);
      } catch {}
      activePadSamples.delete(id);
      activeSamples.delete(obj);
      padRefs.current.get(id)?.classList.remove(styles.held);
    }

    function stopHeld(padId: number) {
      const eng = engineRef.current;
      const obj = activeLoops.get(padId);
      if (obj && obj.source && eng) {
        try {
          obj.env.gain.cancelScheduledValues(eng.ctx.currentTime);
          obj.env.gain.setTargetAtTime(0.0001, eng.ctx.currentTime, 0.04);
          setTimeout(() => { try { obj.source.stop(); } catch {} }, 200);
        } catch {}
        activeLoops.delete(padId);
      }
      state.heldPads.delete(padId);
      padRefs.current.get(padId)?.classList.remove(styles.held);
    }

    function trigger(id: number) {
      const padEl = padRefs.current.get(id);
      if (!padEl) return;
      padEl.classList.add(styles.active);
      setTimeout(() => padEl.classList.remove(styles.active), 180);
      // LCD のタイトル欄を「再生中の曲名」に更新（カスタム読み込みなら名前、未読込なら標準ラベル）
      setLcdTitle(getPadDisplayLabel(state.bank, id));
      if (state.holdMode) {
        if (state.heldPads.has(id)) {
          stopHeld(id);
        } else {
          ensureCtx();
          const obj = playPad(id, { loop: true });
          if (obj) activeLoops.set(id, obj);
          state.heldPads.add(id);
          padEl.classList.add(styles.held);
        }
        return;
      }
      // ONE-SHOT モードでは押すたびに新規発音（再押下で止めない）
      if (!state.oneShotMode && activePadSamples.has(id)) {
        stopPadSample(id);
        return;
      }
      if (state.mods.roll) {
        ensureCtx();
        for (let i = 0; i < 4; i++) setTimeout(() => playPad(id), i * 55);
        return;
      }
      try {
        const obj = playPad(id);
        // ロード済みサンプル（MP3 など）が返ったら、停止トグル用に追跡
        // ONE-SHOT モードでは追跡しない（連打で重ね打ちさせる）
        if (!state.oneShotMode && obj && state.customSamples[state.bank].has(id)) {
          activePadSamples.set(id, obj);
          padEl.classList.add(styles.held);
          const orig = obj.source.onended;
          obj.source.onended = function (this: AudioScheduledSourceNode, ev: Event) {
            activePadSamples.delete(id);
            padEl.classList.remove(styles.held);
            if (typeof orig === 'function') orig.call(this, ev);
          };
        }
      } catch (e) {
        console.error(e);
      }
    }

    function shortLabel(name: string): string {
      return name.replace(/\.[^.]+$/, '').replace(/[_-]/g, ' ').slice(0, 8).toUpperCase().trim();
    }

    async function loadAudioFile(file: File): Promise<AudioBuffer> {
      ensureCtx();
      const eng = engineRef.current;
      if (!eng) throw new Error('audio engine not ready');
      const ab = await file.arrayBuffer();
      return await eng.ctx.decodeAudioData(ab);
    }

    async function assignFileToPad(file: File, bank: BankId, padId: number) {
      try {
        const buf = await loadAudioFile(file);
        const label = shortLabel(file.name);
        state.customSamples[bank].set(padId, buf);
        state.customLabels[bank].set(padId, label);
        // DOM の更新は表示中のバンクの場合のみ
        if (bank === state.bank) {
          const padEl = padRefs.current.get(padId);
          if (padEl) {
            padEl.classList.add(styles['has-sample']);
            const labelEl = padEl.querySelector<HTMLSpanElement>(`.${styles['pad-label']}`);
            if (labelEl) labelEl.textContent = label;
          }
        }
        flashLcd(`LOADED → ${bank}-${String(padId).padStart(2, '0')}`);
        // 新たに読み込んだサンプルの曲名を LCD に表示
        setLcdTitle(label);
      } catch (e) {
        console.error(e);
        flashLcd('LOAD FAILED');
      }
    }

    function refreshPadLabels() {
      padRefs.current.forEach((padEl, id) => {
        const customLabel = state.customLabels[state.bank].get(id);
        const defaultLabel = BANK_LABELS[state.bank][id - 1];
        const labelEl = padEl.querySelector<HTMLSpanElement>(`.${styles['pad-label']}`);
        if (labelEl) labelEl.textContent = customLabel || defaultLabel;
        padEl.classList.toggle(styles['has-sample'], state.customSamples[state.bank].has(id));
      });
    }

    function switchBank(bankId: BankId) {
      if (!BANK_LABELS[bankId]) return;
      Array.from(state.heldPads).forEach(stopHeld);
      state.bank = bankId;
      if (deviceRef.current) deviceRef.current.dataset.bank = bankId;
      bankLedRefs.current.forEach((b, id) => {
        b.classList.toggle(styles.active, id === bankId);
      });
      refreshPadLabels();
      updateLcd();
    }

    function bankShift(dir: number) {
      const idx = BANK_IDS.indexOf(state.bank);
      switchBank(BANK_IDS[(idx + dir + 4) % 4]);
    }

    function updateLcd() {
      if (scrBankRef.current) scrBankRef.current.textContent = state.bank;
      if (scrCatRef.current) scrCatRef.current.textContent = BANK_CATS[state.bank];
      if (scrBpmRef.current) scrBpmRef.current.textContent = state.bpm.toFixed(1);
      let info = '12 PADS';
      if (state.holdMode) {
        info = 'HOLD';
      } else if (state.oneShotMode) {
        info = '1-SHOT';
      } else {
        const onMods = (Object.keys(state.mods) as ModName[]).filter((m) => state.mods[m]);
        if (onMods.length) {
          info = onMods.map((m) => m.toUpperCase()).join(' ');
        } else {
          const onFx = (Object.keys(state.fx) as FxName[]).filter((f) => state.fx[f]);
          if (onFx.length) {
            info = onFx.map((f) => f.toUpperCase().slice(0, 4)).join(' ');
          } else {
            const customCount = state.customSamples[state.bank].size;
            if (customCount > 0) info = `${customCount} LOADED`;
          }
        }
      }
      if (scrInfoRef.current) scrInfoRef.current.textContent = info;
    }

    function flashLcd(message: string) {
      if (scrInfoRef.current) scrInfoRef.current.textContent = message;
      if (lcdFlashTimer) clearTimeout(lcdFlashTimer);
      lcdFlashTimer = setTimeout(() => { updateLcd(); }, 1400);
    }

    function setLcdTitle(title: string) {
      if (!scrTitleRef.current) return;
      const t = (title || 'GAME-TAK').toUpperCase();
      scrTitleRef.current.textContent = t;
    }

    function getPadDisplayLabel(bank: BankId, padId: number): string {
      return state.customLabels[bank].get(padId) || BANK_LABELS[bank][padId - 1];
    }

    function setKnobValue(knob: HTMLDivElement, value: number) {
      const v = Math.max(0, Math.min(1, value));
      knob.dataset.value = String(v);
      knob.style.setProperty('--rot', `${v * 270 - 135}deg`);
      const name = knob.dataset.knob as KnobName | undefined;
      if (!name) return;
      state.knobs[name] = v;
      applyKnob(name, v);
    }

    function applyKnob(name: KnobName, value: number) {
      const eng = engineRef.current;
      if (!eng) return;
      const t = eng.ctx.currentTime;
      if (name === 'vol') {
        eng.masterGain.gain.linearRampToValueAtTime(value * 1.2, t + 0.05);
      } else if (name === 'tone') {
        const freq = 200 * Math.pow(100, value);
        if (!state.fx.filter) eng.masterFilter.frequency.linearRampToValueAtTime(freq, t + 0.05);
      } else if (name === 'mix') {
        const m = value;
        if (state.fx.delay) eng.delayWet.gain.linearRampToValueAtTime(m * 0.6, t + 0.05);
        if (state.fx.reverb) eng.reverbWet.gain.linearRampToValueAtTime(m * 0.7, t + 0.05);
        if (state.fx.drive) eng.driveWet.gain.linearRampToValueAtTime(m * 0.7, t + 0.05);
        if (state.fx.lofi) eng.lofiWet.gain.linearRampToValueAtTime(m * 0.7, t + 0.05);
        if (state.fx.comp) eng.compWet.gain.linearRampToValueAtTime(m * 0.8, t + 0.05);
        if (state.fx.tape) eng.tapeWet.gain.linearRampToValueAtTime(m * 0.6, t + 0.05);
        if (state.fx.wide) eng.wideWet.gain.linearRampToValueAtTime(m * 0.5, t + 0.05);
      }
    }

    function applyFx(fx: FxName, on: boolean) {
      const eng = engineRef.current;
      if (!eng) return;
      const t = eng.ctx.currentTime;
      const m = state.knobs.mix;
      if (fx === 'filter') {
        eng.masterFilter.frequency.linearRampToValueAtTime(
          on ? 700 : 200 * Math.pow(100, state.knobs.tone),
          t + 0.1,
        );
      } else if (fx === 'delay') eng.delayWet.gain.linearRampToValueAtTime(on ? m * 0.6 : 0, t + 0.1);
      else if (fx === 'reverb') eng.reverbWet.gain.linearRampToValueAtTime(on ? m * 0.7 : 0, t + 0.1);
      else if (fx === 'drive') eng.driveWet.gain.linearRampToValueAtTime(on ? m * 0.7 : 0, t + 0.1);
      else if (fx === 'lofi') eng.lofiWet.gain.linearRampToValueAtTime(on ? m * 0.7 : 0, t + 0.1);
      else if (fx === 'comp') eng.compWet.gain.linearRampToValueAtTime(on ? m * 0.8 : 0, t + 0.1);
      else if (fx === 'tape') eng.tapeWet.gain.linearRampToValueAtTime(on ? m * 0.6 : 0, t + 0.1);
      else if (fx === 'wide') eng.wideWet.gain.linearRampToValueAtTime(on ? m * 0.5 : 0, t + 0.1);
    }

    function flash(el: HTMLElement) {
      el.classList.add(styles.flash);
      setTimeout(() => el.classList.remove(styles.flash), 150);
    }

    function toggleDemo(btn: HTMLButtonElement) {
      if (state.demoTimer) {
        clearInterval(state.demoTimer);
        state.demoTimer = null;
        btn.classList.remove(styles.toggled);
        return;
      }
      btn.classList.add(styles.toggled);
      const seq = [1, 4, 2, 4, 1, 4, 3, 4, 1, 4, 2, 4, 1, 4, 11, 12];
      let i = 0;
      const interval = 60000 / state.bpm / 4;
      state.demoTimer = setInterval(() => {
        trigger(seq[i % seq.length]);
        i++;
      }, interval);
    }

    function toggleRec(btn: HTMLButtonElement) {
      if (state.isRecording) {
        try { state.recorder?.stop(); } catch {}
        state.isRecording = false;
        btn.classList.remove(styles.toggled);
        recDotRef.current?.classList.remove(styles.active);
        return;
      }
      ensureCtx();
      const eng = engineRef.current;
      if (!eng) return;
      try {
        const dest = eng.ctx.createMediaStreamDestination();
        eng.masterGain.connect(dest);
        const mimes = ['audio/webm;codecs=opus', 'audio/webm', 'audio/ogg;codecs=opus', 'audio/ogg'];
        const mime = mimes.find((m) => MediaRecorder.isTypeSupported(m));
        state.recorder = mime
          ? new MediaRecorder(dest.stream, { mimeType: mime })
          : new MediaRecorder(dest.stream);
        state.recChunks = [];
        state.recorder.ondataavailable = (e: BlobEvent) => {
          if (e.data && e.data.size) state.recChunks.push(e.data);
        };
        state.recorder.onstop = () => {
          if (state.recChunks.length === 0) return;
          const blob = new Blob(state.recChunks, { type: state.recChunks[0].type || 'audio/webm' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          const ext = (state.recChunks[0].type || '').includes('ogg') ? 'ogg' : 'webm';
          a.href = url;
          a.download = `jdub404-${Date.now()}.${ext}`;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          setTimeout(() => URL.revokeObjectURL(url), 200);
          flashLcd('SAVED');
        };
        state.recorder.start();
        state.isRecording = true;
        btn.classList.add(styles.toggled);
        recDotRef.current?.classList.add(styles.active);
      } catch (e) {
        console.error('Recording failed', e);
        flashLcd('REC FAIL');
      }
    }

    function performDelete() {
      cueStopAll();
      // 録音中なら停止して破棄
      if (state.isRecording) {
        try { state.recorder?.stop(); } catch {}
        state.isRecording = false;
        state.recChunks = [];
        modeBtnRefs.current.get('rec')?.classList.remove(styles.toggled);
        recDotRef.current?.classList.remove(styles.active);
      }
      // カスタムサンプル/ラベルを全バンク消去
      for (const b of BANK_IDS) {
        state.customSamples[b].clear();
        state.customLabels[b].clear();
      }
      // モード解除
      state.holdMode = false;
      state.oneShotMode = false;
      modeBtnRefs.current.get('hold')?.classList.remove(styles.toggled);
      modeBtnRefs.current.get('oneshot')?.classList.remove(styles.toggled);
      // mods 解除
      (Object.keys(state.mods) as ModName[]).forEach((m) => {
        state.mods[m] = false;
        sideBtnRefs.current.get(m)?.classList.remove(styles.toggled);
      });
      // FX 解除
      (Object.keys(state.fx) as FxName[]).forEach((f) => {
        state.fx[f] = false;
        fxBtnRefs.current.get(f)?.classList.remove(styles.toggled);
        applyFx(f, false);
      });
      // BPM・タップ履歴リセット
      state.bpm = 92.5;
      state.tapTimes = [];
      // バンク A へ
      switchBank('A');
      // プリロード再読み込み
      void loadPreloaded();
      setLcdTitle('GAME-TAK');
      flashLcd('DELETED');
    }

    function triggerDelete(btn: HTMLButtonElement) {
      if (!deletePending) {
        deletePending = true;
        btn.classList.add(styles.toggled);
        flashLcd('DELETE? AGAIN');
        if (deletePendingTimer) clearTimeout(deletePendingTimer);
        deletePendingTimer = setTimeout(() => {
          deletePending = false;
          btn.classList.remove(styles.toggled);
          deletePendingTimer = null;
          flashLcd('CANCELED');
        }, 3000);
        return;
      }
      if (deletePendingTimer) {
        clearTimeout(deletePendingTimer);
        deletePendingTimer = null;
      }
      deletePending = false;
      btn.classList.remove(styles.toggled);
      performDelete();
    }

    // --- attach event listeners ---
    const cleanupFns: Array<() => void> = [];

    // Knobs
    knobRefs.current.forEach((knob) => {
      setKnobValue(knob, parseFloat(knob.dataset.value || '0'));
      let dragging = false;
      let startY = 0;
      let startVal = 0;
      const onDown = (e: PointerEvent) => {
        e.preventDefault();
        ensureCtx();
        dragging = true;
        knob.classList.add(styles.active);
        startY = e.clientY;
        startVal = parseFloat(knob.dataset.value || '0');
        try { knob.setPointerCapture(e.pointerId); } catch {}
      };
      const onMove = (e: PointerEvent) => {
        if (!dragging) return;
        setKnobValue(knob, startVal + (startY - e.clientY) * 0.008);
      };
      const onUp = (e: PointerEvent) => {
        dragging = false;
        knob.classList.remove(styles.active);
        try { knob.releasePointerCapture(e.pointerId); } catch {}
      };
      const onDbl = () => {
        const def: Record<KnobName, number> = { vol: 0.7, tone: 1.0, mix: 0.5, pitch: 0.5 };
        const name = knob.dataset.knob as KnobName | undefined;
        if (name) setKnobValue(knob, def[name]);
      };
      knob.addEventListener('pointerdown', onDown);
      knob.addEventListener('pointermove', onMove);
      knob.addEventListener('pointerup', onUp);
      knob.addEventListener('pointercancel', onUp);
      knob.addEventListener('dblclick', onDbl);
      cleanupFns.push(() => {
        knob.removeEventListener('pointerdown', onDown);
        knob.removeEventListener('pointermove', onMove);
        knob.removeEventListener('pointerup', onUp);
        knob.removeEventListener('pointercancel', onUp);
        knob.removeEventListener('dblclick', onDbl);
      });
    });

    // FX buttons
    fxBtnRefs.current.forEach((btn, fx) => {
      const onDown = (e: PointerEvent) => {
        e.preventDefault();
        ensureCtx();
        state.fx[fx] = !state.fx[fx];
        btn.classList.toggle(styles.toggled, state.fx[fx]);
        applyFx(fx, state.fx[fx]);
        updateLcd();
      };
      btn.addEventListener('pointerdown', onDown);
      cleanupFns.push(() => btn.removeEventListener('pointerdown', onDown));
    });

    // Side (mod) buttons
    sideBtnRefs.current.forEach((btn, mod) => {
      const onDown = (e: PointerEvent) => {
        e.preventDefault();
        ensureCtx();
        state.mods[mod] = !state.mods[mod];
        btn.classList.toggle(styles.toggled, state.mods[mod]);
        updateLcd();
      };
      btn.addEventListener('pointerdown', onDown);
      cleanupFns.push(() => btn.removeEventListener('pointerdown', onDown));
    });

    // Bank LEDs
    bankLedRefs.current.forEach((led, id) => {
      const onDown = (e: PointerEvent) => {
        e.preventDefault();
        switchBank(id);
      };
      led.addEventListener('pointerdown', onDown);
      cleanupFns.push(() => led.removeEventListener('pointerdown', onDown));
    });

    // Pads — click trigger + drag/drop
    padRefs.current.forEach((pad, id) => {
      const onDown = (e: PointerEvent) => {
        e.preventDefault();
        ensureCtx();
        trigger(id);
      };
      const onDragOver = (e: DragEvent) => {
        e.preventDefault();
        pad.classList.add(styles['drop-target']);
      };
      const onDragLeave = () => {
        pad.classList.remove(styles['drop-target']);
      };
      const onDrop = async (e: DragEvent) => {
        e.preventDefault();
        pad.classList.remove(styles['drop-target']);
        const file = e.dataTransfer?.files[0];
        if (!file || !file.type.startsWith('audio')) {
          flashLcd('NOT AUDIO');
          return;
        }
        ensureCtx();
        await assignFileToPad(file, state.bank, id);
      };
      pad.addEventListener('pointerdown', onDown);
      pad.addEventListener('dragover', onDragOver);
      pad.addEventListener('dragleave', onDragLeave);
      pad.addEventListener('drop', onDrop);
      cleanupFns.push(() => {
        pad.removeEventListener('pointerdown', onDown);
        pad.removeEventListener('dragover', onDragOver);
        pad.removeEventListener('dragleave', onDragLeave);
        pad.removeEventListener('drop', onDrop);
      });
    });

    // Mode-row buttons
    modeBtnRefs.current.forEach((btn, action) => {
      const onDown = (e: PointerEvent) => {
        // 'load' は click イベントで file picker を開く（user-activation 判定の安定性のため）
        if (action !== 'load') e.preventDefault();
        ensureCtx();
        if (action === 'bank-prev') { bankShift(-1); flash(btn); }
        else if (action === 'bank-next') { bankShift(1); flash(btn); }
        else if (action === 'load') { flash(btn); /* file picker は click 経由 */ }
        else if (action === 'hold') {
          state.holdMode = !state.holdMode;
          btn.classList.toggle(styles.toggled, state.holdMode);
          if (!state.holdMode) Array.from(state.heldPads).forEach(stopHeld);
          updateLcd();
        } else if (action === 'tap') {
          const now = performance.now();
          state.tapTimes.push(now);
          if (state.tapTimes.length > 4) state.tapTimes.shift();
          if (state.tapTimes.length >= 2) {
            const intervals: number[] = [];
            for (let i = 1; i < state.tapTimes.length; i++) {
              intervals.push(state.tapTimes[i] - state.tapTimes[i - 1]);
            }
            const avg = intervals.reduce((a, b) => a + b, 0) / intervals.length;
            state.bpm = Math.max(40, Math.min(220, 60000 / avg));
            updateLcd();
          }
          flash(btn);
        } else if (action === 'start') {
          toggleDemo(btn);
        } else if (action === 'rec') {
          toggleRec(btn);
        } else if (action === 'stop') {
          cueStopAll();
          flash(btn);
        } else if (action === 'oneshot') {
          state.oneShotMode = !state.oneShotMode;
          btn.classList.toggle(styles.toggled, state.oneShotMode);
          flashLcd(state.oneShotMode ? '1-SHOT ON' : '1-SHOT OFF');
        } else if (action === 'trigger') {
          const id = Math.floor(Math.random() * 12) + 1;
          flash(btn);
          trigger(id);
          flashLcd(`TRIG · ${state.bank}-${String(id).padStart(2, '0')}`);
        } else if (action === 'delete') {
          triggerDelete(btn);
        }
      };
      btn.addEventListener('pointerdown', onDown);
      cleanupFns.push(() => btn.removeEventListener('pointerdown', onDown));
    });

    // LOAD ボタン専用 click ハンドラ：file picker を確実に開くため
    // pointerdown.preventDefault() の後に input.click() を呼ぶと
    // ブラウザによっては user-activation が無効と判定され picker が開かない。
    // click イベントは最も信頼できる user gesture として扱われる。
    const loadBtn = modeBtnRefs.current.get('load');
    if (loadBtn) {
      const onLoadClick = () => {
        ensureCtx();
        fileInputRef.current?.click();
      };
      loadBtn.addEventListener('click', onLoadClick);
      cleanupFns.push(() => loadBtn.removeEventListener('click', onLoadClick));
    }

    // File input
    // 空きパッドを探す（現在のバンクから順に、4バンク × 12 = 48 スロット）
    function findNextEmptyPadSlot(): { bank: BankId; padId: number } | null {
      const startIdx = BANK_IDS.indexOf(state.bank);
      for (let bi = 0; bi < BANK_IDS.length; bi++) {
        const bank = BANK_IDS[(startIdx + bi) % BANK_IDS.length];
        for (let pad = 1; pad <= 12; pad++) {
          if (!state.customSamples[bank].has(pad)) {
            return { bank, padId: pad };
          }
        }
      }
      return null;
    }

    const fileInput = fileInputRef.current;
    const onFileChange = async (e: Event) => {
      const target = e.target as HTMLInputElement;
      const files = Array.from(target.files ?? []).slice(0, 48);
      if (!files.length) return;
      ensureCtx();
      flashLcd(`LOADING ${files.length} FILES`);
      let assigned = 0;
      let firstSlot: { bank: BankId; padId: number } | null = null;
      for (const file of files) {
        const slot = findNextEmptyPadSlot();
        if (!slot) {
          flashLcd(`FULL · ${assigned}/${files.length} ADDED`);
          break;
        }
        if (!firstSlot) firstSlot = slot;
        await assignFileToPad(file, slot.bank, slot.padId);
        assigned++;
      }
      flashLcd(`+ ${assigned} ADDED`);
      target.value = '';
      // 最初に追加されたバンクへ自動切替（現在のバンク以外なら）
      if (firstSlot && firstSlot.bank !== state.bank) {
        switchBank(firstSlot.bank);
      } else {
        refreshPadLabels();
      }
    };
    if (fileInput) {
      fileInput.addEventListener('change', onFileChange);
      cleanupFns.push(() => fileInput.removeEventListener('change', onFileChange));
    }

    // Keyboard
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      const key = e.key.toLowerCase();
      if (PAD_KEY_MAP[key]) {
        ensureCtx();
        trigger(PAD_KEY_MAP[key]);
        return;
      }
      if (['1', '2', '3', '4'].includes(key)) {
        switchBank(BANK_IDS[parseInt(key, 10) - 1]);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    cleanupFns.push(() => document.removeEventListener('keydown', onKeyDown));

    refreshPadLabels();
    updateLcd();

    return () => {
      cleanupFns.forEach((fn) => fn());
      if (state.demoTimer) {
        clearInterval(state.demoTimer);
        state.demoTimer = null;
      }
      if (lcdFlashTimer) clearTimeout(lcdFlashTimer);
      if (deletePendingTimer) clearTimeout(deletePendingTimer);
      if (state.recorder && state.isRecording) {
        try { state.recorder.stop(); } catch {}
      }
      activeSamples.forEach((obj) => { try { obj.source.stop(); } catch {} });
      activeSamples.clear();
      activeLoops.forEach((obj) => { try { obj.source.stop(); } catch {} });
      activeLoops.clear();
      state.heldPads.clear();
      // 外部購読者（脈動ロゴ）に解析器無効を通知
      setSamplerAnalyser(null);
      const eng = engineRef.current;
      if (eng && eng.ctx.state !== 'closed') {
        eng.ctx.close().catch(() => {});
      }
      engineRef.current = null;
    };
  }, []);

  // ref callbacks for collection refs
  const setPadRef = (id: number) => (el: HTMLButtonElement | null) => {
    if (el) padRefs.current.set(id, el);
    else padRefs.current.delete(id);
  };
  const setKnobRef = (name: KnobName) => (el: HTMLDivElement | null) => {
    if (el) knobRefs.current.set(name, el);
    else knobRefs.current.delete(name);
  };
  const setFxBtnRef = (name: FxName) => (el: HTMLButtonElement | null) => {
    if (el) fxBtnRefs.current.set(name, el);
    else fxBtnRefs.current.delete(name);
  };
  const setModeBtnRef = (action: ModeAction) => (el: HTMLButtonElement | null) => {
    if (el) modeBtnRefs.current.set(action, el);
    else modeBtnRefs.current.delete(action);
  };
  const setSideBtnRef = (mod: ModName) => (el: HTMLButtonElement | null) => {
    if (el) sideBtnRefs.current.set(mod, el);
    else sideBtnRefs.current.delete(mod);
  };
  const setBankLedRef = (id: BankId) => (el: HTMLDivElement | null) => {
    if (el) bankLedRefs.current.set(id, el);
    else bankLedRefs.current.delete(id);
  };

  return (
    <div
      className={styles['device-stage']}
      style={scaleOverride != null ? ({ ['--scale' as string]: String(scaleOverride) } as React.CSSProperties) : undefined}
    >
      <div className={styles['device-frame']}>
        <div className={styles.device} ref={deviceRef} data-bank="A">

          <div className={styles['brand-header']}>
            <span className={styles['brand-name']}>JDUB-404</span>
            <span className={styles['model-name']}>BEAT-1 / MK1</span>
          </div>

          {/* ─── 左カラム: ノブ + LCD ─────────────────────────── */}
          <div className={styles['col-left']}>
            <div className={styles['knob-row']}>
              <div className={styles['knob-cell']}>
                <div className={styles.knob} ref={setKnobRef('vol')} data-knob="vol" data-value="0.7"></div>
                <div className={styles['knob-label']}>VOL</div>
              </div>
              <div className={styles['knob-cell']}>
                <div className={styles.knob} ref={setKnobRef('tone')} data-knob="tone" data-value="1.0"></div>
                <div className={styles['knob-label']}>TONE</div>
              </div>
              <div className={styles['knob-cell']}>
                <div className={styles.knob} ref={setKnobRef('mix')} data-knob="mix" data-value="0.5"></div>
                <div className={styles['knob-label']}>MIX</div>
              </div>
              <div className={styles['knob-cell']}>
                <div className={styles.knob} ref={setKnobRef('pitch')} data-knob="pitch" data-value="0.5"></div>
                <div className={styles['knob-label']}>PITCH</div>
              </div>
            </div>

            <div className={styles['lcd-frame']}>
              <div className={styles.lcd}>
                <div className={`${styles['lcd-line']} ${styles.dim}`}>
                  <span>BANK <span ref={scrBankRef}>A</span> · <span ref={scrCatRef}>DRUMS</span></span>
                  <div className={styles['center-group']}>
                    <span className={styles['rec-dot']} ref={recDotRef}>● REC</span>
                    <span className={styles['live-dot']}>LIVE</span>
                    <span className={styles.blink}>▶</span>
                  </div>
                </div>
                <div className={styles['lcd-text-big']} ref={scrTitleRef}>GAME-TAK</div>
                <div className={`${styles['lcd-line']} ${styles.dim}`}>
                  <span ref={scrInfoRef}>12 PADS</span>
                  <span><span ref={scrBpmRef}>92.5</span> BPM</span>
                </div>
              </div>
            </div>
          </div>

          {/* ─── 中央カラム: パッド ──────────────────────────── */}
          <div className={styles['col-center']}>
            <div className={styles['pad-area']}>
              <div className={styles['pad-well']}>
                <div className={styles['pad-grid']} ref={padGridRef}>
                  <button className={styles.pad} ref={setPadRef(1)}  data-id="1"  data-key="q"><span className={styles['pad-key']}>Q</span><span className={styles['pad-num']}>01</span><span className={styles['pad-label']}>KICK</span></button>
                  <button className={styles.pad} ref={setPadRef(2)}  data-id="2"  data-key="w"><span className={styles['pad-key']}>W</span><span className={styles['pad-num']}>02</span><span className={styles['pad-label']}>SNARE</span></button>
                  <button className={styles.pad} ref={setPadRef(3)}  data-id="3"  data-key="e"><span className={styles['pad-key']}>E</span><span className={styles['pad-num']}>03</span><span className={styles['pad-label']}>CLAP</span></button>
                  <button className={styles.pad} ref={setPadRef(4)}  data-id="4"  data-key="r"><span className={styles['pad-key']}>R</span><span className={styles['pad-num']}>04</span><span className={styles['pad-label']}>HAT</span></button>
                  <button className={styles.pad} ref={setPadRef(5)}  data-id="5"  data-key="a"><span className={styles['pad-key']}>A</span><span className={styles['pad-num']}>05</span><span className={styles['pad-label']}>OPEN</span></button>
                  <button className={styles.pad} ref={setPadRef(6)}  data-id="6"  data-key="s"><span className={styles['pad-key']}>S</span><span className={styles['pad-num']}>06</span><span className={styles['pad-label']}>RIDE</span></button>
                  <button className={styles.pad} ref={setPadRef(7)}  data-id="7"  data-key="d"><span className={styles['pad-key']}>D</span><span className={styles['pad-num']}>07</span><span className={styles['pad-label']}>RIM</span></button>
                  <button className={styles.pad} ref={setPadRef(8)}  data-id="8"  data-key="f"><span className={styles['pad-key']}>F</span><span className={styles['pad-num']}>08</span><span className={styles['pad-label']}>TOM</span></button>
                  <button className={styles.pad} ref={setPadRef(9)}  data-id="9"  data-key="z"><span className={styles['pad-key']}>Z</span><span className={styles['pad-num']}>09</span><span className={styles['pad-label']}>PERC</span></button>
                  <button className={styles.pad} ref={setPadRef(10)} data-id="10" data-key="x"><span className={styles['pad-key']}>X</span><span className={styles['pad-num']}>10</span><span className={styles['pad-label']}>CYM</span></button>
                  <button className={styles.pad} ref={setPadRef(11)} data-id="11" data-key="c"><span className={styles['pad-key']}>C</span><span className={styles['pad-num']}>11</span><span className={styles['pad-label']}>808</span></button>
                  <button className={styles.pad} ref={setPadRef(12)} data-id="12" data-key="v"><span className={styles['pad-key']}>V</span><span className={styles['pad-num']}>12</span><span className={styles['pad-label']}>FX</span></button>
                </div>
              </div>
            </div>
          </div>

          {/* ─── 右カラム: FX + Performance + Transport ───────── */}
          <div className={styles['col-right']}>
            <div className={styles['fx-row']}>
              <button className={`${styles.btn} ${styles['c-yellow']}`} ref={setFxBtnRef('filter')} data-fx="filter">FILTER</button>
              <button className={`${styles.btn} ${styles['c-blue']}`}   ref={setFxBtnRef('delay')}  data-fx="delay">DELAY</button>
              <button className={`${styles.btn} ${styles['c-green']}`}  ref={setFxBtnRef('reverb')} data-fx="reverb">REVERB</button>
              <button className={`${styles.btn} ${styles['c-red']}`}    ref={setFxBtnRef('drive')}  data-fx="drive">DRIVE</button>
            </div>
            <div className={styles['fx-row']}>
              <button className={`${styles.btn} ${styles['c-yellow']}`} ref={setFxBtnRef('lofi')} data-fx="lofi">LO-FI</button>
              <button className={`${styles.btn} ${styles['c-red']}`}    ref={setFxBtnRef('comp')} data-fx="comp">COMP</button>
              <button className={`${styles.btn} ${styles['c-blue']}`}   ref={setFxBtnRef('tape')} data-fx="tape">TAPE</button>
              <button className={`${styles.btn} ${styles['c-green']}`}  ref={setFxBtnRef('wide')} data-fx="wide">WIDE</button>
            </div>

            <div className={`${styles['perf-row']} ${styles['perf-row-1']}`}>
              <button className={styles.btn}                            ref={setModeBtnRef('bank-prev')} data-action="bank-prev">◀</button>
              <button className={styles.btn}                            ref={setModeBtnRef('bank-next')} data-action="bank-next">▶</button>
              <button className={`${styles.btn} ${styles['c-red']}`}    ref={setModeBtnRef('tap')}       data-action="tap">TAP</button>
              <button className={`${styles.btn} ${styles['c-blue']}`}   ref={setModeBtnRef('hold')}      data-action="hold">HOLD</button>
              <button className={`${styles.btn} ${styles['c-yellow']}`} ref={setModeBtnRef('oneshot')}   data-action="oneshot">1-SHOT</button>
            </div>
            <div className={`${styles['perf-row']} ${styles['perf-row-2']}`}>
              <button className={`${styles.btn} ${styles['c-red']}`}    ref={setSideBtnRef('roll')} data-mod="roll">ROLL</button>
              <button className={`${styles.btn} ${styles['c-yellow']}`} ref={setSideBtnRef('rev')}  data-mod="rev">REV</button>
              <button className={`${styles.btn} ${styles['c-blue']}`}   ref={setSideBtnRef('half')} data-mod="half">1/2</button>
              <button className={`${styles.btn} ${styles['c-green']}`}  ref={setModeBtnRef('trigger')} data-action="trigger">TRIG</button>
            </div>

            <div className={styles['transport-row']}>
              <button className={`${styles.btn} ${styles['c-orange']} ${styles['always-on']} ${styles['transport-btn']}`} ref={setModeBtnRef('load')}  data-action="load">LOAD</button>
              <button className={`${styles.btn} ${styles['c-orange']} ${styles['always-on']} ${styles['transport-btn']}`} ref={setModeBtnRef('start')} data-action="start">▶ PLAY</button>
              <button className={`${styles.btn} ${styles['c-orange']} ${styles['always-on']} ${styles['transport-btn']} ${styles['stop-btn']}`} ref={setModeBtnRef('stop')} data-action="stop">■ STOP</button>
              <button className={`${styles.btn} ${styles['c-orange']} ${styles['always-on']} ${styles['transport-btn']}`} ref={setModeBtnRef('rec')} data-action="rec">● REC</button>
              <button className={`${styles.btn} ${styles['c-red']} ${styles['always-on']} ${styles['transport-btn']} ${styles['delete-btn']}`} ref={setModeBtnRef('delete')} data-action="delete">✕ DELETE</button>
            </div>
          </div>

          {/* ─── バンクインジケータ（フッター位置） ────────── */}
          <div className={styles['bank-indicators']}>
            <div className={`${styles['bank-led']} ${styles.active}`} ref={setBankLedRef('A')} data-bank="A"><div className={styles.dot}></div><div className={styles.letter}>A</div><div className={styles['bank-key']}>1</div></div>
            <div className={styles['bank-led']} ref={setBankLedRef('B')} data-bank="B"><div className={styles.dot}></div><div className={styles.letter}>B</div><div className={styles['bank-key']}>2</div></div>
            <div className={styles['bank-led']} ref={setBankLedRef('C')} data-bank="C"><div className={styles.dot}></div><div className={styles.letter}>C</div><div className={styles['bank-key']}>3</div></div>
            <div className={styles['bank-led']} ref={setBankLedRef('D')} data-bank="D"><div className={styles.dot}></div><div className={styles.letter}>D</div><div className={styles['bank-key']}>4</div></div>
          </div>

        </div>
        <div className={styles['device-footer']}><span>JDUB-404</span><span className={styles.accent}>·</span><span>BEAT-1</span><span className={styles.accent}>·</span><span>MK1</span></div>
      </div>
      <input type="file" ref={fileInputRef} accept="audio/*" multiple style={{ display: 'none' }} />
    </div>
  );
}
