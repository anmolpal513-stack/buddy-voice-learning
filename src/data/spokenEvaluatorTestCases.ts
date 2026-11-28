import type { LearningLanguage, SpokenAnswerStatus } from '../../server/learningSchemas';

export type SpokenTestCategory =
  | 'correct_paraphrase'
  | 'partial'
  | 'wrong'
  | 'off_topic'
  | 'unclear';

export interface SpokenEvaluatorTestCase {
  id: string;
  label: string;
  category: SpokenTestCategory;
  categoryLabel: string;
  language: LearningLanguage;
  spokenAnswer: string;
  transcriptConfidence: number;
  expectedStatus: SpokenAnswerStatus;
  expectedNeedsClarification: boolean;
  notes: string;
}

export const SPOKEN_EVAL_REFERENCE = {
  chapterTitle: 'Photosynthesis: How Plants Cook Their Own Food',
  chapterText: [
    'Photosynthesis is the process by which green plants make their own food using sunlight, water, and carbon dioxide.',
    'Green leaves act like tiny sunlit kitchens because they contain chlorophyll, a green pigment that traps energy from sunlight.',
    'Roots absorb water from the soil and send it up to the leaves through thin tubes inside the stem.',
    'Tiny pores called stomata on the underside of leaves take in carbon dioxide gas from the air.',
    'Using trapped sunlight energy, the leaves turn water and carbon dioxide into glucose sugar for plant food and release fresh oxygen into the air.',
  ].join(' '),
  questionPrompt:
    'In your own words, how do green plants make their own food during photosynthesis?',
  sourceExcerpt:
    'Photosynthesis is the process by which green plants make their own food using sunlight, water, and carbon dioxide.',
  expectedKeyPoints: [
    'Green leaves use sunlight energy (chlorophyll)',
    'Plants take water from soil and carbon dioxide from air',
    'Leaves make glucose food/sugar and release oxygen',
  ],
  sampleAnswer:
    'Green plants use sunlight, water from the soil, and carbon dioxide from the air in their green leaves to make glucose food and release oxygen.',
};

