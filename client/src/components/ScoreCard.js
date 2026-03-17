import React from 'react';
import styles from './ScoreCard.module.css';

function getColor(score) {
  if (score >= 75) return '#3b6d11';
  if (score >= 50) return '#854f0b';
  return '#a32d2d';
}

export default function ScoreCard({ label, score, accent }) {
  const color = getColor(score);
  const pct = Math.round(score);

  return (
    <div className={`${styles.card} ${accent ? styles.accent : ''}`}>
      <div className={styles.label}>{label}</div>
      <div className={styles.scoreRow}>
        <span className={styles.num} style={{ color: accent ? 'var(--text)' : color }}>
          {pct}
        </span>
        <span className={styles.outOf}>/100</span>
      </div>
      <div className={styles.barWrap}>
        <div
          className={styles.barFill}
          style={{ width: `${pct}%`, background: accent ? 'var(--text)' : color }}
        />
      </div>
    </div>
  );
}
