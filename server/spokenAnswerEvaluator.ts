import { normalizeExtraInfoLabel, normalizeForExcerptMatch } from './learningGuards.ts';
import type {
  AnswerEvaluateResponse,
  LearningLanguage,
  SpokenAnswerEvaluateRequest,
  SpokenAnswerStatus,
  SpokenEvaluationModelOutput,
} from './learningSchemas.ts';

export const MIN_CLEAR_TRANSCRIPT_CONFIDENCE = 0.55;
export const MIN_EVALUATION_CONFIDENCE_FOR_JUDGMENT = 0.5;

export interface SemanticConceptGroup {
  id: string;
  label: string;
  /** English, Hinglish, Romanized Hindi, Devanagari Hindi, and common child paraphrases */
  phrases: string[];
  /** Individual stem/fuzzy tokens that map to this concept */
  tokens: string[];
}

/**
 * Bilingual semantic concept clusters (English + Hindi Devanagari + Hinglish + child paraphrases)
 * used by the local semantic evaluator so meaning is checked rather than exact keywords.
 */
const SEMANTIC_CONCEPT_GROUPS: SemanticConceptGroup[] = [
  {
    id: 'sunlight',
    label: 'Sunlight / solar energy',
    phrases: [
      'sunlight',
      'sun light',
      'sun rays',
      'rays of the sun',
      'energy from sun',
      'light from the sun',
      'sunshine',
      'solar energy',
      'suraj ki roshni',
      'suraj ki dhoop',
      'surya ki roshni',
      'surya prakash',
      'सूरज की रोशनी',
      'सूरज की धूप',
      'सूर्य की रोशनी',
      'सूर्य का प्रकाश',
      'धूप',
      'रोशनी',
      'सूरज',
      'सूर्य',
    ],
    tokens: ['sunlight', 'sunshine', 'sunlite', 'sun', 'solar', 'suraj', 'surya', 'dhoop', 'roshni', 'prakash', 'light'],
  },
  {
    id: 'water',
    label: 'Water from soil',
    phrases: [
      'water',
      'water from the soil',
      'water from soil',
      'paani',
      'pani',
      'jal',
      'पानी',
      'जल',
      'moisture',
    ],
    tokens: ['water', 'woter', 'watar', 'paani', 'pani', 'jal', 'moisture', 'liquid'],
  },
  {
    id: 'carbon_dioxide',
    label: 'Carbon dioxide from air',
    phrases: [
      'carbon dioxide',
      'co2',
      'gas from air',
      'air around them',
      'from the air',
      'hawa se',
      'hawa',
      'कार्बन डाइऑक्साइड',
      'हवा',
      'वायु',
    ],
    tokens: ['carbon', 'dioxide', 'co2', 'air', 'hawa', 'vayu', 'gas'],
  },
  {
    id: 'chlorophyll',
    label: 'Chlorophyll (green pigment)',
    phrases: [
      'chlorophyll',
      'green pigment',
      'green colour',
      'green color',
      'green stuff',
      'green helper',
      'green material',
      'hara rang',
      'hare rang',
      'क्लोरोफिल',
      'हरा रंग',
      'पर्णहरित',
    ],
    tokens: ['chlorophyll', 'clorofil', 'clorophyl', 'klorofil', 'pigment', 'क्लोरोफिल', 'पर्णहरित'],
  },
  {
    id: 'leaves_plants',
    label: 'Green leaves / plants',
    phrases: [
      'green leaves',
      'green plants',
      'leaves',
      'leaf',
      'plant kitchen',
      'food factory',
      'kitchen of the plant',
      'patte',
      'patti',
      'pattiyan',
      'paudhe',
      'hare paudhe',
      'पत्ते',
      'पत्तियां',
      'पत्तियों',
      'पौधे',
      'हरे पौधे',
      'पेड़',
    ],
    tokens: ['leaves', 'leaf', 'leef', 'plants', 'plant', 'patte', 'patti', 'pattiyan', 'paudhe', 'paudha', 'rasoi'],
  },
  {
    id: 'food_glucose',
    label: 'Making food / glucose sugar',
    phrases: [
      'make their own food',
      'make own food',
      'make food',
      'cook food',
      'sweet food',
      'food for the plant',
      'glucose',
      'sugar',
      'plant food',
      'khana banate',
      'khana banana',
      'apna khana',
      'bhojan banate',
      'खाना बनाते',
      'अपना खाना',
      'भोजन बनाते',
      'भोजन',
      'खाना',
      'ग्लूकोज',
      'शक्कर',
    ],
    tokens: ['glucose', 'sugar', 'food', 'fud', 'cook', 'khana', 'bhojan', 'nutrition', 'energy', 'taqat'],
  },
  {
    id: 'oxygen',
    label: 'Oxygen released into air',
    phrases: [
      'oxygen',
      'fresh air',
      'air we breathe',
      'release oxygen',
      'give oxygen',
      'gives us oxygen',
      'oxygen chhodte',
      'oxygen dete',
      'ऑक्सीजन',
      'ताज़ी हवा',
      'सांस',
    ],
    tokens: ['oxygen', 'oxigen', 'oksijan', 'ऑक्सीजन', 'breathe'],
  },
  {
    id: 'stomata',
    label: 'Stomata (tiny leaf pores)',
    phrases: [
      'stomata',
      'tiny pores',
      'small pores',
      'tiny holes',
      'small holes',
      'tiny doors',
      'underside of leaves',
      'chhote chhed',
      'chhed',
      'रंध्र',
      'छोटे छेद',
      'छेद',
    ],
    tokens: ['stomata', 'stoma', 'pores', 'holes', 'chhed', 'रंध्र'],
  },
  {
    id: 'roots_soil',
    label: 'Roots absorbing water from soil',
    phrases: [
      'roots absorb water',
      'roots drink water',
      'roots soak up water',
      'from the soil',
      'jad paani',
      'jaden',
      'mitti se',
      'जड़',
      'जड़ें',
      'मिट्टी',
    ],
    tokens: ['roots', 'root', 'soil', 'mitti', 'jad', 'jaden', 'absorb', 'soak'],
  },
  {
    id: 'evaporation',
    label: 'Evaporation (water turns to vapour)',
    phrases: [
      'evaporation',
      'water vapour',
      'water vapor',
      'turns into vapour',
      'turns into gas',
      'rises into the sky',
      'bhaap',
      'bhap',
      'वाष्पीकरण',
      'भाप',
    ],
    tokens: ['evaporation', 'evaporate', 'vapour', 'vapor', 'steam', 'bhaap', 'bhap', 'वाष्पीकरण'],
  },
  {
    id: 'condensation',
    label: 'Condensation (clouds forming)',
    phrases: [
      'condensation',
      'forms clouds',
      'makes clouds',
      'cool droplets',
      'badal bante',
      'बादल',
      'संघनन',
    ],
    tokens: ['condensation', 'condense', 'clouds', 'cloud', 'droplets', 'badal', 'बादल', 'संघनन'],
  },
  {
    id: 'precipitation',
    label: 'Precipitation (rain / snow falling)',
    phrases: [
      'precipitation',
      'rain falls',
      'rainfall',
      'barish',
      'baarish',
      'वर्षा',
      'बारिश',
    ],
    tokens: ['precipitation', 'rain', 'snow', 'hail', 'barish', 'baarish', 'बारिश', 'वर्षा'],
  },
  {
    id: 'gravity_orbit',
    label: 'Gravity and planetary orbits',
    phrases: [
      'orbit',
      'revolve around the sun',
      'go around the sun',
      'gravity',
      'pull of the sun',
      'suraj ke charo taraf',
      'चक्कर लगाते',
      'गुरुत्वाकर्षण',
    ],
    tokens: ['orbit', 'revolve', 'gravity', 'planets', 'planet', 'grah', 'ग्रह'],
  },
  {
    id: 'magnet_poles',
    label: 'Magnetic poles attract and repel',
    phrases: [
      'opposite poles attract',
      'like poles push',
      'like poles repel',
      'north pole',
      'south pole',
      'two poles',
      'चुंबक',
      'ध्रुव',
    ],
    tokens: ['magnet', 'poles', 'pole', 'attract', 'repel', 'north', 'south', 'magnetic'],
  },
];

