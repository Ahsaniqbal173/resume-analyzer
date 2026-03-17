import React, { useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import styles from './AuthPage.module.css';

export default function AuthPage() {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const submit = async () => {
    setError('');
    if (!form.email || !form.password) return setError('Please fill in all fields.');
    if (mode === 'register' && !form.name) return setError('Name is required.');
    if (mode === 'register' && form.password.length < 6) return setError('Password must be at least 6 characters.');

    setLoading(true);
    try {
      const url = mode === 'login' ? '/api/auth/login' : '/api/auth/register';
      const payload = mode === 'login'
        ? { email: form.email, password: form.password }
        : { name: form.name, email: form.email, password: form.password };
      const res = await axios.post(url, payload);
      login(res.data.token, res.data.user);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  const handleKey = e => { if (e.key === 'Enter') submit(); };

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <div className={styles.brand}>
          <span className={styles.brandDot} />
          <span>ResumeAI</span>
        </div>

        <h1 className={styles.title}>{mode === 'login' ? 'Welcome back' : 'Create account'}</h1>
        <p className={styles.sub}>{mode === 'login' ? 'Sign in to your account' : 'Start optimizing your career today'}</p>

        <div className={styles.fields}>
          {mode === 'register' && (
            <div className={styles.field}>
              <label className={styles.label}>Full name</label>
              <input className={styles.input} type="text" placeholder="Jane Smith" value={form.name} onChange={e => set('name', e.target.value)} onKeyDown={handleKey} />
            </div>
          )}
          <div className={styles.field}>
            <label className={styles.label}>Email</label>
            <input className={styles.input} type="email" placeholder="you@example.com" value={form.email} onChange={e => set('email', e.target.value)} onKeyDown={handleKey} />
          </div>
          <div className={styles.field}>
            <label className={styles.label}>Password</label>
            <input className={styles.input} type="password" placeholder={mode === 'register' ? 'At least 6 characters' : '••••••••'} value={form.password} onChange={e => set('password', e.target.value)} onKeyDown={handleKey} />
          </div>
        </div>

        {error && <p className={styles.error}>{error}</p>}

        <button className={styles.btn} onClick={submit} disabled={loading}>
          {loading ? <span className={styles.spinner} /> : (mode === 'login' ? 'Sign in' : 'Create account')}
        </button>

        <p className={styles.toggle}>
          {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
          <button className={styles.toggleBtn} onClick={() => { setMode(m => m === 'login' ? 'register' : 'login'); setError(''); }}>
            {mode === 'login' ? 'Sign up' : 'Sign in'}
          </button>
        </p>
      </div>
    </div>
  );
}
