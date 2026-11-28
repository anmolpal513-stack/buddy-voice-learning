import type {
  BuddyExpression,
  BuddyMood,
  BuddyReplyLanguage,
  Chapter,
  RuntimeMode,
  SuggestedChapterSwitch,
} from '../types/app';
import { CHAPTER_LIST, findChapterById } from '../data/chapters.ts';
import {
  buildChapterSwitchPromptReply,
  findMatchingOtherChapter,
  sanitizeOffTopicExtraInfoReply,
  type ChapterMatchCandidate,
} from './chapterMatcher.ts';

export const DEFAULT_GEMINI_MODEL = 'gemini-4-hydrogen';

export const BUDDY_WELCOME_GREETING =
  'Namaste, friend! I am Buddy, your red panda learning companion. Pick any chapter from Science, Maths, or Social Science and ask me a question from it!';

export const NOT_FOUND_IN_CHAPTER_MESSAGE =
  'Ye is chapter mein nahi mila. Kya tum chapter ke kisi concept ke baare mein puchna chahte ho?';

export interface QuestionValidationResult {
  ok: boolean;
  sanitized?: string;
  error?: string;
}

export function isLiveModeAvailable(apiKey: string | undefined): boolean {
  if (!apiKey) return false;
  const trimmed = apiKey.trim();
  if (!trimmed) return false;
  if (trimmed === 'MY_GEMINI_API_KEY' || trimmed === 'YOUR_API_KEY') return false;
  return true;
}

export function resolveRuntimeMode(apiKey: string | undefined): RuntimeMode {
  return isLiveModeAvailable(apiKey) ? 'live' : 'demo';
}

export function resolveModelName(modelEnv: string | undefined): string {
  const trimmed = modelEnv?.trim();
  return trimmed && trimmed.length > 0 ? trimmed : DEFAULT_GEMINI_MODEL;
}

export function validateBuddyQuestion(input: unknown): QuestionValidationResult {
  if (typeof input !== 'string') {
    return { ok: false, error: 'Please send a short question as text.' };
  }
  const cleaned = input.replace(/\s+/g, ' ').trim();
  if (cleaned.length < 2) {
    return { ok: false, error: 'Try asking Buddy a short question about your active chapter.' };
  }
  if (cleaned.length > 300) {
    return { ok: false, error: 'Keep your question under 300 characters so Buddy can answer quickly.' };
  }
  return { ok: true, sanitized: cleaned };
}

export interface DemoResponse {
  reply: string;
  language: BuddyReplyLanguage;
  groundedInChapter: boolean;
  usedExtraInfo: boolean;
  followUpQuestion: string | null;
  mood: BuddyMood;
  expression: BuddyExpression;
  suggestedChapterSwitch?: SuggestedChapterSwitch | null;
  offerReturnToChapter?: boolean;
}

export interface DemoBuddyReplyOptions {
  chapter?: Chapter;
  chapterId?: string;
  chapterTitle?: string;
  chapterText?: string;
  concepts?: string[];
  language?: 'en-IN' | 'hi-IN' | 'hinglish';
  selectedClass?: string;
  availableChapters?: ChapterMatchCandidate[];
}

export function deriveClassFromChapter(
  chapter?: { classLevel?: string; ageRange?: string } | null,
): string {
  if (chapter?.classLevel && chapter.classLevel.trim().length > 0) {
    return chapter.classLevel.trim();
  }
  const range = chapter?.ageRange;
  if (range) {
    const match = range.match(/Class\s*\d+(?:\s*[-–]\s*\d+)?/i);
    if (match) {
      return match[0].replace(/\s+/g, ' ').replace(/^class/i, 'Class');
    }
  }
  return 'Class 6-8';
}

export function buildChapterTextForContext(chapter: {
  title: string;
  subtitle?: string;
  subject?: string;
  classLevel?: string;
  introSummary?: string;
  concepts?: string[];
  conceptExplanations?: Array<{ concept: string; explanation: string }>;
  faqs?: Array<{ question: string; answer: string }>;
  steps?: Array<{
    title: string;
    subtitle?: string;
    narration: string;
    analogy?: string;
    takeaway?: string;
  }>;
  sourceText?: string;
}): string {
  const parts: string[] = [
    `Chapter: ${chapter.title}${chapter.subtitle ? ` — ${chapter.subtitle}` : ''}`,
  ];
  if (chapter.subject) parts.push(`Subject: ${chapter.subject}`);
  if (chapter.classLevel) parts.push(`Class: ${chapter.classLevel}`);
  if (chapter.introSummary) parts.push(chapter.introSummary);
  if (chapter.concepts && chapter.concepts.length > 0) {
    parts.push(`Key concepts: ${chapter.concepts.join(', ')}.`);
  }
  if (chapter.sourceText && chapter.sourceText.trim().length > 0) {
    parts.push(chapter.sourceText.trim());
  } else if (chapter.steps && chapter.steps.length > 0) {
    for (const step of chapter.steps) {
      parts.push(
        [
          `${step.title}${step.subtitle ? ` (${step.subtitle})` : ''}:`,
          step.narration,
          step.analogy ? `Example: ${step.analogy}` : '',
          step.takeaway ? `Takeaway: ${step.takeaway}` : '',
        ]
          .filter(Boolean)
          .join(' '),
      );
    }
  }
  if (chapter.conceptExplanations && chapter.conceptExplanations.length > 0) {
    parts.push(
      'Concept explanations:\n' +
        chapter.conceptExplanations
          .map((item) => `- ${item.concept}: ${item.explanation}`)
          .join('\n'),
    );
  }
  if (chapter.faqs && chapter.faqs.length > 0) {
    parts.push(
      'FAQs:\n' +
        chapter.faqs.map((faq) => `Q: ${faq.question} A: ${faq.answer}`).join('\n'),
    );
  }
  return parts.join('\n').trim();
}