const UNCLEAR_FILLER_TOKENS = new Set([
  'uh',
  'uhh',
  'um',
  'umm',
  'hmm',
  'hmmm',
  'err',
  'erm',
  'ah',
  'ahh',
  'aaa',
  'oh',
  'ok',
  'okay',
  'haan',
  'han',
  'ha',
  'idk',
  'dunno',
  'what',
  'kya',
  'woh',
  'wo',
  'wala',
  'thing',
  'something',
  'maybe',
  'shayad',
  'pata',
  'nahi',
  'nhi',
  'like',
  'just',
  'and',
  'the',
  'is',
  'it',
  'a',
  'to',
  'ya',
  'yes',
  'no',
]);

const GENERIC_STOP_WORDS = new Set([
  'about', 'after', 'again', 'also', 'always', 'around', 'because', 'before',
  'being', 'between', 'called', 'could', 'doing', 'during', 'every', 'first',
  'from', 'have', 'here', 'into', 'just', 'like', 'make', 'makes', 'making',
  'many', 'more', 'most', 'need', 'needs', 'only', 'other', 'over', 'own',
  'part', 'process', 'really', 'same', 'some', 'such', 'take', 'takes',
  'that', 'their', 'them', 'then', 'there', 'these', 'they', 'thing', 'this',
  'through', 'under', 'uses', 'using', 'very', 'what', 'when', 'where',
  'which', 'while', 'with', 'without', 'would', 'your', 'hain', 'hota',
  'hoti', 'karte', 'karti', 'mein', 'se', 'aur', 'ka', 'ki', 'ke', 'ko',
]);

