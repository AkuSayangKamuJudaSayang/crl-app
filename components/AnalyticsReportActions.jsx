"use client";

import {useRef,useState} from 'react';
import ClassDialog from './ClassDialog';
import {AnalyticsChartTypeIcon} from './SharedAssessmentResults';
import {exportReadingProfileAnalytics,printReadingProfileAnalytics} from '../lib/printAnalytics';
import styles from './AnalyticsReportActions.module.css';

export default function AnalyticsReportActions({report,onError}) {
  const [action,setAction] = useState(null);
  const [preparing,setPreparing] = useState(null);
  const [exportError,setExportError] = useState('');
  const inFlight = useRef(false);
  const label = action === 'export' ? 'Export Analytics' : 'Print Analytics';

  async function choose(graph) {
    if (inFlight.current) return;
    const options = {...report,graph,onError};
    if (action === 'print') {
      setAction(null);
      printReadingProfileAnalytics(options);
      return;
    }
    inFlight.current = true;
    setExportError('');
    setPreparing(graph);
    try {
      await exportReadingProfileAnalytics(options);
      setAction(null);
    } catch (error) {
      setExportError(error.message || 'Unable to export analytics. Please try again.');
    } finally {
      inFlight.current = false;
      setPreparing(null);
    }
  }

  return <>
    <div className={styles.actions}>
      <button type="button" onClick={() => setAction('print')}>Print Analytics</button>
      <button type="button" onClick={() => { setExportError(''); setAction('export'); }}>Export Analytics</button>
    </div>
    {action && <ClassDialog title={label} onClose={() => setAction(null)} busy={Boolean(preparing)} showClose>
      <div className={styles.choices} aria-busy={Boolean(preparing)}>
        <button type="button" className={styles.bar} disabled={Boolean(preparing)} onClick={() => choose('bar')}><AnalyticsChartTypeIcon type="bar" /><strong>{preparing === 'bar' ? 'Preparing PDF…' : 'Bar graph'}</strong></button>
        <button type="button" className={styles.line} disabled={Boolean(preparing)} onClick={() => choose('line')}><AnalyticsChartTypeIcon type="line" /><strong>{preparing === 'line' ? 'Preparing PDF…' : 'Line graph'}</strong></button>
        <button type="button" className={styles.both} disabled={Boolean(preparing)} onClick={() => choose('both')}><strong>{preparing === 'both' ? 'Preparing PDF…' : action === 'print' ? 'Print Both Graphs' : 'Export Both Graphs'}</strong></button>
        {action === 'export' && exportError && <p className={styles.error} role="alert">{exportError}</p>}
      </div>
    </ClassDialog>}
  </>;
}
