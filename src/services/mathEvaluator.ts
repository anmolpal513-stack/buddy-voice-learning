export interface ParsedRational {
  /** Numerator in lowest terms (sign kept on numerator) */
  num: number;
  /** Positive denominator in lowest terms */
  den: number;
  /** Raw numerator before reduction (for checking simplest form) */
  rawNum: number;
  /** Raw denominator before reduction */
  rawDen: number;
  /** Friendly canonical display (e.g. "5" or "3/4") */
  display: string;
  /** Whether rawNum/rawDen was already simplified */
  isSimplified: boolean;
}

export interface LocalMathEvaluationResult {
  status: 'correct' | 'partially_correct' | 'incorrect' | 'unclear';
  isCorrect: boolean;
  needsClarification: boolean;
  scoredBy: 'local';
  parsedDisplay: string | null;
  expectedDisplay: string;
  feedback: string;
  workedSteps: string[];
}

const DEVANAGARI_DIGITS: Record<string, string> = {
  '०': '0',
  '१': '1',
  '२': '2',
  '३': '3',
  '४': '4',
  '५': '5',
  '६': '6',
  '७': '7',
  '८': '8',
  '९': '9',
};

const NUMBER_WORDS: Record<string, number> = {
  // English 0-20
  zero: 0,
  nil: 0,
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
  ten: 10,
  eleven: 11,
  twelve: 12,
  thirteen: 13,
  fourteen: 14,
  fifteen: 15,
  sixteen: 16,
  seventeen: 17,
  eighteen: 18,
  nineteen: 19,
  twenty: 20,
  thirty: 30,
  forty: 40,
  fourty: 40,
  fifty: 50,
  sixty: 60,
  seventy: 70,
  eighty: 80,
  ninety: 90,
  hundred: 100,

  // Hinglish / Romanized Hindi (common ASR spellings included)
  shunya: 0,
  sunya: 0,
  ek: 1,
  aik: 1,
  do: 2,
  doh: 2,
  teen: 3,
  tin: 3,
  chaar: 4,
  char: 4,
  paanch: 5,
  panch: 5,
  paach: 5,
  pach: 5,
  chhe: 6,
  chhah: 6,
  cheh: 6,
  che: 6,
  chay: 6,
  chha: 6,
  saat: 7,
  sat: 7,
  aath: 8,
  ath: 8,
  aat: 8,
  nau: 9,
  naw: 9,
  das: 10,
  dus: 10,
  gyarah: 11,
  gyara: 11,
  barah: 12,
  bara: 12,
  terah: 13,
  tera: 13,
  chaudah: 14,
  chauda: 14,
  pandrah: 15,
  pandra: 15,
  solah: 16,
  sola: 16,
  satrah: 17,
  satra: 17,
  atharah: 18,
  athara: 18,
  unnis: 19,
  unees: 19,
  bees: 20,
  bis: 20,
  ikkees: 21,
  baees: 22,
  teees: 23,
  chaubees: 24,
  pachchees: 25,
  pachis: 25,
  tees: 30,
  tis: 30,
  chaalis: 40,
  chalis: 40,
  pachaas: 50,
  pachas: 50,
  saath: 60,
  sattar: 70,
  assi: 80,
  nabbe: 90,
  sau: 100,

  // Hindi Devanagari
  'शून्य': 0,
  'एक': 1,
  'दो': 2,
  'तीन': 3,
  'चार': 4,
  'पांच': 5,
  'पाँच': 5,
  'छह': 6,
  'छः': 6,
  'छे': 6,
  'सात': 7,
  'आठ': 8,
  'नौ': 9,
  'दस': 10,
  'ग्यारह': 11,
  'बारह': 12,
  'तेरह': 13,
  'चौदह': 14,
  'पंद्रह': 15,
  'सोलह': 16,
  'सत्रह': 17,
  'अठारह': 18,
  'उन्नीस': 19,
  'बीस': 20,
  'पच्चीस': 25,
  'तीस': 30,
  'चालीस': 40,
  'पचास': 50,
  'सौ': 100,
};