const HARSH_SCOLDING_PATTERNS: Array<{ pattern: RegExp; replacement: string }> = [
  { pattern: /\b(you are completely wrong|totally wrong|dead wrong|wrong answer)\b/gi, replacement: 'not quite there yet' },
  { pattern: /\b(stupid|dumb|terrible|awful|horrible|lazy|careless|foolish)\b/gi, replacement: 'tricky' },
  { pattern: /\b(you failed|failed completely|pay attention|did you even read)\b/gi, replacement: 'let us look closely together' },
];

/**
 * Simple Levenshtein edit distance for tolerant pronunciation / speech-to-text matching.
 */
export function editDistance(a: string, b: string): number {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;

  const prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  const curr = new Array<number>(b.length + 1);

  for (let i = 1; i <= a.length; i += 1) {
    curr[0] = i;
    for (let j = 1; j <= b.length; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
    }
    for (let j = 0; j <= b.length; j += 1) {
      prev[j] = curr[j];
    }
  }
  return prev[b.length];
}

function tokensFuzzyMatch(studentToken: string, targetToken: string): boolean {
  if (studentToken === targetToken) return true;
  // Devanagari or short words require exact/prefix match
  const isLatin = /^[a-z0-9]+$/.test(studentToken) && /^[a-z0-9]+$/.test(targetToken);
  if (!isLatin) {
    return (
      studentToken.length >= 3 &&
      targetToken.length >= 3 &&
      (studentToken.startsWith(targetToken.slice(0, 3)) ||
        targetToken.startsWith(studentToken.slice(0, 3)))
    );
  }

  if (studentToken.length < 3 || targetToken.length < 3) return false;
  if (
    studentToken.length >= 5 &&
    targetToken.length >= 5 &&
    (studentToken.startsWith(targetToken.slice(0, 5)) ||
      targetToken.startsWith(studentToken.slice(0, 5)))
  ) {
    return true;
  }

  const maxDist = Math.min(studentToken.length, targetToken.length) >= 6 ? 2 : 1;
  if (Math.abs(studentToken.length - targetToken.length) > maxDist) return false;
  return editDistance(studentToken, targetToken) <= maxDist;
}

function tokenizeMultilingual(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .split(/\s+/)
    .map((t) => t.trim())
    .filter(Boolean);
}

const ALL_EXACT_CONCEPT_TOKENS = new Set(
  SEMANTIC_CONCEPT_GROUPS.flatMap((g) => g.tokens.map((t) => t.toLowerCase())),
);

