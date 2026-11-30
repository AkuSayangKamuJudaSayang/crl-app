import { calculatePart1Profile } from './grade3ReadingProfile.mjs';
import { COMPARISON_PERIODS, profileCountScale } from './profileComparison.mjs';
import { hasRecordedPassageAssessment, PART1_LEVEL_LABELS } from './recordViewModel.mjs';
import { latestLearnerPeriodResults } from './learnerPeriodResults.mjs';

export const ASSESSMENT_METRICS = [
  { key: 'letters', title: 'Letter sounds score', description: 'Average score out of 10', axis: 'Average score', max: 10 },
  { key: 'words', title: 'Word reading score', description: 'Average score out of 10', axis: 'Average score', max: 10 },
  { key: 'part1', title: 'Part 1 reading level', description: 'Learners at each refresher level', axis: 'Learners', levels: PART1_LEVEL_LABELS },
  { key: 'comprehension', title: 'Comprehension score', description: 'Average score out of 6', axis: 'Average score', max: 6 },
  { key: 'wpm', title: 'Correct words per minute', description: 'Average reading rate in WPM', axis: 'Average WPM' },
  { key: 'miscues', title: 'Total miscues', description: 'Sum across scored passages', axis: 'Miscues', total: true },
  { key: 'correct', title: 'Total correct answers', description: 'Correct letter, word and comprehension answers combined', axis: 'Correct answers', total: true },
];

function recordedNumber(value, max = Infinity) {
  if (typeof value !== 'number' && (typeof value !== 'string' || !value.trim())) return null;
  const number = Number(value);
  return Number.isFinite(number) && number >= 0 && number <= max ? number : null;
}

function scores(assessment) {
  if (assessment.metrics_recorded === false) return null;
  const letters = recordedNumber(assessment.task1_score, 10);
  const words = letters > 0 ? recordedNumber(assessment.task2_score, 10) : null;
  const hasPassage = hasRecordedPassageAssessment(assessment);
  const comprehension = hasPassage ? recordedNumber(assessment.comprehension_score, 6) : null;
  const miscues = hasPassage ? recordedNumber(assessment.total_miscues) : null;
  const time = recordedNumber(assessment.timer_seconds);
  const correctWords = recordedNumber(assessment.words_read);
  const wpm = hasPassage
    ? recordedNumber(assessment.wpm) ?? (time > 0 && correctWords !== null ? correctWords / time * 60 : null)
    : null;
  const part1Complete = letters === 0 || (letters !== null && words !== null);
  const part1 = part1Complete ? calculatePart1Profile(letters, words, true, words !== null).refresher : null;
  const answered = [letters, words, comprehension].filter(value => value !== null);
  return {
    letters, words, comprehension, wpm, miscues, part1,
    correct: answered.length ? answered.reduce((total, value) => total + value, 0) : null,
  };
}

// Aggregates only the class-scoped saved result used for each learner/period.
export function assessmentMetricPeriods(assessments) {
  const byPeriod = new Map(COMPARISON_PERIODS.map(period => [period, []]));
  const latest = latestLearnerPeriodResults(assessments);
  for (const results of latest.values()) {
    for (const period of COMPARISON_PERIODS) {
      const result = results[period];
      if (!result?.is_completed) continue;
      const row = scores(result);
      if (row) byPeriod.get(period).push(row);
    }
  }

  return COMPARISON_PERIODS.map(period => ({
    period,
    values: Object.fromEntries(ASSESSMENT_METRICS.map(metric => {
      const samples = byPeriod.get(period).map(row => row[metric.key]).filter(value => value !== null);
      const sample = samples.length;
      if (metric.levels) {
        const counts = Object.fromEntries(metric.levels.map(level => [level, samples.filter(value => value === level).length]));
        return [metric.key, { value: sample || null, sample, counts }];
      }
      const sum = samples.reduce((total, value) => total + value, 0);
      return [metric.key, { value: sample ? (metric.total ? sum : sum / sample) : null, sample }];
    })),
  }));
}

export function assessmentMetricScale(metric, values) {
  if (metric.max) {
    return { max: metric.max, ticks: Array.from({ length: metric.max / 2 + 1 }, (_, index) => index * 2) };
  }
  const highest = Math.max(1, ...values.map(value => Math.ceil(value ?? 0)));
  return profileCountScale(highest);
}
