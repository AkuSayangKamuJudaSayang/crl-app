import { readLearnerInterventions, readLearnerRecommendations } from './learnerRecommendations.mjs';
import { learnerPeriodProfile, learnerPeriodStatus } from './learnerPeriodResults.mjs';
import { readingInterventionLabels } from './readingInterventions.mjs';
import { formatName } from './recordViewModel.mjs';
import { printAssessmentElement } from './printRecords.js';
import { addSvg, svgReportPdf } from './svgReport.js';

const TITLE = 'Recommendations and Interventions Report';
const WIDTH = 794;
const HEIGHT = WIDTH * 297 / 210;
const MARGIN = 44;
const CONTENT_WIDTH = WIDTH - MARGIN * 2;
const IDENTITY_WIDTH = 235;
const DIVIDER = MARGIN + IDENTITY_WIDTH;
const LINE_HEIGHT = 17;
const ROW_PADDING = 12;
const TABLE_HEADING_HEIGHT = 30;
const INK = '#16243a';
const MUTED = '#4c5969';
const BORDER = '#cbd4df';

export const READING_FOLLOW_UP_PRINT_CSS = `
  @page{size:A4 portrait;margin:0}
  html,body{margin:0!important;padding:0!important;background:#fff}
  .followUpPaper{margin:0;padding:0;break-inside:avoid;break-after:page}
  .followUpPaper:last-child{break-after:auto}
  .followUpSheet{display:block;width:210mm;height:296.8mm;print-color-adjust:exact;-webkit-print-color-adjust:exact}
`;

function wrapText(value, maxWidth, measure) {
  return String(value).split(/\r\n?|\n/).flatMap(paragraph => {
    const lines = [];
    let line = '';
    for (const word of paragraph.trim().split(/\s+/u)) {
      const next = line ? `${line} ${word}` : word;
      if (measure(next) <= maxWidth) {
        line = next;
      } else {
        if (line) lines.push(line);
        line = '';
        if (measure(word) <= maxWidth) {
          line = word;
          continue;
        }
        // Unbroken names, URLs, or text still fit inside the column.
        for (const character of word) {
          if (line && measure(line + character) > maxWidth) {
            lines.push(line);
            line = '';
          }
          line += character;
        }
      }
    }
    lines.push(line);
    return lines;
  });
}

function paginate(learners, readRow, pageCapacity) {
  const pages = [[]];
  const maxLines = Math.max(1, Math.floor((pageCapacity - ROW_PADDING * 2) / LINE_HEIGHT));
  let remaining = pageCapacity;
  learners.forEach((learner, index) => {
    const { identity, notes, continuation } = readRow(learner, index);
    const length = Math.max(identity.length, notes.length);
    for (let offset = 0; offset < length; offset += maxLines) {
      const left = identity.slice(offset, offset + maxLines);
      const right = notes.slice(offset, offset + maxLines);
      const cells = left.length ? left : [continuation];
      const height = LINE_HEIGHT * Math.max(cells.length, right.length) + ROW_PADDING * 2;
      if (height > remaining && pages.at(-1).length) {
        pages.push([]);
        remaining = pageCapacity;
      }
      pages.at(-1).push({ left: cells, right, height, rowNumber: index + 1 });
      remaining -= height;
    }
  });
  return pages;
}