function detectConceptMatchesInText(text: string): SemanticConceptGroup[] {
  const lower = text.toLowerCase();
  const normalized = normalizeForExcerptMatch(text);
  const tokens = tokenizeMultilingual(text);

  const matched: SemanticConceptGroup[] = [];
  for (const group of SEMANTIC_CONCEPT_GROUPS) {
    const groupTokenSet = new Set(group.tokens.map((t) => t.toLowerCase()));
    const phraseHit = group.phrases.some((phrase) => {
      const pLower = phrase.toLowerCase();
      return lower.includes(pLower) || normalized.includes(normalizeForExcerptMatch(pLower));
    });
    if (phraseHit) {
      matched.push(group);
      continue;
    }

    const tokenHit = group.tokens.some((targetTok) => {
      const targetLower = targetTok.toLowerCase();
      return tokens.some((studentTok) => {
        if (studentTok === targetLower) return true;
        // Never fuzzy-collide a token that is an exact word of a different concept (e.g. "plants" vs "planets")
        if (ALL_EXACT_CONCEPT_TOKENS.has(studentTok) && !groupTokenSet.has(studentTok)) {
          return false;
        }
        return tokensFuzzyMatch(studentTok, targetLower);
      });
    });
    if (tokenHit) {
      matched.push(group);
    }
  }
  return matched;
}

export interface ClarityAssessment {
  isUnclear: boolean;
  reason?: string;
  suggestedPrompt?: string;
}

/**
 * Checks whether a spoken transcript has low speech-recognition confidence or is
 * too fragmented, noisy, or ambiguous to score fairly.
 * Rule: Low confidence or ambiguous transcript -> status "unclear", NEVER "incorrect".
 */
export function assessTranscriptClarity(
  spokenAnswer: string,
  transcriptConfidence?: number,
): ClarityAssessment {
  const trimmed = spokenAnswer.trim();

  if (
    typeof transcriptConfidence === 'number' &&
    transcriptConfidence < MIN_CLEAR_TRANSCRIPT_CONFIDENCE
  ) {
    const snippet = trimmed.slice(0, 80);
    return {
      isUnclear: true,
      reason: `Speech confidence was low (${Math.round(transcriptConfidence * 100)}%).`,
      suggestedPrompt: snippet
        ? `Buddy heard "${snippet}", which sounded a little faint. Did you mean that, or could you repeat your answer?`
        : 'Buddy could not hear that clearly. Could you please say your answer again a little louder?',
    };
  }

  if (!trimmed || trimmed.length < 3) {
    return {
      isUnclear: true,
      reason: 'Transcript was empty or too short.',
      suggestedPrompt:
        'Buddy missed that! Take a breath and say your answer one more time.',
    };
  }

  const tokens = tokenizeMultilingual(trimmed);
  if (tokens.length === 0) {
    return {
      isUnclear: true,
      reason: 'Transcript contained only punctuation or symbols.',
      suggestedPrompt:
        'I only caught background noise. Could you repeat your answer clearly?',
    };
  }

  const meaningfulTokens = tokens.filter((t) => !UNCLEAR_FILLER_TOKENS.has(t));
  const hasEllipses = /\.{2,}|…/.test(trimmed);
  const fillerCount = tokens.length - meaningfulTokens.length;
  const uncertaintyMarker = /\b(idk|dunno|maybe|shayad|pata nahi|woh wala|something)\b/i.test(
    trimmed,
  );

  // Pure filler / hesitation / "idk" / "uhh... woh wala... maybe?"
  if (meaningfulTokens.length === 0) {
    return {
      isUnclear: true,
      reason: 'Transcript contained only hesitation or filler words.',
      suggestedPrompt:
        'No worries at all! Would you like to repeat your answer or share what you remember from the chapter?',
    };
  }

  // Broken/cut-off speech with ellipses + filler/uncertainty and fewer than 3 real words
  if (hasEllipses && meaningfulTokens.length <= 2) {
    return {
      isUnclear: true,
      reason: 'Transcript appeared cut off mid-sentence.',
      suggestedPrompt: `Buddy caught "${trimmed.slice(0, 70)}"—it sounded like the mic cut off! Could you repeat or confirm your full answer?`,
    };
  }

  if (uncertaintyMarker && (hasEllipses || fillerCount >= 2 || meaningfulTokens.length <= 2)) {
    return {
      isUnclear: true,
      reason: 'Transcript was ambiguous or hesitant.',
      suggestedPrompt: `I heard "${trimmed.slice(0, 70)}", and I want to be sure I understood you right. Could you repeat or confirm what you meant?`,
    };
  }

  return { isUnclear: false };
}