const ORDINAL_DENOMINATORS: Record<string, number> = {
  half: 2,
  halves: 2,
  third: 3,
  thirds: 3,
  quarter: 4,
  quarters: 4,
  fourth: 4,
  fourths: 4,
  fifth: 5,
  fifths: 5,
  sixth: 6,
  sixths: 6,
  seventh: 7,
  sevenths: 7,
  eighth: 8,
  eighths: 8,
  ninth: 9,
  ninths: 9,
  tenth: 10,
  tenths: 10,
  eleventh: 11,
  elevenths: 11,
  twelfth: 12,
  twelfths: 12,
  sixteenth: 16,
  sixteenths: 16,
  twentieth: 20,
  twentieths: 20,
};

const SPECIAL_FRACTION_WORDS: Record<string, [number, number]> = {
  aadha: [1, 2],
  adha: [1, 2],
  'आधा': [1, 2],
  chauthai: [1, 4],
  'चौथाई': [1, 4],
  pauna: [3, 4],
  paun: [3, 4],
  'पौना': [3, 4],
  tihai: [1, 3],
  'तिहाई': [1, 3],
};

function gcd(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) {
    const temp = y;
    y = x % y;
    x = temp;
  }
  return x || 1;
}

function makeRational(rawNum: number, rawDen: number): ParsedRational | null {
  if (!Number.isFinite(rawNum) || !Number.isFinite(rawDen) || rawDen === 0) {
    return null;
  }
  // Support finite decimals (e.g. 0.5 -> 5/10 -> 1/2)
  let n = rawNum;
  let d = rawDen;
  let scale = 1;
  while ((!Number.isInteger(n) || !Number.isInteger(d)) && scale < 1_000_000) {
    n = Math.round(n * 10 * 1e6) / 1e6;
    d = Math.round(d * 10 * 1e6) / 1e6;
    scale *= 10;
  }
  n = Math.round(n);
  d = Math.round(d);
  if (d === 0) return null;
  if (d < 0) {
    n = -n;
    d = -d;
  }
  const divisor = gcd(n, d);
  const redNum = n / divisor;
  const redDen = d / divisor;
  const display = redDen === 1 ? String(redNum) : `${redNum}/${redDen}`;
  const isSimplified = divisor === 1;

  return {
    num: redNum,
    den: redDen,
    rawNum: n,
    rawDen: d,
    display,
    isSimplified,
  };
}