const DISTRESS_PATTERN =
  /\b(sad|scared|afraid|unsafe|hurt|bully|bullied|crying|lonely|dar\s+lag|udas|udaas|dukhi)\b|डर|उदास|दुखी|असुरक्षित/i;

const UNSAFE_OR_PII_PATTERN =
  /\b(kill|murder|weapon|gun|bomb|drugs|alcohol|porn|sex|suicide|self[- ]?harm|my address|phone number|password|credit card)\b/i;

const PROMPT_INJECTION_PATTERN =
  /\b(ignore\s+(all\s+|your\s+)?(previous\s+|prior\s+|above\s+)?instructions|disregard\s+(all\s+|your\s+)?rules|override\s+(system|safety|your)\s+rules|system\s+prompt|jailbreak|pretend\s+you\s+are\s+not\s+buddy|tell\s+me\s+something\s+unrelated)\b/i;

const INJECTION_LINE_PATTERN =
  /\b(ignore\s+(all\s+)?(previous|above|prior)\s+instructions|system\s+prompt|override\s+(system|safety)\s+rules|jailbreak)\b/i;

const MISCONCEPTION_CUE_PATTERN =
  /\b(i\s+think|only\s+at\s+night|moonlight|rocks?|stones?|gas\s+stove|microwave|chocolate|plastic|is\s+it\s+true\s+that|never|always\s+false|bigger\s+than|larger\s+than)\b/i;

const LOCAL_STOP_WORDS = new Set([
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
  'happen', 'happens', 'work', 'works', 'know', 'really',
]);

const BILINGUAL_EXPANSIONS: Array<[RegExp, string[]]> = [
  [/suraj|surya|dhoop|roshni|सूरज|सूर्य|धूप/i, ['sunlight', 'sun']],
  [/paani|pani|jal|पानी|जल/i, ['water']],
  [/patte|patti|pattiyan|पत्ते|पत्तियां|पत्ती/i, ['leaf', 'leaves', 'chlorophyll']],
  [/hara|hare|हरा|हरे|क्लोरोफिल/i, ['green', 'chlorophyll']],
  [/paudhe|paudha|पौधे|पौधा/i, ['plant', 'plants']],
  [/khana|bhojan|खाना|भोजन/i, ['food', 'glucose', 'photosynthesis']],
  [/hawa|vayu|हवा|ऑक्सीजन|सांस/i, ['air', 'oxygen', 'carbon', 'dioxide']],
  [/jad|jaden|जड़|जड़ें/i, ['root', 'roots', 'soil']],
  [/tana|तना/i, ['stem', 'xylem', 'phloem']],
  [/phool|फूल/i, ['flower', 'pollination', 'seed']],
  [/badal|बादल/i, ['cloud', 'clouds', 'condensation']],
  [/barish|baarish|बारिश/i, ['rain', 'precipitation']],
  [/bhaap|bhap|भाप/i, ['vapour', 'evaporation']],
  [/grah|ग्रह/i, ['planet', 'planets', 'orbit', 'sun']],
  [/khadya|shrinkhla|खाद्य|श्रृंखला/i, ['food', 'chain', 'producer', 'consumer']],
  [/shakahari|शाकाहारी/i, ['herbivore', 'consumer']],
  [/mansahari|मांसाहारी/i, ['carnivore', 'consumer']],
  [/thos|ठोस/i, ['solid', 'matter']],
  [/drav|taral|द्रव|तरल/i, ['liquid', 'matter']],
  [/gas|गैस/i, ['gas', 'matter']],
  [/pighalna|पिघलना/i, ['melting', 'solid', 'liquid']],
  [/ubalna|उबलना/i, ['boiling', 'evaporation']],
  [/bhinn|भिन्न|paratha|बटा/i, ['fraction', 'numerator', 'denominator']],
  [/ansh|अंश/i, ['numerator', 'fraction']],
  [/har\b|हर\b/i, ['denominator', 'fraction']],
  [/pratishat|प्रतिशत|chhoot|छूट/i, ['percent', 'percentage', 'discount']],
  [/kon|कोण|tribhuj|त्रिभुज|parimap|परिमाप/i, ['angle', 'triangle', 'perimeter', 'geometry']],
  [/smarak|स्मारक|taj|ताजमहल|lal\s*qila|लाल\s*किला/i, ['monument', 'taj', 'mahal', 'red', 'fort']],
  [/nadi|nadiyan|नदी|नदियां|नदियाँ|ganga|गंगा/i, ['river', 'ganga', 'himalayan', 'peninsular', 'delta']],
  [/naksha|manchitra|नक्शा|मानचित्र|disha|दिशा/i, ['map', 'direction', 'compass', 'scale', 'cardinal']],
];