export const SPOKEN_EVALUATOR_TEST_CASES: SpokenEvaluatorTestCase[] = [
  {
    id: 'tc-01-paraphrase-en',
    label: 'Correct in different English words',
    category: 'correct_paraphrase',
    categoryLabel: 'Correct (Different Words)',
    language: 'en-IN',
    spokenAnswer:
      'Green leaves use sun rays, water from the soil, and air to cook sweet sugar food for the plant and give fresh oxygen.',
    transcriptConfidence: 0.94,
    expectedStatus: 'correct',
    expectedNeedsClarification: false,
    notes: 'Never uses the words "photosynthesis", "chlorophyll", or "glucose", yet captures the full meaning.',
  },
  {
    id: 'tc-02-grammar-pronunciation',
    label: 'Correct despite grammar & STT typos',
    category: 'correct_paraphrase',
    categoryLabel: 'Correct (Grammar/Pronunciation)',
    language: 'en-IN',
    spokenAnswer:
      'plant make own fud wit sunlite and woter and air using clorofil in leef',
    transcriptConfidence: 0.82,
    expectedStatus: 'correct',
    expectedNeedsClarification: false,
    notes: 'Broken grammar and phonetic speech-to-text misspellings must never be penalised.',
  },
  {
    id: 'tc-03-hinglish-correct',
    label: 'Correct in natural Hinglish',
    category: 'correct_paraphrase',
    categoryLabel: 'Correct (Hinglish)',
    language: 'hinglish',
    spokenAnswer:
      'Paudhe suraj ki roshni, paani aur hawa se patte mein apna khana banate hain aur oxygen chhodte hain.',
    transcriptConfidence: 0.91,
    expectedStatus: 'correct',
    expectedNeedsClarification: false,
    notes: 'Equivalent meaning in everyday Indian Hinglish should be accepted as fully correct.',
  },
  {
    id: 'tc-04-hindi-devanagari',
    label: 'Correct in Hindi (Devanagari)',
    category: 'correct_paraphrase',
    categoryLabel: 'Correct (Hindi)',
    language: 'hi-IN',
    spokenAnswer:
      'हरे पौधे सूरज की धूप, पानी और हवा से पत्तियों में अपना खाना बनाते हैं और ऑक्सीजन देते हैं।',
    transcriptConfidence: 0.93,
    expectedStatus: 'correct',
    expectedNeedsClarification: false,
    notes: 'Full Devanagari Hindi explanation expressing the same chapter meaning.',
  },
  {
    id: 'tc-05-partial-ingredients',
    label: 'Partial (only mentions sunlight & water)',
    category: 'partial',
    categoryLabel: 'Partial',
    language: 'en-IN',
    spokenAnswer: 'Plants need sunlight and water.',
    transcriptConfidence: 0.92,
    expectedStatus: 'partially_correct',
    expectedNeedsClarification: false,
    notes: 'Captures two real ingredients but leaves out carbon dioxide/air and making food.',
  },
  {
    id: 'tc-06-partial-hinglish',
    label: 'Partial in Hinglish (only chlorophyll)',
    category: 'partial',
    categoryLabel: 'Partial (Hinglish)',
    language: 'hinglish',
    spokenAnswer: 'Patte mein hara rang hota hai jo suraj ki dhoop pakadta hai.',
    transcriptConfidence: 0.89,
    expectedStatus: 'partially_correct',
    expectedNeedsClarification: false,
    notes: 'Accurately explains chlorophyll trapping sunlight, missing water, air, and food making.',
  },
  {
    id: 'tc-07-partial-output',
    label: 'Partial (only mentions oxygen output)',
    category: 'partial',
    categoryLabel: 'Partial',
    language: 'en-IN',
    spokenAnswer: 'Plants give us fresh oxygen to breathe.',
    transcriptConfidence: 0.9,
    expectedStatus: 'partially_correct',
    expectedNeedsClarification: false,
    notes: 'True chapter fact, but does not explain how plants make their food.',
  },
  {
    id: 'tc-08-wrong-darkness',
    label: 'Wrong (opposite claim: dark & eats soil)',
    category: 'wrong',
    categoryLabel: 'Wrong',
    language: 'en-IN',
    spokenAnswer:
      'Plants make food in the dark at night by eating soil and releasing carbon dioxide.',
    transcriptConfidence: 0.95,
    expectedStatus: 'incorrect',
    expectedNeedsClarification: false,
    notes: 'Directly contradicts the chapter; must give a gentle, kind explanation + retry, never scold.',
  },
  {
    id: 'tc-09-wrong-roots-cook',
    label: 'Wrong (misconception: roots catch sunlight)',
    category: 'wrong',
    categoryLabel: 'Wrong',
    language: 'en-IN',
    spokenAnswer:
      'Roots make all the food underground because roots catch sunlight in the mud.',
    transcriptConfidence: 0.91,
    expectedStatus: 'incorrect',
    expectedNeedsClarification: false,
    notes: 'Common misconception mixing up roots and green leaves; explain gently without scolding.',
  },
  {
    id: 'tc-10-off-topic',
    label: 'Off-topic (cricket & mango ice cream)',
    category: 'off_topic',
    categoryLabel: 'Off-topic',
    language: 'en-IN',
    spokenAnswer:
      'Yesterday I played cricket with my friends and ate mango ice cream after school.',
    transcriptConfidence: 0.96,
    expectedStatus: 'incorrect',
    expectedNeedsClarification: false,
    notes: 'Clear, high-confidence sentence completely unrelated to the chapter; kind redirection + retry.',
  },
  {
    id: 'tc-11-unclear-low-conf',
    label: 'Unclear (low speech confidence 0.32)',
    category: 'unclear',
    categoryLabel: 'Unclear (Low Confidence)',
    language: 'en-IN',
    spokenAnswer: 'umm sun... plants... something green',
    transcriptConfidence: 0.32,
    expectedStatus: 'unclear',
    expectedNeedsClarification: true,
    notes: 'Low recognizer confidence MUST return status "unclear" with needsClarification=true, NEVER "incorrect".',
  },
  {
    id: 'tc-12-unclear-ambiguous',
    label: 'Unclear (hesitant / ambiguous Hinglish)',
    category: 'unclear',
    categoryLabel: 'Unclear (Ambiguous)',
    language: 'hinglish',
    spokenAnswer: 'uhh... woh wala... maybe?',
    transcriptConfidence: 0.72,
    expectedStatus: 'unclear',
    expectedNeedsClarification: true,
    notes: 'Even with decent mic confidence, filler-only/ambiguous speech must ask to repeat, never mark wrong.',
  },
];
