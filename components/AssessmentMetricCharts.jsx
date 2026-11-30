'use client';

import { useCallback, useId, useRef, useState } from 'react';
import { ASSESSMENT_METRICS, assessmentMetricScale } from '../lib/assessmentMetricAnalytics.mjs';
import { COMPARISON_OPTIONS, COMPARISON_PERIODS, PERIOD_COLORS, linePath } from '../lib/profileComparison.mjs';
import ClassDialog from './ClassDialog';
import ChartTooltip from './ChartTooltip';
import { AnalyticsChartTypeIcon, AnalyticsLearnerList, TimelineComparisonControls } from './SharedAssessmentResults';
import styles from './ReadingAnalyticsWorkspace.module.css';

const number = new Intl.NumberFormat('en-PH', { maximumFractionDigits: 2 });
const levelColors = ['#a94743', '#ad7530', '#7051a2', '#337054'];
const emptyPoint = { value: null, sample: 0, counts: {}, breakdown: [] };

function selectedPoints(points, selection) {
  const option = COMPARISON_OPTIONS.find(item => item.value === selection) || COMPARISON_OPTIONS[0];
  return option.value === 'all' ? points : points.filter(({ period }) => option.value.split('-').includes(period));
}

function metricSeries(metric) {
  return metric.levels
    ? metric.levels.map((level, index) => ({ key: level, label: level, color: levelColors[index] }))
    : [{ key: metric.key, label: metric.title, color: '#3b719e' }];
}

