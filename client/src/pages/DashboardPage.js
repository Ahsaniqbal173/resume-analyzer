import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import styles from './DashboardPage.module.css';

const tools = [
  {
    to: '/analyze',
    label: 'Resume Analyzer',
    desc: 'Get scores on clarity, ATS-friendliness, and job match. Plus skills gap and action items.',
    badge: 'Most popular',
  },
  {
    to: '/cover-letter',
    label: 'Cover Letter Generator',
    desc: 'Generate a tailored, compelling cover letter from your resume and job description.',
    badge: null,
  },
  {
    to: '/linkedin',
    label: 'LinkedIn Optimizer',
    desc: 'Get an optimized headline, About section, skills list, and profile tips.',
    badge: null,
  },
];

export default function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  return (
    <div>
      <div className={styles.greeting}>
        <h1 className={styles.title}>Hello, {user?.name?.split(' ')[0]} 👋</h1>
        <p className={styles.sub}>What would you like to work on today?</p>
      </div>

      <div className={styles.grid}>
        {tools.map(t => (
          <button key={t.to} className={styles.card} onClick={() => navigate(t.to)}>
            <div className={styles.cardTop}>
              <span className={styles.cardLabel}>{t.label}</span>
              {t.badge && <span className={styles.badge}>{t.badge}</span>}
            </div>
            <p className={styles.cardDesc}>{t.desc}</p>
            <span className={styles.cardArrow}>→</span>
          </button>
        ))}
      </div>

      <div className={styles.historyLink}>
        <button className={styles.historyBtn} onClick={() => navigate('/history')}>
          View past analyses →
        </button>
      </div>
    </div>
  );
}
