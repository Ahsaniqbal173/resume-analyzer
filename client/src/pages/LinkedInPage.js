import React, { useState } from 'react';
import { useStream } from '../hooks/useStream';
import styles from './ToolPage.module.css';

export default function LinkedInPage() {
  const [form, setForm] = useState({ resumeText: '', currentHeadline: '', currentSummary: '', targetRole: '', industry: '' });
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [copiedField, setCopiedField] = useState('');
  const { streaming, stream } = useStream();

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const optimize = () => {
    if (form.resumeText.trim().length < 50) return setError('Please add your resume text.');
    setError(''); setResult(null);
    stream({ url: '/api/linkedin', body: form, onDone: setResult, onError: setError });
  };

  const copy = (text, field) => {
    navigator.clipboard.writeText(text);
    setCopiedField(field); setTimeout(() => setCopiedField(''), 2000);
  };

  return (
    <div>
      <h1 className={styles.pageTitle}>LinkedIn Optimizer</h1>
      <p className={styles.pageSub}>Get an AI-optimized headline, About section, skills list, and profile tips.</p>

      {!result && (
        <div className={styles.form}>
          <div className={styles.field}>
            <label className={styles.label}>Resume Text</label>
            <textarea className={styles.textarea} rows={8} placeholder="Paste your resume..." value={form.resumeText} onChange={e => set('resumeText', e.target.value)} />
          </div>

          <div className={styles.twoColForm}>
            <div className={styles.field}>
              <label className={styles.label}>Target Role <span className={styles.opt}>optional</span></label>
              <input className={styles.input} placeholder="e.g. Senior Product Manager" value={form.targetRole} onChange={e => set('targetRole', e.target.value)} />
            </div>
            <div className={styles.field}>
              <label className={styles.label}>Industry <span className={styles.opt}>optional</span></label>
              <input className={styles.input} placeholder="e.g. FinTech" value={form.industry} onChange={e => set('industry', e.target.value)} />
            </div>
          </div>

          <div className={styles.field}>
            <label className={styles.label}>Current Headline <span className={styles.opt}>optional</span></label>
            <input className={styles.input} placeholder="Your current LinkedIn headline" value={form.currentHeadline} onChange={e => set('currentHeadline', e.target.value)} />
          </div>
          <div className={styles.field}>
            <label className={styles.label}>Current About Section <span className={styles.opt}>optional</span></label>
            <textarea className={styles.textarea} rows={4} placeholder="Paste your current LinkedIn About section..." value={form.currentSummary} onChange={e => set('currentSummary', e.target.value)} />
          </div>

          {error && <p className={styles.error}>{error}</p>}
          <button className={styles.btn} onClick={optimize} disabled={streaming}>
            {streaming ? <><span className={styles.spinner} /> Optimizing...</> : 'Optimize LinkedIn Profile'}
          </button>
        </div>
      )}

      {result && (
        <div className={styles.results}>
          <div className={styles.resultHeader}>
            <div className={styles.seoRow}>
              <div className={styles.seoItem}>
                <span className={styles.seoNum}>{result.seo_score}</span>
                <span className={styles.seoLabel}>Current SEO</span>
              </div>
              <span className={styles.seoArrow}>→</span>
              <div className={styles.seoItem}>
                <span className={styles.seoNum} style={{ color: '#3b6d11' }}>{result.optimized_seo_score}</span>
                <span className={styles.seoLabel}>After optimization</span>
              </div>
            </div>
            <button className={styles.resetBtn} onClick={() => setResult(null)}>Start over</button>
          </div>

          <div className={styles.section}>
            <div className={styles.sectionTitleRow}>
              <span className={styles.sectionTitle}>Optimized Headline</span>
              <button className={styles.copyBtn} onClick={() => copy(result.headline, 'headline')}>{copiedField === 'headline' ? 'Copied!' : 'Copy'}</button>
            </div>
            <p className={styles.headlineText}>{result.headline}</p>
            <div className={styles.alts}>
              <span className={styles.altsLabel}>Alternatives:</span>
              {result.headline_alternatives.map((h, i) => (
                <div key={i} className={styles.altItem}>
                  <span>{h}</span>
                  <button className={styles.copyBtnSm} onClick={() => copy(h, `alt${i}`)}>{copiedField === `alt${i}` ? '✓' : 'Copy'}</button>
                </div>
              ))}
            </div>
          </div>

          <div className={styles.section}>
            <div className={styles.sectionTitleRow}>
              <span className={styles.sectionTitle}>Optimized About Section</span>
              <button className={styles.copyBtn} onClick={() => copy(result.summary, 'summary')}>{copiedField === 'summary' ? 'Copied!' : 'Copy'}</button>
            </div>
            <div className={styles.letterBox}>{result.summary.split('\n\n').map((p, i) => <p key={i}>{p}</p>)}</div>
          </div>

          <div className={styles.section}>
            <div className={styles.sectionTitle}>Skills to Add</div>
            <div className={styles.tags}>{result.skills_to_add.map((s, i) => <span key={i} className={`${styles.tag} ${styles.tagGreen}`}>{s}</span>)}</div>
          </div>

          <div className={styles.section}>
            <div className={styles.sectionTitle}>SEO Keywords</div>
            <div className={styles.tags}>{result.keywords.map((s, i) => <span key={i} className={`${styles.tag} ${styles.tagBlue}`}>{s}</span>)}</div>
          </div>

          <div className={styles.section}>
            <div className={styles.sectionTitle}>Profile Tips by Section</div>
            {result.profile_tips.map((t, i) => (
              <div key={i} className={`${styles.point} ${styles.neutral}`}>
                <strong>{t.section}</strong><span>{t.tip}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