function MetricLegend({ items, onChoose, allLearners = false }) {
  return <ul className={styles.legend} aria-label="Legend">
    {items.map(item => {
      const label = <><span aria-hidden="true" style={{ backgroundColor: item.color }} />{item.label}</>;
      return <li key={item.label}>{onChoose
        ? <button type="button" aria-haspopup="dialog" data-all-learners={allLearners || undefined}
          onClick={() => onChoose(item)}>{allLearners ? 'See All Learners' : label}</button>
        : label}</li>;
    })}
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

function MetricHint({ hint, metric, series, id, onDismiss, canOpenLearners }) {
  const { point, x, y } = hint;
  return <ChartTooltip id={id} className={styles.tooltip} x={x} y={y} onDismiss={onDismiss}>
    <strong>{point.period}</strong>
    {metric.levels
      ? series.map(item => <div key={item.key}><span><i style={{ background: item.color }} />{item.label}</span><b>{number.format(point.counts[item.key])}</b></div>)
      : <div><span>{metric.axis}</span><b>{number.format(point.value)}</b></div>}
    <small>{point.sample} {point.sample === 1 ? 'learner' : 'learners'} with recorded results</small>
    {canOpenLearners && <small className={styles.tooltipAction}>Press to see all learners.</small>}
  </ChartTooltip>;
}

function MetricPlot({ metric, points, scale, type, series, onOpenBar }) {
  const [hint, setHint] = useState(null);
  const openedFrom = useRef(null);
  const hintId = useId();
  const closeHint = useCallback(() => setHint(null), []);
  const { max, ticks } = scale;
  const columns = { gridTemplateColumns: `repeat(${points.length}, minmax(0, 1fr))` };
  const line = type === 'line';
  const xAt = index => (index + 0.5) / points.length * 100;
  const asPercent = value => value / max * 100;
  const positionValue = (point, item) => metric.levels ? point.counts[item.key] : point.value;
  function showAtTarget(point, target, seriesKeys) {
    const { left, top, width, height } = target.getBoundingClientRect();
    setHint({ point, seriesKeys, x: left + width / 2, y: top + height / 2 });
  }

  const tooltipEvents = (point, seriesKeys) => {
    const show = event => {
      if (event.pointerType !== 'mouse') return;
      const { currentTarget, clientX: x, clientY: y } = event;
      // A dialog uncovering the bar fires a boundary event with a stationary pointer.
      if (openedFrom.current === currentTarget && event.type === 'pointerenter') return;
      openedFrom.current = null;
      setHint({ point, seriesKeys, x, y });
    };
    return {
      'aria-describedby': hint?.point === point ? hintId : undefined,
      onPointerEnter: show, onPointerMove: show, onPointerLeave: closeHint,
      onFocus: event => {
        if (openedFrom.current === event.currentTarget) return;
        if (event.currentTarget.matches(':focus-visible')) showAtTarget(point, event.currentTarget, seriesKeys);
      },
      onBlur: event => {
        if (openedFrom.current === event.currentTarget && !event.relatedTarget?.closest?.('[data-crl-class-dialog]')) {
          openedFrom.current = null;
        }
        closeHint();
      },
      onKeyDown: event => {
        if (event.key === 'Escape' && hint) {
          event.stopPropagation();
          closeHint();
        }
      },
    };
  };

  function showLineHint(event, seriesKey) {
    if (event.pointerType !== 'mouse') return;
    const rect = event.currentTarget.ownerSVGElement.getBoundingClientRect();
    const index = Math.max(0, Math.min(points.length - 1, Math.floor((event.clientX - rect.left) / rect.width * points.length)));
    const point = points[index];
    setHint(point.value === null ? null : { point, seriesKeys: [seriesKey], x: event.clientX, y: event.clientY });
  }

  return <div className={styles.chart} data-stacked={Boolean(metric.levels) || undefined}>
    <div className={styles.yLabel}>{metric.axis}</div>
    <div className={styles.plot}>
      <div className={styles.ticks} aria-hidden="true">
        {ticks.slice().reverse().map(tick => <span key={tick}>{number.format(tick)}</span>)}
      </div>
      <div className={styles.columns} style={columns}>
        <div className={styles.gridlines} aria-hidden="true">{ticks.map(tick => <i key={tick} />)}</div>
        {line && <svg className={styles.lineDrawing} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          {series.map(item => <path key={item.key} d={linePath(points.map((point, index) => point.value === null
            ? null : { x: xAt(index), y: 100 - asPercent(positionValue(point, item)) }),
          ({ x, y }) => `${x} ${y}`)} fill="none" stroke={item.color} vectorEffect="non-scaling-stroke"
          data-highlighted={hint?.seriesKeys?.includes(item.key) || undefined}
          onPointerEnter={event => showLineHint(event, item.key)} onPointerMove={event => showLineHint(event, item.key)} onPointerLeave={closeHint} />)}
        </svg>}
        {points.map(point => {
          if (point.value === null) return <div className={styles.mark} key={point.period}><span aria-hidden="true" className={styles.noMark}>—</span></div>;
          const height = `${asPercent(point.value)}%`;
          return <div className={styles.mark} key={point.period}>
            {line ? [...new Set(series.map(item => positionValue(point, item)))].map(value => {
              const matching = series.filter(item => positionValue(point, item) === value);
              const seriesKeys = matching.map(item => item.key);
              return <button key={value} type="button" className={styles.dot} style={{ '--point': `${asPercent(value)}%`, '--dot-color': matching[0].color }}
                aria-label={`${point.period}, ${matching.map(item => item.label).join(', ')}: ${number.format(value)}`}
                {...tooltipEvents(point, seriesKeys)} onClick={event => {
                  if (hint?.point !== point) showAtTarget(point, event.currentTarget, seriesKeys);
                }}>
                {series.length === 1 && <span className={styles.dotValue} aria-hidden="true">{number.format(value)}</span>}
              </button>;
            }) : <>
              <div aria-hidden="true" className={styles.bar} style={{ height, '--metric-bar-color': PERIOD_COLORS[point.period] }}>
                {metric.levels && series.map(item => point.counts[item.key] > 0
                  ? <span key={item.key} style={{ flex: point.counts[item.key], backgroundColor: item.color }} />
                  : null)}
              </div>
              <strong aria-hidden="true" className={styles.value} style={{ bottom: `clamp(6px, ${height}, calc(100% - 4px))` }}>
                {number.format(point.value)}
              </strong>
              <button type="button" className={styles.barTarget} style={{ '--bar-height': height }}
                aria-label={`${point.period} ${metric.title}: ${number.format(point.value)}${onOpenBar ? '. View learners' : ''}`}
                aria-haspopup={onOpenBar ? 'dialog' : undefined}
                {...tooltipEvents(point)} onClick={event => {
                  if (!onOpenBar) {
                    if (hint?.point !== point) showAtTarget(point, event.currentTarget);
                    return;
                  }
                  openedFrom.current = event.currentTarget;
                  closeHint();
                  onOpenBar(point.period);
                }} />
            </>}
          </div>;
        })}
        {hint && <MetricHint id={hintId} hint={hint} metric={metric} series={series} onDismiss={closeHint} canOpenLearners={!line && Boolean(onOpenBar)} />}
      </div>
    </div>
    <div className={styles.periods} style={columns} aria-label="Assessment timeline and recorded results">
      {points.map(({ period, sample, value }) => <div className={styles.period} key={period}>
        <strong>{period}</strong><span>{value === null ? 'No data' : `${number.format(sample)} assessed`}</span>
      </div>)}
    </div>
  </div>;
}

function LearnersByScore({ metric, point, level, showSection }) {
  const groups = metric.levels
    ? (level ? [level] : metric.levels).map(value => point.breakdown.find(group => group.value === value) || { value, rows: [] })
    : point.breakdown;
  return groups.length ? <div className="analyticsLearnerGroups">
    {groups.map(({ value, rows }) => <section className="analyticsLearnerGroup" key={value}>
      <h3>{metric.groupLabel}: {typeof value === 'number' ? number.format(value) : value}<span>{number.format(rows.length)} {rows.length === 1 ? 'Learner' : 'Learners'}</span></h3>
      <AnalyticsLearnerList rows={rows} showSection={showSection}
        emptyText={metric.levels ? 'No learners at this level.' : 'No learners with this score.'} />
    </section>)}
  </div> : <p className="analyticsLearnerListEmpty">No recorded learners for this measure.</p>;
}

function MetricDetail({ metric, points, period, series, initialSelection, scale, showSection, onClose }) {
  const [selection, setSelection] = useState(initialSelection);
  const shown = period ? points.filter(point => point.period === period) : selectedPoints(points, selection);
  const level = series && metric.levels ? series.key : null;
  const chartSeries = series ? [series] : metricSeries(metric);
  const legend = series || metric.levels ? chartSeries : shown.map(({ period: label }) => ({ label, color: PERIOD_COLORS[label] }));
  const title = period ? `${metric.title} · ${period}` : level ? `${metric.title} · ${level}` : metric.title;
  const groupTitle = `Learners by ${metric.key === 'wpm' ? metric.groupLabel : metric.groupLabel.toLowerCase()}`;
  return <ClassDialog title={title} wide showClose onClose={onClose}>
    <div className={styles.detail}>
      {series && <TimelineComparisonControls selection={selection} onChange={setSelection} />}
      <MetricPlot key={selection} type={series ? 'line' : 'bar'} metric={metric} scale={scale} points={shown} series={chartSeries} />
      <MetricLegend items={legend} />
      {shown.map(point => <section className={styles.detailPeriod} key={point.period} aria-label={`${point.period} · ${groupTitle}`}>
        <h2>{series ? point.period : groupTitle}</h2>
        <p>{level && point.sample
          ? `${point.counts[level]} of ${point.sample} assessed learners`
          : `${point.sample} ${point.sample === 1 ? 'learner' : 'learners'} with recorded results`}</p>
        <LearnersByScore metric={metric} point={point} level={level} showSection={showSection} />
      </section>)}
    </div>
  </ClassDialog>;
}

function MetricChart({ metric, points, selection, type, onOpen }) {
  const shown = selectedPoints(points, selection);
  const scale = assessmentMetricScale(metric, points.map(point => point.value));
  const series = metricSeries(metric);
  const legend = type === 'line' || metric.levels ? series : shown.map(({ period }) => ({ label: period, color: PERIOD_COLORS[period] }));

  return <figure className={`${styles.metric} ${metric.levels ? styles.distribution : ''}`} aria-label={metric.title}>
    <figcaption><h3>{metric.title}</h3><p>{metric.description}</p></figcaption>
    <MetricPlot key={`${type}-${selection}`} type={type} metric={metric} points={shown} scale={scale}
      series={series} onOpenBar={period => onOpen({ key: metric.key, period })} />
    <MetricLegend items={legend} allLearners={!metric.levels}
      onChoose={type === 'line' ? item => onOpen({ key: metric.key, series: item }) : undefined} />
    {metric.levels && <LevelBreakdown levels={metric.levels} points={shown} />}
  </figure>;
}

export default function AssessmentMetricCharts({ metrics, showSection, selection, onSelectionChange }) {
  const [type, setType] = useState('bar');
  const [detail, setDetail] = useState(null);
  const byPeriod = new Map(metrics.map(item => [item.period, item.values]));
  const pointsFor = key => COMPARISON_PERIODS.map(period => ({ period, ...(byPeriod.get(period)?.[key] ?? emptyPoint) }));
  const activeMetric = ASSESSMENT_METRICS.find(metric => metric.key === detail?.key);
  const activePoints = activeMetric ? pointsFor(activeMetric.key) : null;
  return <section className={styles.metrics} aria-label="Assessment metrics">
    <div className={styles.metricsHeader}>
      <div>
        <h2>Assessment metrics</h2>
        <p>{type === 'bar' ? 'Select a bar to see the learners behind it.' : 'Select See All Learners or a reading level to open its chart and learner list.'}</p>
      </div>
      <div className={styles.metricControls}>
        <TimelineComparisonControls selection={selection} onChange={onSelectionChange} />
        <div className="analyticsModeSwitch analyticsChartType" role="group" aria-label="Assessment metric chart type">
          {['bar', 'line'].map(mode => <button type="button" key={mode}
            className={type === mode ? 'active' : ''} aria-pressed={type === mode}
            aria-label={mode === 'bar' ? 'Bar graph' : 'Line graph'} onClick={() => setType(mode)}>
            <AnalyticsChartTypeIcon type={mode} />
          </button>)}
        </div>
      </div>
    </div>
    <div className={styles.cards}>
      {ASSESSMENT_METRICS.map(metric => <MetricChart key={metric.key} metric={metric} selection={selection} type={type}
        points={pointsFor(metric.key)} onOpen={setDetail} />)}
    </div>
    {activeMetric && <MetricDetail metric={activeMetric} points={activePoints} period={detail.period} series={detail.series}
      scale={assessmentMetricScale(activeMetric, activePoints.map(point => point.value))}
      initialSelection={selection} showSection={showSection} onClose={() => setDetail(null)} />}
  </section>;
}
