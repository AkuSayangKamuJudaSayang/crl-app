import {downloadBlob} from './downloadFile.js';
import {printAssessmentElement} from './printRecords.js';
import {linePath,profileComparisonData,profileGraphScale,profileLineData,READING_PROFILE_COLORS} from './profileComparison.mjs';

export const ANALYTICS_REPORT_PRINT_CSS=`@page{size:A4 landscape;margin:0}
 body{margin:0;padding:0;background:#fff}
 .formalAnalytics{box-sizing:border-box;max-width:297mm;margin:auto;padding:8mm;font:9pt Arial,sans-serif;color:#111;line-height:1.15}
 .formalAnalytics header{text-align:center}.formalAnalytics header p{margin:.5mm}
 .formalAnalytics h1{font-size:16pt;margin:2mm}.formalAnalytics h2{font-size:12pt;margin:2mm 0}.formalAnalytics p{margin:1.3mm 0}
 .formalAnalytics table{border-collapse:collapse;width:100%;font-size:9pt}.formalAnalytics th,.formalAnalytics td{text-align:left;padding:1.3mm;border:1px solid #d0d9e4}
 .formalAnalytics tr{break-inside:avoid}.formalAnalytics thead{display:table-header-group}
 .analyticsPrintChart{break-inside:avoid;margin:4mm 0}.analyticsPrintChart svg{display:block;width:100%;height:auto}
 .analyticsPrintLegend{display:flex;flex-wrap:wrap;justify-content:center;gap:1mm 4mm;margin:2mm 0}
 .analyticsPrintLegend span{display:inline-flex;align-items:center;gap:1.4mm}
 .analyticsPrintLegend svg{display:inline-block;width:3mm;height:2mm;print-color-adjust:exact;-webkit-print-color-adjust:exact}
 @media print{.analyticsPrintChart + .analyticsPrintChart{break-before:page}}
 .formalAnalytics .analyticsSignature{break-inside:avoid;width:90mm;max-width:100%;margin:4mm auto 0;text-align:center}
 .formalAnalytics .analyticsTeacherName{display:block;font-size:12pt;line-height:1.15;margin:3mm 0 .5mm;overflow-wrap:anywhere;text-transform:uppercase}
 .formalAnalytics .analyticsSignatureSpace{height:12mm}
 .formalAnalytics .analyticsSignatureLine{height:0;margin:0;border-bottom:1px solid #222}
`;

function chartSvg(doc,label) {
  const svg = doc.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 1040 254');
  svg.setAttribute('role','img');
  svg.setAttribute('aria-label',label);
  const shape = (tag,attributes,value) => {
    const node = doc.createElementNS('http://www.w3.org/2000/svg',tag);
    for (const [key,attribute] of Object.entries(attributes)) node.setAttribute(key,String(attribute));
    if (value !== undefined) node.textContent = String(value);
    svg.appendChild(node);
  };
  return {svg,shape};
}

function drawAxis(shape,ticks,max,byPercent) {
  for (const tick of ticks) {
    const y = 202 - tick / max * 185;
    shape('line',{x1:56,x2:1012,y1:y,y2:y,stroke:'#d0d9e4'});
    shape('text',{x:46,y:y+4,'text-anchor':'end','font-size':12},`${tick}${byPercent ? '%' : ''}`);
  }
}

function barChart(doc,model,mode) {
  const {svg,shape} = chartSvg(doc,'Reading profile bar graph');
  const byPercent = mode === 'percent';
  const {max,ticks} = profileGraphScale(Math.max(...model.rows.flatMap(row => row.values.map(value => value.count || 0))),mode);
  drawAxis(shape,ticks,max,byPercent);

  const periodWidth = 930 / model.selected.length;
  model.selected.forEach(({period,total},index) => {
    const center = 68 + periodWidth * (index + .5);
    if (total) {
      model.rows.forEach(({label,values},profileIndex) => {
        const count = values[index].count;
        const amount = byPercent ? Math.round(100 * count / total) : count;
        const height = amount / max * 185;
        const x = center + (profileIndex - 2) * 40 - 15;
        shape('rect',{x,y:202 - Math.max(1,height),width:30,height:Math.max(1,height),rx:2,fill:READING_PROFILE_COLORS[label]});
        shape('text',{x:x+15,y:195-height,'text-anchor':'middle','font-size':12},`${amount}${byPercent ? '%' : ''}`);
      });
    }
    shape('text',{x:center,y:222,'font-weight':'bold','text-anchor':'middle','font-size':13},period);
    shape('text',{x:center,y:240,'text-anchor':'middle','font-size':12},total ? `${total} assessed` : 'Not assessed');
  });
  return svg;
}

function lineChart(doc,model,mode,grouping) {
  const {svg,shape} = chartSvg(doc,'Reading profile line graph');
  const {points,series,max,ticks} = profileLineData(model,mode,grouping);
  const plotX = percent => 85 + percent * 8.9;
  const plotY = percent => 17 + percent * 1.85;
  drawAxis(shape,ticks,max,mode === 'percent');
  for (const {label,points:observations} of series) {
    const color = READING_PROFILE_COLORS[label];
    shape('path',{d:linePath(observations,point => `${plotX(point.x)} ${plotY(point.y)}`),fill:'none',stroke:color,'stroke-width':2.6,'stroke-linejoin':'round'});
    for (const point of observations) {
      if (point) shape('circle',{cx:plotX(point.x),cy:plotY(point.y),r:3.6,fill:color,stroke:'#fff','stroke-width':1});
    }
  }
  const labels = Math.min(8,points.length);
  for (let index = 0; index < labels; index += 1) {
    const position = Math.round(index * (points.length - 1) / Math.max(1,labels - 1));
    const point = points[position];
    const x = plotX(100 * position / Math.max(1,points.length - 1));
    shape('text',{x,y:222,'font-weight':'bold','text-anchor':'middle','font-size':13},point.label);
    shape('text',{x,y:240,'text-anchor':'middle','font-size':12},
      point.label === point.period ? point.total ? `${point.total} assessed` : 'Not assessed' : point.period);
  }
  return svg;
}

