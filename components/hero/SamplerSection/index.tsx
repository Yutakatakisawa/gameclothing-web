'use client';

/**
 * BEAT TAPE LOUNGE セクション + サンプラーの ミニ⇔拡大 トグル。
 *
 * - ヒーローの真下に表示する案内セクション
 * - サンプラー本体は常時マウントして音声状態を維持
 * - 既定: 画面右下に 1/4 サイズで pin（ミニモード）、ホバーで微拡大
 * - ミニをクリック / セクションのボタンで拡大 → 中央オーバーレイ表示
 * - 背景クリックまたは × で再度ミニへ戻す
 */

import { useEffect, useState } from 'react';
import JDUB404Sampler from '../JDUB404Sampler';
import styles from './SamplerSection.module.css';

export default function SamplerSection() {
  const [expanded, setExpanded] = useState(false);

  // 拡大時のみ body スクロールをロック
  useEffect(() => {
    if (!expanded) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setExpanded(false); };
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener('keydown', onKey);
    };
  }, [expanded]);

  return (
    <>
      {/* ─── BEAT TAPE LOUNGE 案内セクション ─────────────── */}
      <section className={styles.section}>
        <div className={styles.container}>
          <p className={styles.eyebrow}>BEAT TAPE LOUNGE</p>
          <h2 className={styles.heading}>SHOP TO THE BEAT.</h2>
          <p className={styles.copy}>
            盛岡発のヒップホップカルチャーに敬意を込めた JDUB-404 ビートサンプラー。<br />
            お気に入りのビートテープを流しながら、ショッピングをお楽しみください。
          </p>
          <div className={styles.hintRow}>
            <span className={styles.dot} />
            <span className={styles.hintText}>右下のサンプラーをクリックして起動</span>
          </div>
          <button
            type="button"
            onClick={() => setExpanded(true)}
            className={styles.openBtn}
            aria-label="Open sampler"
          >
            ▶ START THE SAMPLER
          </button>
        </div>
      </section>

      {/* ─── サンプラー本体（常時マウント） ──────────────── */}
      <div
        className={expanded ? styles.overlay : styles.mini}
        onClick={(e) => {
          if (!expanded) {
            setExpanded(true);
          } else if (e.target === e.currentTarget) {
            setExpanded(false);
          }
        }}
        role={!expanded ? 'button' : undefined}
        tabIndex={!expanded ? 0 : undefined}
        onKeyDown={(e) => {
          if (!expanded && (e.key === 'Enter' || e.key === ' ')) {
            e.preventDefault();
            setExpanded(true);
          }
        }}
        aria-label={!expanded ? 'Open sampler' : undefined}
      >
        <div
          className={expanded ? styles.expandedInner : styles.miniInner}
          onClick={(e) => e.stopPropagation()}
        >
          <JDUB404Sampler scaleOverride={expanded ? undefined : 1} />
          {expanded && (
            <button
              type="button"
              onClick={() => setExpanded(false)}
              className={styles.closeBtn}
              aria-label="Close sampler"
            >
              ×
            </button>
          )}
        </div>
        {!expanded && (
          <div className={styles.miniBadge}>
            <span className={styles.miniDot} />
            <span>TAP TO PLAY</span>
          </div>
        )}
      </div>
    </>
  );
}
