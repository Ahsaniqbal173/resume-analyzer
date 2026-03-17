import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import axios from 'axios';
import { useStream } from '../hooks/useStream';
import styles from './ToolPage.module.css';

function ScoreBar({ label, score }) {
  const color = score >= 75 ? '#3b6d11' : score >= 50 ? '#854f0b' : '#a32d2d';
  return (
    <div className={styles.scoreItem}>
      <div className={styles.scoreHeader}>
        <span className={styles.scoreLabel}>{label}</span>
        <span className={styles.scoreNum} style={{ color }}>{score}</span>
      </div>
      <div className={styles.barWrap}><div className={styles.barFill} style={{ width: `${score}%`, background: color }} /></div>
    </div>
  );
}

export default function AnalyzePage() {
  const [resumeText, setResumeText] = useState('');
  const [jobDesc, setJobDesc] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const { streaming, stream } = useStream();

  const onDrop = useCallback(async (files) => {
    const file = files[0]; if (!file) return;
    const fd = new FormData(); fd.append('file', file);
    try {
      const res = await axios.post('/api/resume/parse-file', fd);
      setResumeText(res.data.text);
    } catch { setError('Could not parse file.'); }
  }, []);
  const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop, accept: { 'application/pdf': ['.pdf'], 'text/plain': ['.txt'] }, maxFiles: 1 });

  const analyze = () => {
    if (resumeText.trim().length < 50) return setError('Please add your resume text.');
    setError(''); setResult(null);
    stream({ url: '/api/resume/analyze', body: { resumeText, jobDescription: jobDesc }, onDone: setResult, onError: setError });
  };

  return (
    <div>
      <h1 className={styles.pageTitle}>Resume Analyzer</h1>
      <p className={styles.pageSub}>Upload or paste your resume for a full AI-powered analysis.</p>

      {!result && (
        <div className={styles.form}>
          <div {...getRootProps()} className={`${styles.drop} ${isDragActive ? styles.dropActive : ''}`}>
            <input {...getInputProps()} />
            <span className={styles.dropText}>{isDragActive ? 'Drop here' : 'Drop PDF / TXT or click to browse'}</span>
          </div>

          <div className={styles.field}>
            <label className={styles.label}>Resume Text</label>
            <textarea className={styles.textarea} rows={9} placeholder="Paste your resume here..." value={resumeText} onChange={e => setResumeText(e.target.value)} />
          </div>
          <div className={styles.field}>
            <label className={styles.label}>Job Description <span className={styles.opt}>optional</span></label>
            <textarea className={styles.textarea} rows={5} placeholder="Paste job description for match scoring..." value={jobDesc} onChange={e => setJobDesc(e.target.value)} />
          </div>
          {error && <p className={styles.error}>{error}</p>}
          <button className={styles.btn} onClick={analyze} disabled={streaming}>
            {streaming ? <><span className={styles.spinner} /> Analyzing...</> : 'Analyze Resume'}
          </button>
        </div>
      )}

      {result && (
        <div className={styles.results}>
          <div className={styles.resultHeader}>
            <div>
              <div className={styles.chips}>
                <span className={styles.chip}>{result.experience_level}</span>
                <span className={styles.chipMuted}>{result.estimated_role}</span>
              </div>
              <p className={styles.summary}>{result.summary}</p>
            </div>
            <button className={styles.resetBtn} onClick={() => { setResult(null); setResumeText(''); setJobDesc(''); }}>Analyze another</button>
          </div>

          <div className={styles.scoresBox}>
            <ScoreBar label="Overall" score={result.overall_score} />
            <ScoreBar label="Clarity" score={result.clarity_score} />
            <ScoreBar label="ATS Score" score={result.ats_score} />
            {result.match_score !== null && <ScoreBar label="Job Match" score={result.match_score} />}
          </div>

          <div className={styles.twoCol}>
            <div className={styles.section}>
              <div className={styles.sectionTitle}>Strengths</div>
              {result.strengths.map((s, i) => (
                <div key={i} className={`${styles.point} ${styles.good}`}>
                  <strong>{s.title}</strong><span>{s.detail}</span>
                </div>
              ))}
            </div>
            <div className={styles.section}>
              <div className={styles.sectionTitle}>Needs Work</div>
              {result.improvements.map((s, i) => (
                <div key={i} className={`${styles.point} ${styles.bad}`}>
                  <strong>{s.title}</strong><span>{s.detail}</span>
                </div>
              ))}
            </div>
          </div>

          <div className={styles.section}>
            <div className={styles.sectionTitle}>Skills Detected</div>
            <div className={styles.tags}>{result.skills_found.map((s, i) => <span key={i} className={`${styles.tag} ${styles.tagGreen}`}>{s}</span>)}</div>
          </div>

          {result.missing_keywords?.length > 0 && (
            <div className={styles.section}>
              <div className={styles.sectionTitle}>Missing Keywords</div>
              <div className={styles.tags}>{result.missing_keywords.map((s, i) => <span key={i} className={`${styles.tag} ${styles.tagRed}`}>{s}</span>)}</div>
            </div>
          )}

          <div className={styles.section}>
            <div className={styles.sectionTitle}>Action Items</div>
            <ol className={styles.actionList}>{result.action_items.map((a, i) => <li key={i}><span className={styles.num}>{i + 1}</span>{a}</li>)}</ol>
          </div>
        </div>
      )}
    </div>
  );
}
