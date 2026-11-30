import {buildPart2Record,createPart2RecordPages,createCrlaRecordHeader,PART2_RECORD_PRINT_CSS} from './crlaPart2Report.mjs';
import { getRecordProfile, hasRecordedPassageAssessment } from './recordViewModel.mjs';
import { passageCutoffMarker } from './passageCutoff.mjs';

const PERIOD_NAMES = { BoSY: 'Beginning of School Year', MoSY: 'Middle of School Year', EoSY: 'End of School Year' };
const text = value => String(value ?? '').trim();
const present = value => value !== null && value !== undefined && value !== '';
const number = value => present(value) && Number.isFinite(Number(value)) ? Number(value) : null;
const shown = value => present(value) ? String(value) : 'Not recorded';
const score = (value, maximum) => number(value) === null ? 'Not recorded' : `${Number(value)} / ${maximum}`;
const same = (left, right) => present(left) && present(right) && String(left) === String(right);
const correctness = item => {
  const value = item.is_correct ?? item.isCorrect ?? item.correct;
  return value === null || value === undefined ? 'Not recorded' : value ? 'Correct' : 'Incorrect';
};

// Refuse incomplete or stale details, including a period/learner switched before
// its request finishes. Use existing profile rules; printing never changes scores.
export function canPrintIndividualResult({ learner, assessment, detail, section, year, teacher, period, loading, error } = {}) {
  return Boolean(!loading && !error && learner && assessment && detail && section && year && teacher &&
    PERIOD_NAMES[period] && assessment.is_completed && detail.is_completed &&
    same(assessment.id, detail.id) && same(learner.id, assessment.learner_id) && same(learner.id, detail.learner_id) &&
    assessment.assessment_period === period && detail.assessment_period === period &&
    same(learner.class_section_id ?? learner.classSectionId, section.id) && same(section.schoolYearId, year.id) &&
    same(section.teacherId, teacher.id));
}

