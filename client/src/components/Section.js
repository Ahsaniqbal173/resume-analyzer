import React from 'react';
import styles from './Section.module.css';

export default function Section({ title, icon, children }) {
  return (
    <div className={styles.section}>
      <div className={styles.header}>
        {icon && <span className={styles.icon}>{icon}</span>}
        <span className={styles.title}>{title}</span>
      </div>
      <div className={styles.body}>{children}</div>
    </div>
  );
}
