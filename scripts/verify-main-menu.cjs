/* Actual dashboard JSX/CSS with synthetic records only. --browser is optional. */
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),React=require('react'),{renderToStaticMarkup}=require('react-dom/server');
(async()=>{
 const source=fs.readFileSync('app/teacher/page.jsx','utf8').replace(/\r\n/g,'\n'),swc=require('next/dist/build/swc');
 const transform=async(text,filename)=>(await swc.transform(text,{filename,jsc:{parser:{syntax:'ecmascript',jsx:true},transform:{react:{runtime:'automatic'}}},module:{type:'commonjs'}})).code;
 const tabs=source.slice(source.indexOf('const TABS ='),source.indexOf('const PERIODS ='));
 const start=source.indexOf('<div className="bentoGrid">'),end=source.indexOf('\n          </section>\n        )}',start),fragment=source.slice(start,end);
 assert.ok(start>0&&end>start);
 const iconCode=await transform(fs.readFileSync('components/TeacherMenuIcon.jsx','utf8'),'TeacherMenuIcon.jsx');
 const iconContext={module:{exports:{}},require};iconContext.exports=iconContext.module.exports;vm.runInNewContext(iconCode,iconContext);const TeacherMenuIcon=iconContext.module.exports.default;
 const code=await transform(tabs+'export default function View(){return ('+fragment+');}','Menu.jsx');
 const rows=Array.from({length:5},(_,i)=>({learner:{id:i+1,name:i===4?'A Very Long Synthetic Learner Name With Several Parts':'Example Learner '+(i+1),lrn:'PRIVATE-IDENTIFIER'},hasBosy:i>0,hasMosy:i>1,hasEosy:i>2,profile:'PRIVATE-PROFILE'}));
 const base={allLearners:[],learnerPeriodResults:new Map(),PERIODS:["BoSY","MoSY","EoSY"],TeacherAnalyticsPreview:({onOpen})=>React.createElement("section",{className:"teacherAnalyticsPreview"},React.createElement("button",{onClick:onOpen,"aria-label":"View Full Analytics"},"View Full")),TeacherOverviewProfile:({user})=>React.createElement("div",{className:"teacherOverviewProfile"},user.full_name),user:{full_name:"Synthetic Teacher"},openProfileEditor(){},TeacherMenuIcon,learnersLoaded:true,stats:{total:25,bosy:10,mosy:8,eosy:4,sectionsAssigned:3,assessed:15,profileCounts:{"Low Emerging Reader":4}},latestDashboardRows:rows,loadingData:false,formatName:learner=>learner.name,homeExpanded:false,reportsView:null};
 const calls=[];let expanded=false;
 const ctx={module:{exports:{}},require,...base,setHomeExpanded:update=>{expanded=update(expanded);},openBento:id=>calls.push(id)};ctx.exports=ctx.module.exports;vm.runInNewContext(code,ctx);
 const node=ctx.module.exports.default(),html=renderToStaticMarkup(node),all=[];
 function visit(n){if(!n||typeof n!=='object')return;all.push(n);React.Children.forEach(n.props?.children,visit);}visit(node);
 assert.ok(!/Latest Learner Update|Needs Intervention|Grade Ready|<table/.test(html));
 assert.ok(html.includes('Sections Assigned'));assert.ok(!html.includes('Learners Assessed'));assert.equal(all.filter(n=>String(n.props?.className||'').includes('statCardWide')).length,1);assert.equal(all.filter(n=>/^statCard(?: |$)/.test(String(n.props?.className||''))).length,5);
 assert.equal(all.filter(n=>n.type==='tr').length,0);
 assert.ok(html.includes('>25</div>'));
 assert.match(html,/Synthetic Teacher/);
 assert.match(html,/Low Emerging Readers/);
 assert.doesNotMatch(html,/Assessment Contents/);
 assert.doesNotMatch(html,/Live assessment|Report and Feedback/);
 const chooser=source.indexOf('<ClassScopeSidebar loaded={learnersLoaded} catalog={classCatalog} yearId={selectedSchoolYearId}');
 const live=source.indexOf('<TeacherLiveTimelines catalog={classCatalog}');
 assert.ok(chooser>=0 && live>chooser && live<source.indexOf('panel conductLearnerPanel',live));
 const contents=source.indexOf('View Assessment Contents',live);
 assert.ok(contents>live&&contents<source.indexOf('panel conductLearnerPanel',live));
 assert.match(source,/className="bentoTile conductContentsTile"/);
 assert.match(source,/contentsOpenedFromConduct\.current = false;\s*setActiveTab\("conduct"\)/);

 const header=all.find(n=>n.props?.className==='bentoHomeHead');header.props.onClick();assert.equal(expanded,true);header.props.onClick();assert.equal(expanded,false);
 const buttons=all.filter(n=>n.props?.className==='bentoTile');assert.equal(buttons.length,3);buttons.forEach(n=>n.props.onClick());assert.deepEqual(calls,['conduct','records','recommendations']);
 const labelLines=buttons.slice(0,2).map(button=>button.props.children[0].props.children.map(line=>line.props.children));
 assert.deepEqual(JSON.parse(JSON.stringify(labelLines)),[['Conduct','Assessment'],['Assessment','Records']]);
 console.log('PASS actual menu navigation, revised overview cards and disclosure without learner table');
 if(!process.argv.includes('--browser'))return;
 const os=require('node:os'),path=require('node:path'),{chromium}=require(process.env.CRL_PLAYWRIGHT_MODULE||'playwright'),webpackModule=require('next/dist/compiled/webpack/webpack');webpackModule.init();
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'crl-main-menu-'));fs.writeFileSync(path.join(dir,'icon.js'),iconCode);
 const headerMarkup=source.slice(source.lastIndexOf('<header className="bentoHead">',start),start).replace('/crl-app-logo.png','data:image/png;base64,'+fs.readFileSync('public/crl-app-logo.png').toString('base64'));
 const entry=`import React,{useState}from ${JSON.stringify(require.resolve('react'))};import{createRoot}from ${JSON.stringify(require.resolve('react-dom/client'))};import TeacherMenuIcon from './icon';${tabs}
 const allLearners=[],learnerPeriodResults=new Map(),PERIODS=["BoSY","MoSY","EoSY"];
 const TeacherAnalyticsPreview=({onOpen})=><section className="teacherAnalyticsPreview"><button aria-label="View Full Analytics" onClick={onOpen}>View Full</button></section>,TeacherOverviewProfile=({user})=><div className="teacherOverviewProfile">{user.full_name}</div>,user={full_name:'Synthetic Teacher'},openProfileEditor=()=>{};const stats=${JSON.stringify(base.stats)},latestDashboardRows=${JSON.stringify(rows)},loadingData=false,learnersLoaded=true,reportsView=null,formatName=learner=>learner.name,isOffline=false,darkMode=false,toggleDarkMode=()=>{},setLogoutOpen=()=>{};
 function Fixture(){const[homeExpanded,setHomeExpanded]=useState(false),[selected,setSelected]=useState('');const openBento=setSelected;return <main className="teacherShell isBento"><section className="bentoMenu">${headerMarkup}${fragment}<output>{selected}</output></section></main>;}createRoot(document.getElementById('root')).render(<Fixture/>);`;
 fs.writeFileSync(path.join(dir,'entry.js'),await transform(entry,'Fixture.jsx'));
 await new Promise((resolve,reject)=>webpackModule.webpack({mode:'development',target:'web',devtool:false,entry:path.join(dir,'entry.js'),output:{path:dir,filename:'bundle.js'},resolve:{modules:[path.resolve('node_modules')]}},(error,stats)=>error?reject(error):stats.hasErrors()?reject(Error(stats.toString({all:false,errors:true}))):resolve()));
 const block=source.slice(source.indexOf('<style jsx global>'),source.indexOf('</style>')),css=block.slice(block.indexOf('`')+1,block.lastIndexOf('`')),bundle=fs.readFileSync(path.join(dir,'bundle.js'),'utf8');
 const browser=await chromium.launch({executablePath:process.env.CRL_BROWSER_EXECUTABLE,headless:true,args:['--no-sandbox','--no-zygote','--single-process','--disable-dev-shm-usage','--disable-gpu']});
 try{const page=await browser.newPage({viewport:{width:390,height:1000},isMobile:true,hasTouch:true});
 for(const width of [320,390,600,720,768,800,1024,1280,1440])for(const theme of ['light','dark']){
  await page.setViewportSize({width,height:1000});await page.setContent('<!doctype html><html data-crl-theme="'+theme+'"><meta name="viewport" content="width=device-width,initial-scale=1"><style>'+css+'</style><body style="margin:0"><div id="root"></div></body></html>');await page.addScriptTag({content:bundle});await page.locator('.bentoTile').first().waitFor();await page.waitForFunction(()=>document.querySelector('.bentoLogo')?.naturalWidth>0);await page.waitForTimeout(350);
  assert.ok(await page.locator('.bentoHeadActions').evaluate(e=>e.firstElementChild.classList.contains('bentoThemeSwitch')));const positions=await page.locator('.bentoThemeSwitch,.bentoLogout').evaluateAll(ns=>ns.map(n=>({x:n.getBoundingClientRect().x,right:n.getBoundingClientRect().right})));assert.ok(positions[0].right<=positions[1].x);if(width<=720){const rects=await page.locator('.bentoLogo,.bentoLogout,.bentoThemeSwitch .themeSwitchTrack').evaluateAll(nodes=>nodes.map(n=>n.getBoundingClientRect().toJSON()));for(const rect of rects){assert.ok(rect.x>=0&&rect.x+rect.width<=width);assert.ok(Math.abs(rect.y+rect.height/2-rects[0].y-rects[0].height/2)<1,JSON.stringify({width,rects}));}}
  const header=page.getByRole('button',{name:'Overview',exact:true});
  if(width<=720){
   const before=await page.locator('.bentoHome').boundingBox();assert.equal(await header.getAttribute('aria-expanded'),'false');assert.equal(await page.locator('.bentoHomeBody').isVisible(),false);
   await header.click({position:{x:8,y:20}});await page.waitForTimeout(90);const during=await page.locator('.bentoHome').boundingBox();await page.waitForTimeout(260);const after=await page.locator('.bentoHome').boundingBox();
   assert.ok(during.height>before.height+5&&during.height<after.height-5,JSON.stringify({width,before,during,after}));assert.equal(await header.getAttribute('aria-expanded'),'true');
   await page.locator('.bentoHomeChevron').click();await page.waitForTimeout(350);assert.equal(await header.getAttribute('aria-expanded'),'false');
   await header.focus();await page.keyboard.press('Enter');await page.waitForTimeout(350);assert.equal(await header.getAttribute('aria-expanded'),'true');
  }else assert.equal(await page.locator('.bentoHomeBody').isVisible(),true);
  const geometry=await page.evaluate(()=>({page:document.documentElement.scrollWidth,width:innerWidth,overview:document.querySelector('.bentoHome').getBoundingClientRect().height,tiles:document.querySelector('.bentoBlocks').getBoundingClientRect().height,buttons:[...document.querySelectorAll('.bentoTile')].map(n=>({w:n.clientWidth,font:parseFloat(getComputedStyle(n.querySelector('.bentoLabel')).fontSize),weight:parseFloat(getComputedStyle(n.querySelector('.bentoLabel')).fontWeight),icon:n.querySelector('svg').getBoundingClientRect().width,iconLeft:n.querySelector('svg').getBoundingClientRect().left,labelRight:n.querySelector('.bentoLabel').getBoundingClientRect().right,labelWidth:n.querySelector('.bentoLabel').clientWidth,labelScroll:n.querySelector('.bentoLabel').scrollWidth,lines:n.querySelector('.bentoLabel').children.length}))}));
  assert.ok(geometry.page<=width+1,JSON.stringify({width,...geometry}));if(width>1024)assert.ok(Math.abs(geometry.overview-geometry.tiles)<2,JSON.stringify({width,...geometry}));for(const b of geometry.buttons){assert.ok(b.font===geometry.buttons[0].font&&b.font>=19&&b.icon>=32&&b.weight===650&&b.iconLeft>b.labelRight);assert.ok(b.labelScroll<=b.labelWidth+1,JSON.stringify({width,b}));}

  const tile=async id=>page.locator('.bentoTile[data-tab="'+id+'"]').boundingBox();
  const [conduct,records,recommendations]=await Promise.all(['conduct','records','recommendations'].map(tile));
  assert.ok([records,recommendations].every(tile=>tile.width===conduct.width&&tile.x===conduct.x));
  assert.ok(records.y>=conduct.y+conduct.height&&recommendations.y>=records.y+records.height);
  const analytics=page.locator('.teacherAnalyticsPreview');
  assert.equal(await analytics.isVisible(),width>=1180);
  if(width>=1180)assert.ok((await analytics.boundingBox()).x>(await page.locator('.bentoHome').boundingBox()).x);
  const analyticsButton=page.getByRole('button',{name:'View Full Analytics',exact:true});
  await analyticsButton.click();
  assert.equal(await page.locator('output').textContent(),'analytics');
  if(width<=720)assert.ok((await header.boundingBox()).height>=64);
  assert.equal(await page.getByRole('columnheader').count(),0);
  for(const [label,id]of [['Conduct Assessment','conduct'],['Assessment Records','records'],['Recommendations and Interventions','recommendations']]){await page.getByRole('button',{name:label,exact:true}).click();assert.equal(await page.locator('output').textContent(),id);}
  if(process.env.CRL_QA_SCREENSHOT_PREFIX&&[390,800,1440].includes(width))await page.screenshot({path:process.env.CRL_QA_SCREENSHOT_PREFIX+'-'+width+'-'+theme+'.png',fullPage:true});
  console.log('PASS main menu responsive layout, no horizontal scrolling, icons/labels and navigation',width,theme);
 }
 await page.setViewportSize({width:390,height:1000});await page.emulateMedia({reducedMotion:'reduce'});assert.ok(await page.locator('.bentoHomeReveal').evaluate(n=>getComputedStyle(n).transitionDuration.split(',').every(t=>parseFloat(t)<=0.001)));
 }finally{await browser.close();fs.rmSync(dir,{recursive:true,force:true});}
})().catch(error=>{console.error(error);process.exitCode=1;});
