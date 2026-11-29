const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

(async () => {
  const source = fs.readFileSync('app/teacher/assessment/AssessmentClient.jsx', 'utf8').replace(/\r\n/g, '\n');
  const cutoff = await import('../lib/passageCutoff.mjs');
  const state = { selection: null, selectedWord: null, count: 0, selecting: true, stage: 'passage' };
  const listeners = new Map();
  let cleanup, queued = [], published = [], persisted = [], finishCalls = 0;
  const context = vm.createContext({
    console, Date, Math, Number, String,
    useCallback: callback => callback,
    useEffect: callback => { cleanup = callback(); },
    code: 'ABC123', session: {}, passageSeconds: 120, passageWordsRead: 0, passageMiscues: [],
    passageText: Array.from({length:100},(_,i)=>'word'+(i+1)).join(' '),
    canSelectLastWordRead: cutoff.canSelectLastWordRead,
    passageTimerSaveRef:{current:Promise.resolve()}, passageBoundarySaveRef:{current:Promise.resolve()}, passageFinalizingRef: { current: false }, passageClockRef: { current: { frozenSeconds: 100 } }, passageTimerRef: { current: null },
    latestSessionRef: { current: { stage: 'passage', code: 'ABC123' } }, latestActiveStageRef: { current: 'passage' }, latestSessionVersionRef: { current: 0 }, assessmentChannelRef: { current: null },
    activeStage: 'passage', timeUpSelecting: false, pendingMiscueType: null,
    PASSAGE_MISCUE_HOTKEYS: [{ key: '1', type: 'Omission' }, { key: '2', type: 'Insertion' }],
    setPendingMiscueType: value => { context.pendingMiscueType = typeof value === 'function' ? value(context.pendingMiscueType) : value; },
    window: { addEventListener: (name, handler) => listeners.set(name, handler), removeEventListener: name => listeners.delete(name) },
    setPassageWordsRead: value => { context.passageWordsRead = value; state.count = value; },
    setTimeUpSelectedWord: value => { context.timeUpSelectedWord = value; state.selection = value; },
    setSelectedPassageWord: value => { state.selectedWord = value; },
    setTimeUpSelecting: value => { state.selecting = value; },
    setActiveStage: value => { state.stage = value; },
    persistPassageDraft: async value => { persisted.push(value); },
    publishAssessmentState: (_, packet) => { published.push(packet); }, publishAssessmentRealtimeState: async () => {},
    getComprehensionQuestions: () => [{ text: 'First question' }],
    fetch: async (_, request) => { finishCalls++; assert.equal(JSON.parse(request.body).words_read, 28); throw Error('Offline'); },
    putMutation: async entry => queued.push(entry), flushAnswerQueue() {},
  });
  for (const setter of ['setBusy', 'setError', 'setPassageSeconds', 'setTimeUpReviewConfirmed', 'setMiscueDrawerOpen', 'setMiscueReviewMode', 'setReversionSelecting', 'setReversionSourceWord', 'setSelectedMiscueType', 'setSubstitutionInputRequested', 'setMisreadWord', 'setQuestionIndex', 'setSession']) context[setter] = () => {};
  const begin = source.indexOf('  const finishPassageReading =');
  const end = source.indexOf('  const removePassageMiscue =', begin);
  vm.runInContext(source.slice(begin, end) + '\nglobalThis.finish = finishPassageReading;', context);
  const selectBegin = source.indexOf('                    setPassageWordsRead(', source.indexOf('timeUpSelecting &&\n                    timeUpReviewConfirmed'));
  const selectEnd = source.indexOf('                    return;', selectBegin);
  const select = vm.runInContext(`number => { ${source.slice(selectBegin, selectEnd)} }`, context);
  await context.finish(120, null); await context.finish(120, 0);
  assert.equal(finishCalls,0,"Timeout cannot advance without a selected passage word");
  select(54);
  assert.equal(state.selection, 54); assert.equal(state.selectedWord, 54); assert.equal(state.selecting, true);
  select(28);
  assert.equal(state.selection, 28); assert.equal(state.selectedWord, 28); assert.equal(finishCalls, 0, 'Selection alone must not save or advance');
  await Promise.all([context.finish(120, state.selection), context.finish(120, state.selection)]);
  await new Promise(setImmediate);
  assert.equal(state.stage, 'comprehension'); assert.equal(finishCalls, 1, 'Double confirmation must save once');
  assert.equal(persisted[0].wordsRead, 28); assert.equal(persisted[0].timerSeconds, 120);
  assert.equal(published[0].session.current_content, 'First question');
  assert.equal(queued.length, 1); assert.equal(queued[0].payload.words_read, 28, 'Offline retry preserves the confirmed last word');
  assert.equal(state.selecting, false);
  // This is a cutoff observation in the miscue display, not a duplicate
  // error persisted to the CRLA scorer. It is reconstructed for online and
  // offline results from the existing words_read and 120-second timer.
  const passageWords=Array.from({length:100},(_,i)=>'word'+(i+1));
  assert.deepEqual(
    JSON.parse(JSON.stringify(cutoff.passageCutoffMarker({timerSeconds:120,wordsRead:28,passageWords}))),
    {wordIndex:27,word:'word28',miscueType:'Last Word Read',isCutoffMarker:true,misreadWord:''},
    'One distinct Last Word Read marker identifies the teacher-chosen 28th word');
  for(const sample of [{timerSeconds:119,wordsRead:28},{timerSeconds:120,wordsRead:0},
    {timerSeconds:120,wordsRead:101},{timerSeconds:120,wordsRead:null}]){
    assert.equal(cutoff.passageCutoffMarker({...sample,passageWords}),null,
      'No cutoff marker without a valid confirmed last word at timeout');
  }
  assert.equal(cutoff.passageCutoffMarker({timerSeconds:120,wordsRead:100,passageWords}).wordIndex,99,
    'The final passage word is a valid 120-second cutoff');
  const lastMiscuedWord58=[{wordIndex:11,miscueType:'Omission'},{wordIndex:57,miscueType:'Substitution'}];
  assert.equal(cutoff.minimumLastWordReadPosition(lastMiscuedWord58),58);
  assert.equal(cutoff.canSelectLastWordRead(57,lastMiscuedWord58,100),false);
  assert.equal(cutoff.canSelectLastWordRead(58,lastMiscuedWord58,100),true);
  assert.equal(cutoff.canSelectLastWordRead(100,lastMiscuedWord58,100),true);
  assert.equal(cutoff.canSelectLastWordRead(101,lastMiscuedWord58,100),false);
  assert.equal(cutoff.minimumLastWordReadPosition([{wordIndex:3,miscueType:'Reversion',relatedWordIndex:57}]),58);
  assert.equal(cutoff.minimumLastWordReadPosition([{wordIndex:99,miscueType:'Last Word Read',isCutoffMarker:true}]),1);
  assert.equal(persisted[0].miscues.length,0,
    'Cutoff marker is derived rather than injected as an incorrect-word miscue');
  assert.equal(queued[0].payload.passage_miscues.length,0,
    'Offline replay continues to carry only actual reading miscues, never an invented scoring error');
  console.log('PASS timed last-word evidence generates one labeled display marker without corrupting online/offline miscue scoring');

  console.log('PASS last-word changes replace the highlight; only confirmation advances once, journals the chosen count, broadcasts comprehension and queues offline retry');

  const hotkeyBegin = source.indexOf('  const togglePassageMiscueHotkey =');
  const effectBegin = source.indexOf('  useEffect(() => {',hotkeyBegin);
  const hotkeyEnd = source.indexOf('\n\n  useEffect(', effectBegin);
  assert(hotkeyBegin >= 0 && effectBegin > hotkeyBegin && hotkeyEnd > effectBegin);
  const install = () => vm.runInContext('{'+source.slice(hotkeyBegin, hotkeyEnd)+'}', context);
  context.canTogglePassageTimer = false;
  context.controlPassageTimer = () => {};
  context.passageHotkeysEnabled = true;
  context.recoveryWaitingRef = { current: false };
  context.passageSeconds = 100; install();
  const key = (value, target = {}) => listeners.get('keydown')?.({ key: value, target, preventDefault() {} });
  context.recoveryWaitingRef.current = true; key('1'); assert.equal(context.pendingMiscueType, null, 'Recovery must block miscue shortcuts until the learner reconnects');
  context.recoveryWaitingRef.current = false;
  key('1'); assert.equal(context.pendingMiscueType, 'Omission');
  key('1'); assert.equal(context.pendingMiscueType, null);
  key('2', { closest: selector => selector.startsWith('input,') ? {} : null }); assert.equal(context.pendingMiscueType, null);
  key('2'); cleanup(); install();
  let prevented = false;
  listeners.get('contextmenu')({ target: {}, preventDefault() { prevented = true; } });
  assert.equal(context.pendingMiscueType, null); assert.ok(prevented);
  context.passageClockRef.current.frozenSeconds = 120; key('1'); assert.equal(context.pendingMiscueType, null);
  cleanup(); context.passageSeconds = 120; context.timeUpSelecting = true; context.passageHotkeysEnabled = false; install();
  assert.equal(listeners.size, 0, 'No hotkey or cancellation listeners survive timeout');
  console.log('PASS same-key and right-click-anywhere cancellation; editable fields are safe; number keys stop at timeout');

  const {formatPassageTimeRemaining,applyPassageClockCommand}=await import('../lib/passageClock.mjs');
  assert.deepEqual([0,1,59,60,119,120,125].map(formatPassageTimeRemaining),
    ['02:00','01:59','01:01','01:00','00:01','00:00','00:00']);
  const clock={startedAtMs:10000,pausedAccumulatedMs:0,frozenSeconds:0,paused:false};
  assert.equal(applyPassageClockCommand(clock,'pause',41000),true);
  assert.equal(clock.frozenSeconds,31);
  assert.equal(formatPassageTimeRemaining(clock.frozenSeconds),'01:29');
  assert.equal(applyPassageClockCommand(clock,'resume',51000),true);
  assert.equal(clock.pausedAccumulatedMs,10000);
  const teacherCountdown=fs.readFileSync('app/teacher/assessment/AssessmentClient.jsx','utf8');
  assert.match(teacherCountdown,/aria-label="Passage time remaining"[\s\S]*?formatPassageTimeRemaining\(passageSeconds\)/);
  assert.match(teacherCountdown,/timerSeconds: Math.round\(seconds\)/);
  assert.match(teacherCountdown,/\"Last Word Read\", lastWordReadMarker\.word/);
  console.log('PASS passage countdown reaches zero and formats the frozen elapsed clock without altering saved time');

  const items = await import('../lib/assessmentLearnerItems.js');
  const learner = fs.readFileSync('app/learner/LearnerAssessmentPage.jsx', 'utf8').replace(/\r\n/g, '\n');
  const progressSource = learner.slice(learner.indexOf('  const livePosition = useMemo('), learner.indexOf('  const passageWords ='));
  for (const serverStage of ['waiting', 'connected', 'letter']) {
    for (const custom of [false, true]) {
      const letters = custom ? ['Z','Y','X','W','V','U','T','S','R','Q'] : [...items.FALLBACK_LETTERS];
      const ctx = vm.createContext({ ...items, Number, stage: 'letter', session: { stage: serverStage, ...(custom ? { assessment_content: { letters } } : {}) }, liveContent: '', currentQuestions: [], useMemo: fn => fn(), isWaitingContent: value => !value || /^waiting/i.test(value) });
      vm.runInContext(progressSource + '\nglobalThis.progress = liveProgress;', ctx);
      assert.equal(ctx.progress, 'Letter 1 of 10');
      ctx.session = { stage: 'letter', assessment_content: { letters }, current_content: letters[1], item_index: 1 }; ctx.liveContent = letters[1];
      vm.runInContext(`{ ${progressSource} globalThis.progress = liveProgress; }`, ctx);
      assert.equal(ctx.progress, 'Letter 2 of 10');
      ctx.liveContent = '';
      vm.runInContext(`{ ${progressSource} globalThis.progress = liveProgress; }`, ctx);
      assert.equal(ctx.progress, 'Letter 2 of 10', 'Missing content must still honor a stated later item');
    }
  }
  console.log('PASS first-letter progress during connection and empty first-item packets with default and custom item orders; later progress stays correct');
})().catch(error => { console.error(error); process.exitCode = 1; });
