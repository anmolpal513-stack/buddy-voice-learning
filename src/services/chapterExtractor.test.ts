import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildCustomChapterFromDraft,
  extractChapterHeuristics,
  hasReadablePdfText,
  MAX_PDF_PAGES,
  MAX_UPLOAD_SIZE_BYTES,
  SCANNED_PDF_ERROR_MESSAGE,
  validateChapterTextInput,
  validatePdfPageCount,
  validateUploadFile,
} from './chapterExtractor';

test('validateUploadFile accepts valid PDF and TXT files and rejects unsupported types or oversized files', () => {
  assert.equal(
    validateUploadFile({ name: 'science.pdf', size: 1024, type: 'application/pdf' }).ok,
    true,
  );
  assert.equal(
    validateUploadFile({ name: 'notes.txt', size: 512, type: 'text/plain' }).ok,
    true,
  );

  const imageReject = validateUploadFile({ name: 'photo.jpg', size: 2048, type: 'image/jpeg' });
  assert.equal(imageReject.ok, false);
  assert.match(imageReject.error ?? '', /PDF.*TXT/i);

  const hugeReject = validateUploadFile({
    name: 'huge.pdf',
    size: MAX_UPLOAD_SIZE_BYTES + 1,
    type: 'application/pdf',
  });
  assert.equal(hugeReject.ok, false);
  assert.match(hugeReject.error ?? '', /10 MB/);

  const emptyReject = validateUploadFile({ name: 'empty.txt', size: 0, type: 'text/plain' });
  assert.equal(emptyReject.ok, false);
});

test('validatePdfPageCount enforces 50-page limit with friendly message', () => {
  assert.equal(validatePdfPageCount(1).ok, true);
  assert.equal(validatePdfPageCount(MAX_PDF_PAGES).ok, true);
  assert.equal(validatePdfPageCount(0).ok, false);

  const tooMany = validatePdfPageCount(51);
  assert.equal(tooMany.ok, false);
  assert.match(tooMany.error ?? '', /50-page limit/);
});

test('hasReadablePdfText flags empty/scanned PDFs cleanly and preserves exact error copy', () => {
  assert.equal(hasReadablePdfText(''), false);
  assert.equal(hasReadablePdfText('   \n  1  \n '), false);
  assert.equal(
    hasReadablePdfText('Magnets attract iron and steel objects using an invisible magnetic field.'),
    true,
  );
  assert.equal(
    SCANNED_PDF_ERROR_MESSAGE,
    'This PDF has no readable text. Please paste the text or upload a text-based PDF.',
  );
});

test('validateChapterTextInput rejects too-short text and normalizes valid text', () => {
  assert.equal(validateChapterTextInput('too short').ok, false);
  const valid = validateChapterTextInput(
    'Chapter 5: Magnets\nMagnets have a north pole and a south pole. Opposite poles attract each other.',
  );
  assert.equal(valid.ok, true);
  assert.ok((valid.cleaned?.length ?? 0) > 40);
});

test('extractChapterHeuristics detects title and key concepts from plain notes', () => {
  const sample = `
Chapter 6: Magnets Around Us

Magnetic Poles: Every magnet has a north pole and a south pole.
Attraction and Repulsion: Opposite poles pull together while like poles push away.
Compass Needle: Sailors use a magnetised needle to find direction across oceans.
  `.trim();

  const analysis = extractChapterHeuristics(sample, 'magnets_notes.txt');
  assert.equal(analysis.title, 'Magnets Around Us');
  assert.equal(analysis.subject, 'Science');
  assert.ok(analysis.concepts.includes('Magnetic Poles'));
  assert.ok(analysis.concepts.includes('Attraction and Repulsion'));
  assert.ok(analysis.concepts.length >= 3);

  const customChapter = buildCustomChapterFromDraft({
    title: analysis.title,
    subject: analysis.subject,
    summary: analysis.summary,
    concepts: analysis.concepts,
    sourceText: sample,
    now: 1_700_000_000_000,
  });
  assert.equal(customChapter.isCustom, true);
  assert.equal(customChapter.title, 'Magnets Around Us');
  assert.ok(customChapter.steps.length >= 1);
  assert.ok(customChapter.quiz.length >= 3);
});
