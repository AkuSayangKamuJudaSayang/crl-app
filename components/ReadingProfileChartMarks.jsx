"use client";

import {useCallback,useState} from 'react';
import {linePath,profileLineData} from '../lib/profileComparison.mjs';
import ChartTooltip from './ChartTooltip';

const PROFILE_DESCRIPTIONS = {
  'Low Emerging Reader': 'can recognize many letters and sounds and may need practice blending them to read whole words.',
  'High Emerging Reader': 'can sound out familiar words and may need practice reading harder words and remembering details.',
  'Developing Reader': 'can read words and short phrases and may need help reading passages smoothly and understanding them.',
  'Transitioning Reader': 'can read simple passages accurately and may need practice reading smoothly and understanding details.',
  'Reading At Grade Level': 'can read passages independently and answer most questions about what they read.',
};

const quantityLabel = ({count,percent}) => `${count} ${count === 1 ? 'learner' : 'learners'} (${percent}%)`;
const profileChartLabel = (period,profiles) => `${period}. ${profiles.map(profile => `${profile.label}: ${quantityLabel(profile)}`).join('. ')}`;
const profileSentence = profile => `${quantityLabel(profile)} ${profile.count ? PROFILE_DESCRIPTIONS[profile.label] : 'are in this reading profile.'}`;
const profileChartDescription = profiles => profiles.map(profileSentence).join(' ');

export function useProfileChartDetails() {
  const [active,setActive] = useState(null);
  function show(event,period,profiles) {
    if (event.pointerType !== 'mouse') return;
    const {currentTarget:anchor,clientX:x,clientY:y} = event;
    setActive({anchor,period,profiles,x,y});
  }
  const close = useCallback(() => setActive(null),[]);
  return {active,show,close};
}

export function ProfileChartBar({period,profile,details,onExpand,color,value}) {
  const props = {
    className:'analytics2dBar',
    style:{'--bar-color':color},
    'aria-label':profileChartLabel(period,[profile]),
    'aria-description':profileChartDescription([profile]),
    onPointerMove:event => details.show(event,period,[profile]),
    onPointerLeave:details.close,
  };
  return <>
    <span className="analyticsBarValue" aria-hidden="true">{value}</span>
    {onExpand ? <button {...props} type="button" onClick={onExpand} />
      : <span {...props} role="img" />}
  </>;
}

function ProfileChartMark({period,profiles,details,style,children}) {
  return <span
    className="analyticsLinePoint"
    role="img"
    tabIndex={0}
    style={style}
    aria-label={profileChartLabel(period,profiles)}
    aria-description={profileChartDescription(profiles)}
    onPointerMove={event => details.show(event,period,profiles)}
    onPointerLeave={details.close}
  >{children}</span>;
}

export function ProfileChartDetails({details,color}) {
  if (!details.active) return null;
  const {anchor,period,profiles,x,y} = details.active;

  return <ChartTooltip x={x} y={y} onDismiss={details.close}
    className={`analyticsProfileHint${anchor.closest(".analyticsLineDetail") ? " analyticsProfileHintInDialog" : ""}`}
  >
    <span className="analyticsHintPeriod">{period}</span>
    {profiles.map(profile => <div className="analyticsHintProfile" key={profile.label}>
      <strong><i aria-hidden="true" style={{background:color(profile.label)}} />{profile.label}</strong>
      <p>{profileSentence(profile)}</p>
    </div>)}
  </ChartTooltip>;
}

const pointPeriodLabel = ({period,label}) => label === period ? period : `${period} · ${label}`;

export function AnalyticsProfileLines({comparison,mode,grouping,details,color,profile}) {
  const {points,series,max,ticks} = profileLineData(comparison,mode,grouping,profile);
  const byPercent = mode === 'percent';
  const xAt = index => 100 * index / Math.max(1,points.length - 1);
  const axisLabel = tick => `${tick}${byPercent ? '%' : ''}`;

  function showLineObservation(event,observations) {
    if (event.pointerType !== 'mouse') return;
    const bounds = event.currentTarget.ownerSVGElement.getBoundingClientRect();
    const fraction = Math.max(0,Math.min(1,(event.clientX - bounds.left) / bounds.width));
    const index = Math.round(fraction * (points.length - 1));
    const observation = observations[index];
    // A stroke shows the nearest recorded point, never an interpolated learner count.
    if (observation) details.show(event,pointPeriodLabel(points[index]),[observation]);
    else details.close();
  }

  // Draw each real observation. Sample only the visible axis labels when dates are dense.
  const labelIndices = count => new Set(Array.from({length:Math.min(count,points.length)},(_,i) =>
    Math.round(i * (points.length - 1) / Math.max(1,count - 1))));
  const desktopLabels = points.length <= 6 ? new Set(points.keys()) : labelIndices(6);
  const scrollable = points.length > 7;
  const mobileLabels = scrollable ? desktopLabels : points.length <= 3 ? new Set(points.keys()) : labelIndices(3);

  return <div className="analyticsLineViewport" data-scrollable={scrollable}
    tabIndex={scrollable ? 0 : undefined} role="region"
    aria-label={`Reading profile line graph by ${grouping === 'dates' ? 'assessment date' : 'assessment period'}`}>
    <div className="analyticsLineChart" style={{'--line-width':scrollable ? `${points.length * 40 + 115}px` : undefined}}>
      <div className="analyticsLineAxis" aria-hidden="true">
        {ticks.map(tick => <span key={tick} style={{bottom:`${100 * tick / max}%`}}>{axisLabel(tick)}</span>)}
      </div>
      <div className="analyticsLineField">
        <div className="analyticsLinePlot">
          <svg className="analyticsLineDrawing" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            {ticks.map(tick => <line className="analyticsLineGrid" key={tick} x1="0" x2="100" y1={100 - 100 * tick / max} y2={100 - 100 * tick / max} />)}
            {series.map(({label,points:observations}) => <path key={label} d={linePath(observations,point => `${point.x} ${point.y}`)}
              fill="none" stroke={color(label)} vectorEffect="non-scaling-stroke" pointerEvents="stroke"
              onPointerMove={event => showLineObservation(event,observations)}
              onPointerLeave={details.close} />)}
          </svg>
          {points.map((pointAtIndex,index) => {
            const groups = new Map();
            for (const row of series) {
              const point = row.points[index];
              if (!point) continue;
              const group = groups.get(point.y) || [];
              group.push(point);
              groups.set(point.y,group);
            }
            return [...groups].map(([y,profiles]) => <ProfileChartMark
              key={`${index}-${y}`}
              period={pointPeriodLabel(pointAtIndex)}
              profiles={profiles}
              details={details}
              style={{left:`${xAt(index)}%`,top:`${y}%`}}
            ><span aria-hidden="true" style={{background:color(profiles[0].label)}}>{profiles.length > 1 ? profiles.length : null}</span></ProfileChartMark>);
          })}
        </div>
        <div className="analyticsLinePeriods">
          {points.map(({label,period,total},index) => {
            if (!desktopLabels.has(index) && !mobileLabels.has(index)) return null;
            return <div key={index} data-mobile-label={mobileLabels.has(index)} data-desktop-label={desktopLabels.has(index)} style={{left:`${xAt(index)}%`}}>
              <strong>{label}</strong>
              <small>{label !== period ? period : total ? `${total} assessed` : 'Not assessed'}</small>
            </div>;
          })}
        </div>
      </div>
    </div>
  </div>;
}
