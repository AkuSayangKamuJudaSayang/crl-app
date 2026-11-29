import { calculateClassification } from './grade3ReadingProfile.mjs';

export const TRANSFER_PERIODS = ['BoSY', 'MoSY', 'EoSY'];
export const TRANSFER_PASSAGE_WORDS = 100;

function invalid(message) {
  throw Object.assign(new Error(message), { status: 400 });
}

function score(value, label, maximum, { optional = false, minimum = 0, decimal = false } = {}) {
  if (value == null || value === '') {
    if (optional) return null;
    invalid(`Enter ${label}.`);
  }
  const pattern = decimal ? /^\d+(?:\.\d{1,2})?$/ : /^\d+$/;
  const parsed = Number(value);
  if (!['number', 'string'].includes(typeof value) || !pattern.test(String(value)) || !Number.isFinite(parsed) || parsed < minimum || parsed > maximum) {
    invalid(`${label} must be between ${minimum} and ${maximum}.`);
  }
  return parsed;
}

function dateRecorded(value, today) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) invalid('Enter the assessment date.');
  const date = new Date(value);
  if (!Number.isFinite(date.valueOf()) || date.toISOString().slice(0, 10) !== value || value > today) {
    invalid('Enter a valid assessment date up to today.');
  }
  return value;
}

export function manilaDate(now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Manila', year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(now);
  return ['year', 'month', 'day'].map(type => parts.find(part => part.type === type).value).join('-');
}

export function readTransferScoresheet(draft, today = manilaDate()) {
  const date = dateRecorded(draft?.date, today);
  const task1Score = score(draft.task1Score, 'Letter sounds score', 10);
  const task2Score = task1Score === 0 ? null : score(draft.task2Score, 'Word reading score', 10);
  const passage = task1Score + (task2Score ?? 0) > 10;
  const wordsRead = passage ? score(draft.wordsRead, 'Correct words read', TRANSFER_PASSAGE_WORDS) : null;
  const comprehensionScore = passage ? score(draft.comprehensionScore, 'Comprehension score', 6) : null;
  const totalMiscues = passage ? score(draft.totalMiscues, 'Total miscues', TRANSFER_PASSAGE_WORDS, { optional: true }) : null;
  const timerSeconds = passage ? score(draft.timerSeconds, 'Reading time in seconds', 120, { optional: true, minimum: 1 }) : null;
  const reportedWpm = passage ? score(draft.reportedWpm, 'Scoresheet WPM', 6000, { optional: true, decimal: true }) : null;
  const calculatedWpm = timerSeconds ? Number((wordsRead / timerSeconds * 60).toFixed(2)) : null;
  if (reportedWpm !== null && calculatedWpm !== null && Math.abs(reportedWpm - calculatedWpm) > 0.5) {
    invalid('Scoresheet WPM differs from the rate calculated from correct words and reading time.');
  }
  if (reportedWpm !== null && (wordsRead === 0) !== (reportedWpm === 0)) {
    invalid('Check that correct words and scoresheet WPM agree.');
  }

  const accuracy = passage ? Number((wordsRead / TRANSFER_PASSAGE_WORDS * 100).toFixed(2)) : null;
  return {
    date, task1Score, task2Score, wordsRead, comprehensionScore, totalMiscues, timerSeconds, reportedWpm,
    wpm: calculatedWpm ?? reportedWpm,
    accuracy,
    profile: calculateClassification(task1Score, task2Score, true, task2Score !== null, accuracy, comprehensionScore, passage),
  };
}

export function transferAssessmentFields(metrics) {
  const transfer = metrics?.transferScoresheet;
  if (transfer?.source !== 'previous_school') return {};
  return {
    imported_scoresheet: true,
    previous_school: transfer.school,
    task2_score: transfer.task2Score,
    words_read: transfer.wordsRead,
    passage_word_count: transfer.wordsRead === null ? null : TRANSFER_PASSAGE_WORDS,
    wpm: transfer.wpm,
    total_miscues: transfer.totalMiscues,
    miscue_accuracy: transfer.accuracy,
    comprehension_score: transfer.comprehensionScore,
  };
}
