import assert from 'node:assert/strict';import fs from 'node:fs';import JSZip from 'jszip';import * as XLSX from 'xlsx';
import {buildScoresheetWorkbook} from '../lib/excelExport.js';
import {readWorkbookPrintModel,createWorkbookPrintPages} from '../lib/workbookPrint.mjs';
import {workbookFixture} from './lib/workbookFixture.mjs';
import {buildIndividualSummaryWorkbook} from '../lib/individualSummaryExport.js';
// Strict lexical/nesting check catches malformed generated attributes which
// tolerant spreadsheet readers silently accept, but Excel repairs on opening.
function assertXml(xml,name){const stack=[];for(const m of xml.matchAll(/<(\/?)([A-Za-z_][\w:.-]*)\b([^>]*?)(\/?)>/g)){const [,close,tag,attrs,self]=m;if(close){assert.equal(stack.pop(),tag,name);continue;}assert.equal(attrs.replace(/[\w:.-]+="[^"]*"/g,'').trim(),'','Malformed attribute in '+name);if(!self)stack.push(tag);}assert.equal(stack.length,0,name);}
class Node{constructor(tag){this.tagName=tag;this.children=[];this.attributes={};this.value='';}appendChild(n){this.children.push(n);return n;}append(...n){this.children.push(...n);}setAttribute(k,v){this.attributes[k]=String(v);}set textContent(v){this.value=String(v);this.children=[];}get textContent(){return this.value+this.children.map(c=>c.textContent).join(' ');}}
const doc={createElement:tag=>new Node(tag),createElementNS:(_,tag)=>new Node(tag)};
for(const period of ['BoSY','MoSY','EoSY']){
 const input=workbookFixture(33,period),bytes=await buildScoresheetWorkbook(input),zip=await JSZip.loadAsync(bytes);
 for(const file of Object.values(zip.files))if(!file.dir&&/\.(xml|rels)$/.test(file.name))assertXml(await file.async('string'),file.name);
 const model=await readWorkbookPrintModel(bytes,['scoresheet','class-record','summary']),[score,record,summary]=model.sheets;
 for(const file of Object.values(zip.files))if(/^xl\/worksheets\/sheet\d+\.xml$/.test(file.name)){const xml=await file.async('string');assert.ok(!xml.includes('<pane'),'No frozen or split panes in any exported sheet');assert.equal((xml.match(/<selection\b/g)||[]).length,1);assert.ok(xml.includes('activeCell="A1"'));}
 assert.equal(score.cells.get('3:3').value,period);assert.equal(score.cells.get('43:3').value,'EXAMPLE, LEARNER 33');assert.equal(record.cells.get('40:3').value,'EXAMPLE, LEARNER 33');
 assert.equal(score.cells.get('9:13').value,'Total');assert.equal(score.cells.get('10:13').value,'Mins');assert.equal(score.cells.get('10:14').value,'Secs');assert.ok(score.merges.some(([a,b])=>a.row===9&&a.col===13&&b.row===9&&b.col===14));assert.ok(!score.merges.some(([a])=>a.row===10&&a.col===13));
 for(const [s,column]of [[score,21],[record,17]]){const cell=s.cells.get(`${s.headerRows+1}:${column}`);assert.equal(model.styles[cell.style].wrap,false);assert.equal(cell.value,input.rows[0].remarks);assert.ok(s.rows[s.headerRows]===36);assert.ok(s.cols[column-1]>250);}
 assert.equal(model.styles[score.cells.get('10:3').style].size,13);
 assert.equal(model.styles[score.cells.get('11:4').style].size,13);
 // Preserve Class Record's separate language bands. On Class Summary the
 // template's reading-profile blocks must be the only green table cells.
 for(const [sheet,row,col,fill]of [[record,8,5,'#DDEBF7'],[record,8,11,'#E2EFDA'],[record,8,16,'#E2EFDA']])assert.equal(model.styles[sheet.cells.get(`${row}:${col}`).style].fill,fill);
 let checkedSummaryCells=0;
 for(const row of [8,9,10,11,13,14,19,20,21,22,23,24]){
  const maxCol=row<19?19:15;
  for(let col=1;col<=maxCol;col++){
   const cell=summary.cells.get(`${row}:${col}`);
   if(!cell)continue;
   checkedSummaryCells++;
   const profileCell=row<19?col>=15:col>=11;
   const totalRow=[13,14,21,24].includes(row);
   const expected=profileCell?'#E2EFD9':totalRow?'#F2F2F2':'#FFFFFF';
   assert.equal(model.styles[cell.style].fill,expected,
    `Class Summary ${row}:${col} must be ${profileCell?'green Reading Profile':'neutral'} for ${period}`);
  }
 }
 assert.ok(checkedSummaryCells>=140,`Expected table styles to cover both complete Class Summary tables; found ${checkedSummaryCells}`);
 const summaryPrint=createWorkbookPrintPages(doc,{...model,sheets:[summary]});
 const printedGroups=(function walk(node){return [node,...node.children.flatMap(walk)];})(summaryPrint.element)
  .filter(node=>node.attributes?.role==='cell');
 const printFill=(row,col)=>printedGroups.find(n=>n.attributes['data-row']===String(row)&&n.attributes['data-column']===String(col))
  ?.children.find(n=>n.tagName==='rect')?.attributes.fill;
 for(const [row,col,expected]of [[10,1,'#FFFFFF'],[10,15,'#E2EFD9'],[13,1,'#F2F2F2'],[13,19,'#E2EFD9'],[22,1,'#FFFFFF'],[22,11,'#E2EFD9'],[24,1,'#F2F2F2'],[24,15,'#E2EFD9']]){
  assert.equal(printFill(row,col),expected,`Printed Class Summary cell ${row}:${col} must match the exported workbook fill`);
 }
 assert.ok(score.cols[12]===score.cols[13]);assert.ok(record.cols[7]>=115);assert.ok(record.cols[13]>=115);
 const charts=summary.drawings.filter(d=>d.chart);assert.equal(charts.length,6);const filipino=charts.find(d=>/Filipino by Assessment Part 1/.test(d.chart.title)).chart;assert.equal(filipino.series.length,4);assert.deepEqual(filipino.series.map(s=>s.values),Array.from({length:4},()=>[0,0,0]));assert.deepEqual(filipino.series.map(s=>s.color),['#FF0000','#FFC000','#00B0F0','#70AD47']);assert.deepEqual(filipino.series[0].categories,['Male\nFilipino','Female\nFilipino','Total\nFilipino']);
 const detailRight=summary.cols.slice(0,15).reduce((a,b)=>a+b,0),pie=charts.find(d=>d.chart.pie);assert.ok(pie.x>=detailRight,'Pie never covers the percentage table');assert.deepEqual(pie.chart.series[0].pointColors,{0:'#0070C0',1:'#FF0000'});
 for(const choice of ['scoresheet','class-record','summary','all']){const selected={...model,sheets:choice==='all'?model.sheets:model.sheets.filter(s=>s.view===choice)},out=createWorkbookPrintPages(doc,selected);assert.ok(out.element.children.length>=(choice==='all'?4:choice==='summary'?2:1));assert.match(out.css,/@page\{size:A4 landscape;margin:0\}/);assert.ok(!out.css.includes('overflow:hidden'),'No clipping containers in print');assert.ok(out.css.includes('print-color-adjust:exact!important'));assert.ok(out.css.includes('.xlSheet{display:block;width:100%;height:auto;max-width:100%'),'SVG fits the actual native page width');assert.ok(!out.css.includes('position:absolute'),'No transformed HTML canvas');if(choice==='summary'){assert.ok(out.element.textContent.includes('48%')&&out.element.textContent.includes('52%'));assert.ok(!out.element.textContent.includes('Male: 16'));}assert.ok(!out.element.textContent.includes('<script>'));if(choice==='scoresheet'||choice==='all')assert.ok(out.element.textContent.includes('EXAMPLE, LEARNER 33'));}
 // Follow each actual cell through all printed pages: no duplicated or
 // missing learners, and every word of every remark remains in SVG text.
 const printed=createWorkbookPrintPages(doc,model),walk=n=>[n,...n.children.flatMap(walk)];
 for(const [sheet,remarksColumn]of [[score,21],[record,17]]){
  const pages=printed.element.children.filter(n=>n.attributes['data-workbook-sheet']===sheet.name),cells=pages.flatMap(walk).filter(n=>n.attributes.role==='cell'&&Number(n.attributes['data-row'])>sheet.headerRows);
  const names=cells.filter(n=>n.attributes['data-column']==='3');assert.equal(names.length,33);
  for(let index=0;index<33;index++){
   const row=sheet.headerRows+1+index,remark=cells.find(n=>n.attributes['data-row']===String(row)&&n.attributes['data-column']===String(remarksColumn));
   assert.equal(remark.textContent.replace(/\s+/g,' ').trim(),input.rows[index].remarks.replace(/\s+/g,' ').trim(),'Every printed remark word survives wrapping');
  }
 }
 for(const sheet of ['sheet2','sheet3','sheet4']){const xml=await zip.file(`xl/worksheets/${sheet}.xml`).async('string');assert.match(xml,/<pageSetup paperSize="9" orientation="landscape" fitToWidth="1" fitToHeight="0"/);}
 assert.match(await zip.file('xl/charts/chart1.xml').async('string'),/<c:plotVisOnly val="0"/);
 const summaryXml=await zip.file('xl/worksheets/sheet4.xml').async('string');assert.match(summaryXml,/<dimension ref="A1:T95"/);assert.ok(summaryXml.indexOf('<rowBreaks')<summaryXml.indexOf('<drawing'));
}
for(const count of [0,90,125]){const bytes=await buildScoresheetWorkbook(workbookFixture(count)),model=await readWorkbookPrintModel(bytes,['scoresheet','class-record']);const pages=createWorkbookPrintPages(doc,model);if(count)assert.ok(pages.element.textContent.includes('EXAMPLE, LEARNER '+count));assert.ok(pages.element.children.length>0);}
const highlighted=workbookFixture(1);highlighted.rows[0].readingProfile='High Emerging Reader';const highlightedModel=await readWorkbookPrintModel(await buildScoresheetWorkbook(highlighted),['scoresheet','class-record']);for(const [sheet,col,row]of [[highlightedModel.sheets[0],20,11],[highlightedModel.sheets[1],16,8]]){const style=highlightedModel.styles[sheet.cells.get(`${row}:${col}`).style];assert.equal(style.fill,'#FFC7CE');assert.equal(style.color,'#9C0006');}
const learner={id:11,first_name:'Example',last_name:'Pupil',lrn:'000000000001',sex:'Female',class_section_id:'a'},assessment={id:21,learner_id:11,assessment_period:'BoSY',is_completed:true},context={learner,assessment,detail:{...assessment,task1_score:9,task2_score:8,timer_seconds:60,words_read:98,total_miscues:2,miscue_accuracy:98,story_number:1,story_title:'Example Story',story_text:Array(100).fill('word').join(' '),story_questions:Array.from({length:6},(_,i)=>({text:`Question ${i+1}?`,possibleAnswer:'Example answer'})),comprehension_score:4,comprehension_results:Array.from({length:6},(_,i)=>({question_index:i,is_correct:i<4})),passage_miscues:[{word_index:0,miscue_type:'Substitution',misread_word:'world'},{word_index:4,miscue_type:'Omission'}],experience_rating:4,observation_level:3,remarks:'=This is saved text, never a formula'},section:{id:'a',name:'Example',schoolYearId:'y',teacherId:7},year:{id:'y',label:'2026-2027'},teacher:{id:7,full_name:'Example Teacher',school_name:'Example School',school_id:'123456'},period:'BoSY'};
const exported=await buildIndividualSummaryWorkbook(context),individualZip=await JSZip.loadAsync(await exported.blob.arrayBuffer());for(const file of Object.values(individualZip.files))if(!file.dir&&/\.(xml|rels)$/.test(file.name))assertXml(await file.async('string'),file.name);const book=XLSX.read(await exported.blob.arrayBuffer(),{type:'array'});assert.equal(book.SheetNames.length,5);assert.equal(book.Sheets['Individual Summary'].B3.v,'Example Teacher');assert.ok(Object.values(book.Sheets['Individual Summary']).some(c=>c?.v===context.detail.remarks&&!c.f));assert.equal(book.Sheets['Miscue Evidence'].A2.v,'word');assert.equal(book.Sheets['Miscue Evidence'].C2.v,'world');assert.equal(book.Sheets.Observations.B4.v,4);assert.equal(book.Sheets.Observations.B5.v,'Level 3');assert.ok(exported.filename.endsWith('.xlsx'));
await assert.rejects(()=>buildIndividualSummaryWorkbook({...context,period:'MoSY'}),/full saved result/);await assert.rejects(()=>buildIndividualSummaryWorkbook({...context,learner:{...learner,class_section_id:'other'}}),/full saved result/);
const source=fs.readFileSync('components/SharedAssessmentResults.jsx','utf8');assert.ok(source.includes('individualPrintButton'));assert.ok(source.includes('individualExportButton'));assert.ok(source.includes('generation===individualExportGeneration.current'));const directory=fs.readFileSync('components/CoordinatorLearnerRecords.jsx','utf8');assert.ok(directory.includes('variant="record-list"'));assert.ok(directory.includes('<ClassDialog title={`Assessment Records'));assert.ok(!directory.includes('Exports include BoSY'));assert.ok(directory.includes('aria-haspopup="dialog"'));assert.ok(!fs.readFileSync('app/teacher/page.jsx','utf8').includes('TeacherRecordsExport'));
console.log('PASS profile-only-green Class Summary XLSX/SVG-print layout, strict OOXML, workbook-derived A4 pages, 33/90/125/empty rosters, all timeline/report choices, real merged time headers, fully wrapped printable remarks, 6 cached charts, blank Filipino series/theme colors, separated pie, individual saved-evidence XLSX and scope rejection, modal directory and removed teacher bulk control');

const { exportTeacherClassWorkbook } = await import('../lib/teacherClassWorkbook.mjs');
const classWorkbookInput = {
  teacher: context.teacher, section: context.section, year: context.year, period: 'BoSY', mode: 'scoresheet',
  learners: [
    { ...learner, teacher_id: 7, last_name: 'Pending' },
    { ...learner, teacher_id: 7, id: 12, last_name: 'Unassessed' },
    { ...learner, teacher_id: 7, id: 13, last_name: 'Other Section', class_section_id: 'other' },
    { ...learner, teacher_id: 8, id: 14, last_name: 'Other Teacher' },
  ],
  assessments: [
    { ...context.detail, teacher_id: 7, id: -313, date_administered: '2026-12-13', offline_pending: true },
    { ...context.detail, teacher_id: 7, date_administered: '2026-11-03', task1_score: 3 },
    { ...context.detail, teacher_id: 8, id: 55, date_administered: '2027-01-03', task1_score: 1 },
    { ...context.detail, learner_id: 13, id: -316, offline_pending: true },
  ],
};
const originalFetch = globalThis.fetch;
try {
  globalThis.fetch = async path => new Response(fs.readFileSync('public' + path));
  const pendingExport = await exportTeacherClassWorkbook({
    ...classWorkbookInput,
    fetcher: async () => assert.fail('A completed pending result must come from the device, even while online'),
  });
  assert.equal(pendingExport.source, 'device');
  const pendingModel = await readWorkbookPrintModel(new Uint8Array(await pendingExport.blob.arrayBuffer()), ['scoresheet','class-record','summary']);
  const [pendingScore,pendingRecord,pendingSummary] = pendingModel.sheets;
  assert.match(pendingScore.cells.get('11:3').value, /Pending/i);
  assert.equal(String(pendingScore.cells.get('11:6').value), '9');
  assert.match(pendingScore.cells.get('12:3').value, /Unassessed/i);
  assert.ok(!pendingScore.cells.get('12:6')?.value);
  assert.match(pendingRecord.cells.get('8:3').value, /Pending/i);
  assert.equal(pendingSummary.drawings.filter(item => item.chart).length, 6);
  const classWorkbookText = pendingModel.sheets.flatMap(sheet => [...sheet.cells.values()].map(cell => cell.value)).join(' ');
  assert.doesNotMatch(classWorkbookText, /Other (?:Section|Teacher)/i);

  const synced = { ...classWorkbookInput, assessments: classWorkbookInput.assessments.slice(1) };
  const cloud = await exportTeacherClassWorkbook({
    ...synced,
    fetcher: async url => {
      assert.match(url, /class_section_id=a/);
      return new Response(await pendingExport.blob.arrayBuffer(), { headers: { 'Content-Type': pendingExport.blob.type } });
    },
  });
  assert.equal(cloud.source, 'server');
  for (const [status, headers] of [[500, {}], [404, { 'x-railway-fallback': 'true' }]]) {
    const result = await exportTeacherClassWorkbook({
      ...synced, fetcher: async () => Response.json({error:'Unavailable'}, {status,headers}),
    });
    assert.equal(result.source, 'device');
    assert.ok(result.blob.size > 1000);
  }
  for (const status of [401,403,404]) {
    await assert.rejects(() => exportTeacherClassWorkbook({
      ...synced, fetcher: async () => Response.json({error:'Class access denied'}, {status}),
      buildOffline: async () => assert.fail('A normal access error cannot fall back to offline reporting'),
    }), /Class access denied/);
  }
  await assert.rejects(() => exportTeacherClassWorkbook({ ...synced, section:{...context.section,teacherId:8} }), /assigned to your account/);
} finally {
  globalThis.fetch = originalFetch;
}
console.log('PASS real class XLSX uses the latest completed pending result, excludes other classes and teachers, and survives a Railway edge 404 without masking class access errors');
