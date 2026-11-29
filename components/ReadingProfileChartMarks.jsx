"use client";

import {useEffect,useLayoutEffect,useRef,useState} from 'react';
import {createPortal} from 'react-dom';

const PROFILE_DESCRIPTIONS = {
  'Low Emerging Reader': 'Recognizes most letters and sounds, but reads Grade 3 or simpler words slowly, one sound or syllable at a time.',
  'High Emerging Reader': 'Can sound out at least 80% of the given Grade 2 words. Needs practice reading Grade 3 words and recalling details from a passage.',
  'Developing Reader': 'Can sound out Grade 2 and Grade 3 words and phrases. Needs teacher guidance to read Grade 3 text accurately, fluently, and with understanding.',
  'Transitioning Reader': 'Reads simple Grade 3 text with the expected accuracy. Needs practice with reading speed, fluency, and comprehension.',
  'Reading At Grade Level': 'Reads Grade 3 passages and answers most comprehension questions. Can benefit from reading texts on different topics and in different styles.',
};

const quantityLabel = ({count,percent}) => `${count} ${count === 1 ? 'learner' : 'learners'} (${percent}%)`;

export function useProfileChartDetails() {
  const [active,setActive] = useState(null);
  const timer = useRef(null);
  const keep = () => clearTimeout(timer.current);
  const close = () => {
    keep();
    setActive(null);
  };
  const leave = () => {
    keep();
    timer.current = setTimeout(() => setActive(current => current?.pinned ? current : null),180);
  };
  const show = (anchor,period,profiles,pin = false) => {
    keep();
    setActive(current => {
      if (current?.anchor === anchor && current.pinned) return pin ? null : current;
      return {anchor,period,profiles,pinned:pin};
    });
  };

  useEffect(() => () => clearTimeout(timer.current),[]);
  useEffect(() => {
    if (!active) return;
    const dismiss = () => setActive(null);
    const outside = event => {
      if (!active.anchor.contains(event.target) && !event.target.closest?.('.analyticsProfileHint')) dismiss();
    };
    const escape = event => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      event.stopPropagation();
      dismiss();
    };
    document.addEventListener('pointerdown',outside);
    document.addEventListener('keydown',escape,true);
    return () => {
      document.removeEventListener('pointerdown',outside);
      document.removeEventListener('keydown',escape,true);
    };
  },[active]);

  return {active,show,leave,keep,close};
}

export function ProfileChartMark({period,profiles,details,className,style,children}) {
  const label = profiles.map(profile => `${profile.label}: ${quantityLabel(profile)}`).join('. ');
  return <button
    type="button"
    className={className}
    style={style}
    aria-label={`${period}. ${label}`}
    aria-description={profiles.map(profile => PROFILE_DESCRIPTIONS[profile.label]).join(' ')}
    onPointerEnter={event => {
      if (event.pointerType === 'mouse') details.show(event.currentTarget,period,profiles);
    }}
    onPointerLeave={details.leave}
    onFocus={event => details.show(event.currentTarget,period,profiles)}
    onBlur={details.close}
    onClick={event => {
      event.stopPropagation();
      details.show(event.currentTarget,period,profiles,true);
    }}
  >{children}</button>;
}

