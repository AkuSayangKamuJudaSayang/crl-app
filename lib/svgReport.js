import { PDFDocument } from 'pdf-lib';

export function addSvg(doc, parent, tag, attributes, value) {
  const node = doc.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [key, attribute] of Object.entries(attributes)) node.setAttribute(key, String(attribute));
  if (value !== undefined) node.textContent = String(value);
  parent.appendChild(node);
  return node;
}

async function renderPage(svg, widthMm, heightMm) {
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(widthMm / 25.4 * 300);
  canvas.height = Math.round(heightMm / 25.4 * 300);
  const artwork = new Blob([new XMLSerializer().serializeToString(svg)], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(artwork);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Unable to render the report page.');
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    const png = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
    if (!png) throw new Error('Unable to prepare the report page.');
    return await png.arrayBuffer();
  } finally {
    URL.revokeObjectURL(url);
    canvas.width = 0;
    canvas.height = 0;
  }
}

export async function svgReportPdf(sheets, { title, widthMm, heightMm }) {
  const pdf = await PDFDocument.create();
  pdf.setTitle(title);
  const width = widthMm / 25.4 * 72;
  const height = heightMm / 25.4 * 72;
  for (const svg of sheets) {
    const image = await pdf.embedPng(await renderPage(svg, widthMm, heightMm));
    pdf.addPage([width, height]).drawImage(image, { x: 0, y: 0, width, height });
  }
  return new Blob([await pdf.save()], { type: 'application/pdf' });
}
