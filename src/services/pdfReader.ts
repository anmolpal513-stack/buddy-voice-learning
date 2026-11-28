import { GlobalWorkerOptions, getDocument } from 'pdfjs-dist';
import pdfjsWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import {
  hasReadablePdfText,
  SCANNED_PDF_ERROR_MESSAGE,
  validatePdfPageCount,
  validateUploadFile,
} from './chapterExtractor';

// Configure PDF.js worker using Vite's bundled static asset URL so it works offline/in prod
GlobalWorkerOptions.workerSrc = pdfjsWorkerUrl;

export interface ExtractionProgress {
  percent: number;
  stageLabel: string;
}

export interface FileExtractionResult {
  text: string;
  fileName: string;
  kind: 'pdf' | 'txt';
  pageCount?: number;
  wordCount: number;
}

function countWords(text: string): number {
  const matches = text.trim().match(/\S+/g);
  return matches ? matches.length : 0;
}

export async function extractTextFromUploadedFile(
  file: File,
  onProgress?: (progress: ExtractionProgress) => void,
): Promise<FileExtractionResult> {
  const validation = validateUploadFile({
    name: file.name,
    size: file.size,
    type: file.type,
  });

  if (!validation.ok || !validation.kind) {
    throw new Error(validation.error ?? 'Unsupported file.');
  }

  if (validation.kind === 'txt') {
    onProgress?.({ percent: 25, stageLabel: 'Reading text file...' });
    const rawText = await file.text();
    const cleaned = rawText.replace(/\r\n/g, '\n').replace(/\u0000/g, '').trim();
    onProgress?.({ percent: 80, stageLabel: 'Preparing text preview...' });

    if (!cleaned || countWords(cleaned) < 4) {
      throw new Error(
        'This text file has very little readable text. Please choose a fuller notes file or paste your chapter text.',
      );
    }

    onProgress?.({ percent: 100, stageLabel: 'Text ready!' });
    return {
      text: cleaned,
      fileName: file.name,
      kind: 'txt',
      wordCount: countWords(cleaned),
    };
  }

  // PDF extraction via PDF.js
  onProgress?.({ percent: 12, stageLabel: 'Opening PDF document...' });
  const arrayBuffer = await file.arrayBuffer();

  const loadingTask = getDocument({ data: new Uint8Array(arrayBuffer) });
  let pdfDoc;
  try {
    pdfDoc = await loadingTask.promise;
  } catch {
    await loadingTask.destroy().catch(() => undefined);
    throw new Error(
      'We could not open this PDF file. Please check that it is a valid, unlocked PDF or paste the text directly.',
    );
  }

  try {
    const pageCheck = validatePdfPageCount(pdfDoc.numPages);
    if (!pageCheck.ok) {
      throw new Error(pageCheck.error);
    }

    const totalPages = pdfDoc.numPages;
    const pageTexts: string[] = [];

    for (let pageNumber = 1; pageNumber <= totalPages; pageNumber += 1) {
      const percent = Math.min(88, 15 + Math.round((pageNumber / totalPages) * 70));
      onProgress?.({
        percent,
        stageLabel: `Extracting page ${pageNumber} of ${totalPages}...`,
      });

      const page = await pdfDoc.getPage(pageNumber);
      const textContent = await page.getTextContent();

      const lines: string[] = [];
      let currentLine = '';

      for (const item of textContent.items) {
        if ('str' in item && typeof item.str === 'string') {
          const piece = item.str;
          if (piece.length > 0) {
            currentLine = currentLine ? `${currentLine} ${piece}` : piece;
          }
          if ('hasEOL' in item && item.hasEOL) {
            if (currentLine.trim()) lines.push(currentLine.trim());
            currentLine = '';
          }
        }
      }

      if (currentLine.trim()) {
        lines.push(currentLine.trim());
      }

      const pageBlock = lines.join('\n').trim();
      if (pageBlock) {
        pageTexts.push(pageBlock);
      }
    }

    const combinedText = pageTexts.join('\n\n').trim();

    if (!hasReadablePdfText(combinedText)) {
      throw new Error(SCANNED_PDF_ERROR_MESSAGE);
    }

    onProgress?.({ percent: 100, stageLabel: 'PDF text extracted!' });
    return {
      text: combinedText,
      fileName: file.name,
      kind: 'pdf',
      pageCount: totalPages,
      wordCount: countWords(combinedText),
    };
  } finally {
    await loadingTask.destroy().catch(() => undefined);
  }
}
