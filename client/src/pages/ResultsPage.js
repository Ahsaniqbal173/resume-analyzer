import React from 'react';
import ScoreCard from '../components/ScoreCard';
import Section from '../components/Section';
import styles from './ResultsPage.module.css';

export default function ResultsPage({ results, onReset }) {
  const r = results;
  const levelColor = {
    Junior: 'blue', 'Mid-level': 'amber', Senior: 'green', Executive: 'purple',
  }[r.experience_level] || 'gray';

  return (
    <div className={styles.page}>
      <div className={styles.container}>

        {/* Header */}
        <header className={styles.header}>
          <button className={styles.backBtn} onClick={onReset}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M10 12L6 8l4-4"/>
            </svg>
            Analyze another
          </button>
          <div className={styles.meta}>
            <h1 className={styles.title}>Analysis Complete</h1>
            <div className={styles.metaRow}>
              <span className={`${styles.levelBadge} ${styles[`level-${levelColor}`]}`}>
                {r.experience_level}
              </span>
              <span className={styles.roleChip}>{r.estimated_role}</span>
            </div>
          </div>
        </header>

        {/* Summary */}
        <div className={styles.summary}>
          <p>{r.summary}</p>
        </div>

        {/* Score row */}
        <div className={styles.scoresGrid}>
          <ScoreCard label="Overall" score={r.overall_score} accent />
          <ScoreCard label="Clarity" score={r.clarity_score} />
          <ScoreCard label="ATS Score" score={r.ats_score} />
          {r.match_score !== null && (
            <ScoreCard label="Job Match" score={r.match_score} />
          )}
        </div>

        <div className={styles.twoCol}>
          {/* Strengths */}
          <Section title="Strengths" icon="✦">
            <div className={styles.pointList}>
              {r.strengths.map((s, i) => (
                <div key={i} className={`${styles.point} ${styles.pointGood}`}>
                  <span className={styles.pointTitle}>{s.title}</span>
                  <span className={styles.pointDetail}>{s.detail}</span>
                </div>
              ))}
            </div>
          </Section>

          {/* Improvements */}
          <Section title="Needs Work" icon="→">
            <div className={styles.pointList}>
              {r.improvements.map((s, i) => (
                <div key={i} className={`${styles.point} ${styles.pointBad}`}>
                  <span className={styles.pointTitle}>{s.title}</span>
                  <span className={styles.pointDetail}>{s.detail}</span>
                </div>
              ))}
            </div>
          </Section>
        </div>

        {/* Skills */}
        <Section title="Skills Detected">
          <div className={styles.tagRow}>
            {r.skills_found.map((s, i) => (
              <span key={i} className={`${styles.tag} ${styles.tagGood}`}>{s}</span>
            ))}
          </div>
        </Section>

        {/* Missing keywords */}
        {r.missing_keywords && r.missing_keywords.length > 0 && (
          <Section title="Missing Keywords (from Job Description)">
            <div className={styles.tagRow}>
              {r.missing_keywords.map((s, i) => (
                <span key={i} className={`${styles.tag} ${styles.tagMiss}`}>{s}</span>
              ))}
            </div>
          </Section>
        )}

        {/* Action items */}
        <Section title="Action Items">
          <ol className={styles.actionList}>
            {r.action_items.map((a, i) => (
              <li key={i} className={styles.actionItem}>
                <span className={styles.actionNum}>{i + 1}</span>
                <span>{a}</span>
              </li>
            ))}
          </ol>
        </Section>

        <div className={styles.footerActions}>
          <button className={styles.resetBtn} onClick={onReset}>
            Analyze another resume
          </button>
        </div>
      </div>
    </div>
  );
}