export function ProfileChartDetails({details,color}) {
  const hintRef = useRef(null);
  const anchor = details.active?.anchor;
  useLayoutEffect(() => {
    const hint = hintRef.current;
    if (!anchor || !hint) return;
    const controls = anchor.closest('.analyticsProgressPanel')?.querySelector('.analyticsProgressTools')
      || anchor.closest('.analyticsChartDialog')?.querySelector('.analyticsChartDialogHead');
    const place = () => {
      const target = anchor.getBoundingClientRect();
      const viewportWidth = document.documentElement.clientWidth;
      const gap = 8;
      const topLimit = Math.max(gap,(controls?.getBoundingClientRect().bottom ?? 0) + gap);
      const bottomLimit = window.innerHeight - gap;
      hint.style.maxHeight = `${Math.max(0,bottomLimit - topLimit)}px`;
      const left = target.left + (target.width - hint.offsetWidth) / 2;
      const above = target.top - hint.offsetHeight - gap;
      const top = above >= topLimit ? above : target.bottom + gap;
      hint.style.left = `${Math.max(gap,Math.min(left,viewportWidth - hint.offsetWidth - gap))}px`;
      hint.style.top = `${Math.max(topLimit,Math.min(top,bottomLimit - hint.offsetHeight))}px`;
      hint.style.visibility = anchor.isConnected && target.bottom > topLimit && target.top < bottomLimit
        ? 'visible' : 'hidden';
    };
    place();
    window.addEventListener('scroll',place,true);
    window.addEventListener('resize',place);
    return () => {
      window.removeEventListener('scroll',place,true);
      window.removeEventListener('resize',place);
    };
  },[anchor]);
  if (!details.active) return null;
  const {period,profiles} = details.active;

  return createPortal(<div
    className="analyticsProfileHint"
    role="tooltip"
    ref={hintRef}
    onPointerEnter={details.keep}
    onPointerLeave={details.leave}
  >
    <span className="analyticsHintPeriod">{period}</span>
    {profiles.map(profile => <div className="analyticsHintProfile" key={profile.label}>
      <strong><i aria-hidden="true" style={{background:color(profile.label)}} />{profile.label}</strong>
      <span>{quantityLabel(profile)}</span>
      <p>{PROFILE_DESCRIPTIONS[profile.label]}</p>
    </div>)}
    <small>DepEd Memorandum No. 064, s. 2025 · Annex C</small>
  </div>,document.body);
}

export const LINE_PATTERNS = [undefined,'7 4','2 4','9 3 2 3','13 5'];

export function AnalyticsProfileLines({comparison,mode,details,color}) {
  const {selected,rows,max,ticks} = comparison;
  const byPercent = mode === 'percent';
  const scaleMax = byPercent ? 100 : max;
  const plotTicks = byPercent ? [0,25,50,75,100] : ticks;
  const xAt = index => 100 * index / Math.max(1,selected.length - 1);
  const series = rows.map(row => ({
    label:row.label,
    points:row.values.map((value,index) => {
      if (!value.assessed) return null;
      const percent = Math.round(100 * value.count / selected[index].total);
      return {label:row.label,count:value.count,percent,x:xAt(index),y:100 - 100 * (byPercent ? percent : value.count) / scaleMax};
    }),
  }));

  return <div className="analyticsLineChart" role="region" aria-label="Reading profile line graph by assessment period">
    <div className="analyticsLineAxis" aria-hidden="true">
      {plotTicks.map(tick => <span key={tick} style={{bottom:`${100 * tick / scaleMax}%`}}>{tick}{byPercent && '%'}</span>)}
    </div>
    <div className="analyticsLineField">
      <div className="analyticsLinePlot">
        <svg className="analyticsLineDrawing" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          {plotTicks.map(tick => <line className="analyticsLineGrid" key={tick} x1="0" x2="100" y1={100 - 100 * tick / scaleMax} y2={100 - 100 * tick / scaleMax} />)}
          {series.map(({label,points},index) => <path
            key={label}
            d={points.map((point,i) => point ? `${points[i - 1] ? 'L' : 'M'} ${point.x} ${point.y}` : '').join(' ')}
            fill="none"
            stroke={color(label)}
            strokeDasharray={LINE_PATTERNS[index]}
            vectorEffect="non-scaling-stroke"
          />)}
        </svg>
        {selected.map(({period},index) => {
          const groups = new Map();
          for (const {points} of series) {
            const point = points[index];
            if (!point) continue;
            const group = groups.get(point.y) || [];
            group.push(point);
            groups.set(point.y,group);
          }
          return [...groups].map(([y,profiles]) => <ProfileChartMark
            key={`${period}-${y}`}
            period={period}
            profiles={profiles}
            details={details}
            className="analyticsLinePoint"
            style={{left:`${xAt(index)}%`,top:`${y}%`}}
          ><span aria-hidden="true" style={{background:color(profiles[0].label)}}>{profiles.length > 1 ? profiles.length : null}</span></ProfileChartMark>);
        })}
      </div>
      <div className="analyticsLinePeriods">
        {selected.map(({period,total},index) => <div key={period} style={{left:`${xAt(index)}%`}}>
          <strong>{period}</strong>
          <small>{total ? `${total} assessed` : 'Not assessed'}</small>
        </div>)}
      </div>
    </div>
  </div>;
}