/**
 * Softens any accidentally harsh/scolding phrase so feedback stays warm and child-safe.
 */
export function sanitizeChildFriendlyTone(text: string): string {
  let result = text.trim();
  for (const { pattern, replacement } of HARSH_SCOLDING_PATTERNS) {
    result = result.replace(pattern, replacement);
  }
  return result;
}

/**
 * Enforces every non-negotiable invariant on ANY spoken evaluation (Gemini OR local):
 * 1. Low transcript confidence, low model confidence, or needsClarification -> NEVER "incorrect", always "unclear".
 * 2. "unclear" always sets needsClarification = true.
 * 3. "correct" always sets needsClarification = false.
 * 4. Kind, non-scolding tone with a retry path when not correct.
 */
export function enforceSpokenEvaluationInvariants(
  raw: SpokenEvaluationModelOutput,
  input: SpokenAnswerEvaluateRequest,
): SpokenEvaluationModelOutput {
  const clampedConfidence = Math.max(0, Math.min(1, Number(raw.confidence.toFixed(2))));
  let status: SpokenAnswerStatus = raw.status;
  let needsClarification = raw.needsClarification;
  let feedback = sanitizeChildFriendlyTone(raw.feedback);
  let explanation = sanitizeChildFriendlyTone(raw.explanation);

  const lowTranscriptConfidence =
    typeof input.transcriptConfidence === 'number' &&
    input.transcriptConfidence < MIN_CLEAR_TRANSCRIPT_CONFIDENCE;

  // Hard invariant: low confidence or ambiguous answer MUST be "unclear", NEVER "incorrect"
  if (
    lowTranscriptConfidence ||
    needsClarification ||
    (clampedConfidence < MIN_EVALUATION_CONFIDENCE_FOR_JUDGMENT && status !== 'correct')
  ) {
    status = 'unclear';
    needsClarification = true;
    if (!/\?|repeat|confirm|again|mean/i.test(feedback)) {
      feedback =
        'Buddy wants to make sure I heard you right! Could you repeat or confirm your answer?';
    }
  }

  if (status === 'unclear') {
    needsClarification = true;
  } else if (status === 'correct') {
    needsClarification = false;
  }

  if (status === 'incorrect' && !/try again|another go|give it a try|retry|one more/i.test(feedback)) {
    feedback = `${feedback.replace(/[.!?\s]+$/, '')}. Let’s try again together!`;
  }

  return {
    status,
    confidence: clampedConfidence,
    feedback,
    matchedConcepts: Array.from(new Set(raw.matchedConcepts.map((c) => c.trim()).filter(Boolean))).slice(
      0,
      8,
    ),
    explanation,
    needsClarification,
    extraInfo: normalizeExtraInfoLabel(raw.extraInfo),
  };
}

function buildStatusMetadata(status: SpokenAnswerStatus, confidence: number): {
  isCorrect: boolean;
  score: number;
  canRetry: boolean;
} {
  switch (status) {
    case 'correct':
      return { isCorrect: true, score: Math.max(80, Math.round(confidence * 100)), canRetry: false };
    case 'partially_correct':
      return { isCorrect: false, score: Math.max(45, Math.min(75, Math.round(confidence * 70))), canRetry: true };
    case 'unclear':
      return { isCorrect: false, score: 0, canRetry: true };
    case 'incorrect':
    default:
      return { isCorrect: false, score: Math.min(25, Math.round((1 - confidence) * 25)), canRetry: true };
  }
}

