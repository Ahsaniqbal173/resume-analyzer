import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import axios from 'axios';
import styles from './UploadPage.module.css';

export default function UploadPage({ onResults, analyzing, setAnalyzing }) {
  const [resumeText, setResumeText] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [error, setError] = useState('');
  const [fileName, setFileName] = useState('');
  const [progress, setProgress] = useState('');

  const onDrop = useCallback(async (acceptedFiles) => {
    const file = acceptedFiles[0];
    if (!file) return;
    setFileName(file.name);
    const formData = new FormData();
    formData.append('file', file);
    try {
      const res = await axios.post('/api/parse-file', formData);
      setResumeText(res.data.text);
    } catch {
      setError('Could not parse file. Try pasting text instead.');
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'application/pdf': ['.pdf'], 'text/plain': ['.txt'] },
    maxFiles: 1,
  });

  const handleAnalyze = async () => {
    if (resumeText.trim().length < 50) {
      setError('Please paste a valid resume (at least 50 characters).');
      return;
    }
    setError('');
    setAnalyzing(true);
    setProgress('Reading your resume...');

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ resumeText, jobDescription }),
      });

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      setProgress('AI is analyzing...');

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop();

        for (const line of lines) {
          if (!line.startsWith('data: ')) continue;
          try {
            const json = JSON.parse(line.slice(6));
            if (json.type === 'done') {
              onResults(json.result);
              setAnalyzing(false);
              return;
            }
            if (json.type === 'error') {
              setError(json.message);
              setAnalyzing(false);
              return;
            }
          } catch {}
        }
      }
    } catch {
      setError('Something went wrong. Please try again.');
      setAnalyzing(false);
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <header className={styles.header}>
          <div className={styles.badge}>AI-Powered</div>
          <h1 className={styles.title}>Resume Analyzer</h1>
          <p className={styles.subtitle}>
            Get instant feedback on your resume — clarity, ATS compatibility, skills gap, and more.
          </p>
        </header>

        <div className={styles.card}>
          {/* Dropzone */}
          <div
            {...getRootProps()}
            className={`${styles.dropzone} ${isDragActive ? styles.dropzoneActive : ''}`}
          >
            <input {...getInputProps()} />
            <div className={styles.dropzoneIcon}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                <polyline points="14,2 14,8 20,8"/>
                <line x1="12" y1="18" x2="12" y2="12"/>
                <polyline points="9,15 12,12 15,15"/>
              </svg>
            </div>
            {fileName ? (
              <p className={styles.fileName}>{fileName}</p>
            ) : (
              <>
                <p className={styles.dropText}>
                  {isDragActive ? 'Drop it here' : 'Drop PDF or TXT, or click to browse'}
                </p>
                <p className={styles.dropHint}>Max 5MB</p>
              </>
            )}
          </div>

          <div className={styles.divider}>
            <span>or paste text directly</span>
          </div>

          {/* Resume textarea */}
          <div className={styles.field}>
            <label className={styles.label}>Resume Text</label>
            <textarea
              className={styles.textarea}
              placeholder="Paste your full resume here — name, experience, education, skills..."
              value={resumeText}
              onChange={e => setResumeText(e.target.value)}
              rows={10}
            />
            <span className={styles.charCount}>{resumeText.length} chars</span>
          </div>

          {/* JD textarea */}
          <div className={styles.field}>
            <label className={styles.label}>
              Job Description
              <span className={styles.optional}>optional</span>
            </label>
            <textarea
              className={styles.textarea}
              placeholder="Paste the job description for a tailored match score and missing keyword analysis..."
              value={jobDescription}
              onChange={e => setJobDescription(e.target.value)}
              rows={5}
            />
          </div>

          {error && <p className={styles.error}>{error}</p>}

          <button
            className={styles.btn}
            onClick={handleAnalyze}
            disabled={analyzing}
          >
            {analyzing ? (
              <span className={styles.btnLoading}>
                <span className={styles.spinner} />
                {progress}
              </span>
            ) : (
              'Analyze Resume'
            )}
          </button>
        </div>

        <p className={styles.footer}>
          Your resume is sent to our server and analyzed by Claude AI. Nothing is stored.
        </p>
      </div>
    </div>
  );
}
