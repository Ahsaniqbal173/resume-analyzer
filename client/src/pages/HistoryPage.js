import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import styles from './ToolPage.module.css';

const typeLabel = { resume: 'Resume Analysis', 'cover-letter': 'Cover Letter', linkedin: 'LinkedIn' };
const typeColor = { resume: 'tagBlue', 'cover-letter': 'tagGreen', linkedin: 'tagAmber' };

export default function HistoryPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    axios.get('/api/history')
      .then(r => setItems(r.data.items))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const del = async (id) => {
    await axios.delete(`/api/history/${id}`);
    setItems(items.filter(i => i._id !== id));
  };

  if (loading) return <p style={{ fontSize: '14px', color: 'var(--text-hint)', marginTop: '2rem' }}>Loading history...</p>;

  return (
    <div>
      <h1 className={styles.pageTitle}>History</h1>
      <p className={styles.pageSub}>Your past analyses and generated content.</p>

      {items.length === 0 ? (
        <div className={styles.empty}>
          <p>No history yet.</p>
          <button className={styles.btn} style={{ marginTop: '1rem', maxWidth: '200px' }} onClick={() => navigate('/analyze')}>Run your first analysis</button>
        </div>
      ) : (
        <div className={styles.historyList}>
          {items.map(item => (
            <div key={item._id} className={styles.historyItem}>
              <div className={styles.historyMain}>
                <span className={`${styles.tag} ${styles[typeColor[item.type]]}`}>{typeLabel[item.type]}</span>
                <span className={styles.historyTitle}>{item.title}</span>
                <span className={styles.historyDate}>{new Date(item.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
              </div>
              <button className={styles.delBtn} onClick={() => del(item._id)}>Delete</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
