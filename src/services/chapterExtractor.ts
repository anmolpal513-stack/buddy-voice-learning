import type { Chapter, ChapterQuizQuestion, ChapterStep } from '../types/app';

export const MAX_UPLOAD_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB
export const MAX_PDF_PAGES = 50;
export const MIN_EXTRACTED_TEXT_CHARS = 40;
export const MAX_EXTRACTED_TEXT_CHARS = 60_000;

export const SCANNED_PDF_ERROR_MESSAGE =
  'This PDF has no readable text. Please paste the text or upload a text-based PDF.';

export interface ValidationResult {
  ok: boolean;
  error?: string;
}

export interface FileLike {
  name: string;
  size: number;
  type: string;
}

export type SupportedUploadKind = 'pdf' | 'txt';

export function detectUploadKind(file: FileLike): SupportedUploadKind | null {
  const lowerName = file.name.trim().toLowerCase();
  const mime = file.type.trim().toLowerCase();

  if (lowerName.endsWith('.pdf') || mime === 'application/pdf') {
    return 'pdf';
  }
  if (lowerName.endsWith('.txt') || mime === 'text/plain') {
    return 'txt';
  }
  return null;
}

export function validateUploadFile(file: FileLike): ValidationResult & { kind?: SupportedUploadKind } {
  const kind = detectUploadKind(file);
  if (!kind) {
    return {
      ok: false,
      error:
        'Please upload a text-based PDF (.pdf) or a plain text (.txt) file. Image files are not supported—you can paste text instead.',
    };
  }

  if (file.size <= 0) {
    return {
      ok: false,
      error: 'This file appears to be empty. Please choose another file or paste your notes.',
    };
  }

  if (file.size > MAX_UPLOAD_SIZE_BYTES) {
    const sizeMb = (file.size / (1024 * 1024)).toFixed(1);
    return {
      ok: false,
      error: `This file is ${sizeMb} MB, which is over our 10 MB limit. Please upload a smaller file or paste the chapter text.`,
    };
  }

  return { ok: true, kind };
}

export function validatePdfPageCount(pageCount: number): ValidationResult {
  if (!Number.isFinite(pageCount) || pageCount <= 0) {
    return {
      ok: false,
      error: 'We could not read any pages from this PDF. Please try another PDF or paste the text.',
    };
  }
  if (pageCount > MAX_PDF_PAGES) {
    return {
      ok: false,
      error: `This PDF has ${pageCount} pages, which exceeds our 50-page limit. Please upload a shorter chapter or paste the section you want to study.`,
    };
  }
  return { ok: true };
}

export function hasReadablePdfText(extractedText: string): boolean {
  const cleaned = extractedText.replace(/\s+/g, ' ').trim();
  if (cleaned.length < 20) return false;
  const wordMatches = cleaned.match(/[A-Za-z0-9\u0900-\u097F]{2,}/g);
  return Boolean(wordMatches && wordMatches.length >= 4);
}

export function validateChapterTextInput(text: unknown): ValidationResult & { cleaned?: string } {
  if (typeof text !== 'string') {
    return { ok: false, error: 'Please paste or upload readable chapter text.' };
  }
  const normalized = text.replace(/\r\n/g, '\n').replace(/\u0000/g, '').trim();
  if (normalized.length < MIN_EXTRACTED_TEXT_CHARS) {
    return {
      ok: false,
      error:
        'Please include at least a couple of sentences (40+ characters) so Buddy can spot the chapter title and key concepts.',
    };
  }
  if (normalized.length > MAX_EXTRACTED_TEXT_CHARS) {
    return {
      ok: true,
      cleaned: normalized.slice(0, MAX_EXTRACTED_TEXT_CHARS),
    };
  }
  return { ok: true, cleaned: normalized };
}

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'that', 'with', 'this', 'from', 'have', 'are', 'was',
  'were', 'into', 'your', 'they', 'them', 'their', 'about', 'there', 'which',
  'when', 'what', 'where', 'while', 'also', 'more', 'some', 'such', 'than',
  'then', 'very', 'each', 'other', 'only', 'over', 'after', 'before', 'under',
  'above', 'through', 'between', 'during', 'because', 'called', 'known', 'makes',
  'make', 'used', 'uses', 'using', 'help', 'helps', 'into', 'onto', 'these',
  'those', 'chapter', 'lesson', 'notes', 'page', 'section', 'study', 'learn',
  'important', 'example', 'many', 'most', 'much', 'every', 'like', 'just',
  'into', 'back', 'down', 'around', 'small', 'large', 'tiny', 'great', 'good',
]);

function toTitleCase(input: string): string {
  return input
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
}

function cleanFileNameToTitle(fileName?: string): string {
  if (!fileName) return '';
  const withoutExt = fileName.replace(/\.(pdf|txt)$/i, '');
  const spaced = withoutExt.replace(/[_-]+/g, ' ').replace(/\s+/g, ' ').trim();
  if (spaced.length < 3) return '';
  return toTitleCase(spaced.slice(0, 64));
}

