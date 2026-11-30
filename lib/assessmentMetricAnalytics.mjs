import { analyticsLearner } from './analyticsLearnerLists.mjs';
import { calculatePart1Profile } from './grade3ReadingProfile.mjs';
import { COMPARISON_PERIODS, profileCountScale } from './profileComparison.mjs';
import { hasRecordedPassageAssessment, PART1_LEVEL_LABELS } from './recordViewModel.mjs';
import { latestLearnerPeriodResults } from './learnerPeriodResults.mjs';

export const ASSESSMENT_METRICS = [
  { key: 'letters', title: 'Letter sounds score', description: 'Average score out of 10', axis: 'Average score', groupLabel: 'Score', max: 10 },
  { key: 'words', title: 'Word reading score', description: 'Average score out of 10', axis: 'Average score', groupLabel: 'Score', max: 10 },
  { key: 'part1', title: 'Part 1 reading level', description: 'Learners at each refresher level', axis: 'Learners', groupLabel: 'Reading level', levels: PART1_LEVEL_LABELS },
  { key: 'comprehension', title: 'Comprehension score', description: 'Average score out of 6', axis: 'Average score', groupLabel: 'Score', max: 6 },
  { key: 'wpm', title: 'Correct words per minute', description: 'Average reading rate in WPM', axis: 'Average WPM', groupLabel: 'WPM' },
  { key: 'miscues', title: 'Average miscues', description: 'Miscues per scored passage', axis: 'Average miscues', groupLabel: 'Miscues' },
  { key: 'correct', title: 'Average correct answers', description: 'Correct letter, word and comprehension answers per learner', axis: 'Average correct answers', groupLabel: 'Correct answers', max: 30, step: 5 },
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
export function assessmentMetricPeriods(assessments, learners = []) {
  const learnersById = new Map(learners.map(learner => [String(learner.id), analyticsLearner(learner)]));
  const byPeriod = new Map(COMPARISON_PERIODS.map(period => [period, []]));
  const latest = latestLearnerPeriodResults(assessments);
  for (const results of latest.values()) {
    for (const period of COMPARISON_PERIODS) {
      const result = results[period];
      if (!result?.is_completed) continue;
      const row = scores(result);
      if (row) byPeriod.get(period).push({ ...row, learner: learnersById.get(String(result.learner_id)) });
    }
  }

  return COMPARISON_PERIODS.map(period => ({
    period,
    values: Object.fromEntries(ASSESSMENT_METRICS.map(metric => {
      const samples = byPeriod.get(period).filter(row => row[metric.key] !== null);
      const sample = samples.length;
      const groups = new Map();
      for (const row of samples) {
        if (!row.learner) continue;
        const value = metric.levels ? row[metric.key] : Number(row[metric.key].toFixed(2));
        if (!groups.has(value)) groups.set(value, []);
        groups.get(value).push(row.learner);
      }
      const breakdown = [...groups].map(([value, rows]) => ({
        value, rows: rows.sort((a, b) => a.name.localeCompare(b.name)),
      })).sort((a, b) => metric.levels
        ? metric.levels.indexOf(a.value) - metric.levels.indexOf(b.value)
        : b.value - a.value);
      if (metric.levels) {
        const counts = Object.fromEntries(metric.levels.map(level => [level, samples.filter(row => row[metric.key] === level).length]));
        return [metric.key, { value: sample || null, sample, counts, breakdown }];
      }
      const sum = samples.reduce((total, row) => total + row[metric.key], 0);
      return [metric.key, { value: sample ? sum / sample : null, sample, breakdown }];
    })),
  }));
}

export function assessmentMetricScale(metric, values) {
  if (metric.max) {
    const step = metric.step ?? 2;
    return { max: metric.max, ticks: Array.from({ length: metric.max / step + 1 }, (_, index) => index * step) };
  }
  const highest = Math.max(1, ...values.map(value => Math.ceil(value ?? 0)));
  return profileCountScale(highest);
}
