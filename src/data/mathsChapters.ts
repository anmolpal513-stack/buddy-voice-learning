import type { Chapter } from '../types/app';

export const FRACTIONS_CHAPTER: Chapter = {
  id: 'fractions-class-6',
  title: 'Fractions',
  subtitle: 'Sharing Parathas, Ribbon Pieces, and Equal Parts',
  subject: 'Maths',
  classLevel: 'Class 6',
  ageRange: 'Class 6 (Ages 11–12)',
  durationMinutes: 6,
  introSummary:
    'Learn how fractions describe equal parts of a whole, how to spot proper, improper, and equivalent fractions, and how to simplify or add like fractions step by step.',
  buddyIntroSpeech:
    'Namaste! Today we are exploring Class 6 Fractions with warm parathas, ribbons, and juicy mangoes. You can tap, type, or speak your number answers in English, Hindi, or Hinglish!',
  quickPrompts: [
    'What is a numerator and a denominator?',
    'How do I simplify a fraction?',
    'How do I add like fractions?',
  ],
  sourceText:
    'A fraction shows equal parts of a whole object or a group of objects. Imagine cutting one warm aloo paratha into 4 equal triangular slices. If you eat 3 of those slices, you have eaten 3/4 of the paratha. Every fraction has two numbers separated by a bar. The top number is called the numerator, and it counts the equal parts you choose. The bottom number is called the denominator, and it tells the total number of equal parts in one whole. Every part must be equal in size for a fraction to be fair. Fractions come in different forms. In a proper fraction such as 3/5, the numerator is smaller than the denominator, so its value is less than 1 whole. In an improper fraction such as 7/4, the numerator is greater than or equal to the denominator. Dividing 7 by 4 gives 1 whole and 3 quarters left over, written as the mixed fraction 1 3/4. Two fractions that look different but name the same amount are called equivalent fractions. For example, 1/2 and 2/4 give the exact same portion of a chocolate bar. You can build equivalent fractions by multiplying or dividing both numerator and denominator by the same non-zero number. Dividing both top and bottom by their highest common factor gives the simplest form, such as simplifying 6/8 to 3/4 by dividing by 2. Fractions with the same denominator are called like fractions. To add or subtract like fractions, keep the common denominator unchanged and add or subtract only the numerators, such as 2/7 + 3/7 = 5/7 and 7/8 - 2/8 = 5/8. You can also find a fraction of a collection, like 1/3 of 12 mangoes, by dividing 12 into 3 equal groups of 4.',
  concepts: [
    'Numerator and denominator',
    'Proper, improper, and mixed fractions',
    'Equivalent fractions',
    'Simplest form',
    'Adding and subtracting like fractions',
  ],
  conceptExplanations: [
    {
      concept: 'Numerator and denominator',
      explanation:
        'In a fraction like 3/4, the top number 3 is the numerator (parts picked) and the bottom number 4 is the denominator (total equal parts in one whole).',
    },
    {
      concept: 'Proper, improper, and mixed fractions',
      explanation:
        'Proper fractions like 3/5 are less than 1 whole, improper fractions like 7/4 are 1 or more, and mixed fractions like 1 3/4 combine a whole number with a proper fraction.',
    },
    {
      concept: 'Equivalent fractions',
      explanation:
        'Equivalent fractions look different but stand for the exact same quantity, like 1/2 and 2/4 of a chocolate bar, made by multiplying or dividing top and bottom by the same number.',
    },
    {
      concept: 'Simplest form',
      explanation:
        'A fraction is in its simplest form when only 1 divides both numerator and denominator; for example, dividing 6/8 by 2 gives 3/4.',
    },
    {
      concept: 'Adding and subtracting like fractions',
      explanation:
        'When denominators match, keep the bottom number the same and only add or subtract the numerators, such as 2/7 + 3/7 = 5/7 or 7/8 - 2/8 = 5/8.',
    },
  ],
  steps: [
    {
      id: 'equal-parts',
      stepNumber: 1,
      shortLabel: 'Equal Parts',
      title: 'Equal Parts, Numerator & Denominator',
      subtitle: 'Top counts chosen parts, bottom counts all equal parts',
      narration:
        'Imagine slicing one warm aloo paratha into 4 equal triangles for lunch. If you eat 3 of those equal slices, you ate 3/4 (three fourths) of the paratha. In 3/4, the top number 3 is the numerator and the bottom number 4 is the denominator.',
      analogy:
        'Remember D for Denominator = Downstairs (total equal slices), and N for Numerator = how many slices you take Now.',
      takeaway:
        'A fraction is Numerator / Denominator, where all parts of the whole must be equal in size.',
      expression: 'welcome',
      accent: 'sun',
    },
    {
      id: 'fraction-types',
      stepNumber: 2,
      shortLabel: 'Fraction Types',
      title: 'Proper, Improper & Mixed Fractions',
      subtitle: 'Less than one whole, or more than one whole',
      narration:
        'When the top number is smaller than the bottom number, like 3/5, it is a proper fraction. When the top number is greater than or equal to the bottom number, like 7/4, it is an improper fraction, which becomes the mixed fraction 1 3/4.',
      analogy:
        'If 5 half-rotis sit on a plate (5/2), pairing them up makes 2 full rotis plus 1 half left over: 2 1/2!',
      takeaway:
        'To turn an improper fraction into a mixed fraction, divide numerator by denominator: quotient is the whole number and remainder stays on top.',
      expression: 'listening',
      accent: 'sky',
    },
    {
      id: 'equivalent-simplest',
      stepNumber: 3,
      shortLabel: 'Simplest Form',
      title: 'Equivalent Fractions & Simplest Form',
      subtitle: 'Same amount of paratha, smaller neat numbers',
      narration:
        'Cut a chocolate bar into 2 halves and take 1 piece (1/2), or cut it into 4 quarters and take 2 pieces (2/4)—both give the exact same amount! Dividing numerator and denominator by their highest common factor gives the simplest form, like turning 6/8 into 3/4.',
      analogy:
        'Two 5-rupee coins and one 10-rupee coin look different, yet buy the exact same snack—equivalent fractions work the same way.',
      takeaway:
        'To write a fraction in simplest form, divide both top and bottom by their highest common factor until only 1 divides both.',
      expression: 'thinking',
      accent: 'violet',
    },
    {
      id: 'like-fraction-ops',
      stepNumber: 4,
      shortLabel: 'Add & Subtract',
      title: 'Adding & Subtracting Like Fractions',
      subtitle: 'Same denominator means just work on the top numbers',
      narration:
        'Fractions with the same denominator are called like fractions, such as 2/7 and 3/7. Keep the denominator 7 unchanged and add the numerators (2 + 3 = 5) to get 5/7. For 7/8 minus 2/8, subtract 7 - 2 = 5 to get 5/8.',
      analogy:
        '2 mangoes plus 3 mangoes equals 5 mangoes—so 2 sevenths plus 3 sevenths equals 5 sevenths (5/7), never 5 fourteenths!',
      takeaway:
        'For like fractions, add or subtract only the numerators and keep the common denominator the same.',
      expression: 'celebrating',
      accent: 'leaf',
    },
  ],
  quiz: [
    {
      id: 'fr-q1',
      prompt:
        'An aloo paratha is cut into 4 equal slices and you eat 3 slices. What fraction of the paratha did you eat?',
      options: ['3/4', '1/4', '4/3'],
      correctIndex: 0,
      numericAnswer: '3/4',
      celebrationNote:
        'Shabash! 3 chosen slices out of 4 equal slices makes 3/4 (teen bata chaar).',
      gentleHint:
        'Put the slices eaten on top (numerator) and total equal slices on the bottom (denominator).',
      difficulty: 'easy',
      sourceExcerpt:
        'Imagine cutting one warm aloo paratha into 4 equal triangular slices. If you eat 3 of those slices, you have eaten 3/4 of the paratha.',
      workedSteps: [
        'Count the total equal slices in the whole paratha: 4 (denominator).',
        'Count the slices you ate: 3 (numerator).',
        'Write numerator over denominator: 3/4.',
      ],
    },
    {
      id: 'fr-q2',
      prompt: 'In the fraction 5/8, what number is the numerator?',
      options: ['8', '5', '13'],
      correctIndex: 1,
      numericAnswer: '5',
      celebrationNote:
        'Spot on! 5 (paanch) is on top, so 5 is the numerator.',
      gentleHint:
        'Remember: the numerator sits on top of the fraction bar and counts the parts picked.',
      difficulty: 'easy',
      sourceExcerpt:
        'The top number is called the numerator, and it counts the equal parts you choose.',
      workedSteps: [
        'Look at the fraction 5/8.',
        'The top number is always the numerator, and the bottom number (8) is the denominator.',
        'So the numerator is 5.',
      ],
    },
    {
      id: 'fr-q3',
      prompt: 'What is 1/5 + 2/5?',
      options: ['3/10', '2/5', '3/5'],
      correctIndex: 2,
      numericAnswer: '3/5',
      celebrationNote:
        'Awesome! Both fractions have 5 at the bottom, so 1 + 2 = 3 gives 3/5.',
      gentleHint:
        'These are like fractions! Keep the bottom number 5 the same and add only the top numbers.',
      difficulty: 'easy',
      sourceExcerpt:
        'To add or subtract like fractions, keep the common denominator unchanged and add or subtract only the numerators.',
      workedSteps: [
        'Notice both fractions have the same denominator: 5.',
        'Add only the numerators: 1 + 2 = 3.',
        'Keep the denominator 5 unchanged to get 3/5.',
      ],
    },
    {
      id: 'fr-q4',
      prompt: 'In the fraction 7/9, what number is the denominator?',
      options: ['7', '9', '2'],
      correctIndex: 1,
      numericAnswer: '9',
      celebrationNote:
        'Great! 9 sits at the bottom and tells the total equal parts in one whole.',
      gentleHint:
        'Remember D for Denominator = Downstairs (the bottom number).',
      difficulty: 'easy',
      sourceExcerpt:
        'The bottom number is called the denominator, and it tells the total number of equal parts in one whole.',
      workedSteps: [
        'Look at the fraction 7/9.',
        'The bottom number is the denominator.',
        'So the denominator is 9.',
      ],
    },
    {
      id: 'fr-q5',
      prompt: 'Write the fraction 6/8 in its simplest form.',
      options: ['2/4', '3/4', '3/8'],
      correctIndex: 1,
      numericAnswer: '3/4',
      requireSimplified: true,
      celebrationNote:
        'Brilliant! Dividing both 6 and 8 by 2 gives the simplest form: 3/4.',
      gentleHint:
        'Find the biggest number that divides both 6 and 8 evenly, then divide both top and bottom by it.',
      difficulty: 'medium',
      sourceExcerpt:
        'Dividing both top and bottom by their highest common factor gives the simplest form, such as simplifying 6/8 to 3/4 by dividing by 2.',
      workedSteps: [
        'Find the highest common factor (HCF) of 6 and 8, which is 2.',
        'Divide the numerator by 2: 6 ÷ 2 = 3.',
        'Divide the denominator by 2: 8 ÷ 2 = 4.',
        'The simplest form is 3/4.',
      ],
    },
    {
      id: 'fr-q6',
      prompt: 'What is 7/8 − 2/8?',
      options: ['5/8', '5/0', '9/8'],
      correctIndex: 0,
      numericAnswer: '5/8',
      celebrationNote:
        'Well done! Subtracting 7 − 2 = 5 while keeping denominator 8 gives 5/8.',
      gentleHint:
        'Keep the matching denominator 8 unchanged and subtract the top numbers: 7 minus 2.',
      difficulty: 'medium',
      sourceExcerpt:
        'To add or subtract like fractions, keep the common denominator unchanged and add or subtract only the numerators, such as 2/7 + 3/7 = 5/7 and 7/8 - 2/8 = 5/8.',
      workedSteps: [
        'Both fractions share the same denominator: 8.',
        'Subtract the numerators: 7 − 2 = 5.',
        'Keep 8 as the denominator, giving 5/8.',
      ],
    },
    {
      id: 'fr-q7',
      prompt: 'Find the missing top number to make an equivalent fraction: 2/3 = ?/9',
      options: ['4', '3', '6'],
      correctIndex: 2,
      numericAnswer: '6',
      celebrationNote:
        'Super! Since 3 × 3 = 9 at the bottom, multiplying 2 × 3 at the top gives 6.',
      gentleHint:
        'Look at the bottom numbers: 3 was multiplied by 3 to reach 9. Multiply the top number 2 by the same 3!',
      difficulty: 'medium',
      sourceExcerpt:
        'You can build equivalent fractions by multiplying or dividing both numerator and denominator by the same non-zero number.',
      workedSteps: [
        'Compare denominators: 3 × 3 = 9, so the bottom was multiplied by 3.',
        'Multiply the numerator by 3 as well: 2 × 3 = 6.',
        'So 2/3 = 6/9, and the missing number is 6.',
      ],
    },
    {
      id: 'fr-q8',
      prompt: 'A basket has 12 juicy mangoes. What is 1/3 of 12 mangoes?',
      options: ['3', '4', '6'],
      correctIndex: 1,
      numericAnswer: '4',
      celebrationNote:
        'Yum and exact! Splitting 12 mangoes into 3 equal groups gives 4 mangoes in each group.',
      gentleHint:
        'To find 1/3 of 12, share all 12 mangoes into 3 equal groups (divide 12 by 3).',
      difficulty: 'medium',
      sourceExcerpt:
        'You can also find a fraction of a collection, like 1/3 of 12 mangoes, by dividing 12 into 3 equal groups of 4.',
      workedSteps: [
        'Finding 1/3 of 12 means splitting 12 into 3 equal groups.',
        'Divide 12 by 3: 12 ÷ 3 = 4.',
        'Take 1 group: 1 × 4 = 4 mangoes.',
      ],
    },
    {
      id: 'fr-q9',
      prompt: 'Add 2/6 + 2/6 and write the sum in its simplest form.',
      options: ['4/12', '1/3', '2/3'],
      correctIndex: 2,
      numericAnswer: '2/3',
      requireSimplified: true,
      celebrationNote:
        'Fantastic two-step thinking! 2/6 + 2/6 = 4/6, and dividing top and bottom by 2 gives 2/3.',
      gentleHint:
        'First add the top numbers (2 + 2 = 4 over 6), then divide both 4 and 6 by 2 to simplify.',
      difficulty: 'challenge',
      sourceExcerpt:
        'Dividing both top and bottom by their highest common factor gives the simplest form.',
      workedSteps: [
        'Add the like fractions first: 2/6 + 2/6 = (2 + 2)/6 = 4/6.',
        'Find the HCF of 4 and 6, which is 2.',
        'Divide top and bottom by 2: (4 ÷ 2)/(6 ÷ 2) = 2/3.',
      ],
    },
    {
      id: 'fr-q10',
      prompt:
        'Convert the improper fraction 9/4 into a mixed fraction. How many whole parathas do you get (just the whole number)?',
      options: ['2', '3', '1'],
      correctIndex: 0,
      numericAnswer: '2',
      celebrationNote:
        'Spot on! 9 ÷ 4 gives 2 full parathas with 1 slice left over (2 1/4).',
      gentleHint:
        'Divide 9 by 4 to see how many full groups of 4 fit inside 9.',
      difficulty: 'challenge',
      sourceExcerpt:
        'Dividing 7 by 4 gives 1 whole and 3 quarters left over, written as the mixed fraction 1 3/4.',
      workedSteps: [
        'Divide the numerator (9) by the denominator (4).',
        '4 goes into 9 two full times (4 × 2 = 8), with remainder 1.',
        'So 9/4 = 2 1/4, giving 2 whole parathas.',
      ],
    },
  ],
  trueFalseStatements: [
    {
      id: 'fr-tf-1',
      statement: 'In the fraction 3/4, the bottom number 4 is called the denominator.',
      isTrue: true,
      explanation: 'Correct! The denominator sits below the bar and tells how many equal parts make one whole.',
      sourceExcerpt: 'The bottom number is called the denominator, and it tells the total number of equal parts in one whole.',
      concept: 'Numerator and denominator',
      difficulty: 'easy',
    },
    {
      id: 'fr-tf-2',
      statement: '1/2 and 2/4 are equivalent fractions because they represent the exact same amount.',
      isTrue: true,
      explanation: 'True! Multiplying both 1 and 2 by 2 turns 1/2 into 2/4 without changing the amount.',
      sourceExcerpt: 'For example, 1/2 and 2/4 give the exact same portion of a chocolate bar.',
      concept: 'Equivalent fractions',
      difficulty: 'easy',
    },
    {
      id: 'fr-tf-3',
      statement: 'To add 2/7 and 3/7, we add the bottom numbers too and get 5/14.',
      isTrue: false,
      explanation: 'False! For like fractions we keep the denominator unchanged, so 2/7 + 3/7 = 5/7.',
      sourceExcerpt: 'To add or subtract like fractions, keep the common denominator unchanged and add or subtract only the numerators, such as 2/7 + 3/7 = 5/7.',
      concept: 'Adding and subtracting like fractions',
      difficulty: 'easy',
    },
    {
      id: 'fr-tf-4',
      statement: 'A proper fraction like 3/5 always has a value smaller than 1 whole.',
      isTrue: true,
      explanation: 'True! Because its numerator is smaller than its denominator, a proper fraction is less than 1.',
      sourceExcerpt: 'In a proper fraction such as 3/5, the numerator is smaller than the denominator, so its value is less than 1 whole.',
      concept: 'Proper, improper, and mixed fractions',
      difficulty: 'medium',
    },
    {
      id: 'fr-tf-5',
      statement: 'The fraction 6/8 is already in its simplest form.',
      isTrue: false,
      explanation: 'False! Both 6 and 8 can be divided by 2, so the simplest form of 6/8 is 3/4.',
      sourceExcerpt: 'Dividing both top and bottom by their highest common factor gives the simplest form, such as simplifying 6/8 to 3/4 by dividing by 2.',
      concept: 'Simplest form',
      difficulty: 'medium',
    },
    {
      id: 'fr-tf-6',
      statement: 'A fraction still works even if the slices of a paratha are cut in unequal sizes.',
      isTrue: false,
      explanation: 'False! Every part of the whole must be equal in size for a fraction to be fair.',
      sourceExcerpt: 'Every part must be equal in size for a fraction to be fair.',
      concept: 'Numerator and denominator',
      difficulty: 'challenge',
    },
  ],
  faqs: [
    {
      question: 'What is a numerator and a denominator?',
      answer:
        'The numerator is the top number showing how many equal parts you picked, and the denominator is the bottom number showing total equal parts in one whole.',
      concept: 'Numerator and denominator',
    },
    {
      question: 'What is the difference between a proper and an improper fraction?',
      answer:
        'A proper fraction has a top number smaller than the bottom number (like 3/5), while an improper fraction has a top number greater than or equal to the bottom (like 7/4).',
      concept: 'Proper, improper, and mixed fractions',
    },
    {
      question: 'Why are 1/2 and 2/4 called equivalent fractions?',
      answer:
        'They are called equivalent fractions because they look different but name the exact same share of a whole.',
      concept: 'Equivalent fractions',
    },
    {
      question: 'How do you write a fraction in simplest form?',
      answer:
        'Divide both the numerator and denominator by their highest common factor until only 1 divides both numbers—for example, 6/8 becomes 3/4.',
      concept: 'Simplest form',
    },
    {
      question: 'How do you add or subtract like fractions?',
      answer:
        'Keep the common denominator the same and only add or subtract the top numbers, such as 2/7 + 3/7 = 5/7.',
      concept: 'Adding and subtracting like fractions',
    },
  ],
};