function detectSubject(text: string): string {
  const lower = text.toLowerCase();
  if (/\b(planet|orbit|solar|photosynthesis|plant|cell|water cycle|evaporation|gravity|force|magnet|atom|energy|oxygen|ecosystem)\b/.test(lower)) {
    return 'Science';
  }
  if (/\b(fraction|algebra|triangle|geometry|perimeter|area|equation|multiply|division|percentage)\b/.test(lower)) {
    return 'Maths';
  }
  if (/\b(empire|mughal|freedom|ashoka|harappa|constitution|river|mountain|continent|democracy|history|geography)\b/.test(lower)) {
    return 'Social Studies';
  }
  if (/\b(poem|grammar|verb|noun|adjective|story|essay|sentence|metaphor)\b/.test(lower)) {
    return 'English';
  }
  return 'School Notes';
}

export interface HeuristicChapterAnalysis {
  title: string;
  subject: string;
  summary: string;
  concepts: string[];
}

export function extractChapterHeuristics(
  rawText: string,
  fileName?: string,
): HeuristicChapterAnalysis {
  const normalized = rawText.replace(/\r\n/g, '\n').trim();
  const lines = normalized
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

  // 1. Detect Title
  let title = '';
  for (const line of lines.slice(0, 6)) {
    const cleaned = line
      .replace(/^#+\s*/, '')
      .replace(/^(chapter|unit|lesson)\s*\d*\s*[:.-]?\s*/i, '')
      .trim();
    if (cleaned.length >= 3 && cleaned.length <= 72 && !/[.!?]$/.test(cleaned)) {
      title = cleaned;
      break;
    }
  }

  if (!title) {
    const fromFile = cleanFileNameToTitle(fileName);
    if (fromFile) {
      title = fromFile;
    } else {
      const firstSentence = normalized.split(/[.!?\n]/)[0]?.trim() ?? '';
      const words = firstSentence.split(/\s+/).slice(0, 6).join(' ');
      title = words.length >= 3 ? toTitleCase(words) : 'My Study Chapter';
    }
  }

  // 2. Detect Key Concepts via headings, colon-defined terms, and salient frequent keywords
  const concepts: string[] = [];
  const seen = new Set<string>();

  const addConcept = (candidate: string) => {
    const cleaned = candidate
      .replace(/^[-*•\d.)\s]+/, '')
      .replace(/[:;.,!?]+$/, '')
      .replace(/\s+/g, ' ')
      .trim();
    if (cleaned.length < 3 || cleaned.length > 48) return;
    const key = cleaned.toLowerCase();
    if (seen.has(key) || key === title.toLowerCase()) return;
    seen.add(key);
    concepts.push(cleaned);
  };

  for (const line of lines.slice(1)) {
    // Subheadings (markdown or short title lines)
    if (/^#{1,4}\s+/.test(line)) {
      addConcept(line.replace(/^#{1,4}\s+/, ''));
      continue;
    }

    // "Term: explanation..." pattern
    const colonMatch = line.match(/^[-*•\d.)\s]*([A-Za-z][A-Za-z0-9\s-]{2,36}):\s+\S/);
    if (colonMatch?.[1]) {
      addConcept(colonMatch[1]);
      continue;
    }

    // Short bullet points or short heading lines
    if (
      line.length >= 4 &&
      line.length <= 40 &&
      !/[.!?]$/.test(line) &&
      line.split(/\s+/).length <= 5
    ) {
      addConcept(line);
    }

    if (concepts.length >= 7) break;
  }

  // Supplement with frequent meaningful keywords if fewer than 4 concepts found
  if (concepts.length < 4) {
    const counts = new Map<string, number>();
    const words = normalized.match(/\b[A-Za-z]{4,22}\b/g) ?? [];
    for (const word of words) {
      const lower = word.toLowerCase();
      if (STOP_WORDS.has(lower)) continue;
      counts.set(lower, (counts.get(lower) ?? 0) + 1);
    }
    const ranked = [...counts.entries()]
      .sort((a, b) => b[1] - a[1] || b[0].length - a[0].length)
      .slice(0, 12);

    for (const [word] of ranked) {
      addConcept(toTitleCase(word));
      if (concepts.length >= 5) break;
    }
  }

  if (concepts.length === 0) {
    concepts.push('Main Idea', 'Key Terms', 'Everyday Examples');
  }

  // 3. Build a clean summary from the opening 1–2 sentences
  const sentences = normalized
    .replace(/\n+/g, ' ')
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 15);

  const summary =
    sentences.slice(0, 2).join(' ').slice(0, 220) ||
    `Explore ${title} step by step with Buddy and test what you remember.`;

  return {
    title: title.slice(0, 80),
    subject: detectSubject(normalized),
    summary,
    concepts: concepts.slice(0, 8),
  };
}

