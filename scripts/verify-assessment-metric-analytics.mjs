import assert from 'node:assert/strict';
import { ASSESSMENT_METRICS, assessmentMetricPeriods, assessmentMetricScale } from '../lib/assessmentMetricAnalytics.mjs';
import { coordinatorAnalyticsData } from '../lib/coordinatorResultView.mjs';

const assessments = [
  { id: 1, learner_id: 1, assessment_period: 'BoSY', is_completed: true, task1_score: 0, task2_score: 0, total_miscues: 0, comprehension_score: 0 },
  { id: 2, learner_id: 2, assessment_period: 'BoSY', is_completed: true, task1_score: 8, task2_score: 9, timer_seconds: 100, words_read: 80, total_miscues: 20, comprehension_score: 6 },
  { id: 3, learner_id: 3, assessment_period: 'BoSY', is_completed: true, task1_score: 3, task2_score: 3, total_miscues: 0, comprehension_score: 0 },
  { id: 4, learner_id: 4, assessment_period: 'BoSY', is_completed: true, metrics_recorded: false, task1_score: 0, task2_score: 0 },
  { id: 5, learner_id: 5, assessment_period: 'MoSY', is_completed: false, task1_score: 10, task2_score: 10 },
  { id: 6, learner_id: 6, assessment_period: 'EoSY', is_completed: true, imported_scoresheet: true, task1_score: 9, task2_score: 8, timer_seconds: null, words_read: 78, wpm: 49.25, total_miscues: null, comprehension_score: 5 },
  { id: 7, learner_id: 6, assessment_period: 'EoSY', is_completed: true, task1_score: 2, task2_score: 2, date_administered: '2025-04-15' },
  { id: 8, learner_id: 7, assessment_period: 'EoSY', is_completed: true, task1_score: 7, task2_score: 6, timer_seconds: 120, words_read: 0, wpm: 0, total_miscues: 0, comprehension_score: 0 },
];
assessments[5].date_administered = '2026-04-15';
const scopedLearners = [
  { id: 1, first_name: 'Example', last_name: 'Fixture', section: 'Synthetic Section' },
  { id: 2, first_name: 'Reader', last_name: 'Sample' },
  { id: 99, first_name: 'Other', last_name: 'Section' },
];
const [withNames] = assessmentMetricPeriods(assessments, scopedLearners);
assert.deepEqual(withNames.values.letters.breakdown.map(group => group.value), [8, 0]);
assert.equal(withNames.values.part1.breakdown[0].rows[0].name, 'Fixture, Example');
assert.equal(withNames.values.letters.breakdown[1].rows[0].section, 'Synthetic Section');
assert.equal(withNames.values.letters.sample, 3);
assert.ok(!JSON.stringify(withNames).includes('Section, Other'));
const [bosy, mosy, eosy] = assessmentMetricPeriods(assessments);
assert.deepEqual(bosy.values.letters, { value: 11 / 3, sample: 3, breakdown: [] });
assert.deepEqual(bosy.values.words, { value: 6, sample: 2, breakdown: [] });
assert.deepEqual(bosy.values.miscues, { value: 20, sample: 1, breakdown: [] });
assert.deepEqual(bosy.values.wpm, { value: 48, sample: 1, breakdown: [] });
assert.deepEqual(bosy.values.comprehension, { value: 6, sample: 1, breakdown: [] });
assert.deepEqual(bosy.values.correct, { value: 29 / 3, sample: 3, breakdown: [] });
assert.deepEqual(bosy.values.part1.counts, { 'Full Refresher': 1, 'Moderate Refresher': 1, 'Light Refresher': 0, 'Grade Ready': 1 });
assert.ok(Object.values(mosy.values).every(metric => metric.value === null && metric.sample === 0));
assert.deepEqual(eosy.values.miscues, { value: 0, sample: 1, breakdown: [] });
assert.deepEqual(eosy.values.wpm, { value: 24.625, sample: 2, breakdown: [] });
assert.equal(eosy.values.part1.counts['Light Refresher'], 1);
assert.equal(eosy.values.part1.counts['Grade Ready'], 1);
assert.equal(assessmentMetricScale(ASSESSMENT_METRICS[0], [2, 4, 3]).max, 10);
const wpm = ASSESSMENT_METRICS.find(metric => metric.key === 'wpm');
const scale = assessmentMetricScale(wpm, [48, null, 24.625]);
assert.equal(scale.ticks[0], 0);
assert.equal(scale.ticks.at(-1), scale.max);
assert.ok(scale.max >= 48);

const coordinator = coordinatorAnalyticsData([{ id: 1, firstName: 'Synthetic', lastName: 'Learner', assessments: [
  { id: 21, assessmentPeriod: 'BoSY', isCompleted: true, sessionMetrics: { task1Score: 0, task2Score: 0 } },
  { id: 22, assessmentPeriod: 'MoSY', isCompleted: true, sessionMetrics: null },
] }]);
assert.deepEqual(coordinator.metrics[0].values.letters, { value: 0, sample: 1, breakdown: [
  { value: 0, rows: [{ id: 1, name: 'Learner, Synthetic', section: undefined }] },
] });
assert.deepEqual(coordinator.metrics[0].values.words, { value: null, sample: 0, breakdown: [] });
assert.deepEqual(coordinator.metrics[1].values.letters, { value: null, sample: 0, breakdown: [] });
console.log('PASS assessment metric cohorts, score groups, averages, stop rules, zero and missing data, latest results, imported WPM and shared axes');