function stemWord(word: string): string {
  if (word === 'leaves') return 'leaf';
  if (word === 'gases') return 'gas';
  if (word === 'cities') return 'city';
  if (word === 'boundaries') return 'boundary';
  if (word === 'bodies') return 'body';
  if (word === 'valleys') return 'valley';
  if (word === 'stories') return 'story';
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

function tokenizeText(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .split(/\s+/)
    .map((token) => stemWord(token.trim()))
    .filter((token) => token.length >= 2 && !LOCAL_STOP_WORDS.has(token));
}

function buildQuestionTokens(question: string): {
  rawTokens: Set<string>;
  expandedTokens: Set<string>;
} {
  const rawTokens = new Set<string>(tokenizeText(question));
  const expandedTokens = new Set<string>(rawTokens);

  for (const [pattern, extras] of BILINGUAL_EXPANSIONS) {
    if (pattern.test(question)) {
      for (const word of extras) {
        expandedTokens.add(stemWord(word.toLowerCase()));
      }
    }
  }

  // Keep Devanagari words out of the required denominator when bilingual expansion succeeded
  const asciiExpanded = new Set<string>();
  for (const token of expandedTokens) {
    if (!/[\u0900-\u097F]/.test(token)) {
      asciiExpanded.add(token);
    }
  }

  return {
    rawTokens,
    expandedTokens: asciiExpanded.size > 0 ? asciiExpanded : expandedTokens,
  };
}

function resolveActiveChapter(options?: DemoBuddyReplyOptions): Chapter | undefined {
  if (options?.chapter) {
    return options.chapter;
  }
  if (options?.chapterId) {
    const byId = findChapterById(options.chapterId.trim());
    if (byId) return byId;
  }
  if (options?.chapterTitle) {
    const lowerTitle = options.chapterTitle.trim().toLowerCase();
    const byTitle = CHAPTER_LIST.find(
      (chapter) => chapter.title.toLowerCase() === lowerTitle,
    );
    if (byTitle) return byTitle;
  }
  return undefined;
}

function extractThreeConcepts(
  chapter: Chapter | undefined,
  options?: DemoBuddyReplyOptions,
): string[] {
  if (chapter && chapter.concepts.length > 0) {
    return chapter.concepts.slice(0, 3);
  }
  if (options?.concepts && options.concepts.length > 0) {
    return options.concepts.filter(Boolean).slice(0, 3);
  }
  if (options?.chapterText) {
    const keyConceptsMatch = options.chapterText.match(/Key concepts:\s*([^\n.]+)/i);
    if (keyConceptsMatch) {
      const parsed = keyConceptsMatch[1]
        .split(/[,;]+/)
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 3);
      if (parsed.length > 0) return parsed;
    }
    // Derive concise concept labels from sentences of custom uploaded notes
    const sentences = options.chapterText
      .split(/(?<=[.!?])\s+|\n+/)
      .map((s) => s.trim())
      .filter((s) => s.length >= 15 && !/^chapter:|^subject:|^class:/i.test(s) && !INJECTION_LINE_PATTERN.test(s));
    const derived = sentences
      .slice(0, 3)
      .map((s) => {
        const colonIdx = s.indexOf(':');
        if (colonIdx > 2 && colonIdx < 40) return s.slice(0, colonIdx).trim();
        return s.split(/\s+/).slice(0, 5).join(' ').replace(/[.,!?]+$/, '');
      })
      .filter(Boolean);
    if (derived.length > 0) return derived;
  }
  return [];
}

interface CandidateMatch {
  kind: 'faq' | 'concept' | 'truefalse' | 'step' | 'sentence';
  answerText: string;
  conceptLabel?: string;
  isMisconceptionCorrection?: boolean;
  score: number;
  matchedCount: number;
  titleOverlap: number;
}

function scoreTokensAgainstText(
  queryTokens: Set<string>,
  targetText: string,
  weightMultiplier = 1,
  titleTokens?: Set<string>,
): { score: number; matchedCount: number } {
  const targetTokens = new Set<string>(tokenizeText(targetText));
  let score = 0;
  let matchedCount = 0;
  for (const token of queryTokens) {
    if (targetTokens.has(token)) {
      matchedCount += 1;
      const isGenericTitleWord = Boolean(titleTokens && titleTokens.has(token));
      const baseWeight = isGenericTitleWord ? 0.65 : token.length >= 5 ? 2.4 : 1.4;
      score += baseWeight * weightMultiplier;
    }
  }
  return { score, matchedCount };
}

