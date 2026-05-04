'use client';

/**
 * サンプラーの低域エネルギーに合わせて脈動する見出し。
 * AudioContext は JDUB404Sampler が管理するインスタンスを再利用（audio-bus 経由）。
 * 音が鳴っていない時はスケール 1.0 で静止。
 */
import { useRef } from 'react';
import { useBeatPulse } from './JDUB404Sampler/audio-bus';

interface Props {
  children: React.ReactNode;
  className?: string;
  /** スケール変化幅（既定 0.08 = 1.0〜1.08） */
  intensity?: number;
}

export default function PulseHeading({ children, className, intensity = 0.08 }: Props) {
  const ref = useRef<HTMLHeadingElement>(null);
  useBeatPulse(ref, intensity);
  return (
    <h1
      ref={ref}
      className={className}
      style={{ transformOrigin: 'center center', willChange: 'transform' }}
    >
      {children}
    </h1>
  );
}