export const PERCENTAGE_CHAPTER: Chapter = {
  id: 'percentage',
  title: 'Percentage',
  subtitle: 'Marks, Cricket Runs, and Parts Out of 100',
  subject: 'Maths',
  classLevel: 'Class 7',
  ageRange: 'Class 7 (Ages 12–13)',
  durationMinutes: 6,
  introSummary:
    'Discover how percentages compare any score, discount, or amount out of 100, and practice switching smoothly between fractions, decimals, and percentages.',
  buddyIntroSpeech:
    'Namaste! Ever seen 20% off at a bookstore or 85% on a report card? Percent simply means out of 100—let us master Percentage step by step!',
  quickPrompts: [
    'What does percent mean?',
    'How do I change a fraction into a percentage?',
    'How do I calculate a shop discount?',
  ],
  sourceText:
    'The word percent comes from a phrase meaning out of every hundred, and we write it using the symbol %. When a student scores 80% in a science test, it means 80 marks out of every 100 marks. Because a percentage always uses 100 as its base, it makes comparing two different tests or prices very easy. You can switch smoothly between fractions, decimals, and percentages. To turn a percentage into a fraction, write the number over 100 and simplify. For example, 25% equals 25/100, which simplifies to 1/4, and 50% equals 1/2. To turn any fraction into a percentage, multiply the fraction by 100 and add the % sign. So 3/4 becomes 3/4 multiplied by 100, which equals 75%. Turning a decimal into a percentage is just as quick: multiply by 100 by shifting the decimal point two places to the right. That turns 0.6 into 60% and 0.45 into 45%. In everyday Indian life, we often need to find a percentage of a quantity. To find 10% of 200 rupees, write 10/100 times 200, which equals 20 rupees. Percentages also help us calculate shop discounts, mark scores, and percentage increase or decrease. Suppose a cricket bat marked at 500 rupees has a 20% festival discount. Since 20% of 500 is 100 rupees, you subtract 100 from 500 and pay 400 rupees. If a test has 50 marks and you score 40 marks, your percentage is (40/50) times 100, which equals 80%. Knowing percentages helps you compare deals, track progress, and solve real-world problems with confidence.',
  concepts: [
    'Meaning of percent (out of 100)',
    'Converting fractions to percentages',
    'Converting decimals and percentages',
    'Finding percentage of a quantity',
    'Discounts and percentage scores',
  ],
  conceptExplanations: [
    {
      concept: 'Meaning of percent (out of 100)',
      explanation:
        'Percent (%) simply means per hundred or out of 100—so 80% means 80 parts out of 100 equal parts, making comparisons quick and fair.',
    },
    {
      concept: 'Converting fractions to percentages',
      explanation:
        'Multiply any fraction by 100 and add the % sign—for example, 3/4 × 100 = 75%, and 1/5 × 100 = 20%.',
    },
    {
      concept: 'Converting decimals and percentages',
      explanation:
        'Multiply a decimal by 100 (move the decimal point two places right) to get a percentage, like 0.6 = 60%, or divide a percentage by 100 to get a decimal.',
    },
    {
      concept: 'Finding percentage of a quantity',
      explanation:
        'To find X% of a number, multiply (X/100) by that number—for example, 10% of 200 rupees is (10/100) × 200 = 20 rupees.',
    },
    {
      concept: 'Discounts and percentage scores',
      explanation:
        'For a discount, find the discount rupees and subtract from the marked price; for a test score, divide marks scored by total marks and multiply by 100.',
    },
  ],
  steps: [
    {
      id: 'pct-meaning',
      stepNumber: 1,
      shortLabel: 'Out of 100',
      title: 'Percent Means Out of 100',
      subtitle: 'One shared ruler for fair comparisons',
      narration:
        'Percent (%) means out of every 100. If you fill 50 squares on a 100-square notebook grid, that is 50%. Putting every score out of 100 makes it simple to compare a 20-mark quiz with a 50-mark exam.',
      analogy:
        'Think of 1 rupee = 100 paise: 25 paise is literally 25% of 1 rupee!',
      takeaway: 'A percentage is a fraction whose denominator is always 100.',
      expression: 'welcome',
      accent: 'sun',
    },
    {
      id: 'pct-convert',
      stepNumber: 2,
      shortLabel: 'Conversions',
      title: 'Fractions, Decimals, and Percentages',
      subtitle: 'Three outfits for the exact same value',
      narration:
        'To turn a fraction into a percentage, multiply by 100: 3/4 × 100 = 75%. To turn a decimal into a percentage, shift the decimal point two places right: 0.45 becomes 45%. Going back to a fraction just means putting the number over 100 and simplifying.',
      analogy:
        'Half a pizza can wear three outfits—1/2, 0.5, or 50%—and it is always the exact same half!',
      takeaway: 'Multiply by 100 to make a percentage; divide by 100 to turn a percentage back into a fraction or decimal.',
      expression: 'listening',
      accent: 'sky',
    },
    {
      id: 'pct-of-quantity',
      stepNumber: 3,
      shortLabel: 'Part of Total',
      title: 'Finding a Percentage of Any Number',
      subtitle: 'Quick mental maths with 10%, 25%, and 50%',
      narration:
        'To find 10% of 200 rupees, write (10/100) × 200 = 20 rupees. Once you know 10% of a number (just divide by 10!), you can double it for 20% or halve it for 5% in seconds.',
      analogy:
        'Finding 10% is like dropping one zero from the end of 200 to get 20!',
      takeaway: 'X% of a quantity equals (X ÷ 100) multiplied by that quantity.',
      expression: 'thinking',
      accent: 'violet',
    },
    {
      id: 'pct-discounts',
      stepNumber: 4,
      shortLabel: 'Discounts & Scores',
      title: 'Shop Discounts and Exam Scores',
      subtitle: 'Using percentages in real life',
      narration:
        'At a Diwali sale, a ₹500 cricket bat has 20% off. First find the discount: 20% of 500 = ₹100. Then subtract ₹100 from ₹500 to pay ₹400. For marks, scoring 40 out of 50 means (40/50) × 100 = 80%.',
      analogy:
        'Discount is money taken off the price tag—find the discount first, then subtract it!',
      takeaway: 'Sale price = Marked price minus discount; exam percentage = (marks scored ÷ total marks) × 100.',
      expression: 'celebrating',
      accent: 'leaf',
    },
  ],
  quiz: [
    {
      id: 'pct-q1',
      prompt: 'Convert the fraction 1/2 into a percentage.',
      options: ['25%', '50%', '75%'],
      correctIndex: 1,
      numericAnswer: '50',
      celebrationNote: 'Spot on! 1/2 × 100 equals 50%.',
      gentleHint: 'Multiply 1/2 by 100—what is half of 100?',
      difficulty: 'easy',
      sourceExcerpt:
        'For example, 25% equals 25/100, which simplifies to 1/4, and 50% equals 1/2.',
      workedSteps: [
        'To convert a fraction to a percentage, multiply by 100.',
        '1/2 × 100 = 100 ÷ 2 = 50.',
        'So 1/2 equals 50%.',
      ],
    },
    {
      id: 'pct-q2',
      prompt: 'Convert the decimal 0.6 into a percentage.',
      options: ['6%', '60%', '600%'],
      correctIndex: 1,
      numericAnswer: '60',
      celebrationNote: 'Shabash! Moving the decimal point two places right turns 0.6 into 60%.',
      gentleHint: 'Multiply 0.6 by 100 by shifting the decimal point two places to the right.',
      difficulty: 'easy',
      sourceExcerpt:
        'That turns 0.6 into 60% and 0.45 into 45%.',
      workedSteps: [
        'Multiply the decimal by 100: 0.6 × 100.',
        'Shift the decimal point two places to the right: 0.60 → 60.',
        'So 0.6 equals 60%.',
      ],
    },
    {
      id: 'pct-q3',
      prompt: 'Write 25% as a fraction in its simplest form.',
      options: ['1/4', '1/5', '2/5'],
      correctIndex: 0,
      numericAnswer: '1/4',
      requireSimplified: true,
      celebrationNote: 'Brilliant! 25/100 divides cleanly by 25 to give 1/4.',
      gentleHint: 'Write 25 over 100, then divide both top and bottom by 25.',
      difficulty: 'easy',
      sourceExcerpt:
        'For example, 25% equals 25/100, which simplifies to 1/4.',
      workedSteps: [
        'Write 25% as a fraction over 100: 25/100.',
        'Divide numerator and denominator by 25: (25 ÷ 25)/(100 ÷ 25) = 1/4.',
      ],
    },
    {
      id: 'pct-q4',
      prompt: 'What is 10% of 200 rupees?',
      options: ['10', '20', '40'],
      correctIndex: 1,
      numericAnswer: '20',
      celebrationNote: 'Awesome! 10% of 200 is (10/100) × 200 = 20 rupees.',
      gentleHint: 'Finding 10% of a number is the same as dividing that number by 10.',
      difficulty: 'easy',
      sourceExcerpt:
        'To find 10% of 200 rupees, write 10/100 times 200, which equals 20 rupees.',
      workedSteps: [
        'Write 10% as 10/100.',
        'Multiply by 200: (10/100) × 200 = 10 × 2 = 20.',
        'So 10% of 200 rupees is 20 rupees.',
      ],
    },
    {
      id: 'pct-q5',
      prompt: 'Convert the fraction 3/4 into a percentage.',
      options: ['70%', '75%', '80%'],
      correctIndex: 1,
      numericAnswer: '75',
      celebrationNote: 'Super! 3/4 × 100 = 3 × 25 = 75%.',
      gentleHint: 'Multiply 3/4 by 100—remember 1/4 is 25%, so 3 quarters is 3 × 25%.',
      difficulty: 'medium',
      sourceExcerpt:
        'So 3/4 becomes 3/4 multiplied by 100, which equals 75%.',
      workedSteps: [
        'Multiply 3/4 by 100: (3 × 100) ÷ 4.',
        '300 ÷ 4 = 75.',
        'So 3/4 equals 75%.',
      ],
    },
    {
      id: 'pct-q6',
      prompt: 'Convert 45% into a decimal.',
      options: ['4.5', '0.45', '0.045'],
      correctIndex: 1,
      numericAnswer: '0.45',
      celebrationNote: 'Spot on! Dividing 45 by 100 shifts the decimal point two places left to 0.45.',
      gentleHint: 'Divide 45 by 100 (move the decimal point two steps to the left).',
      difficulty: 'medium',
      sourceExcerpt:
        'That turns 0.6 into 60% and 0.45 into 45%.',
      workedSteps: [
        'Write 45% as 45/100.',
        'Divide 45 by 100 by moving the decimal point two places left: 0.45.',
      ],
    },
    {
      id: 'pct-q7',
      prompt: 'What is 25% of 80 chocolates?',
      options: ['15', '20', '25'],
      correctIndex: 1,
      numericAnswer: '20',
      celebrationNote: 'Yum and right! 25% is 1/4, and 1/4 of 80 is 20 chocolates.',
      gentleHint: 'Remember 25% = 1/4, so divide 80 by 4.',
      difficulty: 'medium',
      sourceExcerpt:
        'For example, 25% equals 25/100, which simplifies to 1/4.',
      workedSteps: [
        'Convert 25% to a fraction: 25/100 = 1/4.',
        'Multiply 1/4 × 80 = 80 ÷ 4 = 20.',
        'So 25% of 80 chocolates is 20.',
      ],
    },
    {
      id: 'pct-q8',
      prompt: 'Riya scored 40 marks out of 50 in her Maths quiz. What is her percentage?',
      options: ['75%', '80%', '90%'],
      correctIndex: 1,
      numericAnswer: '80',
      celebrationNote: 'Great job! (40 ÷ 50) × 100 = 80%.',
      gentleHint: 'Divide 40 by 50 and multiply by 100 (since 50 × 2 = 100, just double 40!).',
      difficulty: 'medium',
      sourceExcerpt:
        'If a test has 50 marks and you score 40 marks, your percentage is (40/50) times 100, which equals 80%.',
      workedSteps: [
        'Write the score as a fraction: 40/50.',
        'Multiply by 100: (40/50) × 100 = 40 × 2 = 80.',
        'Riya scored 80%.',
      ],
    },
    {
      id: 'pct-q9',
      prompt:
        'A cricket bat marked at ₹500 has a 20% festival discount. How many rupees do you pay after the discount?',
      options: ['400', '420', '480'],
      correctIndex: 0,
      numericAnswer: '400',
      celebrationNote: 'Champion shopper! 20% of ₹500 is ₹100 off, so ₹500 − ₹100 = ₹400.',
      gentleHint: 'First find 20% of 500 (= 100), then subtract that discount from 500.',
      difficulty: 'challenge',
      sourceExcerpt:
        'Since 20% of 500 is 100 rupees, you subtract 100 from 500 and pay 400 rupees.',
      workedSteps: [
        'Find the discount: 20% of 500 = (20/100) × 500 = 100 rupees.',
        'Subtract the discount from the marked price: 500 − 100 = 400 rupees.',
        'You pay ₹400.',
      ],
    },
    {
      id: 'pct-q10',
      prompt:
        'A school library had 200 storybooks and added 15% more books this term. How many storybooks does it have now?',
      options: ['215', '230', '240'],
      correctIndex: 1,
      numericAnswer: '230',
      celebrationNote: 'Super! 15% of 200 is 30 new books, and 200 + 30 = 230 storybooks.',
      gentleHint: 'First find 15% of 200 (= 30), then add 30 to the starting 200 books.',
      difficulty: 'challenge',
      sourceExcerpt:
        'Percentages also help us calculate shop discounts, mark scores, and percentage increase or decrease.',
      workedSteps: [
        'Find 15% of 200: (15/100) × 200 = 15 × 2 = 30 new books.',
        'Add the increase to the original count: 200 + 30 = 230 books.',
      ],
    },
  ],
  trueFalseStatements: [
    {
      id: 'pct-tf-1',
      statement: 'The word percent means out of every 100.',
      isTrue: true,
      explanation: 'True! Percent always compares a quantity against a base of 100.',
      sourceExcerpt: 'The word percent comes from a phrase meaning out of every hundred, and we write it using the symbol %.',
      concept: 'Meaning of percent (out of 100)',
      difficulty: 'easy',
    },
    {
      id: 'pct-tf-2',
      statement: '25% written as a simplest fraction is 1/4.',
      isTrue: true,
      explanation: 'True! 25/100 divides by 25 to give 1/4.',
      sourceExcerpt: 'For example, 25% equals 25/100, which simplifies to 1/4.',
      concept: 'Converting fractions to percentages',
      difficulty: 'easy',
    },
    {
      id: 'pct-tf-3',
      statement: 'The decimal 0.6 is equal to 6%.',
      isTrue: false,
      explanation: 'False! Multiplying 0.6 by 100 shifts the decimal point two places right, giving 60%, not 6%.',
      sourceExcerpt: 'That turns 0.6 into 60% and 0.45 into 45%.',
      concept: 'Converting decimals and percentages',
      difficulty: 'easy',
    },
    {
      id: 'pct-tf-4',
      statement: '10% of 200 rupees is 20 rupees.',
      isTrue: true,
      explanation: 'True! (10/100) × 200 = 20 rupees.',
      sourceExcerpt: 'To find 10% of 200 rupees, write 10/100 times 200, which equals 20 rupees.',
      concept: 'Finding percentage of a quantity',
      difficulty: 'medium',
    },
    {
      id: 'pct-tf-5',
      statement: 'To turn a fraction into a percentage, you divide the fraction by 100.',
      isTrue: false,
      explanation: 'False! To turn a fraction into a percentage, you multiply the fraction by 100.',
      sourceExcerpt: 'To turn any fraction into a percentage, multiply the fraction by 100 and add the % sign.',
      concept: 'Converting fractions to percentages',
      difficulty: 'medium',
    },
    {
      id: 'pct-tf-6',
      statement: 'A 20% discount on a ₹500 bat means you pay only ₹100.',
      isTrue: false,
      explanation: 'False! ₹100 is the discount amount you subtract; the final price you pay is ₹500 − ₹100 = ₹400.',
      sourceExcerpt: 'Since 20% of 500 is 100 rupees, you subtract 100 from 500 and pay 400 rupees.',
      concept: 'Discounts and percentage scores',
      difficulty: 'challenge',
    },
  ],
  faqs: [
    {
      question: 'What does percent mean?',
      answer:
        'Percent means out of every 100, written with the % sign. For example, 80% means 80 out of 100.',
      concept: 'Meaning of percent (out of 100)',
    },
    {
      question: 'How do I convert a fraction to a percentage?',
      answer:
        'Multiply the fraction by 100 and put the % symbol at the end—for example, 3/4 × 100 = 75%.',
      concept: 'Converting fractions to percentages',
    },
    {
      question: 'How do I change a decimal into a percentage?',
      answer:
        'Multiply the decimal by 100 by moving the decimal point two places to the right, so 0.45 becomes 45% and 0.6 becomes 60%.',
      concept: 'Converting decimals and percentages',
    },
    {
      question: 'How do I find a percentage of a number?',
      answer:
        'Write the percentage over 100 and multiply by the number—for example, 10% of 200 is (10/100) × 200 = 20.',
      concept: 'Finding percentage of a quantity',
    },
    {
      question: 'Why do we subtract the discount from the marked price?',
      answer:
        'A discount is the money saved on a sale, so subtracting it from the marked price tells you the final price to pay.',
      concept: 'Discounts and percentage scores',
    },
  ],
};