export function buildIndividualLearnerReport(context) {
  if (!canPrintIndividualResult(context)) throw new Error('Wait for the full saved result before printing.');
  const { learner, assessment, detail, section, year, teacher, period } = context;
  const result = { ...assessment, ...detail };
  const middle = text(learner.middle_name ?? learner.middleName).replace(/^(n\/?a|none|null|undefined|-|—)$/i, '');
  const name = [text(learner.last_name ?? learner.lastName), [text(learner.first_name ?? learner.firstName), middle, text(learner.suffix)].filter(Boolean).join(' ')].filter(Boolean).join(', ');
  const passage = hasRecordedPassageAssessment(result);
  const words = text(result.story_text).split(/\s+/).filter(Boolean);
  const dateValue = result.date_administered || result.assessment_date;
  const date = dateValue ? new Date(dateValue) : null;
  const questions = Array.isArray(result.story_questions) ? result.story_questions : [];
  const rows = (items, field) => (items || []).map((item, index) => [index + 1, shown(item[field] ?? item.content ?? item.item), correctness(item)]);
  const letterResults = result.letter_results || result.task1_results || [];
  const wordResults = result.word_results || result.task2_results || [];
  const wordAdministered = wordResults.length > 0 || number(result.task1_score) > 0;
  const notAdministered = 'Not administered (stop rule)';
  const experience=Number.isInteger(number(result.experience_rating))&&number(result.experience_rating)>=1&&number(result.experience_rating)<=5?number(result.experience_rating):null;
  const observation=Number.isInteger(number(result.observation_level))&&number(result.observation_level)>=1&&number(result.observation_level)<=4?number(result.observation_level):null;
  const part1Total = number(result.task1_score) === null || number(result.task2_score) === null ? null : Number(result.task1_score) + Number(result.task2_score);
  const imported = result.imported_scoresheet === true;
  const elapsed = number(result.timer_seconds);
  const wpm = imported ? number(result.wpm) : elapsed > 0 && number(result.words_read) !== null ? (Number(result.words_read) / elapsed) * 60 : null;
  const cutoff = passage ? passageCutoffMarker({timerSeconds:result.timer_seconds,wordsRead:result.words_read,passageWords:words}) : null;
  return {
    title: 'Individual Learner Assessment Summary',
    learnerName: name || 'Not recorded',
    school: text(teacher.school_name), schoolId: text(teacher.school_id),
    teacherName: text(teacher.full_name ?? teacher.fullName),
    identity: [
      ['Learner name', name || 'Not recorded'], ['LRN', shown(learner.lrn)],
      ['Sex', shown(learner.sex)], ['Grade and section', `Grade 3 - ${section.name}`],
      ['School year', shown(year.label)], ['Assessment language', 'English'],
      ['Assessment period', `${period} - ${PERIOD_NAMES[period]}`],
      ['Date administered', date && Number.isFinite(date.getTime()) ? date.toLocaleDateString('en-PH', { timeZone: 'Asia/Manila', year: 'numeric', month: 'long', day: 'numeric' }) : 'Not recorded'],
    ],
    summary: [
      ...(imported ? [['Assessment source', text(result.previous_school) ? text(result.previous_school) + ' scoresheet' : 'Prior school scoresheet']] : []),
      ['Part 1 - Letter sounds', score(result.task1_score, 10)],
      ['Part 1 - Word reading', wordAdministered ? score(result.task2_score, 10) : notAdministered],
      ['Part 1 - Total recorded score', part1Total === null ? 'Not recorded' : `${part1Total} / 20`],
      ['Part 1 - Reading level', part1Total === null ? 'Not recorded' : part1Total === 0 ? 'Full Refresher' : part1Total <= 10 ? 'Moderate Refresher' : part1Total <= 16 ? 'Light Refresher' : 'Grade Ready'],
      ['Part 2 - Passage', passage ? shown(result.story_title) : notAdministered],
      ['Passage word count', passage ? shown(number(result.passage_word_count) ?? (words.length || null)) : 'Not administered'],
      ['Words read correctly', passage ? shown(number(result.words_read)) : 'Not administered'],
      ['Total recorded miscues', passage ? shown(number(result.total_miscues)) : 'Not administered'],
      ['Reading accuracy', passage && number(result.miscue_accuracy) !== null ? `${Number(result.miscue_accuracy).toFixed(2)}%` : passage ? 'Not recorded' : 'Not administered'],
      ['Reading rate (correct words per minute)', passage && wpm !== null ? `${wpm.toFixed(2)} WPM` : passage ? 'Not recorded' : 'Not administered'],
      ['Elapsed reading time', passage ? elapsed === null ? 'Not recorded' : `${Math.floor(elapsed / 60)} min ${Math.round(elapsed % 60)} sec` : 'Not administered'],
      ['Comprehension', passage ? score(result.comprehension_score, 6) : notAdministered],
      ['Learner experience rating', passage ? shown(experience) : 'Not administered'],
      ['Teacher observation level', passage && observation !== null ? `Level ${observation}` : passage ? 'Not recorded' : 'Not administered'],
    ],
    imported,
    part2:passage&&!imported?buildPart2Record({title:result.story_title,text:result.story_text,storyNumber:number(result.story_number)??({'para the parrot':1,'a day in the fields':2}[text(result.story_title).toLowerCase()]||null),questions,responses:result.comprehension_results||[],miscues:result.passage_miscues||[],cutoffIndex:cutoff?.wordIndex??null,experience:result.experience_rating,observation:result.observation_level,recordedMiscues:result.total_miscues}):null,
    profile: getRecordProfile(result),
    remarks: text(detail.remarks ?? assessment.remarks) || 'No remarks recorded.',
    letters: rows(letterResults, 'letter'), words: rows(wordResults, 'word'),
    passageText: passage ? text(result.story_text) : '',
    passageTitle: passage ? text(result.story_title) : '',
    cutoff: cutoff ? `Last word read at the time limit: ${cutoff.word}` : '',
    comprehension: passage ? (result.comprehension_results || []).map((item, index) => {
      const questionIndex = Number(item.question_index ?? item.questionIndex ?? item.index ?? index);
      return [questionIndex + 1, text(item.question) || text(questions[questionIndex]?.text) || `Question ${questionIndex + 1} (text not available in saved result)`, correctness(item)];
    }) : [],
    miscues: passage ? (result.passage_miscues || []).map(item => {
      const index = number(item.word_index ?? item.wordIndex ?? item.index);
      return [words[index] || text(item.word ?? item.original_word) || 'Word text unavailable', text(item.miscue_type ?? item.miscueType ?? item.type).replace(/SelfCorrection/g, 'Self-correction').replace(/([a-z])([A-Z])/g, '$1 $2'), shown(item.misread_word ?? item.misreadWord)];
    }) : [],
    passageAdministered: passage,
    reference: period,
  };
}