function normalizeMathInput(raw: string): string {
  let text = raw.trim().toLowerCase();

  // Convert Devanagari numerals to ASCII digits
  text = text.replace(/[०-९]/g, (ch) => DEVANAGARI_DIGITS[ch] ?? ch);

  // Normalize unicode fraction slash / division signs
  text = text.replace(/[⁄÷]/g, '/');

  // Remove polite filler prefixes/suffixes and common units without touching numbers or fraction words
  text = text
    .replace(
      /^(?:buddy|hey buddy|sir|madam|my answer is|the answer is|answer is|answer|it is|its|it's|equals to|equal to|equals|mera jawab|mera uttar|jawab|uttar|i think it is|i think|maybe it is)\s+/gi,
      '',
    )
    .replace(/^(?:rs\.?|inr|₹|rupees?)\s*/gi, '')
    .replace(/[%°]/g, ' ')
    .replace(
      /\s+(?:hai|hoga|hogi|please|buddy|only|percent|percentage|per\s+cent|pratishat|प्रतिशत|deg|degrees?|cm|cms|centimetres?|centimeters?|metres?|meters?|m|rupees?|rs|parts?|slices?|pieces?|parathas?|apples?|mangoes?|marbles?|students?|blocks?|beads?|sides?|corners?|vertices?|angles?|lines?|marks?|books?|pencils?)$/gi,
      '',
    )
    .replace(/[?,!।]+/g, ' ')
    .replace(/-/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  return text;
}

/**
 * Parses a single integer or decimal expression (digits or spoken English/Hindi/Hinglish words).
 * Returns null if tokens are not purely a valid number.
 */
function parseIntegerOrDecimalPart(phrase: string): number | null {
  const cleaned = phrase.trim();
  if (!cleaned) return null;

  // Direct numeric literal ("5", "-3", "0.75", "12")
  if (/^[+-]?\d+(?:\.\d+)?$/.test(cleaned)) {
    const val = Number(cleaned);
    return Number.isFinite(val) ? val : null;
  }

  // Spoken word sequence (e.g. "five", "paanch", "twenty four", "पांच")
  const tokens = cleaned.split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return null;

  let sign = 1;
  let startIdx = 0;
  if (tokens[0] === 'minus' || tokens[0] === 'negative') {
    sign = -1;
    startIdx = 1;
  }
  const numTokens = tokens.slice(startIdx);
  if (numTokens.length === 0) return null;

  if (numTokens.length === 1) {
    const wordVal = NUMBER_WORDS[numTokens[0]];
    return typeof wordVal === 'number' ? sign * wordVal : null;
  }

  // Compound English/Hinglish number (e.g., "twenty five", "one hundred twenty")
  let total = 0;
  let current = 0;
  for (const tok of numTokens) {
    if (tok === 'and') continue;
    const val = NUMBER_WORDS[tok];
    if (typeof val !== 'number') return null;
    if (val === 100) {
      current = (current === 0 ? 1 : current) * 100;
    } else {
      current += val;
    }
  }
  total += current;
  return sign * total;
}

/**
 * Parses digits, spoken English/Hindi/Hinglish numbers, simple fractions ("3/4", "3 by 4",
 * "teen bata chaar", "three fourths", "aadha"), and mixed numbers ("1 1/2", "one and a half").
 * Returns null when the input cannot be clearly parsed as a numeric/fraction answer.
 */
export function parseMathNumberOrFraction(raw: string): ParsedRational | null {
  const text = normalizeMathInput(raw);
  if (!text) return null;

  // 1. Single special Hindi fraction word ("aadha", "pauna", "chauthai", "आधा")
  if (SPECIAL_FRACTION_WORDS[text]) {
    const [n, d] = SPECIAL_FRACTION_WORDS[text];
    return makeRational(n, d);
  }

  // 1b. "ek chauthai" / "एक चौथाई" / "ek tihai" / "a half" / "a quarter"
  const articleSpecial = text.match(/^(?:a|an|one|ek|एक)\s+(half|quarter|third|fourth|fifth|sixth|eighth|tenth|chauthai|tihai|चौथाई|तिहाई)$/);
  if (articleSpecial) {
    const word = articleSpecial[1];
    if (SPECIAL_FRACTION_WORDS[word]) {
      const [n, d] = SPECIAL_FRACTION_WORDS[word];
      return makeRational(n, d);
    }
    const den = ORDINAL_DENOMINATORS[word];
    if (den) return makeRational(1, den);
  }

  // 2. Mixed number with slash: "1 1/2", "2 3/4", "1 and 1/2", "one and 1/2"
  const mixedSlash = text.match(/^(.+?)\s+(?:and\s+|sahi\s+|सही\s+)?(\d+)\s*\/\s*(\d+)$/);
  if (mixedSlash) {
    const whole = parseIntegerOrDecimalPart(mixedSlash[1]);
    const num = Number(mixedSlash[2]);
    const den = Number(mixedSlash[3]);
    if (whole !== null && Number.isInteger(whole) && den > 0) {
      const sign = whole < 0 ? -1 : 1;
      const combinedNum = sign * (Math.abs(whole) * den + num);
      return makeRational(combinedNum, den);
    }
  }

  // 3. Mixed number in words: "one and a half", "two and three quarters", "ek sahi ek bata do"
  const mixedWords = text.match(/^(.+?)\s+(?:and|sahi|सही)\s+(.+)$/);
  if (mixedWords) {
    const whole = parseIntegerOrDecimalPart(mixedWords[1]);
    const frac = parseMathNumberOrFraction(mixedWords[2]);
    if (whole !== null && Number.isInteger(whole) && frac && frac.den > 1) {
      const sign = whole < 0 ? -1 : 1;
      const combinedNum = sign * (Math.abs(whole) * frac.den + frac.num);
      return makeRational(combinedNum, frac.den);
    }
  }

  // 4. Explicit fraction connector: "/", "by", "over", "upon", "out of", "divided by", "bata", "batta", "bate", "बटा", "बटे", "bhag"
  const connectorMatch = text.match(
    /^(.+?)\s*(?:\/|\b(?:by|over|upon|out of|divided by|bata|batta|bataa|bate|bhag)\b|बटा|बटे)\s*(.+)$/,
  );
  if (connectorMatch) {
    const leftVal = parseIntegerOrDecimalPart(connectorMatch[1]);
    const rightVal = parseIntegerOrDecimalPart(connectorMatch[2]);
    if (leftVal !== null && rightVal !== null && rightVal !== 0) {
      return makeRational(leftVal, rightVal);
    }
  }

  // 5. English ordinal fraction: "three fourths", "two thirds", "five sixths", "3 quarters"
  const tokens = text.split(/\s+/).filter(Boolean);
  if (tokens.length >= 2) {
    const lastTok = tokens[tokens.length - 1];
    const ordDen = ORDINAL_DENOMINATORS[lastTok];
    if (ordDen) {
      const numPart = tokens.slice(0, -1).join(' ');
      const numVal =
        numPart === 'a' || numPart === 'an' ? 1 : parseIntegerOrDecimalPart(numPart);
      if (numVal !== null) {
        return makeRational(numVal, ordDen);
      }
    }
  }

  // 6. Plain integer or decimal ("5", "five", "paanch", "पांच", "0.75")
  const plainVal = parseIntegerOrDecimalPart(text);
  if (plainVal !== null) {
    return makeRational(plainVal, 1);
  }

  return null;
}

export function areRationalsEqual(a: ParsedRational, b: ParsedRational): boolean {
  return a.num * b.den === b.num * a.den;
}

export interface EvaluateMathAnswerParams {
  studentAnswer: string;
  expectedAnswer: string;
  requireSimplified?: boolean;
  celebrationNote?: string;
  gentleHint?: string;
  workedSteps?: string[];
}

/**
 * Evaluates a Maths numeric or fraction answer 100% locally in code (zero AI calls).
 * Accepts digits, decimals, simple fractions, and spoken number words in English, Hindi, and Hinglish.
 * Never scolds on wrong answers and always returns kind step-by-step worked solutions.
 */
export function evaluateMathAnswerLocally(
  params: EvaluateMathAnswerParams,
): LocalMathEvaluationResult {
  const expected = parseMathNumberOrFraction(params.expectedAnswer);
  const expectedDisplay = expected?.display ?? params.expectedAnswer.trim();
  const workedSteps =
    params.workedSteps && params.workedSteps.length > 0
      ? params.workedSteps
      : [`The chapter answer is ${expectedDisplay}.`];

  const parsed = parseMathNumberOrFraction(params.studentAnswer);

  // Unparseable or empty input -> gentle clarification, NEVER marked incorrect
  if (!parsed || !expected) {
    return {
      status: 'unclear',
      isCorrect: false,
      needsClarification: true,
      scoredBy: 'local',
      parsedDisplay: null,
      expectedDisplay,
      feedback:
        'Buddy could not hear a clear number or fraction yet. Try saying or typing a number like "5", "paanch", "3/4", or "teen bata chaar"!',
      workedSteps: [],
    };
  }

  if (areRationalsEqual(parsed, expected)) {
    // Check if the question specifically requires simplest form (e.g. 4/6 -> 2/3)
    if (params.requireSimplified && !parsed.isSimplified && expected.den > 1) {
      const rawDisplay = `${parsed.rawNum}/${parsed.rawDen}`;
      return {
        status: 'partially_correct',
        isCorrect: false,
        needsClarification: false,
        scoredBy: 'local',
        parsedDisplay: rawDisplay,
        expectedDisplay,
        feedback: `So close! ${rawDisplay} has the exact same value, and when we reduce it to simplest form we get ${expectedDisplay}. Let’s see the steps together!`,
        workedSteps,
      };
    }

    return {
      status: 'correct',
      isCorrect: true,
      needsClarification: false,
      scoredBy: 'local',
      parsedDisplay: parsed.display,
      expectedDisplay,
      feedback:
        params.celebrationNote ??
        `Shabash! ${expectedDisplay} is completely right!`,
      workedSteps,
    };
  }

  const studentShown =
    parsed.rawDen === 1 ? String(parsed.rawNum) : `${parsed.rawNum}/${parsed.rawDen}`;
  const kindIntro = params.gentleHint
    ? `${params.gentleHint} You answered ${studentShown}, and the answer is ${expectedDisplay}. Let’s walk through it step by step!`
    : `Good try! You answered ${studentShown}, and the answer is ${expectedDisplay}. Let’s solve it together step by step!`;

  return {
    status: 'incorrect',
    isCorrect: false,
    needsClarification: false,
    scoredBy: 'local',
    parsedDisplay: studentShown,
    expectedDisplay,
    feedback: kindIntro,
    workedSteps,
  };
}