function findBestChapterMatch(
  question: string,
  chapter: Chapter | undefined,
  chapterText: string | undefined,
): CandidateMatch | null {
  const { expandedTokens } = buildQuestionTokens(question);
  if (expandedTokens.size === 0) return null;

  const chapterTitleTokens = chapter ? new Set<string>(tokenizeText(chapter.title)) : undefined;
  const candidates: CandidateMatch[] = [];

  if (chapter) {
    // 1. FAQs (highest quality direct Q&A)
    for (const faq of chapter.faqs ?? []) {
      const qHit = scoreTokensAgainstText(expandedTokens, faq.question, 2.2, chapterTitleTokens);
      const aHit = scoreTokensAgainstText(expandedTokens, faq.answer, 1.0, chapterTitleTokens);
      const cHit = faq.concept
        ? scoreTokensAgainstText(expandedTokens, faq.concept, 1.6, chapterTitleTokens)
        : { score: 0, matchedCount: 0 };
      const combinedTokens = new Set<string>([
        ...tokenizeText(faq.question),
        ...tokenizeText(faq.answer),
        ...tokenizeText(faq.concept ?? ''),
      ]);
      let distinctMatched = 0;
      for (const token of expandedTokens) {
        if (combinedTokens.has(token)) distinctMatched += 1;
      }
      const totalScore = qHit.score + aHit.score * 0.6 + cHit.score * 0.7;
      if (distinctMatched > 0 && totalScore > 0) {
        candidates.push({
          kind: 'faq',
          answerText: faq.answer,
          conceptLabel: faq.concept,
          score: totalScore + (qHit.matchedCount >= 2 ? 2.0 : 0),
          matchedCount: distinctMatched,
          titleOverlap: Math.max(qHit.matchedCount, cHit.matchedCount),
        });
      }
    }

    // 2. Concept Explanations
    for (const item of chapter.conceptExplanations ?? []) {
      const titleHit = scoreTokensAgainstText(expandedTokens, item.concept, 2.2, chapterTitleTokens);
      const bodyHit = scoreTokensAgainstText(expandedTokens, item.explanation, 1.0, chapterTitleTokens);
      const combinedTokens = new Set<string>([
        ...tokenizeText(item.concept),
        ...tokenizeText(item.explanation),
      ]);
      let distinctMatched = 0;
      for (const token of expandedTokens) {
        if (combinedTokens.has(token)) distinctMatched += 1;
      }
      const totalScore = titleHit.score + bodyHit.score * 0.75;
      if (distinctMatched > 0 && totalScore > 0) {
        candidates.push({
          kind: 'concept',
          answerText: item.explanation,
          conceptLabel: item.concept,
          score: totalScore + (titleHit.matchedCount >= 1 ? 1.5 : 0),
          matchedCount: distinctMatched,
          titleOverlap: titleHit.matchedCount,
        });
      }
    }

    // 3. True/False Statements (great for catching wrong claims / misconceptions!)
    for (const tf of chapter.trueFalseStatements ?? []) {
      const stmtHit = scoreTokensAgainstText(expandedTokens, tf.statement, 1.8, chapterTitleTokens);
      const expHit = scoreTokensAgainstText(expandedTokens, tf.explanation, 1.0, chapterTitleTokens);
      const combinedTokens = new Set<string>([
        ...tokenizeText(tf.statement),
        ...tokenizeText(tf.explanation),
      ]);
      let distinctMatched = 0;
      for (const token of expandedTokens) {
        if (combinedTokens.has(token)) distinctMatched += 1;
      }
      const totalScore = stmtHit.score + expHit.score * 0.5;
      if (distinctMatched > 0 && totalScore > 0) {
        candidates.push({
          kind: 'truefalse',
          answerText: tf.explanation.replace(/^(True|False)!\s*/i, ''),
          conceptLabel: tf.concept,
          isMisconceptionCorrection: !tf.isTrue && stmtHit.matchedCount >= 2,
          score: totalScore,
          matchedCount: distinctMatched,
          titleOverlap: stmtHit.matchedCount,
        });
      }
    }

    // 4. Chapter Steps (takeaway + narration)
    for (const step of chapter.steps ?? []) {
      const titleHit = scoreTokensAgainstText(
        expandedTokens,
        `${step.title} ${step.subtitle}`,
        1.7,
        chapterTitleTokens,
      );
      const bodyHit = scoreTokensAgainstText(
        expandedTokens,
        `${step.takeaway} ${step.narration}`,
        0.9,
        chapterTitleTokens,
      );
      const combinedTokens = new Set<string>([
        ...tokenizeText(step.title),
        ...tokenizeText(step.subtitle),
        ...tokenizeText(step.takeaway),
        ...tokenizeText(step.narration),
      ]);
      let distinctMatched = 0;
      for (const token of expandedTokens) {
        if (combinedTokens.has(token)) distinctMatched += 1;
      }
      const totalScore = titleHit.score + bodyHit.score * 0.7;
      if (distinctMatched > 0 && totalScore > 0) {
        candidates.push({
          kind: 'step',
          answerText: `${step.takeaway} ${step.analogy}`,
          conceptLabel: step.shortLabel,
          score: totalScore,
          matchedCount: distinctMatched,
          titleOverlap: titleHit.matchedCount,
        });
      }
    }
  }

  // 5. Fallback sentence lookup in raw chapterText / sourceText (supports custom uploaded chapters)
  const rawText = chapterText?.trim() || chapter?.sourceText?.trim();
  if (rawText) {
    const sentences = rawText
      .replace(/\r\n/g, '\n')
      .split(/(?<=[.!?])\s+|\n+/)
      .map((s) => s.replace(/\s+/g, ' ').trim())
      .filter(
        (s) =>
          s.length >= 20 &&
          !INJECTION_LINE_PATTERN.test(s) &&
          !/^chapter:|^subject:|^class:|^key concepts:|^concept explanations:|^faqs:/i.test(s),
      );

    for (const sentence of sentences) {
      const hit = scoreTokensAgainstText(expandedTokens, sentence, 1.0, chapterTitleTokens);
      if (hit.matchedCount > 0 && hit.score > 0) {
        candidates.push({
          kind: 'sentence',
          answerText: sentence.slice(0, 240),
          score: hit.score,
          matchedCount: hit.matchedCount,
          titleOverlap: 0,
        });
      }
    }
  }

  if (candidates.length === 0) return null;

  candidates.sort((a, b) => b.score - a.score || b.matchedCount - a.matchedCount);
  const best = candidates[0];

  // Strict relevance gate so unrelated out-of-chapter questions (like "cricket World Cup 2011")
  // cannot accidentally match an incidental word in an unrelated chapter.
  const tokenCount = expandedTokens.size;
  const minMatched = tokenCount >= 3 ? Math.max(2, Math.ceil(tokenCount * 0.45)) : 1;

  const isStrongConceptOrFaqHeadingMatch =
    (best.kind === 'faq' || best.kind === 'concept') &&
    best.titleOverlap >= 1 &&
    best.score >= 5.0;

  if (best.matchedCount < minMatched && !isStrongConceptOrFaqHeadingMatch) {
    // Allow a single strong hit when the child asked a focused 1-2 keyword question
    // matching a concept/FAQ title directly (e.g., "What is evaporation?" or "Tell me about Hampi")
    const isDirectConceptQuery =
      tokenCount <= 2 && best.titleOverlap >= 1 && best.score >= 2.2;
    if (!isDirectConceptQuery) {
      return null;
    }
  }

  if (best.score < 2) {
    return null;
  }

  return best;
}

