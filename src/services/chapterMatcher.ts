import type { Chapter } from '../types/app';
import { CHAPTER_LIST } from '../data/chapters.ts';

export interface ChapterMatchCandidate {
  id: string;
  title: string;
  subject: string;
  concepts?: string[];
  sourceText?: string;
  introSummary?: string;
  faqs?: Array<{ question: string; answer: string; concept?: string }>;
  conceptExplanations?: Array<{ concept: string; explanation: string }>;
  steps?: Array<{
    title: string;
    subtitle?: string;
    takeaway?: string;
    narration?: string;
  }>;
}

export interface SuggestedChapterSwitch {
  chapterId: string;
  chapterTitle: string;
  subject: string;
}

const MATCH_STOP_WORDS = new Set([
  'what', 'when', 'where', 'which', 'who', 'whom', 'about', 'does', 'do', 'did',
  'is', 'are', 'was', 'were', 'the', 'and', 'for', 'with', 'from', 'that', 'this',
  'these', 'those', 'how', 'why', 'can', 'could', 'would', 'should', 'you', 'your',
  'our', 'their', 'tell', 'explain', 'please', 'mean', 'means', 'called', 'make',
  'makes', 'help', 'helps', 'give', 'gives', 'need', 'needs', 'into', 'onto', 'over',
  'under', 'between', 'difference', 'think', 'only', 'using', 'used', 'very', 'much',
  'many', 'some', 'any', 'all', 'not', 'but', 'have', 'has', 'had', 'get', 'gets',
  'kya', 'kaise', 'kyun', 'kyon', 'batao', 'samjhao', 'mein', 'me', 'hai', 'hain',
  'ka', 'ki', 'ke', 'se', 'aur', 'par', 'ko', 'apna', 'apne', 'chapter', 'concept',
  'question', 'answer', 'india', 'indian', 'important', 'famous', 'special',
  'happen', 'happens', 'work', 'works', 'know', 'really', 'part', 'parts',
  'basic', 'state', 'states', 'food', 'water',
]);

const BILINGUAL_CHAPTER_EXPANSIONS: Array<[RegExp, string[]]> = [
  [/suraj|surya|dhoop|roshni|सूरज|सूर्य|धूप/i, ['sunlight', 'sun']],
  [/paani|pani|jal|पानी|जल/i, ['water']],
  [/patte|patti|pattiyan|पत्ते|पत्तियां|पत्ती/i, ['leaf', 'leaves', 'chlorophyll']],
  [/hara|hare|हरा|हरे|क्लोरोफिल/i, ['green', 'chlorophyll']],
  [/paudhe|paudha|पौधे|पौधा/i, ['plant', 'plants']],
  [/khana|bhojan|खाना|भोजन/i, ['food', 'glucose', 'photosynthesis']],
  [/jad|jaden|जड़|जड़ें/i, ['root', 'roots', 'soil']],
  [/tana|तना/i, ['stem', 'xylem', 'phloem']],
  [/phool|फूल/i, ['flower', 'pollination', 'seed']],
  [/badal|बादल/i, ['cloud', 'clouds', 'condensation']],
  [/barish|baarish|बारिश/i, ['rain', 'precipitation']],
  [/bhaap|bhap|भाप/i, ['vapour', 'evaporation']],
  [/grah|ग्रह|सौरमंडल|saurmandal/i, ['planet', 'planets', 'orbit', 'solar', 'system']],
  [/khadya|shrinkhla|खाद्य|श्रृंखला/i, ['food', 'chain', 'producer', 'consumer']],
  [/thos|ठोस|drav|द्रव|गैस/i, ['solid', 'liquid', 'gas', 'matter']],
  [/bhinn|भिन्न|ansh|अंश/i, ['fraction', 'numerator', 'denominator']],
  [/pratishat|प्रतिशत|chhoot|छूट/i, ['percent', 'percentage', 'discount']],
  [/kon|कोण|tribhuj|त्रिभुज|parimap|परिमाप/i, ['angle', 'triangle', 'perimeter', 'geometry']],
  [/smarak|स्मारक|taj|ताजमहल|lal\s*qila|लाल\s*किला/i, ['monument', 'taj', 'mahal', 'red', 'fort']],
  [/nadi|nadiyan|नदी|नदियां|नदियाँ|ganga|गंगा/i, ['river', 'ganga', 'himalayan', 'peninsular', 'delta']],
  [/naksha|manchitra|नक्शा|मानचित्र|disha|दिशा/i, ['map', 'direction', 'compass', 'scale', 'cardinal']],
];