export const BASIC_GEOMETRY_CHAPTER: Chapter = {
  id: 'basic-geometry',
  title: 'Basic Geometry',
  subtitle: 'Points, Lines, Angles, and Everyday Shapes',
  subject: 'Maths',
  classLevel: 'Class 6',
  ageRange: 'Class 6 (Ages 11–12)',
  durationMinutes: 6,
  introSummary:
    'Spot points, line segments, rays, angles, triangles, and perimeters all around your classroom, kite, and rangoli patterns.',
  buddyIntroSpeech:
    'Namaste! Look at a chalkboard corner, a kite, or a carrom board—geometry is hiding everywhere around us. Let us explore points, angles, and shapes together!',
  quickPrompts: [
    'What is the difference between a line and a line segment?',
    'What is a right angle?',
    'How do I find the perimeter of a rectangle?',
  ],
  sourceText:
    'Geometry is the branch of mathematics that studies points, lines, angles, and shapes all around us. A point marks an exact position with a tiny dot, like the tip of a sharp pencil, and has no length or width. Joining two points with a ruler makes a line segment, which has two fixed endpoints and a measurable length. A line extends endlessly in both directions with arrows on both ends, while a ray starts at one fixed point and goes on forever in one direction, just like a beam from a torch. When two rays meet at a shared corner called a vertex, they form an angle measured in degrees using a protractor. A right angle measures exactly 90 degrees, like the corner of a notebook or blackboard. An acute angle is smaller than 90 degrees, an obtuse angle is greater than 90 degrees and less than 180 degrees, and a straight angle measures exactly 180 degrees. Closed flat shapes made of straight line segments are called polygons. A triangle has 3 sides, 3 vertices, and its three interior angles always add up to 180 degrees. A quadrilateral has 4 sides, including rectangles and squares whose four corners are all 90-degree right angles. A pentagon has 5 sides and a hexagon has 6 sides. The perimeter of a polygon is the total distance around its boundary, found by adding all its side lengths. For a square of side 5 cm, the perimeter is 4 times 5, which equals 20 cm. For a rectangle of length 6 cm and breadth 4 cm, the perimeter is 2 times (6 + 4), which equals 20 cm.',
  concepts: [
    'Points, lines, line segments, and rays',
    'Types of angles',
    'Triangles and angle sum',
    'Quadrilaterals and polygons',
    'Perimeter of flat shapes',
  ],
  conceptExplanations: [
    {
      concept: 'Points, lines, line segments, and rays',
      explanation:
        'A point marks an exact dot, a line segment has 2 fixed endpoints, a ray starts at 1 point like a torch beam, and a line goes on endlessly in both directions.',
    },
    {
      concept: 'Types of angles',
      explanation:
        'Angles are measured in degrees: acute angles are less than 90°, right angles are exactly 90°, obtuse angles are between 90° and 180°, and straight angles are 180°.',
    },
    {
      concept: 'Triangles and angle sum',
      explanation:
        'A triangle is a 3-sided polygon with 3 vertices, and its three inside angles always add up to exactly 180 degrees.',
    },
    {
      concept: 'Quadrilaterals and polygons',
      explanation:
        'Polygons are closed shapes made of straight segments—quadrilaterals have 4 sides (like squares and rectangles), pentagons have 5, and hexagons have 6.',
    },
    {
      concept: 'Perimeter of flat shapes',
      explanation:
        'Perimeter is the total boundary length around a shape: 4 × side for a square, and 2 × (length + breadth) for a rectangle.',
    },
  ],
  steps: [
    {
      id: 'geo-lines',
      stepNumber: 1,
      shortLabel: 'Points & Lines',
      title: 'Points, Line Segments, Rays, and Lines',
      subtitle: 'The building blocks of every drawing',
      narration:
        'A tiny pencil dot is a point. A ruler edge between two dots is a line segment with 2 fixed endpoints. A torchlight beam starting at the bulb and shining forward is a ray with 1 endpoint, while a line stretches endlessly both ways.',
      analogy:
        'A cricket pitch between the two wickets is a line segment, whereas a sunbeam shooting out from the Sun is a ray!',
      takeaway: 'Line segments have 2 endpoints, rays have 1 endpoint, and lines have 0 endpoints.',
      expression: 'welcome',
      accent: 'sun',
    },
    {
      id: 'geo-angles',
      stepNumber: 2,
      shortLabel: 'Angles',
      title: 'Measuring Angles in Degrees',
      subtitle: 'Acute, right, obtuse, and straight angles',
      narration:
        'When two rays meet at a corner called a vertex, they create an angle measured in degrees (°). A notebook corner is a 90° right angle. Smaller angles are acute, wider angles between 90° and 180° are obtuse, and a flat line makes a 180° straight angle.',
      analogy:
        'Open a classroom door slightly for an acute angle, open it square to the wall for a 90° right angle, and swing it wide for an obtuse angle!',
      takeaway: 'Right angle = 90°, straight angle = 180°, acute < 90°, and obtuse lies between 90° and 180°.',
      expression: 'listening',
      accent: 'sky',
    },
    {
      id: 'geo-polygons',
      stepNumber: 3,
      shortLabel: 'Polygons',
      title: 'Triangles, Quadrilaterals, and Polygons',
      subtitle: 'Closed flat shapes made of straight sides',
      narration:
        'Polygons are closed shapes drawn with straight segments. A triangle has 3 sides and its three angles always add to 180°. A quadrilateral has 4 sides—like a square or rectangle with four 90° corners. Pentagons have 5 sides and hexagons have 6.',
      analogy:
        'A samosa face looks like a triangle, a carrom board is a square, and honeycomb cells are hexagons!',
      takeaway: 'Every triangle’s three angles sum to 180°, and squares and rectangles are 4-sided quadrilaterals.',
      expression: 'thinking',
      accent: 'violet',
    },
    {
      id: 'geo-perimeter',
      stepNumber: 4,
      shortLabel: 'Perimeter',
      title: 'Walking Around the Boundary: Perimeter',
      subtitle: 'Adding every outer side length',
      narration:
        'Perimeter is the total distance around the edge of a shape—like putting colourful ribbon around a greeting card. For a square with 5 cm sides, perimeter = 4 × 5 = 20 cm. For a rectangle 6 cm by 4 cm, perimeter = 2 × (6 + 4) = 20 cm.',
      analogy:
        'If an ant walks once all the way around your notebook border, the distance it walks is the perimeter!',
      takeaway: 'Add all outer sides to find perimeter: square = 4 × side, rectangle = 2 × (length + breadth).',
      expression: 'celebrating',
      accent: 'leaf',
    },
  ],
  quiz: [
    {
      id: 'geo-q1',
      prompt: 'How many degrees are in a right angle?',
      options: ['45°', '90°', '180°'],
      correctIndex: 1,
      numericAnswer: '90',
      celebrationNote: 'Spot on! Every right angle measures exactly 90 degrees.',
      gentleHint: 'Think of the square corner of a notebook or chalkboard.',
      difficulty: 'easy',
      sourceExcerpt:
        'A right angle measures exactly 90 degrees, like the corner of a notebook or blackboard.',
      workedSteps: [
        'A right angle forms a neat L-shaped corner.',
        'On a protractor, a right angle measures exactly 90°.',
      ],
    },
    {
      id: 'geo-q2',
      prompt: 'How many fixed endpoints does a line segment have?',
      options: ['1', '2', '0'],
      correctIndex: 1,
      numericAnswer: '2',
      celebrationNote: 'Great! A line segment starts at one point and ends at another—so 2 endpoints.',
      gentleHint: 'Remember a line segment joins two dots with a ruler.',
      difficulty: 'easy',
      sourceExcerpt:
        'Joining two points with a ruler makes a line segment, which has two fixed endpoints and a measurable length.',
      workedSteps: [
        'A line segment connects two fixed points.',
        'So it has exactly 2 endpoints.',
      ],
    },
    {
      id: 'geo-q3',
      prompt: 'How many sides does a hexagon have?',
      options: ['5', '6', '8'],
      correctIndex: 1,
      numericAnswer: '6',
      celebrationNote: 'Awesome! A hexagon has 6 straight sides—just like a honeycomb cell.',
      gentleHint: 'A pentagon has 5 sides; a hexagon has one more side than a pentagon.',
      difficulty: 'easy',
      sourceExcerpt:
        'A pentagon has 5 sides and a hexagon has 6 sides.',
      workedSteps: [
        'Count polygon sides: triangle = 3, quadrilateral = 4, pentagon = 5, hexagon = 6.',
        'So a hexagon has 6 sides.',
      ],
    },
    {
      id: 'geo-q4',
      prompt: 'How many degrees are in a straight angle?',
      options: ['90°', '120°', '180°'],
      correctIndex: 2,
      numericAnswer: '180',
      celebrationNote: 'Right! A straight angle is two right angles side by side: 90° + 90° = 180°.',
      gentleHint: 'A straight line makes half a full turn—double of a 90° right angle.',
      difficulty: 'easy',
      sourceExcerpt:
        'A straight angle measures exactly 180 degrees.',
      workedSteps: [
        'Two right angles placed side by side form a straight line.',
        '90° + 90° = 180°.',
      ],
    },
    {
      id: 'geo-q5',
      prompt: 'Find the perimeter (in cm) of a square whose each side measures 5 cm.',
      options: ['10 cm', '20 cm', '25 cm'],
      correctIndex: 1,
      numericAnswer: '20',
      celebrationNote: 'Shabash! All 4 equal sides add up: 4 × 5 = 20 cm.',
      gentleHint: 'A square has 4 equal sides, so multiply 5 cm by 4 (or add 5 + 5 + 5 + 5).',
      difficulty: 'medium',
      sourceExcerpt:
        'For a square of side 5 cm, the perimeter is 4 times 5, which equals 20 cm.',
      workedSteps: [
        'A square has 4 equal sides of 5 cm each.',
        'Perimeter = 4 × side = 4 × 5 = 20 cm.',
      ],
    },
    {
      id: 'geo-q6',
      prompt: 'Find the perimeter (in cm) of a rectangle with length 6 cm and breadth 4 cm.',
      options: ['10 cm', '20 cm', '24 cm'],
      correctIndex: 1,
      numericAnswer: '20',
      celebrationNote: 'Super! 2 × (6 + 4) = 2 × 10 = 20 cm.',
      gentleHint: 'Add all four sides: 6 + 4 + 6 + 4, or use 2 × (length + breadth).',
      difficulty: 'medium',
      sourceExcerpt:
        'For a rectangle of length 6 cm and breadth 4 cm, the perimeter is 2 times (6 + 4), which equals 20 cm.',
      workedSteps: [
        'Add length and breadth: 6 + 4 = 10 cm.',
        'Multiply by 2 for all four sides: 2 × 10 = 20 cm.',
      ],
    },
    {
      id: 'geo-q7',
      prompt: 'What is the sum (in degrees) of all three interior angles of any triangle?',
      options: ['90°', '180°', '360°'],
      correctIndex: 1,
      numericAnswer: '180',
      celebrationNote: 'Correct! No matter the triangle’s shape, its 3 angles always total 180°.',
      gentleHint: 'Check the polygon section—it equals the exact same degrees as a straight angle!',
      difficulty: 'medium',
      sourceExcerpt:
        'A triangle has 3 sides, 3 vertices, and its three interior angles always add up to 180 degrees.',
      workedSteps: [
        'Every triangle has 3 interior angles.',
        'Their sum is always 180°.',
      ],
    },
    {
      id: 'geo-q8',
      prompt: 'How many fixed endpoints does a ray have?',
      options: ['0', '1', '2'],
      correctIndex: 1,
      numericAnswer: '1',
      celebrationNote: 'Spot on! Like a torch beam, a ray has 1 starting point and goes forever one way.',
      gentleHint: 'Think of light shining from a torch bulb—how many starting points does the beam have?',
      difficulty: 'medium',
      sourceExcerpt:
        'A ray starts at one fixed point and goes on forever in one direction, just like a beam from a torch.',
      workedSteps: [
        'A ray starts at one fixed endpoint and continues forever in one direction.',
        'So a ray has 1 endpoint.',
      ],
    },
    {
      id: 'geo-q9',
      prompt:
        'Two angles of a triangle measure 60° and 50°. What is the measure (in degrees) of the third angle?',
      options: ['60°', '70°', '80°'],
      correctIndex: 1,
      numericAnswer: '70',
      celebrationNote: 'Brilliant deduction! 60° + 50° = 110°, and 180° − 110° = 70°.',
      gentleHint: 'All three angles of a triangle add to 180°. Subtract (60 + 50) from 180.',
      difficulty: 'challenge',
      sourceExcerpt:
        'A triangle has 3 sides, 3 vertices, and its three interior angles always add up to 180 degrees.',
      workedSteps: [
        'Add the two known angles: 60° + 50° = 110°.',
        'Subtract from the triangle total of 180°: 180° − 110° = 70°.',
        'The third angle measures 70°.',
      ],
    },
    {
      id: 'geo-q10',
      prompt:
        'A square rangoli frame has a total perimeter of 36 cm. What is the length (in cm) of one side?',
      options: ['6 cm', '9 cm', '12 cm'],
      correctIndex: 1,
      numericAnswer: '9',
      celebrationNote: 'Champion geometry! Since 4 equal sides total 36 cm, each side is 36 ÷ 4 = 9 cm.',
      gentleHint: 'A square has 4 equal sides, so divide the perimeter 36 by 4.',
      difficulty: 'challenge',
      sourceExcerpt:
        'The perimeter of a polygon is the total distance around its boundary, found by adding all its side lengths.',
      workedSteps: [
        'A square has 4 equal sides: Perimeter = 4 × side.',
        'Divide the perimeter by 4: 36 ÷ 4 = 9 cm.',
        'Each side of the square is 9 cm.',
      ],
    },
  ],
  trueFalseStatements: [
    {
      id: 'geo-tf-1',
      statement: 'A line segment has two fixed endpoints and a measurable length.',
      isTrue: true,
      explanation: 'True! Unlike a line, a line segment stops at two endpoints so you can measure it with a ruler.',
      sourceExcerpt: 'Joining two points with a ruler makes a line segment, which has two fixed endpoints and a measurable length.',
      concept: 'Points, lines, line segments, and rays',
      difficulty: 'easy',
    },
    {
      id: 'geo-tf-2',
      statement: 'A right angle measures exactly 90 degrees.',
      isTrue: true,
      explanation: 'True! Corners of notebooks and blackboards are 90-degree right angles.',
      sourceExcerpt: 'A right angle measures exactly 90 degrees, like the corner of a notebook or blackboard.',
      concept: 'Types of angles',
      difficulty: 'easy',
    },
    {
      id: 'geo-tf-3',
      statement: 'An acute angle is larger than 90 degrees.',
      isTrue: false,
      explanation: 'False! An acute angle is smaller than 90 degrees; angles larger than 90° and less than 180° are obtuse.',
      sourceExcerpt: 'An acute angle is smaller than 90 degrees, an obtuse angle is greater than 90 degrees and less than 180 degrees.',
      concept: 'Types of angles',
      difficulty: 'easy',
    },
    {
      id: 'geo-tf-4',
      statement: 'The three interior angles of every triangle add up to 180 degrees.',
      isTrue: true,
      explanation: 'True! Every triangle’s three angles always total 180°.',
      sourceExcerpt: 'A triangle has 3 sides, 3 vertices, and its three interior angles always add up to 180 degrees.',
      concept: 'Triangles and angle sum',
      difficulty: 'medium',
    },
    {
      id: 'geo-tf-5',
      statement: 'A pentagon has 6 straight sides.',
      isTrue: false,
      explanation: 'False! A pentagon has 5 sides, while a hexagon has 6 sides.',
      sourceExcerpt: 'A pentagon has 5 sides and a hexagon has 6 sides.',
      concept: 'Quadrilaterals and polygons',
      difficulty: 'medium',
    },
    {
      id: 'geo-tf-6',
      statement: 'A ray extends endlessly in both directions with no endpoints.',
      isTrue: false,
      explanation: 'False! A line extends endlessly in both directions; a ray starts at one fixed point and extends in only one direction.',
      sourceExcerpt: 'A line extends endlessly in both directions with arrows on both ends, while a ray starts at one fixed point and goes on forever in one direction.',
      concept: 'Points, lines, line segments, and rays',
      difficulty: 'challenge',
    },
  ],
  faqs: [
    {
      question: 'What is the difference between a line and a line segment?',
      answer:
        'A line goes on forever in both directions, while a line segment has two fixed endpoints and a length you can measure with a ruler.',
      concept: 'Points, lines, line segments, and rays',
    },
    {
      question: 'What is a ray in geometry?',
      answer:
        'A ray starts at one fixed point and travels endlessly in one direction, just like a beam of light from a torch.',
      concept: 'Points, lines, line segments, and rays',
    },
    {
      question: 'What is the difference between acute, right, and obtuse angles?',
      answer:
        'An acute angle is smaller than 90°, a right angle is exactly 90°, and an obtuse angle is between 90° and 180°.',
      concept: 'Types of angles',
    },
    {
      question: 'Why do triangles always have an angle sum of 180 degrees?',
      answer:
        'In flat geometry, the three interior angles of any 3-sided triangle always combine to make one straight angle of 180°.',
      concept: 'Triangles and angle sum',
    },
    {
      question: 'How do I find the perimeter of a rectangle or square?',
      answer:
        'Add all outer side lengths: for a square use 4 × side, and for a rectangle use 2 × (length + breadth).',
      concept: 'Perimeter of flat shapes',
    },
  ],
};