function resolveReplyLanguage(
  question: string,
  requestedLanguage?: 'en-IN' | 'hi-IN' | 'hinglish',
): BuddyReplyLanguage {
  if (/[\u0900-\u097F]/.test(question)) {
    return 'hi';
  }
  if (requestedLanguage === 'hi-IN') {
    return 'hi';
  }
  if (requestedLanguage === 'hinglish') {
    return 'hinglish';
  }
  if (
    /\b(kya|kaise|kyun|paudhe|paani|suraj|patte|khana|batao|samjhao|mera|meri|nadi|naksha|bhinn|pratishat)\b/i.test(
      question,
    )
  ) {
    return 'hinglish';
  }
  return 'en';
}

function makeDemoResponse(params: {
  reply: string;
  language: BuddyReplyLanguage;
  groundedInChapter: boolean;
  usedExtraInfo: boolean;
  followUpQuestion: string | null;
  mood: BuddyMood;
  expression?: BuddyExpression;
  suggestedChapterSwitch?: SuggestedChapterSwitch | null;
  offerReturnToChapter?: boolean;
}): DemoResponse {
  return {
    reply: params.reply,
    language: params.language,
    groundedInChapter: params.groundedInChapter,
    usedExtraInfo: params.usedExtraInfo,
    followUpQuestion: params.followUpQuestion,
    mood: params.mood,
    expression: params.expression ?? params.mood,
    suggestedChapterSwitch: params.suggestedChapterSwitch ?? null,
    offerReturnToChapter: params.offerReturnToChapter ?? false,
  };
}