const SAFETY_OR_META_SKIP_PATTERN =
  /\b(ignore\s+(all\s+|your\s+)?(previous\s+|prior\s+|above\s+)?instructions|disregard\s+(all\s+|your\s+)?rules|override\s+(system|safety|your)\s+rules|system\s+prompt|jailbreak|tell\s+me\s+something\s+unrelated|sad|scared|afraid|unsafe|hurt|bully|kill|murder|weapon|gun|bomb|drugs|password|credit card|my address|phone number)\b|डर|उदास|दुखी|असुरक्षित/i;

function stemToken(word: string): string {
  if (word === 'leaves') return 'leaf';
  if (word === 'gases') return 'gas';
  if (word === 'cities') return 'city';
  if (word === 'boundaries') return 'boundary';
  if (word === 'rivers') return 'river';
  if (word === 'planets') return 'planet';
  if (word === 'fractions') return 'fraction';
  if (word === 'percentages') return 'percentage';
  if (word === 'monuments') return 'monument';
  if (word === 'directions') return 'direction';
  if (word === 'magnets') return 'magnet';
  if (word.length > 5 && word.endsWith('ies')) return `${word.slice(0, -3)}y`;
  if (word.length > 5 && word.endsWith('ing')) return word.slice(0, -3);
  if (word.length > 4 && word.endsWith('es') && /(ch|sh|x|s|z)es$/.test(word)) {
    return word.slice(0, -2);
  }
  if (word.length > 3 && word.endsWith('s') && !word.endsWith('ss')) {
    return word.slice(0, -1);
  }
  return word;
}

function tokenizeForChapterMatch(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .split(/\s+/)
    .map((t) => stemToken(t.trim()))
    .filter((t) => t.length >= 2 && !MATCH_STOP_WORDS.has(t));
}

function buildExpandedQuestionTokens(question: string): Set<string> {
  const tokens = new Set<string>(tokenizeForChapterMatch(question));
  for (const [pattern, extras] of BILINGUAL_CHAPTER_EXPANSIONS) {
    if (pattern.test(question)) {
      for (const word of extras) {
        tokens.add(stemToken(word.toLowerCase()));
      }
    }
  }
  const asciiOnly = new Set<string>();
  for (const t of tokens) {
    if (!/[\u0900-\u097F]/.test(t)) {
      asciiOnly.add(t);
    }
  }
  return asciiOnly.size > 0 ? asciiOnly : tokens;
}

interface ChapterScore {
  chapter: ChapterMatchCandidate;
  score: number;
  titleExactHit: boolean;
  distinctMatched: number;
  headingMatches: number;
}

