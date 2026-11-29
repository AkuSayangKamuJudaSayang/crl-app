import {PDFDocument} from 'pdf-lib';
import {downloadBlob} from './downloadFile.js';
import {printAssessmentElement} from './printRecords.js';
import {linePath,profileComparisonData,profileGraphScale,profileLineData,READING_PROFILE_COLORS} from './profileComparison.mjs';

const SVG_NS = 'http://www.w3.org/2000/svg';
const SHEET_WIDTH = 1120;
const SHEET_HEIGHT = SHEET_WIDTH * 210 / 297;
const MILLIMETERS_TO_POINTS = 72 / 25.4;
const PAGE_IN_POINTS = [297 * MILLIMETERS_TO_POINTS, 210 * MILLIMETERS_TO_POINTS];
const CHART_BOTTOM = 202;
const CHART_HEIGHT = 185;

export const ANALYTICS_REPORT_PRINT_CSS = `@page{size:A4 landscape;margin:0}
 html,body{margin:0!important;padding:0!important;background:#fff}
 .analyticsPaper{width:100%;margin:0;padding:0;break-inside:avoid;break-after:page}
 .analyticsPaper:last-child{break-after:auto}
 .analyticsReportSheet{display:block;width:100%;height:209mm;print-color-adjust:exact;-webkit-print-color-adjust:exact}
`;

function addSvg(doc,parent,tag,attributes,value) {
  const node = doc.createElementNS(SVG_NS,tag);
  for (const [key,attribute] of Object.entries(attributes)) node.setAttribute(key,String(attribute));
  if (value !== undefined) node.textContent = String(value);
  parent.appendChild(node);
  return node;
}

function drawAxis(shape,ticks,max,byPercent) {
  for (const tick of ticks) {
    const y = CHART_BOTTOM - tick / max * CHART_HEIGHT;
    shape('line',{x1:56,x2:1012,y1:y,y2:y,stroke:'#d0d9e4'});
    shape('text',{x:46,y:y+4,'text-anchor':'end','font-size':13},`${tick}${byPercent ? '%' : ''}`);
  }
}

function drawBarChart(shape,model,mode) {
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
        const height = amount / max * CHART_HEIGHT;
        const x = center + (profileIndex - 2) * 40 - 15;
        shape('rect',{x,y:CHART_BOTTOM - Math.max(1,height),width:30,height:Math.max(1,height),rx:2,fill:READING_PROFILE_COLORS[label]});
        shape('text',{x:x+15,y:CHART_BOTTOM-height-7,'text-anchor':'middle','font-size':13},`${amount}${byPercent ? '%' : ''}`);
      });
    }
    shape('text',{x:center,y:222,'font-weight':'bold','text-anchor':'middle','font-size':14},period);
    shape('text',{x:center,y:240,'text-anchor':'middle','font-size':13},total ? `${total} assessed` : 'Not assessed');
  });
}

function drawLineChart(shape,model,mode,grouping) {
  const {points,series,max,ticks} = profileLineData(model,mode,grouping);
  const plotX = percent => 85 + percent * 8.9;
  const plotY = percent => CHART_BOTTOM - CHART_HEIGHT + percent * CHART_HEIGHT / 100;
  drawAxis(shape,ticks,max,mode === 'percent');
  for (const {label,points:observations} of series) {
    const color = READING_PROFILE_COLORS[label];
    shape('path',{d:linePath(observations,point => `${plotX(point.x)} ${plotY(point.y)}`),fill:'none',stroke:color,'stroke-width':3,'stroke-linejoin':'round'});
    for (const point of observations) {
      if (point) shape('circle',{cx:plotX(point.x),cy:plotY(point.y),r:4,fill:color,stroke:'#fff','stroke-width':1});
    }
  }
  const labels = Math.min(8,points.length);
  for (let index = 0; index < labels; index += 1) {
    const position = Math.round(index * (points.length - 1) / Math.max(1,labels - 1));
    const point = points[position];
    const x = plotX(100 * position / Math.max(1,points.length - 1));
    shape('text',{x,y:222,'font-weight':'bold','text-anchor':'middle','font-size':14},point.label);
    shape('text',{x,y:240,'text-anchor':'middle','font-size':13},
      point.label === point.period ? point.total ? `${point.total} assessed` : 'Not assessed' : point.period);
  }
}