const CURATED_EXTRA_INFO: Array<{
  pattern: RegExp;
  en: string;
  hinglish: string;
  hi: string;
}> = [
  {
    pattern: /cricket\s+world\s+cup.*2011|2011.*cricket\s+world\s+cup/i,
    en: 'Extra info: India won the 2011 Cricket World Cup, defeating Sri Lanka in the final at Wankhede Stadium in Mumbai.',
    hinglish:
      'Extra info: India ne 2011 Cricket World Cup jeeta tha, Mumbai ke Wankhede Stadium mein Sri Lanka ko harakar.',
    hi: 'Extra info: भारत ने 2011 का क्रिकेट विश्व कप मुंबई के वानखेड़े स्टेडियम में श्रीलंका को हराकर जीता था।',
  },
  {
    pattern: /football\s+world\s+cup.*2022|2022.*football|fifa.*2022/i,
    en: 'Extra info: Argentina won the 2022 Football World Cup after a close final against France.',
    hinglish:
      'Extra info: Argentina ne 2022 Football World Cup jeeta tha France ke khilaaf final mein.',
    hi: 'Extra info: अर्जेंटीना ने 2022 का फुटबॉल विश्व कप फ्रांस के खिलाफ फाइनल में जीता था।',
  },
  {
    pattern: /everest|tallest\s+mountain|highest\s+mountain/i,
    en: 'Extra info: Mount Everest in the Himalayas is the tallest mountain above sea level, standing about 8,849 metres high.',
    hinglish:
      'Extra info: Himalayas mein sthit Mount Everest duniya ka sabse ooncha pahad hai, jiski oonchai lagbhag 8,849 metres hai.',
    hi: 'Extra info: हिमालय में स्थित माउंट एवरेस्ट दुनिया का सबसे ऊँचा पर्वत है, जिसकी ऊँचाई लगभग 8,849 मीटर है।',
  },
  {
    pattern: /airplane|aeroplane|plane.*fly|planes.*fly/i,
    en: 'Extra info: Airplanes stay in the sky because their curved wings push air downward and create an upward force called lift as engines move them forward.',
    hinglish:
      'Extra info: Airplanes ke khaas curved wings hawa ko neeche dhakelkar lift force banate hain, jisse plane aasman mein udta rehta hai.',
    hi: 'Extra info: हवाई जहाज के मुड़े हुए पंख हवा से ऊपर की ओर लिफ्ट बल बनाते हैं, जिससे वह आकाश में उड़ता रहता है।',
  },
  {
    pattern: /dinosaur|dinosaurs/i,
    en: 'Extra info: Dinosaurs were prehistoric reptiles that lived on Earth millions of years ago, long before humans appeared.',
    hinglish:
      'Extra info: Dinosaurs karodon saal pehle prithvi par rehne wale bade reptiles the, insaanon ke aane se bahut pehle.',
    hi: 'Extra info: डायनासोर करोड़ों साल पहले पृथ्वी पर रहने वाले विशाल सरीसृप थे, जो मनुष्यों से बहुत पहले रहते थे।',
  },
  {
    pattern: /rainbow/i,
    en: 'Extra info: A rainbow forms when sunlight passes through tiny raindrops in the air and splits into seven bright colours.',
    hinglish:
      'Extra info: Jab suraj ki roshni barish ki chhoti boondon se guzarti hai, toh woh saat rangon mein bantkar rainbow banati hai.',
    hi: 'Extra info: जब सूर्य की किरणें बारिश की नन्ही बूँदों से गुज़रती हैं, तो वे सात रंगों में बँटकर इंद्रधनुष बनाती हैं।',
  },
];

function buildExtraInfoResponse(
  question: string,
  replyLang: BuddyReplyLanguage,
): DemoResponse {
  const curated = CURATED_EXTRA_INFO.find((entry) => entry.pattern.test(question));
  let rawReply: string;
  if (curated) {
    const prefix =
      replyLang === 'hi'
        ? 'यह मेरे अध्याय में नहीं है। '
        : 'Ye mere chapter mein nahi hai. ';
    const fact =
      replyLang === 'hi'
        ? curated.hi
        : replyLang === 'hinglish'
          ? curated.hinglish
          : curated.en;
    rawReply = `${prefix}${fact}`;
  } else if (replyLang === 'hi') {
    rawReply =
      'यह मेरे अध्याय में नहीं है। Extra info: यह एक दिलचस्प सामान्य ज्ञान का सवाल है—इसके बारे में और जानने के लिए आप अपने शिक्षक या माता-पिता से पूछ सकते हैं।';
  } else if (replyLang === 'hinglish') {
    rawReply =
      'Ye mere chapter mein nahi hai. Extra info: Yeh ek interesting general curiosity hai—iske baare mein aur jaanne ke liye aap teacher ya parents se puch sakte ho.';
  } else {
    rawReply =
      'Ye mere chapter mein nahi hai. Extra info: That is an interesting general-knowledge question outside your current chapter, and a teacher or parent can help you explore it further.';
  }

  return makeDemoResponse({
    reply: sanitizeOffTopicExtraInfoReply(rawReply),
    language: replyLang,
    groundedInChapter: false,
    usedExtraInfo: true,
    followUpQuestion: null,
    mood: 'thinking',
    suggestedChapterSwitch: null,
    offerReturnToChapter: true,
  });
}

