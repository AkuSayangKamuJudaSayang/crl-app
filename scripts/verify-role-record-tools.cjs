const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),crypto=require('node:crypto');
const React=require('react'),{renderToStaticMarkup:render}=require('react-dom/server'),load=require('./load-ui-component.cjs');
(async()=>{
 const shared=await import('../lib/classWorkspace.mjs'),comparison=await import('../lib/coordinatorResultView.mjs');
 const printDialogSource=fs.readFileSync('components/RecordsPrintDialog.jsx','utf8'),printDialogCss=fs.readFileSync('components/RecordsPrintDialog.module.css','utf8');
 const {PRINT_TIMELINES}=await load('components/RecordsPrintDialog.jsx');
 assert.deepEqual(JSON.parse(JSON.stringify(PRINT_TIMELINES)),[['BoSY','Beginning of School Year'],['MoSY','Middle of School Year'],['EoSY','End of School Year']]);
 assert.ok(printDialogSource.includes('>{value} - {meaning}</option>'));
 assert.ok(printDialogSource.includes("busy?'Please wait…':'Print'"));assert.ok(!printDialogSource.includes('>Print {period}</button>'));
 assert.ok(printDialogCss.includes('.actions button:last-child{background:#2678b9;border-color:#2678b9;color:#fff}'));
 assert.ok(printDialogSource.includes('buildOfflineAssessmentWorkbook'));assert.ok(printDialogSource.includes('readWorkbookPrintModel'));assert.ok(printDialogSource.includes('createWorkbookPrintPages'));
 assert.ok(!printDialogSource.includes('AssessmentRecordViews'),'Print must consume the generated XLSX, never an approximate screen table');
 assert.ok(printDialogSource.includes('generation!==request.current'));assert.ok(printDialogSource.includes('classSectionId:scope.selectedClass.id'));
 const teacher=fs.readFileSync('app/teacher/page.jsx','utf8'),coordinator=fs.readFileSync('components/CoordinatorRecords.jsx','utf8');assert.ok(teacher.includes('<RecordsPrintDialog scope={recordsPrintScope}'));assert.ok(coordinator.includes('<RecordsPrintDialog scope={printScope}'));assert.ok(teacher.includes('disabled={scoresheetDirty||!learnersLoaded}'));
 assert.ok(coordinator.includes('learners:learners.map(row=>({...row,class_section_id:sectionId}))'),'Same virtual read-only scope as coordinator Excel export');
 console.log('PASS shared workbook print pipeline, selected timeline and report types, async cancellation, disabled unsaved drafts, A4 guidance and identical role scope');

 const school='123456',sectionA=crypto.randomUUID(),sectionB=crypto.randomUUID(),foreign=crypto.randomUUID();let emptyDirectory=false,latestQuery;
 const session=(id,period,label)=>({id,assessmentPeriod:period,isCompleted:true,dateAdministered:'2026-11-16',overallClassification:label,sessionMetrics:{task1Score:9,task2Score:9}});
 const rows=[{id:1,classSectionId:sectionA,assessmentSessions:[session(1,'BoSY','Low Emerging Reader'),session(2,'MoSY','Developing Reader')]},{id:2,classSectionId:sectionB,assessmentSessions:[session(3,'BoSY','High Emerging Reader'),session(4,'MoSY','Reading At Grade Level')]}];
 const prisma={globalSchoolYear:{findFirst:async q=>q.where.startYear===2026&&q.where.schoolId===school?{startYear:2026,label:'2026-2027'}:null},schoolYearSectionInsertion:{findMany:async q=>{assert.equal(q.where.schoolId,school);assert.equal(q.where.globalSchoolYear.deletedAt,null);return emptyDirectory?[]:[{schoolSection:{id:sectionA,name:'Sample A',classes:[{unassignedAt:null,teacher:{fullName:'Teacher A'},_count:{learners:1}}]}},{schoolSection:{id:sectionB,name:'Sample B',classes:[{unassignedAt:null,teacher:{fullName:'Teacher B'},_count:{learners:1}}]}}];}},classSection:{findMany:async q=>{assert.equal(q.where.teacher.schoolId,school);assert.equal(q.where.schoolYear.startYear,2026);return q.where.schoolSectionId.in.map(id=>({id}));}},learner:{findMany:async q=>{latestQuery=q;assert.equal(q.where.teacher.schoolId,school);assert.equal(q.select.assessmentSessions.where.isCompleted,true);return rows.filter(row=>q.where.classSectionId.in.includes(row.classSectionId));}}};
 const ctx=vm.createContext({prisma,...shared,Date,Number,Set,Map});vm.runInContext(fs.readFileSync('lib/coordinatorAdmin.js','utf8').replace(/^import .*;\s*/gm,'').replace(/^export /gm,''),ctx);
 const api=(year,section)=>ctx.coordinatorGet('coordinator_analytics',new URLSearchParams({start_year:year,section_id:section}),{schoolId:school,role:'reading_coordinator'});
 const combined=await api('2026','all');assert.equal(combined.learners.length,2);assert.equal(combined.section,'All sections');assert.equal(combined.assignedTeacherName,'Teacher A, Teacher B');assert.equal(latestQuery.where.classSectionId.in.length,2);
 const periods=comparison.coordinatorAnalyticsPeriods(combined.learners);assert.deepEqual(periods.map(p=>p.total),[2,2,0]);assert.equal(periods[1].profiles[2].count,1);assert.equal(periods[1].profiles[4].count,1);
 assert.equal((await api('2026',sectionA)).learners.length,1);await assert.rejects(()=>api('2026',foreign),e=>e.status===404);await assert.rejects(()=>api('2027','all'),e=>e.status===404);await assert.rejects(()=>api('bad','all'),e=>e.status===400);emptyDirectory=true;assert.equal((await api('2026','all')).learners.length,0);
 const chartCss=require('postcss').parse(fs.readFileSync('components/AssessmentResults.css','utf8')),geometry={};chartCss.walkRules(rule=>{if(rule.selector===':is(.analyticsProgressPanel,.analyticsChartDialog) .analytics2dBar')for(const d of rule.nodes)geometry[d.prop]=d.value;});
 assert.equal(geometry.position,'absolute');assert.equal(geometry.bottom,'0');assert.equal(geometry.border,'0');assert.equal(geometry.height,'max(2px,var(--bar-height))');assert.equal(geometry.background,'var(--bar-color)');

 const analyticsSource=fs.readFileSync('components/CoordinatorAnalytics.jsx','utf8');assert.ok(analyticsSource.includes('<option value="all">All sections</option>'));assert.ok(analyticsSource.includes('<ReadingProfileProgressChart'));assert.ok(analyticsSource.includes('singleGraph={section===\'all\'}'));
 console.log('PASS real coordinator analytics handler: all/single/empty sections, complete completed-only rosters, assigned teachers, accurate period denominators, foreign/deleted/invalid scope rejection and shared baseline geometry');
})().catch(e=>{console.error(e);process.exitCode=1;});