export function createReadingFollowUpReport(doc, { learners, results, period, section, year, schoolName, schoolId, teacherName }) {
  const canvas = doc.createElement('canvas');
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Unable to lay out the report.');
  const wrap = (value, width, size = 13, bold = false) => {
    context.font = `${bold ? 700 : 400} ${size}px Arial`;
    return wrapText(value, width, text => context.measureText(text).width);
  };
  const header = [
    { value: 'Republic of the Philippines', size: 13 },
    { value: 'Department of Education', size: 13 },
    { value: schoolName || 'School not recorded', size: 17, bold: true },
    ...(schoolId ? [{ value: `School ID: ${schoolId}`, size: 12 }] : []),
    { value: TITLE, size: 23, bold: true, gap: 10 },
    { value: `School Year: ${year || '—'}    |    Section: ${section || '—'}    |    Timeline: ${period}`, size: 13, gap: 5 },
    { value: `${learners.length} ${learners.length === 1 ? 'learner' : 'learners'}`, size: 12 },
  ];
  let y = MARGIN;
  const headerLines = header.flatMap(({ value, size, bold, gap = 0 }) => {
    y += gap;
    return wrap(value, CONTENT_WIDTH, size, bold).map(line => ({ line, size, bold, y: (y += size + 6) }));
  });
  const tableTop = y + 22;
  const firstRow = tableTop + TABLE_HEADING_HEIGHT;
  const teacherLines = wrap(teacherName || 'Teacher name unavailable', CONTENT_WIDTH / 2, 15, true);
  // Reserve signature space on each page so the last learner and signature always share a page.
  const signatureHeight = 79 + teacherLines.length * LINE_HEIGHT;
  const pageCapacity = HEIGHT - MARGIN - 24 - signatureHeight - firstRow;
  const pages = paginate(learners, (learner, index) => {
    const name = formatName(learner);
    const result = results.get(String(learner.id))?.[period];
    const interventions = readingInterventionLabels(readLearnerInterventions(learner.period_recommendations, period));
    const recommendation = readLearnerRecommendations(learner.period_recommendations)[period];
    const names = wrap(`${index + 1}. ${name}`, IDENTITY_WIDTH - ROW_PADDING * 2, 13, true);
    const identity = [
      ...names.map(text => ({ text, bold: true })),
      ...wrap(`LRN: ${learner.lrn || '—'}\n${learnerPeriodStatus(result)}\n${learnerPeriodProfile(result) || 'No reading profile yet'}`, IDENTITY_WIDTH - ROW_PADDING * 2)
        .map(text => ({ text, fill: MUTED })),
    ];
    const notes = wrap(`Interventions: ${interventions.join(', ') || 'None recorded'}\nRecommendation: ${recommendation || 'None recorded'}`,
      CONTENT_WIDTH - IDENTITY_WIDTH - ROW_PADDING * 2);
    return { identity, notes, continuation: { text: `Learner ${index + 1} (continued)`, bold: true } };
  }, pageCapacity);

  const report = doc.createElement('section');
  pages.forEach((rows, pageIndex) => {
    const paper = doc.createElement('section');
    paper.className = 'followUpPaper';
    report.appendChild(paper);
    const sheet = addSvg(doc, paper, 'svg', { class: 'followUpSheet',
      viewBox: `0 0 ${WIDTH} ${HEIGHT}`, width: WIDTH, height: HEIGHT, role: 'img',
      'aria-label': `${TITLE}, page ${pageIndex + 1}`, 'font-family': 'Arial, sans-serif', fill: INK });
    const shape = (tag, attributes) => addSvg(doc, sheet, tag, attributes);
    const text = (value, x, y, { size = 13, bold = false, fill = INK, align = 'start' } = {}) => {
      addSvg(doc, sheet, 'text', { x, y, fill, 'text-anchor': align, 'font-size': size, 'font-weight': bold ? 700 : 400 }, value);
    };
    shape('rect', { x: 0, y: 0, width: WIDTH, height: HEIGHT, fill: '#fff' });
    for (const { line, y, size, bold } of headerLines) text(line, WIDTH / 2, y, { size, bold, align: 'middle' });
    shape('rect', { x: MARGIN, y: tableTop, width: CONTENT_WIDTH, height: 2, fill: '#31577d' });
    shape('rect', { x: MARGIN, y: tableTop + 2, width: CONTENT_WIDTH, height: TABLE_HEADING_HEIGHT - 2, fill: '#e8edf4' });
    text('Learner and assessment', MARGIN + ROW_PADDING, tableTop + 20, { bold: true });
    text('Interventions and recommendation', DIVIDER + ROW_PADDING, tableTop + 20, { bold: true });

    let top = firstRow;
    for (const { left, right, height, rowNumber } of rows) {
      if (rowNumber % 2 === 0) shape('rect', { x: MARGIN, y: top, width: CONTENT_WIDTH, height, fill: '#f6f8fb' });
      left.forEach(({ text: line, fill, bold }, index) => text(line, MARGIN + ROW_PADDING, top + ROW_PADDING + 12 + index * LINE_HEIGHT, { fill, bold }));
      right.forEach((line, index) => text(line, DIVIDER + ROW_PADDING, top + ROW_PADDING + 12 + index * LINE_HEIGHT));
      top += height;
      shape('line', { x1: MARGIN, x2: WIDTH - MARGIN, y1: top, y2: top, stroke: BORDER });
    }
    shape('line', { x1: DIVIDER, x2: DIVIDER, y1: tableTop + 2, y2: top, stroke: BORDER });

    if (pageIndex === pages.length - 1 && rows.length) {
      const labelTop = top + 27;
      text('Prepared by:', MARGIN, labelTop, { size: 12, fill: MUTED });
      teacherLines.forEach((line, index) => text(line, MARGIN, labelTop + 30 + index * LINE_HEIGHT, { size: 15, bold: true }));
      const signatureY = labelTop + 25 + teacherLines.length * LINE_HEIGHT;
      shape('line', { x1: MARGIN, x2: MARGIN + CONTENT_WIDTH / 2, y1: signatureY, y2: signatureY, stroke: '#43546a' });
      text('Signature over printed name of teacher', MARGIN, signatureY + 17, { size: 11, fill: MUTED });
    }
    text(`Page ${pageIndex + 1} of ${pages.length}`, WIDTH - MARGIN, HEIGHT - MARGIN, { size: 11, fill: MUTED, align: 'end' });
  });
  return report;
}

export function printReadingFollowUpReport(options, onError) {
  printAssessmentElement(createReadingFollowUpReport(document, options), TITLE,
    { orientation: 'portrait', showTitle: false, css: READING_FOLLOW_UP_PRINT_CSS, onError });
}

export async function buildReadingFollowUpReport(options) {
  const report = createReadingFollowUpReport(document, options);
  const blob = await svgReportPdf(report.querySelectorAll('.followUpSheet'), { title: TITLE, widthMm: 210, heightMm: 297 });
  const slug = value => String(value ?? '').replace(/[^\p{L}\p{N}._-]+/gu, '_').slice(0, 60);
  return { blob, filename: `CRLA_Reading_Follow_Up_${slug(options.year)}_${slug(options.section)}_${slug(options.period)}.pdf` };
}
