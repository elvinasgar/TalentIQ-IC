// Reads text from a user's CV or vacancy file, in the browser only. Nothing is uploaded anywhere.
// PDF and Word libraries are loaded on demand so the first page stays light.

export const MAX_DOCUMENT_BYTES = 5 * 1024 * 1024;
export const SUPPORTED_DOCUMENT_ACCEPT = '.pdf,.docx,.txt,.md,text/plain,text/markdown';

export interface ExtractedText {
  text: string;
  kind: 'pdf' | 'docx' | 'text';
}

export async function extractDocumentText(file: File): Promise<ExtractedText> {
  if (file.size > MAX_DOCUMENT_BYTES) {
    throw new Error('File is larger than 5 MB. Export a smaller version or paste the text.');
  }
  const name = file.name.toLowerCase();

  if (name.endsWith('.pdf')) {
    return { text: await readPdf(file), kind: 'pdf' };
  }
  if (name.endsWith('.docx')) {
    return { text: await readDocx(file), kind: 'docx' };
  }
  if (name.endsWith('.txt') || name.endsWith('.md')) {
    return { text: (await file.text()).trim(), kind: 'text' };
  }
  throw new Error('Unsupported file. Use PDF, Word (.docx), .txt or .md.');
}

async function readDocx(file: File): Promise<string> {
  const mammoth = await import('mammoth');
  const buffer = await file.arrayBuffer();
  const result = await mammoth.extractRawText({ arrayBuffer: buffer });
  return result.value.trim();
}

async function readPdf(file: File): Promise<string> {
  const pdfjs = await import('pdfjs-dist');
  const workerUrl = (await import('pdfjs-dist/build/pdf.worker.min.mjs?url')).default;
  pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;

  const data = new Uint8Array(await file.arrayBuffer());
  const pdf = await pdfjs.getDocument({ data }).promise;
  const pages: string[] = [];

  for (let pageNo = 1; pageNo <= pdf.numPages; pageNo++) {
    const page = await pdf.getPage(pageNo);
    const content = await page.getTextContent();
    let line = '';
    for (const item of content.items) {
      if (!('str' in item)) continue;
      line += item.str;
      if (item.hasEOL) {
        pages.push(line);
        line = '';
      } else {
        line += ' ';
      }
    }
    if (line.trim()) pages.push(line);
  }

  const text = pages.join('\n').replace(/[ \t]+/g, ' ').trim();
  if (!text) {
    throw new Error('No text found in this PDF. It may be a scanned image. Paste the text instead.');
  }
  return text;
}