function detectMajorContradiction(spokenAnswer: string, referenceText: string): string | null {
  const ans = spokenAnswer.toLowerCase();
  const ref = referenceText.toLowerCase();

  // Photosynthesis-specific & common school misconceptions contradicted by the chapter
  if (
    (ref.includes('sunlight') || ref.includes('photosynthesis')) &&
    /\b(in the dark|at night|without sun|no sunlight|without light|raat mein|andhere mein|bina dhoop)\b/i.test(
      ans,
    )
  ) {
    return 'The chapter explains that green plants need sunlight (not darkness) to make their food.';
  }

  if (
    ref.includes('chlorophyll') &&
    /\b(blue pigment|red pigment|yellow pigment|black pigment|neela rang|laal rang)\b/i.test(ans)
  ) {
    return 'In the chapter, chlorophyll is a green pigment in leaves that traps sunlight.';
  }

  if (
    ref.includes('leaves') &&
    /\b(roots make|roots cook|roots catch sunlight|roots trap sunlight|jad khana banati|जड़ें खाना बनाती)\b/i.test(
      ans,
    )
  ) {
    return 'Roots drink up water from the soil, while the green leaves act like the plant’s kitchen to trap sunlight and make food.';
  }

  if (
    ref.includes('oxygen') &&
    /\b(release carbon dioxide|releases carbon dioxide|releasing carbon dioxide|give out carbon dioxide|gives out carbon dioxide|eating soil|eat soil|eat mud)\b/i.test(
      ans,
    )
  ) {
    return 'During photosynthesis, plants take in carbon dioxide and water, make glucose food, and release fresh oxygen into the air.';
  }

  if (
    ref.includes('opposite poles attract') &&
    /\b(opposite poles repel|opposite poles push|like poles attract|same poles attract)\b/i.test(ans)
  ) {
    return 'Remember from the chapter: opposite poles attract each other, while like poles push each other away.';
  }

  return null;
}

function buildLanguageAwarePraise(language: LearningLanguage, matchedLabels: string[]): string {
  const highlight = matchedLabels.slice(0, 2).join(' and ');
  if (language === 'hi-IN') {
    return highlight
      ? `शाबाश! आपने बिल्कुल सही मतलब बताया (${highlight})।`
      : 'शाबाश! आपने अध्याय का सही मतलब अपने शब्दों में बताया।';
  }
  if (language === 'hinglish') {
    return highlight
      ? `Shabash! Aapne bilkul sahi matlab samjhaya—especially ${highlight}!`
      : 'Shabash! Aapne chapter ka sahi matlab apne words mein bataya!';
  }
  return highlight
    ? `Wonderful! You explained the meaning clearly, including ${highlight}.`
    : 'Wonderful! You captured the right meaning from the chapter in your own words.';
}

/**
 * Local meaning-based spoken-answer evaluator (used in Demo mode and the dev-only offline tester).
 * Evaluates meaning across English, Hindi (Devanagari & Romanized), and Hinglish without
 * penalizing grammar or pronunciation.
 */