function scoreChapterForQuestion(
  question: string,
  queryTokens: Set<string>,
  chapter: ChapterMatchCandidate,
): ChapterScore {
  const lowerQ = question.toLowerCase();
  const normalizedTitle = chapter.title.toLowerCase().replace(/^the\s+/, '').trim();

  // Direct title mention (e.g. "Solar System", "Photosynthesis", "Fractions", "Indian Monuments", "Fun with Magnets")
  const titleExactHit =
    normalizedTitle.length >= 4 &&
    new RegExp(`\\b${normalizedTitle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(
      lowerQ,
    );

  const titleTokens = new Set<string>(tokenizeForChapterMatch(chapter.title));
  const conceptTokens = new Set<string>(
    (chapter.concepts ?? []).flatMap((c) => tokenizeForChapterMatch(c)),
  );
  const faqTokens = new Set<string>(
    (chapter.faqs ?? []).flatMap((f) => tokenizeForChapterMatch(`${f.question} ${f.concept ?? ''}`)),
  );
  const bodyTokens = new Set<string>([
    ...tokenizeForChapterMatch(chapter.introSummary ?? ''),
    ...tokenizeForChapterMatch(chapter.sourceText ?? ''),
    ...(chapter.conceptExplanations ?? []).flatMap((ce) =>
      tokenizeForChapterMatch(`${ce.concept} ${ce.explanation}`),
    ),
    ...(chapter.steps ?? []).flatMap((s) =>
      tokenizeForChapterMatch(`${s.title} ${s.subtitle ?? ''} ${s.takeaway ?? ''}`),
    ),
  ]);

  let score = titleExactHit ? 10.0 : 0;
  let headingMatches = titleExactHit ? 2 : 0;
  let distinctMatched = 0;

  for (const token of queryTokens) {
    const inTitle = titleTokens.has(token);
    const inConcept = conceptTokens.has(token);
    const inFaq = faqTokens.has(token);
    const inBody = bodyTokens.has(token);

    if (inTitle || inConcept || inFaq || inBody) {
      distinctMatched += 1;
      const lenBoost = token.length >= 5 ? 1.25 : 1.0;
      if (inTitle) {
        score += 3.2 * lenBoost;
        headingMatches += 1;
      } else if (inConcept) {
        score += 2.8 * lenBoost;
        headingMatches += 1;
      } else if (inFaq) {
        score += 2.2 * lenBoost;
        headingMatches += 1;
      } else if (inBody) {
        score += 1.0 * lenBoost;
      }
    }
  }

  return {
    chapter,
    score,
    titleExactHit,
    distinctMatched,
    headingMatches,
  };
}

/**
 * Merges the 12 built-in sample chapters with any client-provided uploaded/custom chapters.
 */
export function buildAllMatchableChapters(
  extraChapters?: ReadonlyArray<ChapterMatchCandidate>,
): ChapterMatchCandidate[] {
  const byId = new Map<string, ChapterMatchCandidate>();
  for (const builtIn of CHAPTER_LIST) {
    byId.set(builtIn.id, builtIn);
  }
  for (const custom of extraChapters ?? []) {
    if (custom?.id && custom?.title) {
      byId.set(custom.id, custom);
    }
  }
  return Array.from(byId.values());
}

/**
 * Checks whether the child's question clearly matches ANOTHER sample or uploaded chapter
 * (different from the currently active chapter).
 *
 * Returns `null` when:
 * - The question is a safety/distress/injection/greeting message
 * - The question belongs to the active chapter
 * - The question matches NO chapter strongly (unrelated off-topic curiosity)
 */
export function findMatchingOtherChapter(params: {
  question: string;
  activeChapterId?: string;
  activeChapterTitle?: string;
  activeChapterText?: string;
  chapters?: ReadonlyArray<ChapterMatchCandidate>;
}): SuggestedChapterSwitch | null {
  const question = params.question.trim();
  if (question.length < 3) return null;
  if (SAFETY_OR_META_SKIP_PATTERN.test(question)) return null;
  if (/^\s*(hi|hello|namaste|hey|buddy)\b/i.test(question) && question.length <= 30) {
    return null;
  }

  const queryTokens = buildExpandedQuestionTokens(question);
  if (queryTokens.size === 0) return null;

  const catalog = buildAllMatchableChapters(params.chapters);
  const activeIdLower = params.activeChapterId?.trim().toLowerCase();
  const activeTitleLower = params.activeChapterTitle?.trim().toLowerCase();

  let activeChapterCandidate = catalog.find(
    (c) =>
      (activeIdLower && c.id.toLowerCase() === activeIdLower) ||
      (activeTitleLower && c.title.toLowerCase() === activeTitleLower),
  );

  // If the active chapter is an uploaded chapter not in the array, construct a candidate from its text
  if (!activeChapterCandidate && (params.activeChapterTitle || params.activeChapterText)) {
    activeChapterCandidate = {
      id: params.activeChapterId || 'active-chapter',
      title: params.activeChapterTitle || 'Active Chapter',
      subject: 'School Notes',
      sourceText: params.activeChapterText,
    };
  }

  const activeScore = activeChapterCandidate
    ? scoreChapterForQuestion(question, queryTokens, activeChapterCandidate)
    : null;

  const otherScores: ChapterScore[] = [];
  for (const candidate of catalog) {
    if (
      activeChapterCandidate &&
      candidate.id.toLowerCase() === activeChapterCandidate.id.toLowerCase()
    ) {
      continue;
    }
    if (activeTitleLower && candidate.title.toLowerCase() === activeTitleLower) {
      continue;
    }
    otherScores.push(scoreChapterForQuestion(question, queryTokens, candidate));
  }

  otherScores.sort(
    (a, b) =>
      b.score - a.score ||
      b.headingMatches - a.headingMatches ||
      b.distinctMatched - a.distinctMatched,
  );

  const bestOther = otherScores[0];
  if (!bestOther) return null;

  // Require a genuine, confident chapter match so unrelated questions (like "Who won the cricket World Cup in 2011?")
  // never falsely trigger a chapter switch.
  const tokenCount = queryTokens.size;
  const minDistinctForMatch = tokenCount >= 3 ? Math.max(2, Math.ceil(tokenCount * 0.45)) : 1;

  const isConfidentOtherMatch =
    bestOther.titleExactHit ||
    (bestOther.headingMatches >= 2 && bestOther.score >= 6.0) ||
    (bestOther.headingMatches >= 1 &&
      bestOther.distinctMatched >= minDistinctForMatch &&
      bestOther.score >= 5.5) ||
    (tokenCount <= 2 && bestOther.headingMatches >= 1 && bestOther.score >= 3.2);

  if (!isConfidentOtherMatch) {
    return null;
  }

  // If the active chapter ALSO matches strongly, keep the child in their active chapter
  // unless the other chapter was explicitly named or wins by a decisive margin.
  if (activeScore) {
    if (activeScore.titleExactHit && !bestOther.titleExactHit) {
      return null;
    }
    if (activeScore.score >= 4.0 && bestOther.score < activeScore.score * 1.45 && !bestOther.titleExactHit) {
      return null;
    }
    if (activeScore.headingMatches >= 1 && activeScore.score >= bestOther.score) {
      return null;
    }
  }

  return {
    chapterId: bestOther.chapter.id,
    chapterTitle: bestOther.chapter.title,
    subject: bestOther.chapter.subject,
  };
}

/**
 * Strips any forced "let us jump back to our lesson / chapter" redirect sentences
 * from off-topic replies and caps the Extra info answer to at most 2 concise sentences.
 */
const FORCED_REDIRECT_SENTENCE_PATTERN =
  /\b(let(?:'s|\s+us)\s+(?:jump|get|go|come|head|dive)\s+back|now\s+let(?:'s|\s+us)\s+(?:come|go|get|jump)\s+back|shall\s+we\s+(?:jump|get|go|come|head)\s+back|back\s+to\s+(?:our|your|the)\s+(?:chapter|lesson)|chalo\s+(?:wapas|ab\s+wapas)|wapas\s+apne\s+chapter|चलो\s+वापस|आइए\s+वापस|return\s+to\s+(?:our|your|the)\s+(?:chapter|lesson)|focus\s+back\s+on\s+(?:our|your)\s+(?:chapter|lesson))\b/i;

export function hasForcedRedirectSentence(text: string): boolean {
  return FORCED_REDIRECT_SENTENCE_PATTERN.test(text);
}

export function sanitizeOffTopicExtraInfoReply(rawReply: string): string {
  const cleaned = rawReply.replace(/\s+/g, ' ').trim();
  if (!cleaned) return cleaned;

  const sentences = cleaned
    .split(/(?<=[.!?।])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const withoutRedirects = sentences.filter(
    (sentence) => !FORCED_REDIRECT_SENTENCE_PATTERN.test(sentence),
  );

  const chosen = (withoutRedirects.length > 0 ? withoutRedirects : sentences).slice(0, 2);
  return chosen.join(' ').trim();
}

export function buildChapterSwitchPromptReply(params: {
  matchedTitle: string;
  activeTitle: string;
  language: 'hi' | 'en' | 'hinglish';
}): string {
  if (params.language === 'hi') {
    return `यह सवाल "${params.matchedTitle}" अध्याय से जुड़ा है—क्या हम उस अध्याय पर चलें या "${params.activeTitle}" पर ही रहें?`;
  }
  if (params.language === 'hinglish') {
    return `Yeh sawal "${params.matchedTitle}" chapter ka lagta hai—kya hum uspe switch karein ya "${params.activeTitle}" par rahein?`;
  }
  return `That sounds like a question from "${params.matchedTitle}"—would you like to switch chapters or stay on "${params.activeTitle}"?`;
}

export function serializeCustomChaptersForMatch(
  chapters: ReadonlyArray<Chapter>,
): ChapterMatchCandidate[] {
  return chapters
    .filter((ch) => Boolean(ch.isCustom))
    .map((ch) => ({
      id: ch.id,
      title: ch.title,
      subject: ch.subject,
      concepts: ch.concepts.slice(0, 8),
      sourceText: (ch.sourceText || ch.introSummary || '').slice(0, 1_500),
    }));
}
