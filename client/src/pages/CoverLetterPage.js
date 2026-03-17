import React, { useState } from 'react';
import { useStream } from '../hooks/useStream';
import styles from './ToolPage.module.css';

const TONES = [
  { value: 'professional', label: 'Professional' },
  { value: 'conversational', label: 'Conversational' },
  { value: 'confident', label: 'Confident' },
  { value: 'creative', label: 'Creative' },
];

export default function CoverLetterPage() {
  const [form, setForm] = useState({ resumeText: '', jobDescription: '', tone: 'professional', recipientName: '', companyName: '' });
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const { streaming, stream } = useStream();

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const generate = () => {
    if (form.resumeText.trim().length < 50) return setError('Please add your resume text.');
    if (form.jobDescription.trim().length < 30) return setError('Please add the job description.');
    setError(''); setResult(null);
    stream({ url: '/api/cover-letter', body: form, onDone: setResult, onError: setError });
  };

  const copy = () => {
    navigator.clipboard.writeText(result.letter);
    setCopied(true); setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div>
      <h1 className={styles.pageTitle}>Cover Letter Generator</h1>
      <p className={styles.pageSub}>Generate a tailored cover letter from your resume and the job description.</p>

      {!result && (
        <div className={styles.form}>
          <div className={styles.field}>
            <label className={styles.label}>Resume Text</label>
            <textarea className={styles.textarea} rows={8} placeholder="Paste your resume..." value={form.resumeText} onChange={e => set('resumeText', e.target.value)} />
          </div>
          <div className={styles.field}>
            <label className={styles.label}>Job Description</label>
            <textarea className={styles.textarea} rows={6} placeholder="Paste the job description..." value={form.jobDescription} onChange={e => set('jobDescription', e.target.value)} />
          </div>

          <div className={styles.twoColForm}>
            <div className={styles.field}>
              <label className={styles.label}>Company Name <span className={styles.opt}>optional</span></label>
              <input className={styles.input} placeholder="Acme Corp" value={form.companyName} onChange={e => set('companyName', e.target.value)} />
            </div>
            <div className={styles.field}>
              <label className={styles.label}>Recipient Name <span className={styles.opt}>optional</span></label>
              <input className={styles.input} placeholder="Hiring Manager" value={form.recipientName} onChange={e => set('recipientName', e.target.value)} />
            </div>
          </div>

          <div className={styles.field}>
            <label className={styles.label}>Tone</label>
            <div className={styles.toneRow}>
              {TONES.map(t => (
                <button key={t.value} className={`${styles.toneBtn} ${form.tone === t.value ? styles.toneBtnActive : ''}`} onClick={() => set('tone', t.value)}>
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {error && <p className={styles.error}>{error}</p>}
          <button className={styles.btn} onClick={generate} disabled={streaming}>
            {streaming ? <><span className={styles.spinner} /> Generating...</> : 'Generate Cover Letter'}
          </button>
        </div>
      )}

      {result && (
        <div className={styles.results}>
          <div className={styles.resultHeader}>
            <div>
              <p className={styles.sectionTitle} style={{ marginBottom: '4px' }}>Suggested subject line</p>
              <p className={styles.summary}>{result.subject}</p>
            </div>
            <button className={styles.resetBtn} onClick={() => setResult(null)}>Generate another</button>
          </div>

          <div className={styles.section}>
            <div className={styles.sectionTitleRow}>
              <span className={styles.sectionTitle}>Cover Letter</span>
              <button className={styles.copyBtn} onClick={copy}>{copied ? 'Copied!' : 'Copy'}</button>
            </div>
            <div className={styles.letterBox}>{result.letter.split('\n\n').map((p, i) => <p key={i}>{p}</p>)}</div>
          </div>

          <div className={styles.twoCol}>
            <div className={styles.section}>
              <div className={styles.sectionTitle}>Key strengths highlighted</div>
              {result.highlights.map((h, i) => <div key={i} className={`${styles.point} ${styles.good}`}><span>{h}</span></div>)}
            </div>
            <div className={styles.section}>
              <div className={styles.sectionTitle}>Personalization tips</div>
              {result.tips.map((t, i) => <div key={i} className={`${styles.point} ${styles.neutral}`}><span>{t}</span></div>)}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
