"use client";

import {useState} from 'react';
import ClassDialog from './ClassDialog';
import {AnalyticsChartTypeIcon} from './SharedAssessmentResults';
import {exportReadingProfileAnalytics,printReadingProfileAnalytics} from '../lib/printAnalytics';
import styles from './AnalyticsReportActions.module.css';

export default function AnalyticsReportActions({report,onError}) {
  const [action,setAction] = useState(null);
  const label = action === 'export' ? 'Export Analytics' : 'Print Analytics';

  function choose(graph) {
    const options = {...report,graph,onError};
    setAction(null);
    try {
      if (action === 'export') exportReadingProfileAnalytics(options);
      else printReadingProfileAnalytics(options);
    } catch (error) {
      onError?.(error.message || 'Unable to export analytics. Please try again.');
    }
  }

  return <>
    <div className={styles.actions}>
      <button type="button" onClick={() => setAction('print')}>Print Analytics</button>
      <button type="button" onClick={() => setAction('export')}>Export Analytics</button>
    </div>
    {action && <ClassDialog title={label} onClose={() => setAction(null)} showClose>
      {action === 'export' && <p className={styles.format}>Download an HTML report you can open in your browser.</p>}
      <div className={styles.choices}>
        <button type="button" className={styles.bar} onClick={() => choose('bar')}><AnalyticsChartTypeIcon type="bar" /><strong>Bar graph</strong></button>
        <button type="button" className={styles.line} onClick={() => choose('line')}><AnalyticsChartTypeIcon type="line" /><strong>Line graph</strong></button>
        <button type="button" className={styles.both} onClick={() => choose('both')}><strong>Both graphs</strong></button>
      </div>
    </ClassDialog>}
  </>;
}
