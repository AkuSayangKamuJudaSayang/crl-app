'use client';

import { useState } from 'react';
import AssessmentMetricCharts from './AssessmentMetricCharts';
import styles from './ReadingAnalyticsWorkspace.module.css';

export default function ReadingAnalyticsWorkspace({ children, reports, metrics = [], showSection, selection, onSelectionChange }) {
  const [view, setView] = useState('profiles');
  return <div className={styles.workspace}>
    <div className={styles.toolbar}>
      <div className={styles.views} role="group" aria-label="Analytics view">
        <button type="button" aria-pressed={view === 'profiles'} onClick={() => setView('profiles')}>Reading profiles</button>
        <button type="button" aria-pressed={view === 'metrics'} onClick={() => setView('metrics')}>Assessment metrics</button>
      </div>
      {view === 'profiles' && <div className={styles.reports}>{reports}</div>}
    </div>
    <div hidden={view !== 'profiles'}>{children}</div>
    {view === 'metrics' && <AssessmentMetricCharts metrics={metrics} showSection={showSection} selection={selection} onSelectionChange={onSelectionChange} />}
  </div>;
}