// Build text with DOM nodes so class and school names stay plain text in print and export.
export function createAnalyticsReport(doc,{periods,selection='all',mode='percent',lineGrouping='periods',graph='bar',scope={}}) {
  const model=profileComparisonData(periods,selection);
  const node=(tag,value,className)=>{
    const element=doc.createElement(tag);
    if (value !== undefined) element.textContent=String(value);
    if (className) element.className=className;
    return element;
  };
  const report=node('section',undefined,'formalAnalytics');
  const header=node('header');
  header.append(node('p','Republic of the Philippines'),node('p','Department of Education'),
    node('h2',scope.schoolName||'School: ______________________________'),
    node('p',`School ID: ${scope.schoolId||'________________'}`),node('h1','CRLA Reading Profile Analytics'));
  report.append(header,node('p',`School Year: ${scope.year||'Not recorded'} | Section: ${scope.section||'Not recorded'} | Grade 3 English`),
    node('p',`Assigned teacher: ${scope.teacherName||'____________________________'}`),
    node('p',model.selected.map(row=>row.period).join(' / ')));

  const graphs=graph==='both'?['bar','line']:[graph==='line'?'line':'bar'];
  for (const type of graphs) {
    const section=node('section',undefined,'analyticsPrintChart');
    const heading=type==='bar'?'Bar graph':'Line graph';
    section.append(node('h2',heading));
    if (type==='line' && lineGrouping==='dates') section.append(node('p','Each date shows results recorded so far in its assessment period.'));
    section.append(type==='bar' ? barChart(doc,model,mode) : lineChart(doc,model,mode,lineGrouping));
    const legend=node('div',undefined,'analyticsPrintLegend');
    for (const [label,color] of Object.entries(READING_PROFILE_COLORS)) {
      const entry=node('span'),swatch=doc.createElementNS('http://www.w3.org/2000/svg','svg');
      const fill=doc.createElementNS('http://www.w3.org/2000/svg','rect');
      swatch.setAttribute('viewBox','0 0 12 8');
      swatch.setAttribute('aria-hidden','true');
      fill.setAttribute('width','12');
      fill.setAttribute('height','8');
      fill.setAttribute('rx','1');
      fill.setAttribute('fill',color);
      swatch.appendChild(fill);
      entry.append(swatch,node('span',label));
      legend.appendChild(entry);
    }
    section.appendChild(legend);
    report.appendChild(section);
  }

  const table=node('table'),head=node('thead'),headerRow=node('tr'),body=node('tbody');
  for (const label of ['Reading profile',...model.selected.map(row=>row.period)]) headerRow.appendChild(node('th',label));
  head.appendChild(headerRow);
  const add=(title,values)=>{
    const row=node('tr');
    [title,...values].forEach((value,index)=>row.appendChild(node(index?'td':'th',value)));
    body.appendChild(row);
  };
  add('Learners assessed',model.selected.map(row=>row.total));
  model.rows.forEach(row=>add(row.label,row.values.map((value,index)=>value.assessed ? `${value.count} (${Math.round(value.count/model.selected[index].total*100)}%)` : 'Not assessed')));
  table.append(head,body);
  report.append(table,node('p','Percentages use completed assessments only.'));
  const signature=node('section',undefined,'analyticsSignature');
  signature.append(node('p','Prepared by:'),node('div',undefined,'analyticsSignatureSpace'),
    node('strong',scope.teacherName||'\u00a0','analyticsTeacherName'),node('div',undefined,'analyticsSignatureLine'),
    node('p','Signature over printed name of assigned teacher'),node('p','Date signed: ____________________'));
  report.appendChild(signature);
  return report;
}

export function printReadingProfileAnalytics(options) {
  try {
    printAssessmentElement(createAnalyticsReport(document,options),options.title||'CRLA Reading Profile Analytics',
      {showTitle:false,css:ANALYTICS_REPORT_PRINT_CSS,onError:()=>options.onError?.('Unable to open the print dialog. Please try again.')});
  } catch (error) {
    options.onError?.(error.message||'Unable to print analytics.');
  }
}

export function exportReadingProfileAnalytics(options) {
  const report=createAnalyticsReport(document,options);
  const page=`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
    <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'">
    <title>CRLA Reading Profile Analytics</title><style>${ANALYTICS_REPORT_PRINT_CSS}</style><body>${report.outerHTML}</body></html>`;
  const filename=['CRLA Reading Profile Analytics',options.scope?.section,options.scope?.year,
    options.graph==='both'?'Bar and Line Graphs':options.graph==='line'?'Line Graph':'Bar Graph']
    .filter(Boolean).join(' - ');
  downloadBlob(new Blob([page],{type:'text/html;charset=utf-8'}),`${filename}.html`);
}
