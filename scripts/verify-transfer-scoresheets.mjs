import assert from 'node:assert/strict';
import { calculateClassification } from '../lib/grade3ReadingProfile.mjs';
import { manilaDate, readTransferScoresheet, transferAssessmentFields } from '../lib/transferScoresheet.mjs';
import { coordinatorSessionResult } from '../lib/coordinatorResultView.mjs';
import { countLearnerMiscues } from '../lib/learnerPeriodResults.mjs';
import { hasRecordedPassageAssessment } from '../lib/recordViewModel.mjs';
import { buildIndividualLearnerReport } from '../lib/individualLearnerReport.mjs';

const date = '2026-06-25';
const today = '2026-11-29';
const scores = { date, task1Score: 10, task2Score: 8 };
const thresholds = [
  [25, 6, 'High Emerging Reader'],
  [26, 0, 'High Emerging Reader'],
  [26, 1, 'Developing Reader'],
  [50, 6, 'Developing Reader'],
  [51, 2, 'Developing Reader'],
  [51, 3, 'Transitioning Reader'],
  [75, 4, 'Transitioning Reader'],
  [76, 4, 'Transitioning Reader'],
  [76, 5, 'Reading At Grade Level'],
];

for (const [wordsRead, comprehensionScore, expected] of thresholds) {
  const result = readTransferScoresheet({ ...scores, wordsRead, comprehensionScore }, today);
  assert.equal(result.profile, expected);
  assert.equal(result.accuracy, wordsRead);
  assert.equal(result.profile, calculateClassification(10, 8, true, true, wordsRead, comprehensionScore, true));
}

const noLetters = readTransferScoresheet({ date, task1Score: 0, task2Score: 10, wordsRead: 100 }, today);
assert.equal(noLetters.profile, 'Low Emerging Reader');
assert.equal(noLetters.task2Score, null);
assert.equal(noLetters.wordsRead, null);
assert.equal(readTransferScoresheet({ date, task1Score: 5, task2Score: 5 }, today).profile, 'Low Emerging Reader');
assert.throws(() => readTransferScoresheet({ date, task1Score: 5 }, today), /Word reading score/);
assert.throws(() => readTransferScoresheet(scores, today), /Correct words/);
assert.throws(() => readTransferScoresheet({ ...scores, date: '2026-11-31' }, today), /valid assessment date/);
assert.equal(manilaDate(new Date('2026-11-29T16:01:00Z')), '2026-11-30');

const passage = { ...scores, wordsRead: 78, comprehensionScore: 5 };
assert.equal(readTransferScoresheet({ ...passage, wordsRead: 57 }, today).accuracy, 57);
assert.throws(() => readTransferScoresheet({ ...passage, wordsRead: [78] }, today), /Correct words/);
assert.equal(readTransferScoresheet({ ...passage, timerSeconds: 96, reportedWpm: 49 }, today).wpm, 48.75);
assert.throws(() => readTransferScoresheet({ ...passage, timerSeconds: 96, reportedWpm: 53 }, today), /differs/);
assert.throws(() => readTransferScoresheet({ ...passage, timerSeconds: 121 }, today), /Reading time/);

const scoresheet = readTransferScoresheet({ ...passage, reportedWpm: 49 }, today);
const metrics = {
  task1Score: 10, task2Score: 8, comprehensionScore: 5, totalMiscues: 0,
  transferScoresheet: { ...scoresheet, source: 'previous_school', school: 'Fixture School' },
};
const assessment = coordinatorSessionResult({
  id: 7, assessmentPeriod: 'BoSY', isCompleted: true, overallClassification: scoresheet.profile,
  sessionMetrics: metrics,
}, 3);
assert.equal(assessment.wpm, 49);
assert.equal(assessment.words_read, 78);
assert.equal(assessment.total_miscues, null);
assert.equal(assessment.timer_seconds, null);
assert.equal(countLearnerMiscues(assessment), null);
assert.equal(hasRecordedPassageAssessment(assessment), true);
assert.deepEqual(transferAssessmentFields({ transferScoresheet: {} }), {});

const report = buildIndividualLearnerReport({
  learner: { id: 3, classSectionId: 'class', lastName: 'Example' }, assessment, detail: assessment, period: 'BoSY',
  section: { id: 'class', name: 'Fixture section', schoolYearId: 'year', teacherId: 9 },
  year: { id: 'year', label: '2026-2027' }, teacher: { id: 9 },
});
assert.equal(report.part2, null);
assert.equal(report.summary.find(([label]) => label === 'Assessment source')[1], 'Fixture School scoresheet');
assert.equal(report.summary.find(([label]) => label === 'Reading rate (correct words per minute)')[1], '49.00 WPM');
assert.equal(report.summary.find(([label]) => label === 'Elapsed reading time')[1], 'Not recorded');

console.log('PASS transfer scoresheets use live profile rules, honor stop points and preserve missing evidence and recorded WPM');
