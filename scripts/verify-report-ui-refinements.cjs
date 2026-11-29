const assert=require('node:assert/strict'),fs=require('node:fs'),React=require('react'),{renderToStaticMarkup}=require('react-dom/server'),postcss=require('postcss');
(async()=>{
 const load=require('./load-ui-component.cjs'),shared=await load('components/SharedAssessmentResults.jsx'),labels=['Low Emerging Reader','High Emerging Reader','Developing Reader','Transitioning Reader','Reading At Grade Level'];
 const periods=['BoSY','MoSY','EoSY'].map(period=>({period,total:period==='EoSY'?0:10,profiles:labels.map(label=>({label,count:2,percent:20}))}));
 const html=renderToStaticMarkup(React.createElement(shared.ReadingProfileProgressChart,{periods,mode:'percent',onModeChange(){},onExpand(){},selection:'all',onSelectionChange(){}}));
 assert.equal((html.match(/class="analytics2dBar"/g)||[]).length,20);
 assert.equal((html.match(/aria-haspopup="dialog"/g)||[]).length,4);
 assert.ok(html.includes('Not assessed yet'));
 assert.match(html,/BoSY. Low Emerging Reader: 2 learners \(20%\)/);
 assert.match(html,/aria-description="2 learners \(20%\) can recognize many letters and sounds/);
 assert.ok(html.includes('aria-label="Line graph"'));
 assert.doesNotMatch(html,/analyticsComparisonTable|Compare reading profiles across timelines|<table/);
 const marks=await load('components/ReadingProfileChartMarks.jsx'),{profileComparisonData}=await import('../lib/profileComparison.mjs');
 const gap=[periods[0],{...periods[1],total:0},{...periods[2],total:4,profiles:[{label:labels[0],count:4,percent:100}]}];
 const renderLine=(selection,mode)=>renderToStaticMarkup(React.createElement(marks.AnalyticsProfileLines,{comparison:profileComparisonData(gap,selection),mode,details:{},color:()=> '#243e62'}));
 const line=renderLine('all','percent');
 assert.match(line,/d="M 0 80 M 100 0"/);assert.match(line,/MoSY<\/strong><small>Not assessed/);
 assert.match(line,/EoSY. High Emerging Reader: 0 learners \(0%\)/);
 assert.match(renderLine('BoSY-EoSY','count'),/d="M 0 80 L 100 60"/);
 assert.doesNotMatch(renderLine('BoSY-EoSY','count'),/MoSY/);
 const {summarizeProfilePeriod,profileGraphScale}=await import('../lib/profileComparison.mjs');
 const dated=summarizeProfilePeriod('BoSY',[
  {profile:labels[0],date:'2026-10-01T15:30:00Z'},{profile:labels[2],date:'2026-10-01T17:30:00Z'},
  {profile:labels[2],date:'2026-10-02T18:15:00Z'},{profile:labels[0],date:'2026-10-04'},
 ]);
 assert.deepEqual(dated.daily.map(day=>[day.label,day.total,day.profiles[0].percent]),[['Oct 1',1,100],['Oct 2',2,50],['Oct 3',3,33],['Oct 4',4,50]]);
 assert.deepEqual(dated.daily.at(-1).profiles,dated.profiles);
 assert.deepEqual(summarizeProfilePeriod('MoSY',[{profile:labels[0],date:null}]).daily,[]);
 assert.deepEqual(profileGraphScale(38,'count').ticks,[0,10,20,30,40]);
 assert.deepEqual(profileGraphScale(38,'percent').ticks,[0,10,20,30,40,50,60,70,80,90,100]);
 const datedLine=renderToStaticMarkup(React.createElement(marks.AnalyticsProfileLines,{comparison:profileComparisonData([dated,...gap.slice(1)]),mode:'percent',grouping:'dates',details:{},color:()=>'#243e62'}));
 assert.match(datedLine,/Oct 3/);assert.match(datedLine,/L 40 67 L 60 50 M 100 0/);assert.doesNotMatch(datedLine,/stroke-dasharray/);
 const isolated=renderToStaticMarkup(React.createElement(marks.AnalyticsProfileLines,{comparison:profileComparisonData([dated,...gap.slice(1)],'BoSY-EoSY'),mode:'percent',grouping:'periods',details:{},color:()=> '#243e62',profile:labels[0]}));
 assert.equal((isolated.match(/<path /g)||[]).length,1);assert.ok(isolated.includes('Low Emerging Reader:'));assert.doesNotMatch(isolated,/High Emerging Reader|MoSY/);
 assert.match(html,/aria-label="Reading profile legend"/);assert.equal((html.match(/class="analyticsLegendBar"/g)||[]).length,5);
 const barLegend=markup=>markup.split('aria-label="Reading profile legend">')[1].split('</div>')[0];
 assert.doesNotMatch(barLegend(html),/<button|aria-pressed/);
 const enlarged=renderToStaticMarkup(React.createElement(shared.AnalyticsPeriodChartDialog,{period:periods[0],periods,mode:'percent',onClose(){}}));
 assert.doesNotMatch(barLegend(enlarged),/<button|aria-pressed/);
 assert.match(datedLine,/pointer-events="stroke"/);
 assert.match(datedLine,/0 learners \(0%\) are in this reading profile/);
 assert.doesNotMatch([html,datedLine,enlarged].join(' '),/DepEd Memorandum|Grade [123]/);



 const css=postcss.parse(fs.readFileSync('components/AssessmentResults.css','utf8')),palette={};css.walkRules(rule=>{if(rule.selector.startsWith('html[data-crl-theme] .analyticsIndividualPrint button.toolbarButton.')){const name=rule.selector.includes('individualPrintButton')?'print':'export',state=rule.selector.includes(':hover')?'hover':'normal';for(const d of rule.nodes)if(d.prop==='background'){assert.ok(d.important);palette[name+state]=d.value;}}});assert.equal(palette.printnormal,'#7451ad');assert.equal(palette.exportnormal,'#287c53');assert.notEqual(palette.printhover,palette.printnormal);assert.notEqual(palette.exporthover,palette.exportnormal);
 const teacher=fs.readFileSync('app/teacher/page.jsx','utf8'),coord=fs.readFileSync('components/CoordinatorAnalytics.jsx','utf8');assert.ok(!teacher.includes('CLEAN_PRINT_HINT')&&!coord.includes('CLEAN_PRINT_HINT'));assert.ok(teacher.includes('.statCardWide{grid-column:1/-1;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}'));
 const source=fs.readFileSync('components/CoordinatorRecords.jsx','utf8'),directory=fs.readFileSync('components/CoordinatorRecordDirectory.module.css','utf8');assert.ok(source.includes('className={styles.recordPrintButton}')&&source.includes('className={styles.recordExportButton}'));assert.match(directory,/\.list\{margin-top:24px;/);
 const approval=(await load('components/StaffApprovalRequests.jsx')).default,entries=[{id:1,role:'teacher',fullName:'Pending Teacher',createdAt:'2026-11-17'},{id:2,role:'reading_coordinator',fullName:'Pending Coordinator',createdAt:'2026-11-17'}];const admin=renderToStaticMarkup(React.createElement(approval,{reviewer:'admin',entries})),coordinator=renderToStaticMarkup(React.createElement(approval,{reviewer:'coordinator',entries}));assert.ok(admin.includes('Pending Coordinator')&&!admin.includes('Pending Teacher'));assert.ok(coordinator.includes('Pending Teacher')&&!coordinator.includes('Pending Coordinator'));
 const vm=require('node:vm'),statusContext=vm.createContext({});vm.runInContext(teacher.slice(teacher.indexOf('function statusForLearner('),teacher.indexOf('/* ---------------------------------------------------------------------------',teacher.indexOf('function statusForLearner('))),statusContext);
 for(let mask=0;mask<8;mask++){const completed=['BoSY','MoSY','EoSY'].filter((_,i)=>mask&(1<<i)),rows=completed.map(assessment_period=>({learner_id:5,assessment_period,is_completed:true}));rows.push({learner_id:6,assessment_period:'EoSY',is_completed:true},{learner_id:5,assessment_period:'EoSY',is_completed:false});assert.equal(statusContext.statusForLearner(5,rows).label,mask===7?'All Assessment Completed':completed.length?'Completed: '+completed.join(' and '):'No Assessment');}
 assert.ok(fs.readFileSync('components/SystemAdminDashboard.jsx','utf8').includes("'Account approvals',\n  'Unlock requests',\n  'Logs'"));
 console.log('PASS labelled chart marks, separate enlargement buttons, unassessed periods and graph controls, persistent scoped purple/green palette with separate hover colors, centered EoSY, spaced directory, styled record actions, removed analytics hint and role-filtered approvals');
})().catch(e=>{console.error(e);process.exitCode=1;});
