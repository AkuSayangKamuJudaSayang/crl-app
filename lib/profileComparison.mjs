import {READING_PROFILE_LABELS} from './recordViewModel.mjs';
export const COMPARISON_PERIODS=['BoSY','MoSY','EoSY'];
export const COMPARISON_OPTIONS=[{value:'all',label:'All 3'},{value:'BoSY-MoSY',label:'BoSY–MoSY'},{value:'MoSY-EoSY',label:'MoSY–EoSY'},{value:'BoSY-EoSY',label:'BoSY–EoSY'}];
export const PERIOD_COLORS={BoSY:'#426dab',MoSY:'#8e64b1',EoSY:'#388266'};
export function profileComparisonData(periods,selection='all'){
 const option=COMPARISON_OPTIONS.find(o=>o.value===selection)||COMPARISON_OPTIONS[0];
 const names=option.value==='all'?COMPARISON_PERIODS:option.value.split('-');
 const selected=names.map(name=>{const source=(Array.isArray(periods)?periods:[]).find(p=>p?.period===name);return {period:name,total:Math.max(0,Number(source?.total)||0),profiles:Array.isArray(source?.profiles)?source.profiles:[],daily:Array.isArray(source?.daily)?source.daily:[]};});
 const rows=READING_PROFILE_LABELS.map(label=>({label,values:selected.map(p=>{const raw=Number(p.profiles.find(v=>v.label===label)?.count??0);return {period:p.period,assessed:p.total>0,count:p.total>0?(Number.isSafeInteger(raw)&&raw>=0?raw:0):null};})}));
 const largest=Math.max(1,...rows.flatMap(r=>r.values.map(v=>v.count||0)));
 const {max,ticks}=profileCountScale(largest);
 return {selected,rows,max,ticks,hasData:selected.some(p=>p.total>0)};
}

export function profileCountScale(value){
 const largest=Math.max(1,Number.isSafeInteger(Number(value))?Number(value):1);
 const rough=largest/4,magnitude=10**Math.floor(Math.log10(rough));
 const step=[1,2,2.5,5,10].map(n=>Math.max(1,Math.ceil(n*magnitude))).find(n=>n>=rough)||Math.ceil(rough);
 const max=Math.ceil(largest/step)*step,ticks=Array.from({length:Math.round(max/step)+1},(_,i)=>i*step);
 return {max,ticks};
}

export const READING_PROFILE_COLORS = {
  'Low Emerging Reader': '#9b2e22',
  'High Emerging Reader': '#7946a1',
  'Developing Reader': '#986617',
  'Transitioning Reader': '#234478',
  'Reading At Grade Level': '#307354',
};

export function profileGraphScale(value, mode) {
  const count = Math.max(1, Number(value) || 1);
  const step = mode === 'percent' ? 10 : Math.ceil(count / 100) * 10;
  const max = mode === 'percent' ? 100 : Math.ceil(count / step) * step;
  return {max, ticks:Array.from({length:max / step + 1}, (_, index) => index * step)};
}

const assessmentTimeZone = 'Asia/Manila';
const dayKey = new Intl.DateTimeFormat('en-CA', {timeZone:assessmentTimeZone, year:'numeric', month:'2-digit', day:'2-digit'});
const dayLabel = new Intl.DateTimeFormat('en-PH', {timeZone:assessmentTimeZone, month:'short', day:'numeric'});
const assessedProfiles = (counts, total) => READING_PROFILE_LABELS.map(label => {
  const count = counts.get(label) || 0;
  return {label,count,percent:total ? Math.round(100 * count / total) : 0};
});

// Callers provide only the completed records within their authorized class scope.
export function summarizeProfilePeriod(period, results) {
  const buckets = new Map();
  const counts = new Map();
  for (const {profile,date} of results) {
    counts.set(profile,(counts.get(profile) || 0) + 1);
    const timestamp = date == null || date === '' ? NaN : new Date(date).valueOf();
    if (!Number.isFinite(timestamp)) continue;
    const key = dayKey.format(timestamp);
    const bucket = buckets.get(key) || {label:dayLabel.format(timestamp),profiles:[]};
    bucket.profiles.push(profile);
    buckets.set(key,bucket);
  }

  const daily = [];
  const running = new Map();
  let total = 0;
  for (const key of [...buckets.keys()].sort()) {
    const {label,profiles} = buckets.get(key);
    for (const profile of profiles) running.set(profile,(running.get(profile) || 0) + 1);
    total += profiles.length;
    daily.push({label,total,profiles:assessedProfiles(running,total)});
  }

  const profiles = assessedProfiles(counts,results.length);
  // A period with undated results uses its full period total in the date view.
  return {period,total:results.length,profiles,daily:total === results.length ? daily : []};
}

export function profileLineData(comparison, mode, grouping = 'periods', profile) {
  const rows = profile ? comparison.rows.filter(row => row.label === profile) : comparison.rows;
  const {max,ticks} = profileGraphScale(Math.max(1,...rows.flatMap(row => row.values.map(value => value.count || 0))),mode);
  const points = comparison.selected.flatMap(period => {
    const {daily, ...summary} = period;
    if (grouping === 'dates' && daily.length) return daily.map(point => ({...point,period:period.period}));
    return [{...summary,label:period.period}];
  });

  const series = rows.map(({label}) => ({
    label,
    points:points.map((point,index) => {
      if (!point.total) return null;
      const count = point.profiles.find(profile => profile.label === label)?.count || 0;
      const percent = Math.round(100 * count / point.total);
      return {label,count,percent,x:100 * index / Math.max(1,points.length - 1), y:100 - 100 * (mode === 'percent' ? percent : count) / max};
    }),
  }));
  return {points, series, max, ticks};
}

export const linePath = (points, position) => points.flatMap((point,index) =>
  point ? [`${points[index - 1] ? 'L' : 'M'} ${position(point)}`] : []).join(' ');
