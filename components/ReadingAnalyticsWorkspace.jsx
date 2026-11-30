'use client';

import { useState } from 'react';
import { ASSESSMENT_METRICS, assessmentMetricScale } from '../lib/assessmentMetricAnalytics.mjs';
import { COMPARISON_OPTIONS, COMPARISON_PERIODS, PERIOD_COLORS } from '../lib/profileComparison.mjs';
import { TimelineComparisonControls } from './SharedAssessmentResults';
import styles from './ReadingAnalyticsWorkspace.module.css';

const number = new Intl.NumberFormat('en-PH', { maximumFractionDigits: 2 });
const levelColors = ['#a94743', '#ad7530', '#7051a2', '#337054'];

function MetricLegend({ items }) {
  return <ul className={styles.legend} aria-label="Legend">
    {items.map(({ label, color }) => <li key={label}>
      <span aria-hidden="true" style={{ backgroundColor: color }} />{label}
    </li>)}
  </ul>;
}

function LevelBreakdown({ levels, points }) {
  return <details className={styles.breakdown}>
    <summary>View counts by reading level</summary>
    <div className={styles.breakdownScroll}>
      <table>
        <thead><tr><th scope="col">Reading level</th>{points.map(({ period }) => <th scope="col" key={period}>{period}</th>)}</tr></thead>
        <tbody>{levels.map(level => <tr key={level}>
          <th scope="row">{level}</th>
          {points.map(({ period, counts, sample }) => <td key={period}>{sample ? counts[level] : '—'}</td>)}
        </tr>)}</tbody>
      </table>
    </div>
  </details>;
}

function MetricChart({ metric, points }) {
  const { max, ticks } = assessmentMetricScale(metric, points.map(point => point.value));
  const gridRows = { gridTemplateColumns: `repeat(${points.length}, minmax(0, 1fr))` };
  const levels = metric.levels;
  const legend = levels
    ? levels.map((label, index) => ({ label, color: levelColors[index] }))
    : points.map(({ period }) => ({ label: period, color: PERIOD_COLORS[period] }));

  return <figure className={`${styles.metric} ${levels ? styles.distribution : ''}`} aria-label={metric.title}>
    <figcaption>
      <h3>{metric.title}</h3>
      <p>{metric.description}</p>
    </figcaption>
    <div className={styles.chart}>
      <div className={styles.yLabel}>{metric.axis}</div>
      <div className={styles.plot}>
        <div className={styles.ticks} aria-hidden="true">
          {ticks.slice().reverse().map(tick => <span key={tick}>{number.format(tick)}</span>)}
        </div>
        <div className={styles.columns} style={gridRows}>
          <div className={styles.gridlines} aria-hidden="true">{ticks.map(tick => <i key={tick} />)}</div>
          {points.map(({ period, value, counts }) => {
            if (value === null) return <div className={styles.mark} key={period}><span aria-hidden="true" className={styles.noMark}>—</span></div>;
            const height = value / max * 100;
            return <div className={styles.mark} key={period} aria-hidden="true">
              <div className={styles.bar} style={{ height: `${height}%`, '--metric-bar-color': PERIOD_COLORS[period] }}>
                {levels && levels.map((level, index) => counts[level] > 0
                  ? <span key={level} style={{ flex: counts[level], backgroundColor: levelColors[index] }} />
                  : null)}
              </div>
              <strong className={styles.value} style={{ bottom: `clamp(6px, ${height}%, calc(100% - 5px))` }}>
                {number.format(value)}
              </strong>
            </div>;
          })}
        </div>
      </div>
      <div className={styles.periods} style={gridRows} aria-label="Assessment timeline and recorded results">
        {points.map(({ period, sample, value }) => <div className={styles.period} key={period}>
          <strong>{period}</strong>
          <span>{value === null ? 'No data' : `${number.format(sample)} assessed`}</span>
          {value !== null && <span className={styles.srOnly}>, {number.format(value)} {metric.axis.toLowerCase()}</span>}
        </div>)}
      </div>
    </div>
    <MetricLegend items={legend} />
    {levels && <LevelBreakdown levels={levels} points={points} />}
  </figure>;
}

function AssessmentMetrics({ metrics, selection, onSelectionChange }) {
  const option = COMPARISON_OPTIONS.find(item => item.value === selection) || COMPARISON_OPTIONS[0];
  const visible = option.value === 'all' ? COMPARISON_PERIODS : option.value.split('-');
  const byPeriod = new Map(metrics.map(item => [item.period, item.values]));
  return <section className={styles.metrics} aria-label="Assessment metrics">
    <div className={styles.metricsHeader}>
      <div>
        <h2>Assessment metrics</h2>
        <p>Each chart uses the completed assessments with a recorded result for that measure.</p>
      </div>
      <TimelineComparisonControls selection={option.value} onChange={onSelectionChange} />
    </div>
    <div className={styles.cards}>
      {ASSESSMENT_METRICS.map(metric => <MetricChart key={metric.key} metric={metric} points={visible.map(period => ({
        period, ...(byPeriod.get(period)?.[metric.key] ?? { value: null, sample: 0, counts: {} }),
      }))} />)}
    </div>
  </section>;
}

export default function ReadingAnalyticsWorkspace({ children, reports, metrics = [], selection, onSelectionChange }) {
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
    {view === 'metrics' && <AssessmentMetrics metrics={metrics} selection={selection} onSelectionChange={onSelectionChange} />}
  </div>;
}