// All supplied strings become text nodes, including names, questions and remarks.
// No learner data, stylesheets, logos or fonts are fetched by the print document.
export function createIndividualLearnerReport(document, report) {
  const node = (tag, value, className) => {
    const element = document.createElement(tag);
    if (value !== undefined) element.textContent = String(value);
    if (className) element.className = className;
    return element;
  };
  const table = (headings, rows) => {
    const element = node('table');
    if (headings) {
      const head = node('thead'), row = node('tr');
      headings.forEach(value => row.appendChild(node('th', value)));
      head.appendChild(row); element.appendChild(head);
    }
    const body = node('tbody');
    rows.forEach(values => { const row = node('tr'); values.forEach((value, index) => row.appendChild(node(!headings && index % 2 === 0 ? 'th' : 'td', value))); body.appendChild(row); });
    element.appendChild(body); return element;
  };
  const root = node('article', undefined, 'individualReport');
  const summary = node('section', undefined, 'individualSummaryPage');
  summary.append(createCrlaRecordHeader(document,'ASSESSMENT SUMMARY','English Reading Assessment - Grade 3'),node('h1',report.title,'individualPageTitle'),node('p',`${report.school || 'School not recorded'} | School ID: ${report.schoolId || 'Not recorded'}`,'individualSchool'));
  const identityRows = [];
  for (let index = 0; index < report.identity.length; index += 2) identityRows.push([...report.identity[index], ...(report.identity[index + 1] || ['', ''])]);
  const identity = table(null, identityRows); identity.className = 'individualIdentity'; summary.appendChild(identity);
  summary.appendChild(node('h2', 'Final assessment results'));
  summary.appendChild(table(['Assessment component', 'Recorded result'], report.summary));
  summary.appendChild(node('p', `Final reading profile: ${report.profile}`, 'individualProfile'));
  const remarks = node('section', undefined, 'individualRemarks');
  remarks.append(node('h3', 'Teacher remarks / observations'), node('p', report.remarks));
  const signature = node('section', undefined, 'individualSignature');
  signature.append(node('p', 'Prepared by:'), node('div',undefined,'individualSignatureSpace'), node('strong', report.teacherName || '\u00a0', 'individualTeacherName'), node('div', '\u00a0', 'individualWetSignature'), node('p', 'Assigned teacher / signature'), node('p', 'Date signed: ____________________'));
  const closing=node('div',undefined,'individualClosing');closing.append(remarks,signature);summary.appendChild(closing);root.appendChild(summary);
  if (report.imported) return root;
  const evidence = node('section', undefined, 'individualEvidencePage');
  evidence.append(createCrlaRecordHeader(document,'PART 1','English Letter Sounds and Word Reading - Grade 3'),node('h1', 'Assessment evidence','individualPageTitle'), node('p', `${report.learnerName} | ${report.reference}`, 'individualEvidenceIdentity'));
  const decoding = node('div', undefined, 'individualDecoding');
  for (const [title, rows] of [['Letter sounds', report.letters], ['Word reading', report.words]]) {
    const block = node('section'); block.appendChild(node('h3', title));
    block.appendChild(rows.length ? table(['No.', 'Item', 'Result'], rows) : node('p', 'No item-level evidence recorded.'));
    decoding.appendChild(block);
  }
  evidence.appendChild(decoding);
  if(!report.passageAdministered)evidence.appendChild(node('p','Passage reading: Not administered (stop rule).'));
  root.appendChild(evidence);
  if(report.part2)root.append(...createPart2RecordPages(document,report));
  return root;
}

export const INDIVIDUAL_REPORT_PRINT_CSS = PART2_RECORD_PRINT_CSS+`
  @page{size:A4 landscape;margin:0}
  body{margin:0;padding:0;font:9pt Arial,sans-serif;line-height:1.16;color:#111}
  .individualReport{padding:0}
  .individualSummaryPage,.individualEvidencePage{padding:6mm 12mm;box-sizing:border-box;box-decoration-break:clone}
  .individualPageTitle{text-align:center;font-size:12pt;margin:2mm 0}.individualSchool{text-align:center;font-size:8.5pt;margin:1mm 0 3mm}
  .individualSummaryPage{display:block;break-inside:avoid}
  h2{font-size:11pt;margin:3mm 0 1.5mm;break-after:avoid}h3{font-size:9.5pt;margin:2mm 0 1mm;break-after:avoid}
  table{width:100%;table-layout:fixed;border-collapse:collapse;font:inherit}
  th,td{box-sizing:border-box;border:1px solid #999;padding:.5mm 1.8mm;text-align:left;vertical-align:top;overflow-wrap:anywhere}
  .individualSummaryPage table:not(.individualIdentity){font-size:8.5pt}
  th{font-weight:600}thead{display:table-header-group}tr{break-inside:avoid}
  .individualSummaryPage table:not(.individualIdentity) th:first-child{width:43%}
  .individualSummaryPage table.individualIdentity{font-size:9pt}
  .individualSummaryPage table.individualIdentity th{width:17%}.individualIdentity td{width:33%}
  .individualProfile{font-weight:bold;font-size:12pt;border:1px solid #222;padding:2mm;margin:3mm 0 0;break-inside:avoid}
  .individualRemarks p{white-space:pre-wrap;overflow-wrap:anywhere;margin:0 0 4mm}
  .individualClosing{display:grid;grid-template-columns:minmax(0,1fr)85mm;gap:8mm;margin-top:3mm;break-inside:avoid}
  .individualSignature{margin-top:0;padding-top:0;break-inside:avoid}
  .individualSignatureSpace{height:12mm}
  .individualSignature p{margin:1mm 0}.individualWetSignature{height:0;margin-top:.7mm;width:80mm;max-width:100%;border-bottom:1px solid #222}
  .individualTeacherName{display:block;width:80mm;max-width:100%;text-align:center;font-size:11pt;line-height:1.2;padding-top:2mm;overflow-wrap:anywhere;text-transform:uppercase}
  .individualEvidencePage{break-before:page;font-size:9pt}
  .individualEvidencePage h2{margin-top:0}.individualEvidenceIdentity{border-bottom:1px solid #333;padding-bottom:3mm}
  .individualDecoding{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:5mm}.individualDecoding>section{min-width:0}
  .individualDecoding th:first-child{width:10mm}.individualDecoding th:last-child{width:20mm}
  .individualPassage{white-space:pre-wrap;overflow-wrap:anywhere}
  .individualEvidencePage>table th:first-child{width:18mm}.individualEvidencePage>table th:last-child{width:23mm}
`;