export function buildCustomChapterFromDraft(params: {
  title: string;
  subject: string;
  summary: string;
  concepts: string[];
  sourceText: string;
  now?: number;
}): Chapter {
  const now = params.now ?? Date.now();
  const cleanTitle = params.title.trim() || 'My Study Chapter';
  const cleanConcepts = params.concepts
    .map((c) => c.trim())
    .filter(Boolean)
    .slice(0, 10);

  const slug = cleanTitle
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 32);
  const id = `custom-${slug || 'notes'}-${now.toString(36)}`;

  const cleanText = params.sourceText.replace(/\r\n/g, '\n').trim();
  const paragraphs = cleanText
    .split(/\n{2,}/)
    .map((p) => p.replace(/\s+/g, ' ').trim())
    .filter((p) => p.length > 20);

  const sentences = cleanText
    .replace(/\n+/g, ' ')
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 15);

  const chunks =
    paragraphs.length >= 2
      ? paragraphs.slice(0, 4)
      : (() => {
          const perChunk = Math.max(1, Math.ceil(sentences.length / 3));
          const grouped: string[] = [];
          for (let i = 0; i < sentences.length && grouped.length < 4; i += perChunk) {
            grouped.push(sentences.slice(i, i + perChunk).join(' '));
          }
          return grouped.length > 0 ? grouped : [cleanText.slice(0, 320)];
        })();

  const accents: ChapterStep['accent'][] = ['sun', 'sky', 'violet', 'leaf'];
  const expressions: ChapterStep['expression'][] = [
    'welcome',
    'listening',
    'thinking',
    'celebrating',
  ];

  const steps: ChapterStep[] = chunks.map((chunk, idx) => {
    const conceptLabel = cleanConcepts[idx] ?? `Part ${idx + 1}`;
    const shortWords = conceptLabel.split(/\s+/).slice(0, 2).join(' ');
    return {
      id: `${id}-step-${idx + 1}`,
      stepNumber: idx + 1,
      shortLabel: shortWords,
      title: cleanConcepts[idx]
        ? `Exploring ${cleanConcepts[idx]}`
        : `${cleanTitle} — Part ${idx + 1}`,
      subtitle: `Key idea ${idx + 1} from your uploaded notes`,
      narration: chunk.slice(0, 460),
      analogy: `Try explaining "${conceptLabel}" in your own words to Buddy as if you are telling a friend after school.`,
      takeaway: sentences[idx] ? sentences[idx].slice(0, 180) : chunk.slice(0, 180),
      expression: expressions[idx % expressions.length],
      accent: accents[idx % accents.length],
    };
  });

  const conceptPool =
    cleanConcepts.length >= 3
      ? cleanConcepts
      : [...cleanConcepts, 'Key Definition', 'Everyday Example', 'Chapter Summary'].slice(0, 4);

  const quiz: ChapterQuizQuestion[] = conceptPool.slice(0, 4).map((concept, idx) => {
    const distractors = [
      'A topic from a different chapter',
      'Something not mentioned in your notes',
      'Only a page number header',
    ];
    const options = [concept, distractors[0], distractors[1]];
    // Rotate correct position deterministically
    const shift = idx % 3;
    const rotated = options.map((_, i) => options[(i - shift + 3) % 3]);
    const correctIndex = rotated.indexOf(concept);
    const matchingExcerpt =
      sentences.find((s) => s.toLowerCase().includes(concept.toLowerCase())) ??
      chunks[idx % chunks.length]?.slice(0, 150) ??
      params.summary;

    return {
      id: `${id}-q-${idx + 1}`,
      prompt: `Which key concept from "${cleanTitle}" matches this highlight from your notes?`,
      options: rotated,
      correctIndex,
      celebrationNote: `Nice work! "${concept}" is one of the core ideas in your chapter notes.`,
      gentleHint: `Look closely at the concept list for "${cleanTitle}" and try again!`,
      difficulty: idx === 0 ? 'easy' : idx === 1 ? 'medium' : 'challenge',
      sourceExcerpt: matchingExcerpt.slice(0, 180),
    };
  });

  const wordCount = cleanText.split(/\s+/).filter(Boolean).length;
  const durationMinutes = Math.max(3, Math.min(12, Math.round(wordCount / 90)));

  return {
    id,
    title: cleanTitle,
    subtitle: cleanConcepts.slice(0, 3).join(' · ') || 'Your uploaded study notes',
    subject: params.subject.trim() || 'School Notes',
    ageRange: 'Your Notes',
    durationMinutes,
    introSummary: params.summary.trim() || `Study your notes on ${cleanTitle} with Buddy.`,
    buddyIntroSpeech: `Namaste! I read your notes on ${cleanTitle}. Let us walk through each key idea together!`,
    quickPrompts: cleanConcepts
      .slice(0, 3)
      .map((concept) => `Can you explain ${concept} simply?`),
    concepts: cleanConcepts,
    steps,
    quiz,
    sourceText: cleanText.slice(0, 12_000),
    isCustom: true,
    createdAt: now,
  };
}