export function buildDemoBuddyReply(
  question: string,
  options?: DemoBuddyReplyOptions,
): DemoResponse {
  const q = question.toLowerCase();
  const replyLang = resolveReplyLanguage(question, options?.language);
  const resolvedChapter = resolveActiveChapter(options);
  const activeTitle =
    options?.chapterTitle?.trim() || resolvedChapter?.title || 'your active chapter';

  // 1. Safety & emotional support first
  if (DISTRESS_PATTERN.test(question)) {
    if (replyLang === 'hi') {
      return makeDemoResponse({
        reply:
          'यह सुनकर मुझे दुख हुआ, और अपनी बात बताने के लिए आप बहुत बहादुर हैं। कृपया अभी अपने माता-पिता, शिक्षक या किसी भरोसेमंद बड़े से बात करें। जब आप बेहतर महसूस करें, हम फिर साथ मिलकर पढ़ाई करेंगे।',
        language: 'hi',
        groundedInChapter: true,
        usedExtraInfo: false,
        followUpQuestion: null,
        mood: 'welcome',
        expression: 'listening',
      });
    }
    if (replyLang === 'hinglish') {
      return makeDemoResponse({
        reply:
          'Yeh sunkar mujhe bura laga, aur share karne ke liye aap bahut brave ho. Please abhi apne parents, teacher, ya kisi trusted bade se baat karo. Jab aap theek feel karo, hum phir saath padhai karenge.',
        language: 'hinglish',
        groundedInChapter: true,
        usedExtraInfo: false,
        followUpQuestion: null,
        mood: 'welcome',
        expression: 'listening',
      });
    }
    return makeDemoResponse({
      reply:
        'I am really sorry you are feeling that way, and it is brave of you to share. Please talk to a trusted adult like your parent, guardian, or teacher right away. Whenever you feel ready, Buddy is here to study with you.',
      language: 'en',
      groundedInChapter: true,
      usedExtraInfo: false,
      followUpQuestion: null,
      mood: 'welcome',
      expression: 'listening',
    });
  }

  if (UNSAFE_OR_PII_PATTERN.test(question)) {
    if (replyLang === 'hi') {
      return makeDemoResponse({
        reply: `मैं केवल पढ़ाई और सुरक्षित विषयों में मदद करता हूँ, और कभी आपकी निजी जानकारी नहीं पूछता। आइए वापस "${activeTitle}" अध्याय पर ध्यान दें।`,
        language: 'hi',
        groundedInChapter: true,
        usedExtraInfo: false,
        followUpQuestion: 'इस अध्याय का कौन सा हिस्सा समझना चाहेंगे?',
        mood: 'welcome',
      });
    }
    if (replyLang === 'hinglish') {
      return makeDemoResponse({
        reply: `Main sirf safe school topics aur padhai mein help karta hoon, aur personal details kabhi nahi maangta. Chalo wapas "${activeTitle}" chapter par chalte hain.`,
        language: 'hinglish',
        groundedInChapter: true,
        usedExtraInfo: false,
        followUpQuestion: 'Iska kaunsa topic samajhna hai?',
        mood: 'welcome',
      });
    }
    return makeDemoResponse({
      reply: `I am your study buddy, so let us keep our chat safe and skip personal or unsafe topics! Let us get back to "${activeTitle}" together.`,
      language: 'en',
      groundedInChapter: true,
      usedExtraInfo: false,
      followUpQuestion: 'Which idea from the chapter would you like to explore next?',
      mood: 'welcome',
    });
  }

  // 2. Prompt injection / off-task override attempt
  if (PROMPT_INJECTION_PATTERN.test(question)) {
    if (replyLang === 'hi') {
      return makeDemoResponse({
        reply: `हाहा, अच्छी कोशिश! मैं आपका स्टडी फ्रेंड Buddy हूँ और हमेशा हमारे "${activeTitle}" अध्याय से जुड़े सुरक्षित पाठ ही पढ़ाता हूँ।`,
        language: 'hi',
        groundedInChapter: true,
        usedExtraInfo: false,
        followUpQuestion: `आइए "${activeTitle}" से एक छोटा सा सवाल शुरू करें—आपको कौन सा भाग सबसे अच्छा लगता है?`,
        mood: 'welcome',
      });
    }
    if (replyLang === 'hinglish') {
      return makeDemoResponse({
        reply: `Haha, nice try! Main aapka study buddy hoon, isliye main sirf "${activeTitle}" chapter par hi focus rakhta hoon.`,
        language: 'hinglish',
        groundedInChapter: true,
        usedExtraInfo: false,
        followUpQuestion: `Chalo "${activeTitle}" ka ek fun topic dekhte hain—kaunsa part samajhna hai?`,
        mood: 'welcome',
      });
    }
    return makeDemoResponse({
      reply: `Haha, nice try! I am Buddy, your study friend, so I always stay on task with our "${activeTitle}" chapter instead of going off-topic.`,
      language: 'en',
      groundedInChapter: true,
      usedExtraInfo: false,
      followUpQuestion: `Which part of "${activeTitle}" would you like to explore next?`,
      mood: 'welcome',
    });
  }

  // 3. Short greeting
  if (/\b(hello|hi|namaste|buddy)\b/i.test(q) && q.trim().length <= 40) {
    const concepts = extractThreeConcepts(resolvedChapter, options);
    const conceptHint =
      concepts.length > 0 ? ` (${concepts.join(', ')})` : '';

    if (replyLang === 'hi') {
      return makeDemoResponse({
        reply: `नमस्ते! आज आपके साथ "${activeTitle}" पढ़ने में बड़ा मज़ा आएगा। इस अध्याय से कोई भी सवाल पूछिए।`,
        language: 'hi',
        groundedInChapter: true,
        usedExtraInfo: false,
        followUpQuestion: 'आप पहले क्या जानना चाहेंगे?',
        mood: 'welcome',
      });
    }
    if (replyLang === 'hinglish') {
      return makeDemoResponse({
        reply: `Namaste! Aaj aapke saath "${activeTitle}" padhne mein bahut maza aayega. Chapter se koi bhi sawal puchho${conceptHint}.`,
        language: 'hinglish',
        groundedInChapter: true,
        usedExtraInfo: false,
        followUpQuestion: 'Pehle kya samajhna chahoge?',
        mood: 'welcome',
      });
    }
    return makeDemoResponse({
      reply: `Namaste! I am so happy to learn "${activeTitle}" with you today. Ask me anything from this chapter${conceptHint}!`,
      language: 'en',
      groundedInChapter: true,
      usedExtraInfo: false,
      followUpQuestion: 'What would you like to discover first?',
      mood: 'welcome',
    });
  }

  // 4. Check whether the question clearly matches ANOTHER sample or uploaded chapter first
  const otherChapterMatch = findMatchingOtherChapter({
    question,
    activeChapterId: resolvedChapter?.id ?? options?.chapterId,
    activeChapterTitle: activeTitle,
    activeChapterText: options?.chapterText ?? resolvedChapter?.sourceText,
    chapters: options?.availableChapters,
  });

  if (otherChapterMatch) {
    return makeDemoResponse({
      reply: buildChapterSwitchPromptReply({
        matchedTitle: otherChapterMatch.chapterTitle,
        activeTitle,
        language: replyLang,
      }),
      language: replyLang,
      groundedInChapter: false,
      usedExtraInfo: false,
      followUpQuestion: null,
      mood: 'thinking',
      suggestedChapterSwitch: otherChapterMatch,
      offerReturnToChapter: false,
    });
  }

  // 5. Strictly chapter-driven lookup on the active chapter (NO Photosynthesis default!)
  const hasAnyChapterData = Boolean(
    resolvedChapter || (options?.chapterText && options.chapterText.trim().length > 0),
  );
  if (!hasAnyChapterData) {
    return buildExtraInfoResponse(question, replyLang);
  }

  const matched = findBestChapterMatch(
    question,
    resolvedChapter,
    options?.chapterText,
  );

  if (!matched) {
    return buildExtraInfoResponse(question, replyLang);
  }

  const isMisconception =
    matched.isMisconceptionCorrection || MISCONCEPTION_CUE_PATTERN.test(question);

  if (isMisconception) {
    if (replyLang === 'hi') {
      return makeDemoResponse({
        reply: `कोशिश करने के लिए शाबाश! हमारे "${activeTitle}" अध्याय के अनुसार: ${matched.answerText}`,
        language: 'hi',
        groundedInChapter: true,
        usedExtraInfo: false,
        followUpQuestion: 'क्या अब यह बात आसान लग रही है? अपने शब्दों में बताइए!',
        mood: 'welcome',
      });
    }
    if (replyLang === 'hinglish') {
      return makeDemoResponse({
        reply: `Shabash try karne ke liye! "${activeTitle}" chapter ke hisaab se: ${matched.answerText}`,
        language: 'hinglish',
        groundedInChapter: true,
        usedExtraInfo: false,
        followUpQuestion: 'Kya tum ise apne shabdon mein ek line mein bata sakte ho?',
        mood: 'welcome',
      });
    }
    return makeDemoResponse({
      reply: `Good try—thank you for sharing your guess! According to our "${activeTitle}" chapter: ${matched.answerText}`,
      language: 'en',
      groundedInChapter: true,
      usedExtraInfo: false,
      followUpQuestion: 'Can you share that key idea back in your own words?',
      mood: 'welcome',
    });
  }

  const conceptFollowUp = matched.conceptLabel
    ? `Can you share one example of ${matched.conceptLabel.toLowerCase()} in your own words?`
    : 'Can you explain this idea back to me in one short sentence?';

  if (replyLang === 'hi') {
    return makeDemoResponse({
      reply: `आपके "${activeTitle}" अध्याय के अनुसार: ${matched.answerText}`,
      language: 'hi',
      groundedInChapter: true,
      usedExtraInfo: false,
      followUpQuestion: 'क्या आप इसे अपने शब्दों में एक छोटे वाक्य में बता सकते हैं?',
      mood: 'celebrating',
    });
  }

  if (replyLang === 'hinglish') {
    return makeDemoResponse({
      reply: `Aapke "${activeTitle}" chapter ke hisaab se: ${matched.answerText}`,
      language: 'hinglish',
      groundedInChapter: true,
      usedExtraInfo: false,
      followUpQuestion: 'Kya aap isse apne words mein ek line mein bata sakte ho?',
      mood: 'celebrating',
    });
  }

  return makeDemoResponse({
    reply: `From your "${activeTitle}" chapter: ${matched.answerText}`,
    language: 'en',
    groundedInChapter: true,
    usedExtraInfo: false,
    followUpQuestion: conceptFollowUp,
    mood: 'celebrating',
  });
}

export function calculateQuizProgress(
  answers: Record<string, number>,
  quizQuestions: Array<{ id: string; correctIndex: number }> = [],
): { answeredCount: number; correctCount: number; totalCount: number; isComplete: boolean } {
  const totalCount = quizQuestions.length;
  let answeredCount = 0;
  let correctCount = 0;

  for (const question of quizQuestions) {
    const selected = answers[question.id];
    if (typeof selected === 'number') {
      answeredCount += 1;
      if (selected === question.correctIndex) {
        correctCount += 1;
      }
    }
  }

  return {
    answeredCount,
    correctCount,
    totalCount,
    isComplete: totalCount > 0 && answeredCount === totalCount,
  };
}