function drawSummaryTable(doc,sheet,model) {
  const table=addSvg(doc,sheet,'g',{role:'table','aria-label':'Reading profile totals'});
  const x=38,y=475,rowHeight=24,width=SHEET_WIDTH-x*2,firstColumn=350;
  const columnWidth=(width-firstColumn)/model.selected.length;
  const rows=[
    ['Reading profile',...model.selected.map(row=>row.period)],
    ['Learners assessed',...model.selected.map(row=>row.total)],
    ...model.rows.map(row=>[row.label,...row.values.map((value,index)=>value.assessed
      ? `${value.count} (${Math.round(value.count/model.selected[index].total*100)}%)` : 'Not assessed')]),
  ];
  rows.forEach((values,rowIndex)=>{
    const top=y+rowIndex*rowHeight;
    const row=addSvg(doc,table,'g',{role:'row'});
    values.forEach((value,column)=>{
      const start=column ? x+firstColumn+(column-1)*columnWidth : x;
      const w=column ? columnWidth : firstColumn;
      const cell=addSvg(doc,row,'g',{role:!rowIndex?'columnheader':column?'cell':'rowheader'});
      addSvg(doc,cell,'rect',{x:start,y:top,width:w,height:rowHeight,fill:rowIndex?'#fff':'#eef2f8',stroke:'#ccd5e2'});
      addSvg(doc,cell,'text',{x:start+9,y:top+16,'font-size':13,'font-weight':!rowIndex||!column?'bold':'normal'},value);
    });
  });
}

function drawPage(doc,report,model,type,mode,lineGrouping,scope) {
  const paper=doc.createElement('section');
  paper.className='analyticsPaper';
  report.appendChild(paper);
  const chartLabel=`Reading profile ${type} graph`;
  const sheet=addSvg(doc,paper,'svg',{class:'analyticsReportSheet',
    width:SHEET_WIDTH,height:SHEET_HEIGHT,viewBox:`0 0 ${SHEET_WIDTH} ${SHEET_HEIGHT}`,
    'font-family':'Arial, sans-serif',fill:'#161c27',role:'img','aria-label':`CRLA Reading Profile Analytics — ${chartLabel}`});
  const shape=(tag,attributes,value)=>addSvg(doc,sheet,tag,attributes,value);
  const context=doc.createElement('canvas').getContext?.('2d');
  const text=(content,y,{center=true,size=14,bold=false,maxWidth=1044}={})=>{
    const value=String(content);
    const attributes={x:center ? SHEET_WIDTH/2 : 38,y,'font-size':size,
      'font-weight':bold?'bold':'normal','text-anchor':center?'middle':'start'};
    if(context){
      context.font=`${bold?'bold':'normal'} ${size}px Arial`;
      if(context.measureText(value).width>maxWidth) Object.assign(attributes,{textLength:maxWidth,lengthAdjust:'spacingAndGlyphs'});
    }
    return shape('text',attributes,value);
  };

  shape('rect',{x:0,y:0,width:SHEET_WIDTH,height:SHEET_HEIGHT,fill:'#fff'});
  text('Republic of the Philippines',47);
  text('Department of Education',66);
  text(scope.schoolName||'School: ______________________________',91,{size:18,bold:true});
  text(`School ID: ${scope.schoolId||'________________'}`,111);
  text('CRLA Reading Profile Analytics',140,{size:24,bold:true});
  text(`School Year: ${scope.year||'Not recorded'} | Section: ${scope.section||'Not recorded'} | Grade 3 English`,166,{center:false});
  text(`Assigned teacher: ${scope.teacherName||'____________________________'}`,185,{center:false});
  text(model.selected.map(row=>row.period).join(' / '),204,{center:false});

  const plot=shape('g',{transform:'translate(40 201)',role:'img','aria-label':chartLabel});
  const draw=(tag,attributes,value)=>addSvg(doc,plot,tag,attributes,value);
  if (type==='bar') drawBarChart(draw,model,mode);
  else drawLineChart(draw,model,mode,lineGrouping);
  const legend=shape('g',{'aria-label':'Reading profile legend'});
  Object.entries(READING_PROFILE_COLORS).forEach(([label,color],index)=>{
    const x=103+index*190;
    addSvg(doc,legend,'rect',{x,y:452,width:14,height:7,rx:2,fill:color});
    addSvg(doc,legend,'text',{x:x+20,y:460,'font-size':13},label);
  });
  drawSummaryTable(doc,sheet,model);
  const note=type==='line' && lineGrouping==='dates'
    ? 'Each date shows completed results recorded so far in its assessment period.'
    : 'Percentages use completed assessments only.';
  text(note,660,{center:false,size:12});

  text('Prepared by:',688,{size:13});
  const teacherName=text(String(scope.teacherName || ' ').toUpperCase(),730,{size:17,bold:true,maxWidth:450});
  teacherName.setAttribute('class','analyticsTeacherName');
  shape('line',{class:'analyticsSignatureLine',x1:360,x2:760,y1:737,y2:737,stroke:'#293343','stroke-width':1});
  text('Signature over printed name of assigned teacher',754,{size:12});
  text('Date signed: ____________________',772,{size:12});
}

