"use client";

import {useEffect,useLayoutEffect,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import {linePath,profileLineData} from '../lib/profileComparison.mjs';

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
  const showBar = (anchor,period,profile) => {
    keep();
    setActive({anchor,period,profiles:[profile],hoverOnly:true});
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
      dismiss();
      if (active.hoverOnly) return;
      event.preventDefault();
      event.stopPropagation();
    };
    document.addEventListener('pointerdown',outside);
    document.addEventListener('keydown',escape,true);
    return () => {
      document.removeEventListener('pointerdown',outside);
      document.removeEventListener('keydown',escape,true);
    };
  },[active]);

  return {active,show,showBar,leave,keep,close};
}

const profileChartLabel = (period,profiles) => `${period}. ${profiles.map(profile => `${profile.label}: ${quantityLabel(profile)}`).join('. ')}`;
const profileChartDescription = profiles => profiles.map(profile => PROFILE_DESCRIPTIONS[profile.label]).join(' ');

export function ProfileChartBar({period,profile,details,onExpand,color,value}) {
  const props = {
    className:'analytics2dBar',
    style:{'--bar-color':color},
    'aria-label':profileChartLabel(period,[profile]),
    'aria-description':profileChartDescription([profile]),
    onPointerEnter:event => {
      if (event.pointerType === 'mouse') details.showBar(event.currentTarget,period,profile);
    },
    onPointerLeave:details.close,
  };
  return <>
    <span className="analyticsBarValue" aria-hidden="true">{value}</span>
    {onExpand ? <button {...props} type="button" onClick={onExpand} />
      : <span {...props} role="img" />}
  </>;
}

export function ProfileChartMark({period,profiles,details,className,style,children}) {
  return <button
    type="button"
    className={className}
    style={style}
    aria-label={profileChartLabel(period,profiles)}
    aria-description={profileChartDescription(profiles)}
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
    const viewport = anchor.closest('.analyticsLineViewport');
    const controls = anchor.closest('.analyticsProgressPanel,.analyticsLineDetail')?.querySelector('.analyticsProgressTools')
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
      const clip = viewport?.getBoundingClientRect();
      const visibleHorizontally = !clip || (target.right > clip.left && target.left < clip.right);
      hint.style.visibility = anchor.isConnected && visibleHorizontally && target.bottom > topLimit && target.top < bottomLimit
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
  const {period,profiles,hoverOnly} = details.active;

  return createPortal(<div
    className={`analyticsProfileHint${hoverOnly ? " analyticsProfileHintBar" : ""}${anchor?.closest(".analyticsLineDetail") ? " analyticsProfileHintInDialog" : ""}`}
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

export function AnalyticsProfileLines({comparison,mode,grouping,details,color,profile}) {
  const {points,series,max,ticks} = profileLineData(comparison,mode,grouping,profile);
  const byPercent = mode === 'percent';
  const xAt = index => 100 * index / Math.max(1,points.length - 1);
  const axisLabel = tick => `${tick}${byPercent ? '%' : ''}`;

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
            {series.map(({label,points}) => <path key={label} d={linePath(points,point => `${point.x} ${point.y}`)}
              fill="none" stroke={color(label)} vectorEffect="non-scaling-stroke" />)}
          </svg>
          {points.map(({period,label},index) => {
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
              period={label === period ? period : `${period} · ${label}`}
              profiles={profiles}
              details={details}
              className="analyticsLinePoint"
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