export function evaluateSpokenAnswerSemanticallyLocally(
  input: SpokenAnswerEvaluateRequest,
  modelName: string,
  mode: 'demo' | 'live' = 'demo',
): AnswerEvaluateResponse {
  // 1. Check clarity / speech-recognition confidence first (Rule: unclear is NEVER incorrect)
  const clarity = assessTranscriptClarity(input.spokenAnswer, input.transcriptConfidence);
  if (clarity.isUnclear) {
    const unclearOutput = enforceSpokenEvaluationInvariants(
      {
        status: 'unclear',
        confidence:
          typeof input.transcriptConfidence === 'number'
            ? Math.min(0.45, Math.max(0.1, input.transcriptConfidence))
            : 0.32,
        feedback:
          clarity.suggestedPrompt ??
          'Buddy could not hear that clearly. Could you repeat or confirm what you meant?',
        matchedConcepts: [],
        explanation: `No rush at all! Take a look at the chapter clue if you like: "${input.sourceExcerpt.slice(0, 180)}"`,
        needsClarification: true,
        extraInfo: null,
      },
      input,
    );

    return {
      ...unclearOutput,
      ...buildStatusMetadata(unclearOutput.status, unclearOutput.confidence),
      questionType: 'spoken',
      scoredBy: 'local',
      sourceExcerpt: input.sourceExcerpt,
      mode,
      model: modelName,
    };
  }

  // 2. Build chapter answer reference (sourceExcerpt + expectedKeyPoints + sampleAnswer + chapterText)
  const referenceBundle = [
    input.sourceExcerpt,
    input.sampleAnswer ?? '',
    ...input.expectedKeyPoints,
  ]
    .filter(Boolean)
    .join(' ');

  const chapterReference = `${referenceBundle} ${input.chapterText.slice(0, 4000)}`;

  // 3. Check for explicit factual contradictions / misconceptions first
  const contradiction = detectMajorContradiction(input.spokenAnswer, chapterReference);
  if (contradiction) {
    const wrongOutput = enforceSpokenEvaluationInvariants(
      {
        status: 'incorrect',
        confidence: 0.88,
        feedback:
          'Good try! That is a super common mix-up, so let’s check the chapter together and try again.',
        matchedConcepts: [],
        explanation: `${contradiction} Chapter note: "${input.sourceExcerpt.slice(0, 200)}"`,
        needsClarification: false,
        extraInfo: null,
      },
      input,
    );

    return {
      ...wrongOutput,
      ...buildStatusMetadata(wrongOutput.status, wrongOutput.confidence),
      questionType: 'spoken',
      scoredBy: 'local',
      sourceExcerpt: input.sourceExcerpt,
      mode,
      model: modelName,
    };
  }

  // 4. Semantic concept overlap between answer reference and student's spoken meaning
  const referenceConcepts = detectConceptMatchesInText(referenceBundle);
  const chapterConcepts = detectConceptMatchesInText(chapterReference);
  const studentConcepts = detectConceptMatchesInText(input.spokenAnswer);

  const studentConceptIds = new Set(studentConcepts.map((c) => c.id));
  const matchedReferenceConcepts = referenceConcepts.filter((c) => studentConceptIds.has(c.id));
  const matchedChapterConcepts = chapterConcepts.filter((c) => studentConceptIds.has(c.id));

  // 5. Fallback lexical + phonetic fuzzy matching for arbitrary custom chapters not in lexicon
  const studentTokens = tokenizeMultilingual(input.spokenAnswer).filter(
    (t) => t.length >= 3 && !GENERIC_STOP_WORDS.has(t),
  );
  const expectedPoints =
    input.expectedKeyPoints.length > 0
      ? input.expectedKeyPoints
      : [input.sourceExcerpt];

  const matchedKeyPointLabels: string[] = [];
  let keyPointCreditSum = 0;

  for (const kp of expectedPoints) {
    const kpConcepts = detectConceptMatchesInText(kp);
    const kpTokens = tokenizeMultilingual(kp).filter(
      (t) => t.length >= 4 && !GENERIC_STOP_WORDS.has(t),
    );

    if (kpConcepts.length > 0) {
      const matchedInKp = kpConcepts.filter((c) => studentConceptIds.has(c.id)).length;
      const credit = matchedInKp / kpConcepts.length;
      keyPointCreditSum += credit;
      if (credit >= 0.5) {
        matchedKeyPointLabels.push(kp);
      }
    } else if (kpTokens.length > 0) {
      const matchedToks = kpTokens.filter((target) =>
        studentTokens.some((st) => tokensFuzzyMatch(st, target)),
      ).length;
      const denom = Math.min(3, kpTokens.length);
      const credit = Math.min(1, matchedToks / denom);
      keyPointCreditSum += credit;
      if (credit >= 0.5) {
        matchedKeyPointLabels.push(kp);
      }
    }
  }

  // Combine concept coverage ratio and proportional expected-key-point coverage
  const conceptRatio =
    referenceConcepts.length > 0
      ? matchedReferenceConcepts.length / referenceConcepts.length
      : 0;
  const keyPointRatio =
    expectedPoints.length > 0 ? keyPointCreditSum / expectedPoints.length : 0;

  const combinedCoverage =
    referenceConcepts.length > 0
      ? Math.max(conceptRatio, keyPointRatio)
      : keyPointRatio;

  const matchedConcepts = Array.from(
    new Set([
      ...matchedReferenceConcepts.map((c) => c.label),
      ...(matchedReferenceConcepts.length === 0 ? matchedChapterConcepts.map((c) => c.label) : []),
      ...(matchedReferenceConcepts.length === 0 && matchedChapterConcepts.length === 0
        ? matchedKeyPointLabels
        : []),
    ]),
  ).slice(0, 6);

  // Determine status cleanly from semantic meaning coverage
  let rawOutput: SpokenEvaluationModelOutput;

  const hasCoreMeaning =
    combinedCoverage >= 0.62 ||
    (referenceConcepts.length >= 4 &&
      matchedReferenceConcepts.length >= 4 &&
      keyPointRatio >= 0.58) ||
    (referenceConcepts.length <= 2 &&
      referenceConcepts.length > 0 &&
      matchedReferenceConcepts.length === referenceConcepts.length);

  const hasPartialMeaning =
    !hasCoreMeaning &&
    (combinedCoverage >= 0.18 ||
      matchedReferenceConcepts.length >= 1 ||
      matchedKeyPointLabels.length >= 1 ||
      matchedChapterConcepts.length >= 1);

  if (hasCoreMeaning) {
    const conf = Math.min(0.96, Math.max(0.78, 0.72 + combinedCoverage * 0.24));
    rawOutput = {
      status: 'correct',
      confidence: conf,
      feedback: buildLanguageAwarePraise(input.language, matchedConcepts),
      matchedConcepts: matchedConcepts.length > 0 ? matchedConcepts : ['Core chapter idea'],
      explanation: `That matches the chapter idea nicely: "${input.sourceExcerpt.slice(0, 220)}"`,
      needsClarification: false,
      extraInfo: null,
    };
  } else if (hasPartialMeaning) {
    const missingConcepts = referenceConcepts
      .filter((c) => !studentConceptIds.has(c.id))
      .map((c) => c.label)
      .slice(0, 2);
    const missingHint =
      missingConcepts.length > 0
        ? ` Try also adding ${missingConcepts.join(' and ')}!`
        : ' Try adding one more detail from the chapter!';
    const conf = Math.min(0.86, Math.max(0.68, 0.65 + combinedCoverage * 0.3));
    rawOutput = {
      status: 'partially_correct',
      confidence: conf,
      feedback: `Great start! You already got ${matchedConcepts.slice(0, 2).join(' and ') || 'part of the idea'}.${missingHint}`,
      matchedConcepts,
      explanation: `Here is the full picture from the chapter: "${input.sourceExcerpt.slice(0, 220)}"`,
      needsClarification: false,
      extraInfo: null,
    };
  } else {
    // Coherent, high-confidence answer with zero semantic overlap -> off-topic or wrong
    rawOutput = {
      status: 'incorrect',
      confidence: 0.84,
      feedback:
        'Nice try! That sounds a bit different from what this chapter question is asking. Let’s look at the chapter clue and try again!',
      matchedConcepts: [],
      explanation: `From the chapter: "${input.sourceExcerpt.slice(0, 220)}"`,
      needsClarification: false,
      extraInfo: null,
    };
  }

  const guarded = enforceSpokenEvaluationInvariants(rawOutput, input);
  return {
    ...guarded,
    ...buildStatusMetadata(guarded.status, guarded.confidence),
    questionType: 'spoken',
    scoredBy: 'local',
    sourceExcerpt: input.sourceExcerpt,
    mode,
    model: modelName,
  };
}

/**
 * Projects an AnswerEvaluateResponse to the compact 6-field JSON payload
 * requested by the spoken-answer evaluator specification.
 */
export function pickCoreSpokenEvaluationJson(res: SpokenEvaluationModelOutput): {
  status: SpokenAnswerStatus;
  confidence: number;
  feedback: string;
  matchedConcepts: string[];
  explanation: string;
  needsClarification: boolean;
} {
  return {
    status: res.status,
    confidence: res.confidence,
    feedback: res.feedback,
    matchedConcepts: res.matchedConcepts,
    explanation: res.explanation,
    needsClarification: res.needsClarification,
  };
}