// Print and PDF export share these fixed-size pages, one signed page per graph.
export function createAnalyticsReport(doc,{periods,selection='all',mode='percent',lineGrouping='periods',graph='bar',scope={}}) {
  const model=profileComparisonData(periods,selection);
  const report=doc.createElement('section');
  report.className='formalAnalytics';
  const graphs=graph==='both'?['bar','line']:[graph==='line'?'line':'bar'];
  for(const type of graphs) drawPage(doc,report,model,type,mode,lineGrouping,scope);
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

async function renderPageAt300Dpi(svg) {
  const canvas=document.createElement('canvas');
  canvas.width=Math.round(297 / 25.4 * 300);
  canvas.height=Math.round(210 / 25.4 * 300);
  const artwork=new Blob([new XMLSerializer().serializeToString(svg)],{type:'image/svg+xml;charset=utf-8'});
  const url=URL.createObjectURL(artwork);
  try {
    const image=new Image();
    image.src=url;
    await image.decode();
    const context=canvas.getContext('2d');
    if(!context) throw new Error('Unable to render the analytics page.');
    context.drawImage(image,0,0,canvas.width,canvas.height);
    const png=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
    if(!png) throw new Error('Unable to prepare the analytics page.');
    return await png.arrayBuffer();
  } finally {
    URL.revokeObjectURL(url);
    canvas.width=0;
    canvas.height=0;
  }
}

export async function exportReadingProfileAnalytics(options) {
  const report=createAnalyticsReport(document,options);
  const pdf=await PDFDocument.create();
  pdf.setTitle('CRLA Reading Profile Analytics');
  for(const svg of report.querySelectorAll('.analyticsReportSheet')){
    const image=await pdf.embedPng(await renderPageAt300Dpi(svg));
    const page=pdf.addPage(PAGE_IN_POINTS);
    page.drawImage(image,{x:0,y:0,width:PAGE_IN_POINTS[0],height:PAGE_IN_POINTS[1]});
  }
  const filename=['CRLA Reading Profile Analytics',options.scope?.section,options.scope?.year,
    options.graph==='both'?'Bar and Line Graphs':options.graph==='line'?'Line Graph':'Bar Graph']
    .filter(Boolean).join(' - ');
  downloadBlob(new Blob([await pdf.save()],{type:'application/pdf'}),`${filename}.pdf`);
}
