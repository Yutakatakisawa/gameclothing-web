/**
 * サンプラーの AnalyserNode を外部コンポーネント（脈動するロゴなど）に
 * 公開するための共有モジュール。グローバル window を汚さず、サンプラーの
 * AudioContext を再利用するための pub/sub 仕組み。
 *
 * - サンプラーは初期化時に setSamplerAnalyser(engine.analyser) を呼ぶ
 * - クリーンアップ時に setSamplerAnalyser(null)
 * - リスナーは subscribeSamplerAnalyser(fn) で購読 / 解除
 * - フック useBeatPulse は与えられた ref の要素をビートに合わせて transform: scale で脈動させる
 */
import { useEffect, type RefObject } from 'react';

type Listener = (analyser: AnalyserNode | null) => void;

let currentAnalyser: AnalyserNode | null = null;
const listeners = new Set<Listener>();

export function setSamplerAnalyser(analyser: AnalyserNode | null) {
  currentAnalyser = analyser;
  listeners.forEach((fn) => fn(analyser));
}

export function getSamplerAnalyser(): AnalyserNode | null {
  return currentAnalyser;
}

export function subscribeSamplerAnalyser(fn: Listener): () => void {
  listeners.add(fn);
  fn(currentAnalyser);
  return () => {
    listeners.delete(fn);
  };
}

/**
 * サンプラーの低域エネルギーに合わせて、ref が指す要素を `transform: scale()` で脈動させる。
 *
 * - intensity: スケール変化幅（既定 0.08 = 1.0〜1.08 の範囲）
 * - 検出帯域: bin 0〜2（≈ 0〜516Hz、キック・サブベース帯）
 * - エンベロープ: 速いアタック（lerp 0.6）/ ゆるいリリース（lerp 0.12）でドンッと弾けて戻る感じ
 * - サンプラーが停止 / 解析器なしの間は 1.0 に静止
 */
export function useBeatPulse(
  ref: RefObject<HTMLElement | null>,
  intensity = 0.08,
) {
  useEffect(() => {
    let analyser: AnalyserNode | null = null;
    let buffer: Uint8Array | null = null;
    let rafId: number | null = null;
    let currentScale = 1.0;
    let stopped = false;

    const unsubscribe = subscribeSamplerAnalyser((a) => {
      analyser = a;
      buffer = a ? new Uint8Array(a.frequencyBinCount) : null;
    });

    function tick() {
      if (stopped) return;
      const el = ref.current;
      if (el) {
        let target = 1.0;
        if (analyser && buffer) {
          // @ts-expect-error - DOM lib expects Uint8Array<ArrayBuffer> in newer TS, ours is ArrayBufferLike — runtime is fine
          analyser.getByteFrequencyData(buffer);
          const bass = (buffer[0] + buffer[1] + buffer[2]) / 3 / 255;
          target = 1 + bass * intensity;
        }
        // 速攻アタック / 緩リリースで「ドンッ→ふわっ」のエンベロープ
        const lerp = target > currentScale ? 0.6 : 0.12;
        currentScale += (target - currentScale) * lerp;
        if (Math.abs(currentScale - 1) < 0.001 && target === 1.0) {
          el.style.transform = '';
          currentScale = 1.0;
        } else {
          el.style.transform = `scale(${currentScale.toFixed(4)})`;
        }
      }
      rafId = requestAnimationFrame(tick);
    }
    rafId = requestAnimationFrame(tick);

    return () => {
      stopped = true;
      unsubscribe();
      if (rafId !== null) cancelAnimationFrame(rafId);
      if (ref.current) ref.current.style.transform = '';
    };
  }, [ref, intensity]);
}
