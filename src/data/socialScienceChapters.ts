import type { Chapter } from '../types/app';

export const INDIAN_MONUMENTS_CHAPTER: Chapter = {
  id: 'indian-monuments',
  title: 'Indian Monuments',
  subtitle: 'Stories Carved in Marble, Sandstone, and Granite',
  subject: 'Social Science',
  classLevel: 'Class 6',
  ageRange: 'Class 6 (Ages 11–12)',
  durationMinutes: 5,
  introSummary:
    'Travel across India to visit the Taj Mahal, Red Fort, Qutub Minar, Konark Sun Temple, and Hampi—and discover why protecting our heritage matters.',
  buddyIntroSpeech:
    'Namaste, history explorer! India’s famous monuments are like giant stone storybooks built centuries ago. Let us take a quick tour from Agra and Delhi to Odisha and Karnataka!',
  quickPrompts: [
    'Why is the Taj Mahal famous?',
    'What makes the Konark Sun Temple special?',
    'How can students help protect monuments?',
  ],
  sourceText:
    'India is home to remarkable historic monuments that tell stories about the kings, builders, artists, and daily life of past centuries. A monument is an old building, pillar, fort, or temple preserved because of its historical and cultural value. In Agra, Uttar Pradesh, stands the Taj Mahal on the banks of the Yamuna River. Built in the seventeenth century by Mughal emperor Shah Jahan in memory of his wife Mumtaz Mahal, it shines with white Makrana marble, delicate floral carvings, a grand central dome, and four graceful minarets. In Delhi, the Red Fort (Lal Qila) was also commissioned by Shah Jahan using rich red sandstone. Every year on Independence Day, 15 August, the Prime Minister hoists the Indian national flag from its ramparts. Also in Delhi rises the Qutub Minar, a soaring 73-metre victory tower crafted mostly from red sandstone and marble, started by Qutb-ud-din Aibak and completed by Iltutmish. Travelling east to Odisha, the Konark Sun Temple is shaped like a colossal stone chariot with twenty-four carved wheels pulled by seven stone horses, built by King Narasimhadeva I in the thirteenth century. In southern India, the stone temples and granite pillars of Hampi in Karnataka reflect the glory of the Vijayanagara Empire, while the Gateway of India in Mumbai welcomes visitors beside the Arabian Sea. Many of these treasures are recognized as UNESCO World Heritage Sites. Because weather, pollution, and careless littering can damage old stone and marble, every citizen and student should help protect monuments by keeping them clean and never writing on their walls.',
  concepts: [
    'Taj Mahal and white marble architecture',
    'Red Fort and Qutub Minar in Delhi',
    'Konark Sun Temple stone chariot',
    'Hampi and regional heritage',
    'Heritage conservation and UNESCO sites',
  ],
  conceptExplanations: [
    {
      concept: 'Taj Mahal and white marble architecture',
      explanation:
        'Built in Agra beside the Yamuna River by Shah Jahan, the Taj Mahal is famous for its white Makrana marble, grand central dome, four minarets, and floral carvings.',
    },
    {
      concept: 'Red Fort and Qutub Minar in Delhi',
      explanation:
        'Delhi’s red-sandstone Red Fort hosts the Independence Day flag hoisting on 15 August, while the 73-metre Qutub Minar is a towering sandstone-and-marble monument started by Qutb-ud-din Aibak.',
    },
    {
      concept: 'Konark Sun Temple stone chariot',
      explanation:
        'Located in Odisha and built by King Narasimhadeva I, the Konark Sun Temple is carved like a giant chariot with 24 stone wheels and 7 stone horses.',
    },
    {
      concept: 'Hampi and regional heritage',
      explanation:
        'Hampi in Karnataka showcases grand granite temples from the Vijayanagara Empire, while Mumbai’s Gateway of India overlooks the Arabian Sea.',
    },
    {
      concept: 'Heritage conservation and UNESCO sites',
      explanation:
        'Several Indian monuments are UNESCO World Heritage Sites, and we protect them by keeping them litter-free and never scratching or writing on their walls.',
    },
  ],
  steps: [
    {
      id: 'mon-taj',
      stepNumber: 1,
      shortLabel: 'Taj Mahal',
      title: 'The Taj Mahal in White Marble',
      subtitle: 'Agra’s jewel beside the Yamuna River',
      narration:
        'In Agra stands the Taj Mahal, built in the 17th century by Mughal emperor Shah Jahan in memory of Mumtaz Mahal. Skilled artisans used glowing white Makrana marble to build its large central dome, symmetrical gardens, and four minarets.',
      analogy:
        'Standing in front of the Taj Mahal is like seeing a calm mirror painting—its left and right sides match evenly!',
      takeaway: 'The Taj Mahal in Agra is built of white Makrana marble on the banks of the Yamuna River.',
      expression: 'welcome',
      accent: 'sun',
    },
    {
      id: 'mon-delhi',
      stepNumber: 2,
      shortLabel: 'Delhi Icons',
      title: 'Red Fort and Qutub Minar',
      subtitle: 'Two red-sandstone landmarks of India’s capital',
      narration:
        'Delhi’s Red Fort (Lal Qila) was built from red sandstone by Shah Jahan and is where India’s national flag is hoisted every 15 August. Nearby stands the 73-metre Qutub Minar, started by Qutb-ud-din Aibak and completed by Iltutmish.',
      analogy:
        'At 73 metres tall, Qutub Minar rises about as high as a 24-storey building made of carved stone!',
      takeaway: 'The Red Fort hosts Independence Day flag hoisting, and Qutub Minar is Delhi’s 73-metre tower.',
      expression: 'listening',
      accent: 'sky',
    },
    {
      id: 'mon-east-south',
      stepNumber: 3,
      shortLabel: 'Konark & Hampi',
      title: 'Konark Sun Temple and Hampi',
      subtitle: 'Artistry from Odisha to Karnataka',
      narration:
        'In Odisha, the Konark Sun Temple was built by King Narasimhadeva I like a massive stone chariot with 24 carved wheels and 7 horses. In Karnataka, Hampi preserves the magnificent granite temples of the Vijayanagara Empire.',
      analogy:
        'Each carved wheel at Konark doubles as an ancient sundial that could tell the time of day from shadows!',
      takeaway: 'Konark Sun Temple is shaped like a 24-wheeled stone chariot, and Hampi preserves Vijayanagara heritage.',
      expression: 'thinking',
      accent: 'violet',
    },
    {
      id: 'mon-protect',
      stepNumber: 4,
      shortLabel: 'Conservation',
      title: 'Protecting Our Heritage Together',
      subtitle: 'UNESCO World Heritage Sites belong to everyone',
      narration:
        'Many Indian monuments are honoured as UNESCO World Heritage Sites. Pollution, weather, and litter can harm centuries-old carvings, so every visitor can be a heritage guardian by throwing wrappers in bins and never scribbling on walls.',
      analogy:
        'Treating a monument carefully is like taking care of your grandmother’s priceless family photo album.',
      takeaway: 'We protect monuments by keeping surroundings clean, reducing pollution, and never damaging walls.',
      expression: 'celebrating',
      accent: 'leaf',
    },
  ],
  quiz: [
    {
      id: 'mon-q1',
      prompt: 'In which city is the Taj Mahal located?',
      options: ['Agra', 'Jaipur', 'Kochi'],
      correctIndex: 0,
      celebrationNote: 'Spot on! The Taj Mahal stands in Agra, Uttar Pradesh, beside the Yamuna River.',
      gentleHint: 'Check the first monument we visited in Uttar Pradesh.',
      difficulty: 'easy',
      sourceExcerpt:
        'In Agra, Uttar Pradesh, stands the Taj Mahal on the banks of the Yamuna River.',
    },
    {
      id: 'mon-q2',
      prompt: 'Which stone gives the Taj Mahal its bright white appearance?',
      options: ['White Makrana marble', 'Black basalt', 'Soft clay bricks'],
      correctIndex: 0,
      celebrationNote: 'Yay! Artisans crafted the Taj Mahal using glowing white Makrana marble.',
      gentleHint: 'Remember the famous white stone brought from Makrana.',
      difficulty: 'easy',
      sourceExcerpt:
        'It shines with white Makrana marble, delicate floral carvings, a grand central dome, and four graceful minarets.',
    },
    {
      id: 'mon-q3',
      prompt: 'From which Delhi monument is the Indian national flag hoisted every 15 August?',
      options: ['Gateway of India', 'Red Fort (Lal Qila)', 'Konark Sun Temple'],
      correctIndex: 1,
      celebrationNote: 'Brilliant! Every Independence Day, the Prime Minister hoists the tricolour at the Red Fort.',
      gentleHint: 'Think of the red-sandstone fort in Delhi seen on Independence Day morning.',
      difficulty: 'easy',
      sourceExcerpt:
        'Every year on Independence Day, 15 August, the Prime Minister hoists the Indian national flag from its ramparts.',
    },
    {
      id: 'mon-q4',
      prompt: 'Which state is home to the chariot-shaped Konark Sun Temple?',
      options: ['Odisha', 'Punjab', 'Goa'],
      correctIndex: 0,
      celebrationNote: 'Awesome! The Konark Sun Temple stands in eastern India in Odisha.',
      gentleHint: 'Remember travelling east from Delhi to see the 24-wheeled stone chariot.',
      difficulty: 'easy',
      sourceExcerpt:
        'Travelling east to Odisha, the Konark Sun Temple is shaped like a colossal stone chariot.',
    },
    {
      id: 'mon-q5',
      prompt: 'How tall is the Qutub Minar in Delhi?',
      options: ['25 metres', '73 metres', '200 metres'],
      correctIndex: 1,
      celebrationNote: 'Great memory! Qutub Minar rises 73 metres into the Delhi sky.',
      gentleHint: 'Look at the height mentioned for the sandstone-and-marble victory tower in Delhi.',
      difficulty: 'medium',
      sourceExcerpt:
        'Also in Delhi rises the Qutub Minar, a soaring 73-metre victory tower crafted mostly from red sandstone and marble.',
    },
    {
      id: 'mon-q6',
      prompt: 'How many carved stone wheels decorate the Konark Sun Temple chariot?',
      options: ['12 wheels', '24 wheels', '50 wheels'],
      correctIndex: 1,
      celebrationNote: 'Spot on! The stone chariot features 24 carved wheels pulled by 7 stone horses.',
      gentleHint: 'It matches the number of hours in a full day!',
      difficulty: 'medium',
      sourceExcerpt:
        'The Konark Sun Temple is shaped like a colossal stone chariot with twenty-four carved wheels pulled by seven stone horses.',
    },
    {
      id: 'mon-q7',
      prompt: 'Which historic empire is reflected in the granite temples of Hampi in Karnataka?',
      options: ['Vijayanagara Empire', 'Roman Empire', 'Mauryan Navy'],
      correctIndex: 0,
      celebrationNote: 'Well done! Hampi preserves the stunning stone temples of the Vijayanagara Empire.',
      gentleHint: 'Check the southern Indian heritage site mentioned in Karnataka.',
      difficulty: 'medium',
      sourceExcerpt:
        'In southern India, the stone temples and granite pillars of Hampi in Karnataka reflect the glory of the Vijayanagara Empire.',
    },
    {
      id: 'mon-q8',
      prompt: 'Who began the construction of the Qutub Minar before Iltutmish completed it?',
      options: ['Qutb-ud-din Aibak', 'King Narasimhadeva I', 'Shah Jahan'],
      correctIndex: 0,
      celebrationNote: 'Correct! Qutb-ud-din Aibak started Qutub Minar and Iltutmish finished it.',
      gentleHint: 'Notice the monument’s own name gives a big clue about who started it!',
      difficulty: 'medium',
      sourceExcerpt:
        'Started by Qutb-ud-din Aibak and completed by Iltutmish.',
    },
    {
      id: 'mon-q9',
      prompt: 'Why is the Gateway of India in Mumbai considered a coastal landmark?',
      options: [
        'It stands beside the Arabian Sea welcoming visitors',
        'It floats on the Yamuna River',
        'It is built on a Himalayan glacier',
      ],
      correctIndex: 0,
      celebrationNote: 'Clever! Mumbai’s Gateway of India overlooks the Arabian Sea.',
      gentleHint: 'Think of the sea bordering Mumbai mentioned in our chapter.',
      difficulty: 'challenge',
      sourceExcerpt:
        'While the Gateway of India in Mumbai welcomes visitors beside the Arabian Sea.',
    },
    {
      id: 'mon-q10',
      prompt: 'Which action best helps students protect UNESCO World Heritage monuments?',
      options: [
        'Keeping monument grounds litter-free and never writing on walls',
        'Carving your initials on old marble pillars',
        'Picking loose pebbles from ancient walls as souvenirs',
      ],
      correctIndex: 0,
      celebrationNote: 'True heritage guardian! Keeping monuments clean and scratch-free preserves them for future generations.',
      gentleHint: 'Remember what harms old stone and marble and how citizens can help.',
      difficulty: 'challenge',
      sourceExcerpt:
        'Every citizen and student should help protect monuments by keeping them clean and never writing on their walls.',
    },
  ],
  trueFalseStatements: [
    {
      id: 'mon-tf-1',
      statement: 'The Taj Mahal stands on the banks of the Yamuna River in Agra.',
      isTrue: true,
      explanation: 'True! Shah Jahan built the Taj Mahal beside the Yamuna River in Agra.',
      sourceExcerpt: 'In Agra, Uttar Pradesh, stands the Taj Mahal on the banks of the Yamuna River.',
      concept: 'Taj Mahal and white marble architecture',
      difficulty: 'easy',
    },
    {
      id: 'mon-tf-2',
      statement: 'The Konark Sun Temple in Odisha is shaped like a giant stone chariot with 24 wheels.',
      isTrue: true,
      explanation: 'True! King Narasimhadeva I built it as a grand chariot pulled by 7 stone horses.',
      sourceExcerpt: 'The Konark Sun Temple is shaped like a colossal stone chariot with twenty-four carved wheels pulled by seven stone horses.',
      concept: 'Konark Sun Temple stone chariot',
      difficulty: 'easy',
    },
    {
      id: 'mon-tf-3',
      statement: 'The Red Fort in Delhi is built mainly out of white marble.',
      isTrue: false,
      explanation: 'False! The Red Fort (Lal Qila) gets its name from its rich red sandstone walls.',
      sourceExcerpt: 'In Delhi, the Red Fort (Lal Qila) was also commissioned by Shah Jahan using rich red sandstone.',
      concept: 'Red Fort and Qutub Minar in Delhi',
      difficulty: 'easy',
    },
    {
      id: 'mon-tf-4',
      statement: 'Hampi in Karnataka preserves granite temples from the Vijayanagara Empire.',
      isTrue: true,
      explanation: 'True! Hampi’s granite pillars and temples reflect the Vijayanagara Empire.',
      sourceExcerpt: 'The stone temples and granite pillars of Hampi in Karnataka reflect the glory of the Vijayanagara Empire.',
      concept: 'Hampi and regional heritage',
      difficulty: 'medium',
    },
    {
      id: 'mon-tf-5',
      statement: 'Writing names on historic monument walls helps future historians learn about visitors.',
      isTrue: false,
      explanation: 'False! Scribbling or carving on monument walls permanently damages precious heritage.',
      sourceExcerpt: 'Every citizen and student should help protect monuments by keeping them clean and never writing on their walls.',
      concept: 'Heritage conservation and UNESCO sites',
      difficulty: 'medium',
    },
    {
      id: 'mon-tf-6',
      statement: 'Shah Jahan started and finished building the Qutub Minar in Delhi.',
      isTrue: false,
      explanation: 'False! Qutub Minar was started by Qutb-ud-din Aibak and completed by Iltutmish.',
      sourceExcerpt: 'Qutub Minar... started by Qutb-ud-din Aibak and completed by Iltutmish.',
      concept: 'Red Fort and Qutub Minar in Delhi',
      difficulty: 'challenge',
    },
  ],
  faqs: [
    {
      question: 'Why is the Taj Mahal famous around the world?',
      answer:
        'Built in Agra by Shah Jahan, the Taj Mahal is admired for its glowing white Makrana marble, balanced central dome, four minarets, and intricate carvings.',
      concept: 'Taj Mahal and white marble architecture',
    },
    {
      question: 'What happens at the Red Fort on 15 August?',
      answer:
        'Every year on Independence Day, 15 August, India’s Prime Minister hoists the national flag from the ramparts of the Red Fort in Delhi.',
      concept: 'Red Fort and Qutub Minar in Delhi',
    },
    {
      question: 'What makes the Konark Sun Temple special?',
      answer:
        'Located in Odisha, the Konark Sun Temple is carved like a huge stone chariot with 24 ornate wheels pulled by 7 stone horses.',
      concept: 'Konark Sun Temple stone chariot',
    },
    {
      question: 'Where is Hampi and why is it important?',
      answer:
        'Hampi is in Karnataka and showcases the remarkable granite temples and pillars built during the Vijayanagara Empire.',
      concept: 'Hampi and regional heritage',
    },
    {
      question: 'How can children help protect Indian monuments?',
      answer:
        'Students can protect heritage by never littering, never scratching or writing on monument walls, and encouraging others to respect old sites.',
      concept: 'Heritage conservation and UNESCO sites',
    },
  ],
};

export const RIVERS_OF_INDIA_CHAPTER: Chapter = {
  id: 'rivers-of-india',
  title: 'Rivers of India',
  subtitle: 'Lifelines Flowing From Snow Peaks and Plateaus to the Sea',
  subject: 'Social Science',
  classLevel: 'Class 7',
  ageRange: 'Class 7 (Ages 12–13)',
  durationMinutes: 5,
  introSummary:
    'Explore India’s perennial Himalayan rivers and rain-fed Peninsular rivers, see how deltas form, and learn why keeping rivers clean protects millions of lives.',
  buddyIntroSpeech:
    'Namaste! From the snow-fed Ganga and Brahmaputra to the Godavari and Narmada, rivers have shaped Indian villages, farms, and cities for thousands of years. Let us follow their journey!',
  quickPrompts: [
    'What is the difference between Himalayan and Peninsular rivers?',
    'Which Indian rivers flow west into the Arabian Sea?',
    'What is a river delta?',
  ],
  sourceText:
    'Rivers are the lifelines of India, supplying fresh drinking water, irrigating fertile farms, generating clean hydroelectricity, and supporting rich wildlife along their banks. Geographers divide Indian rivers into two main groups: Himalayan rivers and Peninsular rivers. Himalayan rivers such as the Ganga, Yamuna, Indus, and Brahmaputra begin in high snow-covered glaciers of the Himalayas. Because melting snow feeds them in summer and monsoon rains feed them later in the year, they flow all year round and are called perennial rivers. The Ganga originates from the Gangotri Glacier as the Bhagirathi, meets the Alaknanda at Devprayag, and winds across the fertile Northern Plains before emptying into the Bay of Bengal. The Brahmaputra flows through Assam and joins the Ganga’s river system to form the massive Sundarbans Delta, the largest delta in the world. A delta is a triangular patch of fertile soil deposited where a slow-moving river splits into smaller channels near the sea. Peninsular rivers rise in the hills and plateaus of central and southern India and depend mostly on monsoon rain, so many are seasonal and carry less water in dry summer months. Major east-flowing Peninsular rivers include the Godavari, Krishna, Mahanadi, and Kaveri, which all drain into the Bay of Bengal. The Godavari is the longest Peninsular river and is fondly called Dakshin Ganga. Unlike them, the Narmada and Tapi flow westward through deep rift valleys and empty into the Arabian Sea without forming large deltas. Today, factory waste, untreated sewage, and plastic pollute many rivers. Conserving water at home, treating wastewater carefully, and avoiding single-use plastics help keep India’s rivers clean and healthy for everyone.',
  concepts: [
    'Perennial Himalayan rivers',
    'The Ganga and Brahmaputra system',
    'Seasonal Peninsular rivers',
    'East-flowing vs west-flowing rivers',
    'Deltas and river conservation',
  ],
  conceptExplanations: [
    {
      concept: 'Perennial Himalayan rivers',
      explanation:
        'Himalayan rivers like the Ganga, Yamuna, Indus, and Brahmaputra flow all year round because they receive water from both melting glaciers and monsoon rains.',
    },
    {
      concept: 'The Ganga and Brahmaputra system',
      explanation:
        'The Ganga begins at the Gangotri Glacier and meets the Brahmaputra’s system near the Bay of Bengal to create the fertile Sundarbans Delta.',
    },
    {
      concept: 'Seasonal Peninsular rivers',
      explanation:
        'Peninsular rivers such as the Godavari, Krishna, Mahanadi, and Kaveri rise in plateaus and hills and rely mainly on monsoon rainfall.',
    },
    {
      concept: 'East-flowing vs west-flowing rivers',
      explanation:
        'Most big Peninsular rivers flow east into the Bay of Bengal, whereas the Narmada and Tapi flow westward through rift valleys into the Arabian Sea.',
    },
    {
      concept: 'Deltas and river conservation',
      explanation:
        'A delta is fertile triangle-shaped land built by river silt near the sea; we protect rivers by treating wastewater and keeping plastic and garbage out.',
    },
  ],
  steps: [
    {
      id: 'riv-himalayan',
      stepNumber: 1,
      shortLabel: 'Himalayan',
      title: 'Perennial Himalayan Rivers',
      subtitle: 'Fed by both melting glaciers and monsoon rains',
      narration:
        'The Ganga, Yamuna, Indus, and Brahmaputra begin high in icy Himalayan glaciers. Because snow melts in summer and monsoon clouds rain down later, these rivers carry water throughout all twelve months and are called perennial rivers.',
      analogy:
        'A perennial river has two water tanks—mountain snow in summer and monsoon rain after that—so its tap never runs dry!',
      takeaway: 'Himalayan rivers are perennial because both melting glaciers and rainfall keep them flowing all year.',
      expression: 'welcome',
      accent: 'sun',
    },
    {
      id: 'riv-ganga-delta',
      stepNumber: 2,
      shortLabel: 'Ganga & Delta',
      title: 'The Ganga, Brahmaputra, and Sundarbans Delta',
      subtitle: 'Fertile plains and the world’s largest delta',
      narration:
        'The Ganga starts at the Gangotri Glacier as the Bhagirathi, meets the Alaknanda at Devprayag, and waters the Northern Plains. Near the Bay of Bengal, the Ganga and Brahmaputra drop rich silt to build the giant triangular Sundarbans Delta.',
      analogy:
        'When a fast stream slows down near a garden corner, it leaves behind soft mud—over centuries, rivers build huge fertile deltas the same way!',
      takeaway: 'The Ganga and Brahmaputra empty into the Bay of Bengal and form the Sundarbans Delta.',
      expression: 'listening',
      accent: 'sky',
    },
    {
      id: 'riv-peninsular',
      stepNumber: 3,
      shortLabel: 'Peninsular',
      title: 'East-Flowing and West-Flowing Peninsular Rivers',
      subtitle: 'From Godavari (Dakshin Ganga) to Narmada and Tapi',
      narration:
        'Peninsular rivers depend mostly on monsoon rain. The Godavari (Dakshin Ganga), Krishna, Mahanadi, and Kaveri flow east into the Bay of Bengal. In contrast, the Narmada and Tapi flow westward through rift valleys into the Arabian Sea.',
      analogy:
        'Picture India’s Deccan plateau tilted gently eastward—most rivers slide east, while Narmada and Tapi travel west along deep rocky channels.',
      takeaway: 'Godavari is the longest Peninsular river; Narmada and Tapi flow west into the Arabian Sea.',
      expression: 'thinking',
      accent: 'violet',
    },
    {
      id: 'riv-care',
      stepNumber: 4,
      shortLabel: 'Clean Rivers',
      title: 'Caring for India’s Lifelines',
      subtitle: 'Keeping plastics and untreated waste away from water',
      narration:
        'Rivers give us drinking water, farm irrigation, and hydroelectricity, yet sewage, factory waste, and plastic harm them. Treating wastewater, saving water at home, and never tossing plastic near riverbanks keeps our rivers alive.',
      analogy:
        'Keeping a river clean is like keeping the water filter in your kitchen spotless so everyone stays healthy.',
      takeaway: 'Reducing plastic waste, treating sewage, and conserving water protect India’s rivers.',
      expression: 'celebrating',
      accent: 'leaf',
    },
  ],
  quiz: [
    {
      id: 'riv-q1',
      prompt: 'Why are Himalayan rivers like the Ganga called perennial rivers?',
      options: [
        'They flow all year round from melting snow and monsoon rain',
        'They only flow during winter nights',
        'They flow uphill into the sky',
      ],
      correctIndex: 0,
      celebrationNote: 'Spot on! Both glacier meltwater and monsoon rain keep Himalayan rivers flowing year-round.',
      gentleHint: 'Think of the two water sources that keep Himalayan rivers filled in every season.',
      difficulty: 'easy',
      sourceExcerpt:
        'Because melting snow feeds them in summer and monsoon rains feed them later in the year, they flow all year round and are called perennial rivers.',
    },
    {
      id: 'riv-q2',
      prompt: 'From which glacier does the Ganga originate as the Bhagirathi?',
      options: ['Gangotri Glacier', 'Sahara Dune', 'Thar Lake'],
      correctIndex: 0,
      celebrationNote: 'Yay! The Ganga begins high in the Himalayas at the Gangotri Glacier.',
      gentleHint: 'Notice how the glacier’s name sounds almost like Ganga!',
      difficulty: 'easy',
      sourceExcerpt:
        'The Ganga originates from the Gangotri Glacier as the Bhagirathi, meets the Alaknanda at Devprayag.',
    },
    {
      id: 'riv-q3',
      prompt: 'Which Peninsular river is the longest and is fondly called Dakshin Ganga?',
      options: ['Godavari', 'Tapi', 'Yamuna'],
      correctIndex: 0,
      celebrationNote: 'Awesome! The Godavari is the longest Peninsular river, known as Dakshin Ganga.',
      gentleHint: 'Check the east-flowing Peninsular rivers in central and southern India.',
      difficulty: 'easy',
      sourceExcerpt:
        'The Godavari is the longest Peninsular river and is fondly called Dakshin Ganga.',
    },
    {
      id: 'riv-q4',
      prompt: 'Into which body of water do the Ganga, Godavari, Krishna, and Kaveri empty?',
      options: ['Bay of Bengal', 'Arabian Sea', 'Arctic Ocean'],
      correctIndex: 0,
      celebrationNote: 'Brilliant! All of these major east-flowing rivers drain into the Bay of Bengal.',
      gentleHint: 'Look at the sea on the eastern side of India.',
      difficulty: 'easy',
      sourceExcerpt:
        'Major east-flowing Peninsular rivers include the Godavari, Krishna, Mahanadi, and Kaveri, which all drain into the Bay of Bengal.',
    },
    {
      id: 'riv-q5',
      prompt: 'Which two Peninsular rivers flow westward into the Arabian Sea?',
      options: ['Narmada and Tapi', 'Ganga and Yamuna', 'Kaveri and Mahanadi'],
      correctIndex: 0,
      celebrationNote: 'Great recall! Both the Narmada and Tapi travel westward through rift valleys to the Arabian Sea.',
      gentleHint: 'Check the exception rivers that flow west instead of east.',
      difficulty: 'medium',
      sourceExcerpt:
        'Unlike them, the Narmada and Tapi flow westward through rift valleys and empty into the Arabian Sea.',
    },
    {
      id: 'riv-q6',
      prompt: 'What is the name of the world’s largest delta formed by the Ganga and Brahmaputra?',
      options: ['Sundarbans Delta', 'Deccan Plateau', 'Nilgiri Peak'],
      correctIndex: 0,
      celebrationNote: 'Spot on! The Sundarbans Delta is the largest river delta in the world.',
      gentleHint: 'Look at where the Brahmaputra joins the Ganga’s system near the Bay of Bengal.',
      difficulty: 'medium',
      sourceExcerpt:
        'The Brahmaputra flows through Assam and joins the Ganga’s river system to form the massive Sundarbans Delta, the largest delta in the world.',
    },
    {
      id: 'riv-q7',
      prompt: 'What is a river delta?',
      options: [
        'A triangular patch of fertile soil deposited where a river splits near the sea',
        'A snowy mountain ridge where rivers freeze',
        'A dry desert valley with zero water',
      ],
      correctIndex: 0,
      celebrationNote: 'Right! Slow-moving rivers drop fertile silt in a triangular shape as they meet the sea.',
      gentleHint: 'Remember the shape and fertile soil formed near a river’s mouth.',
      difficulty: 'medium',
      sourceExcerpt:
        'A delta is a triangular patch of fertile soil deposited where a slow-moving river splits into smaller channels near the sea.',
    },
    {
      id: 'riv-q8',
      prompt: 'At which place do the Bhagirathi and Alaknanda meet to flow onward as the Ganga?',
      options: ['Devprayag', 'Mumbai', 'Kanyakumari'],
      correctIndex: 0,
      celebrationNote: 'Super! The Bhagirathi and Alaknanda unite at Devprayag.',
      gentleHint: 'Revisit the journey of the Ganga from the Gangotri Glacier.',
      difficulty: 'medium',
      sourceExcerpt:
        'The Ganga originates from the Gangotri Glacier as the Bhagirathi, meets the Alaknanda at Devprayag.',
    },
    {
      id: 'riv-q9',
      prompt: 'Why do many Peninsular rivers shrink during dry summer months compared to Himalayan rivers?',
      options: [
        'They depend mainly on seasonal monsoon rainfall rather than melting glaciers',
        'They flow straight into snowfields every summer',
        'They have no connection to rain clouds',
      ],
      correctIndex: 0,
      celebrationNote: 'Sharp geography thinking! Without glacier meltwater, Peninsular rivers rely mostly on monsoon rains.',
      gentleHint: 'Compare the water source of Himalayan rivers with Peninsular rivers.',
      difficulty: 'challenge',
      sourceExcerpt:
        'Peninsular rivers rise in the hills and plateaus of central and southern India and depend mostly on monsoon rain, so many are seasonal.',
    },
    {
      id: 'riv-q10',
      prompt: 'Besides drinking water and farming, what clean energy do rivers help generate in India?',
      options: ['Hydroelectricity', 'Coal smoke', 'Plastic fuel'],
      correctIndex: 0,
      celebrationNote: 'Champion answer! Flowing river water helps generate clean hydroelectricity.',
      gentleHint: 'Check the first sentence listing the four big ways rivers support India.',
      difficulty: 'challenge',
      sourceExcerpt:
        'Rivers are the lifelines of India, supplying fresh drinking water, irrigating farms, generating hydroelectricity, and supporting rich wildlife.',
    },
  ],
  trueFalseStatements: [
    {
      id: 'riv-tf-1',
      statement: 'Himalayan rivers like the Ganga and Brahmaputra are perennial rivers.',
      isTrue: true,
      explanation: 'True! Melting Himalayan snow and monsoon rainfall keep them flowing all year round.',
      sourceExcerpt: 'Because melting snow feeds them in summer and monsoon rains feed them later in the year, they flow all year round and are called perennial rivers.',
      concept: 'Perennial Himalayan rivers',
      difficulty: 'easy',
    },
    {
      id: 'riv-tf-2',
      statement: 'The Godavari is called Dakshin Ganga and is the longest Peninsular river.',
      isTrue: true,
      explanation: 'True! The Godavari stretches across Peninsular India to the Bay of Bengal.',
      sourceExcerpt: 'The Godavari is the longest Peninsular river and is fondly called Dakshin Ganga.',
      concept: 'Seasonal Peninsular rivers',
      difficulty: 'easy',
    },
    {
      id: 'riv-tf-3',
      statement: 'The Narmada and Tapi rivers empty into the Bay of Bengal.',
      isTrue: false,
      explanation: 'False! The Narmada and Tapi flow westward through rift valleys and empty into the Arabian Sea.',
      sourceExcerpt: 'Unlike them, the Narmada and Tapi flow westward through rift valleys and empty into the Arabian Sea.',
      concept: 'East-flowing vs west-flowing rivers',
      difficulty: 'easy',
    },
    {
      id: 'riv-tf-4',
      statement: 'The Ganga and Brahmaputra help form the Sundarbans Delta, the largest delta in the world.',
      isTrue: true,
      explanation: 'True! Rich river silt dropped near the Bay of Bengal forms the massive Sundarbans Delta.',
      sourceExcerpt: 'The Brahmaputra flows through Assam and joins the Ganga’s river system to form the massive Sundarbans Delta, the largest delta in the world.',
      concept: 'The Ganga and Brahmaputra system',
      difficulty: 'medium',
    },
    {
      id: 'riv-tf-5',
      statement: 'Peninsular rivers are fed mostly by permanent Himalayan glaciers.',
      isTrue: false,
      explanation: 'False! Peninsular rivers rise in central and southern hills/plateaus and rely mostly on monsoon rain.',
      sourceExcerpt: 'Peninsular rivers rise in the hills and plateaus of central and southern India and depend mostly on monsoon rain.',
      concept: 'Seasonal Peninsular rivers',
      difficulty: 'medium',
    },
    {
      id: 'riv-tf-6',
      statement: 'Throwing single-use plastic into rivers has no effect on river water or wildlife.',
      isTrue: false,
      explanation: 'False! Plastic, sewage, and factory waste pollute rivers and harm both people and aquatic life.',
      sourceExcerpt: 'Today, factory waste, sewage, and plastic pollute many rivers. Conserving water, treating wastewater, and avoiding single-use plastics help keep India’s rivers healthy.',
      concept: 'Deltas and river conservation',
      difficulty: 'challenge',
    },
  ],
  faqs: [
    {
      question: 'What is the difference between Himalayan and Peninsular rivers?',
      answer:
        'Himalayan rivers are perennial and flow all year from melting glaciers and rain, while Peninsular rivers depend mainly on monsoon rain and are mostly seasonal.',
      concept: 'Perennial Himalayan rivers',
    },
    {
      question: 'Which rivers flow west into the Arabian Sea?',
      answer:
        'The Narmada and Tapi are major Peninsular rivers that flow westward through rift valleys into the Arabian Sea.',
      concept: 'East-flowing vs west-flowing rivers',
    },
    {
      question: 'Why is the Godavari called Dakshin Ganga?',
      answer:
        'The Godavari is called Dakshin Ganga because it is the longest Peninsular river in southern and central India.',
      concept: 'Seasonal Peninsular rivers',
    },
    {
      question: 'What is a delta and which is the largest?',
      answer:
        'A delta is a triangular patch of fertile soil left by a river where it splits near the sea; the Sundarbans Delta formed by the Ganga and Brahmaputra is the world’s largest.',
      concept: 'Deltas and river conservation',
    },
    {
      question: 'How can we help keep India’s rivers clean?',
      answer:
        'We can save water, treat sewage and factory waste before release, and keep plastic and garbage away from riverbanks.',
      concept: 'Deltas and river conservation',
    },
  ],
};

export const MAPS_AND_DIRECTIONS_CHAPTER: Chapter = {
  id: 'maps-and-directions',
  title: 'Maps and Directions',
  subtitle: 'Reading Compass Points, Scales, and Symbols Like an Explorer',
  subject: 'Social Science',
  classLevel: 'Class 6',
  ageRange: 'Class 6 (Ages 11–12)',
  durationMinutes: 5,
  introSummary:
    'Learn how physical, political, and thematic maps work, how to read map scale, symbols, and colour codes, and how to navigate using a compass.',
  buddyIntroSpeech:
    'Namaste, navigator! How do you shrink all of India onto one page of your atlas? With maps, scales, symbols, and compass directions—let us explore!',
  quickPrompts: [
    'What are the four cardinal directions?',
    'What is a map scale?',
    'What is the difference between a physical map and a political map?',
  ],
  sourceText:
    'A map is a flat drawing of the Earth, or part of it, drawn accurately to scale on paper or a screen. Unlike a round globe, a map is easy to fold, carry in a school bag, and use to inspect small places such as a town or neighbourhood. Different maps serve different purposes. Physical maps show natural landforms such as mountains, plateaus, plains, rivers, and oceans. Political maps display boundaries of countries, states, districts, and capital cities. Thematic maps focus on one specific subject, such as rainfall, railways, forests, or crop distribution. Every good map relies on three essential components: distance, direction, and symbols. Because we cannot draw real cities at full size, a map uses a scale—the ratio between a distance on the map and the actual distance on the ground. For example, if a map scale says 1 cm equals 10 km, then two towns sitting 3 cm apart on the map are 30 km apart in real life. Direction helps us orient ourselves. Most maps place an arrow marked N pointing to North at the top. The four main cardinal directions are North, South, East, and West. Between them lie four intermediate directions: North-East, South-East, South-West, and North-West. A magnetic compass helps travellers find direction because its needle always aligns toward North. Finally, maps use conventional symbols and standard colours—blue for water bodies, brown for mountains, yellow for plateaus, and green for plains—listed neatly in a legend or key so anyone across the world can read the map easily.',
  concepts: [
    'Types of maps (physical, political, thematic)',
    'Map scale and ground distance',
    'Cardinal and intermediate directions',
    'Magnetic compass navigation',
    'Conventional symbols, colours, and map key',
  ],
  conceptExplanations: [
    {
      concept: 'Types of maps (physical, political, thematic)',
      explanation:
        'Physical maps show mountains and rivers, political maps show borders and cities, and thematic maps highlight one special topic like rainfall or railways.',
    },
    {
      concept: 'Map scale and ground distance',
      explanation:
        'A scale compares map distance to real ground distance—for instance, if 1 cm = 10 km, then 3 cm on the map represents 30 km on the ground.',
    },
    {
      concept: 'Cardinal and intermediate directions',
      explanation:
        'North, South, East, and West are the four cardinal directions, while North-East, South-East, South-West, and North-West sit halfway between them.',
    },
    {
      concept: 'Magnetic compass navigation',
      explanation:
        'A compass has a magnetic needle that always points toward North, helping hikers, sailors, and students find every other direction.',
    },
    {
      concept: 'Conventional symbols, colours, and map key',
      explanation:
        'Maps use standard symbols and colours—blue for water, brown for mountains, yellow for plateaus, green for plains—explained inside the legend or key.',
    },
  ],
  steps: [
    {
      id: 'map-types',
      stepNumber: 1,
      shortLabel: 'Map Types',
      title: 'Physical, Political, and Thematic Maps',
      subtitle: 'Choosing the right map for your question',
      narration:
        'A map is a flat, scaled drawing of a place. Use a physical map to spot mountains and rivers, a political map to see state borders and capitals, and a thematic map to study a single topic like monsoon rainfall or railway lines.',
      analogy:
        'Just as you pick a cricket bat for cricket and a racquet for badminton, explorers pick the right map type for each job!',
      takeaway: 'Physical maps show landforms, political maps show boundaries, and thematic maps show one specific theme.',
      expression: 'welcome',
      accent: 'sun',
    },
    {
      id: 'map-scale',
      stepNumber: 2,
      shortLabel: 'Scale',
      title: 'Shrinking Distance With Map Scale',
      subtitle: 'Turning centimetres into kilometres',
      narration:
        'A map scale is the ratio between distance on paper and real distance on the ground. If a map scale says 1 cm = 10 km, measuring 3 cm between two towns tells you they are 30 km apart in real life.',
      analogy:
        'A map scale works like a miniature toy train—every part is shrunk by the exact same steady ratio!',
      takeaway: 'Scale lets us calculate real ground distances from short lengths drawn on a map.',
      expression: 'listening',
      accent: 'sky',
    },
    {
      id: 'map-directions',
      stepNumber: 3,
      shortLabel: 'Directions',
      title: 'Cardinal Directions and the Compass',
      subtitle: 'Finding North, South, East, and West anywhere',
      narration:
        'The four cardinal directions are North, South, East, and West, with four intermediate directions (NE, SE, SW, NW) in between. Maps show an N arrow pointing North at the top, and a magnetic compass needle always aligns toward North.',
      analogy:
        'Face the rising morning sun in the East—your left hand points North, your right hand points South, and West is behind you!',
      takeaway: 'There are 4 cardinal and 4 intermediate directions, and a magnetic compass needle points North.',
      expression: 'thinking',
      accent: 'violet',
    },
    {
      id: 'map-symbols',
      stepNumber: 4,
      shortLabel: 'Symbols & Key',
      title: 'Conventional Symbols, Colours, and Legend',
      subtitle: 'A universal picture language on every atlas page',
      narration:
        'Because tiny towns cannot fit real drawings of railway tracks or rivers, maps use conventional symbols and standard colours—blue for water, brown for mountains, yellow for plateaus, and green for plains—all explained in a box called the legend or key.',
      analogy:
        'A map legend is like a secret-code decoder box that translates every dot, line, and colour for you!',
      takeaway: 'Conventional symbols and standard colours (explained in the key) make maps readable worldwide.',
      expression: 'celebrating',
      accent: 'leaf',
    },
  ],
  quiz: [
    {
      id: 'map-q1',
      prompt: 'Which type of map shows boundaries of countries, states, and capital cities?',
      options: ['Political map', 'Physical map', 'Rainfall map'],
      correctIndex: 0,
      celebrationNote: 'Spot on! Political maps highlight borders, states, districts, and capitals.',
      gentleHint: 'Think of the map you open to see all Indian states and their capitals.',
      difficulty: 'easy',
      sourceExcerpt:
        'Political maps display boundaries of countries, states, districts, and capital cities.',
    },
    {
      id: 'map-q2',
      prompt: 'What are the four main cardinal directions?',
      options: [
        'North, South, East, and West',
        'Up, Down, Left, and Right',
        'Morning, Noon, Evening, and Night',
      ],
      correctIndex: 0,
      celebrationNote: 'Yay! North, South, East, and West are the four cardinal directions.',
      gentleHint: 'Remember the four main points marked on every compass rose.',
      difficulty: 'easy',
      sourceExcerpt:
        'The four main cardinal directions are North, South, East, and West.',
    },
    {
      id: 'map-q3',
      prompt: 'Which colour is used on standard maps to show rivers, lakes, and oceans?',
      options: ['Blue', 'Brown', 'Yellow'],
      correctIndex: 0,
      celebrationNote: 'Brilliant! Blue represents water bodies on maps across the world.',
      gentleHint: 'Look at the standard map colours listed near the end of the chapter.',
      difficulty: 'easy',
      sourceExcerpt:
        'Maps use conventional symbols and standard colours—blue for water bodies, brown for mountains, yellow for plateaus, and green for plains.',
    },
    {
      id: 'map-q4',
      prompt: 'Which direction does the needle of a magnetic compass always point toward?',
      options: ['North', 'East', 'South-West'],
      correctIndex: 0,
      celebrationNote: 'Awesome! A magnetic compass needle aligns toward North so you can find every direction.',
      gentleHint: 'Check the letter marked on the top arrow of almost every map.',
      difficulty: 'easy',
      sourceExcerpt:
        'A magnetic compass helps travellers find direction because its needle always aligns toward North.',
    },
    {
      id: 'map-q5',
      prompt: 'What are the three essential components of a map?',
      options: [
        'Distance, direction, and symbols',
        'Pages, staples, and ink',
        'Rain, wind, and clouds',
      ],
      correctIndex: 0,
      celebrationNote: 'Great recall! Every good map relies on distance (scale), direction, and symbols.',
      gentleHint: 'Look for the three big building blocks listed right after map types.',
      difficulty: 'medium',
      sourceExcerpt:
        'Every good map relies on three essential components: distance, direction, and symbols.',
    },
    {
      id: 'map-q6',
      prompt: 'Which type of map would you check to study only monsoon rainfall or railway routes?',
      options: ['Thematic map', 'Physical map', 'Globe only'],
      correctIndex: 0,
      celebrationNote: 'Spot on! Thematic maps zoom in on one specific subject like rainfall, crops, or railways.',
      gentleHint: 'Think of the map type built around one single “theme”.',
      difficulty: 'medium',
      sourceExcerpt:
        'Thematic maps focus on one specific subject, such as rainfall, railways, forests, or crop distribution.',
    },
    {
      id: 'map-q7',
      prompt: 'On a standard physical map, what landform does the colour green represent?',
      options: ['Plains', 'Mountains', 'Plateaus'],
      correctIndex: 0,
      celebrationNote: 'Correct! Green shows plains, brown shows mountains, and yellow shows plateaus.',
      gentleHint: 'Remember: brown is for high mountains, yellow for plateaus, and green for flat fertile land.',
      difficulty: 'medium',
      sourceExcerpt:
        'Blue for water bodies, brown for mountains, yellow for plateaus, and green for plains.',
    },
    {
      id: 'map-q8',
      prompt: 'What is the box on a map that explains what each symbol and colour stands for?',
      options: ['Legend or key', 'Compass needle', 'Boundary line'],
      correctIndex: 0,
      celebrationNote: 'Super! The legend (or key) unlocks the meaning of every symbol on the map.',
      gentleHint: 'Remember the “decoder box” on the corner of a map.',
      difficulty: 'medium',
      sourceExcerpt:
        'Listed neatly in a legend or key so anyone across the world can read the map easily.',
    },
    {
      id: 'map-q9',
      prompt:
        'A map uses the scale 1 cm = 10 km. If two towns are 3 cm apart on the map, how far apart are they on the ground?',
      options: ['13 km', '30 km', '300 km'],
      correctIndex: 1,
      celebrationNote: 'Champion map reader! 3 cm × 10 km per cm equals 30 km in real life.',
      gentleHint: 'Multiply 3 cm by the 10 km represented by each centimetre.',
      difficulty: 'challenge',
      sourceExcerpt:
        'For example, if a map scale says 1 cm equals 10 km, then two towns sitting 3 cm apart on the map are 30 km apart in real life.',
    },
    {
      id: 'map-q10',
      prompt: 'Which intermediate direction lies halfway between South and West?',
      options: ['South-West', 'North-East', 'North-West'],
      correctIndex: 0,
      celebrationNote: 'Exact navigation! Combining South and West gives the intermediate direction South-West.',
      gentleHint: 'Combine the names of the two cardinal directions it sits between.',
      difficulty: 'challenge',
      sourceExcerpt:
        'Between them lie four intermediate directions: North-East, South-East, South-West, and North-West.',
    },
  ],
  trueFalseStatements: [
    {
      id: 'map-tf-1',
      statement: 'Physical maps show natural landforms like mountains, plateaus, plains, and rivers.',
      isTrue: true,
      explanation: 'True! Physical maps highlight Earth’s natural features and water bodies.',
      sourceExcerpt: 'Physical maps show natural landforms such as mountains, plateaus, plains, rivers, and oceans.',
      concept: 'Types of maps (physical, political, thematic)',
      difficulty: 'easy',
    },
    {
      id: 'map-tf-2',
      statement: 'A magnetic compass needle always aligns toward North.',
      isTrue: true,
      explanation: 'True! Once you find North with the needle, you can figure out South, East, and West.',
      sourceExcerpt: 'A magnetic compass helps travellers find direction because its needle always aligns toward North.',
      concept: 'Magnetic compass navigation',
      difficulty: 'easy',
    },
    {
      id: 'map-tf-3',
      statement: 'On standard maps, brown is used to show oceans and rivers.',
      isTrue: false,
      explanation: 'False! Blue represents water bodies, while brown represents mountains.',
      sourceExcerpt: 'Blue for water bodies, brown for mountains, yellow for plateaus, and green for plains.',
      concept: 'Conventional symbols, colours, and map key',
      difficulty: 'easy',
    },
    {
      id: 'map-tf-4',
      statement: 'If a map scale is 1 cm = 10 km, then 3 cm on the map represents 30 km on the ground.',
      isTrue: true,
      explanation: 'True! Multiplying 3 by 10 km gives an actual distance of 30 km.',
      sourceExcerpt: 'If a map scale says 1 cm equals 10 km, then two towns sitting 3 cm apart on the map are 30 km apart in real life.',
      concept: 'Map scale and ground distance',
      difficulty: 'medium',
    },
    {
      id: 'map-tf-5',
      statement: 'North-East and South-West are called cardinal directions.',
      isTrue: false,
      explanation: 'False! North, South, East, and West are cardinal directions; North-East and South-West are intermediate directions.',
      sourceExcerpt: 'The four main cardinal directions are North, South, East, and West. Between them lie four intermediate directions: North-East, South-East, South-West, and North-West.',
      concept: 'Cardinal and intermediate directions',
      difficulty: 'medium',
    },
    {
      id: 'map-tf-6',
      statement: 'A globe is easier to fold and carry in a school bag than a flat map.',
      isTrue: false,
      explanation: 'False! A flat map is easy to fold and carry, unlike a round globe.',
      sourceExcerpt: 'Unlike a round globe, a map is easy to fold, carry in a school bag, and use to inspect small places.',
      concept: 'Types of maps (physical, political, thematic)',
      difficulty: 'challenge',
    },
  ],
  faqs: [
    {
      question: 'What is the difference between a physical map and a political map?',
      answer:
        'A physical map shows natural landforms such as mountains, plains, and rivers, while a political map shows borders of countries, states, and capital cities.',
      concept: 'Types of maps (physical, political, thematic)',
    },
    {
      question: 'What is a map scale?',
      answer:
        'A map scale is the ratio between a distance drawn on the map and the real distance on the ground, such as 1 cm = 10 km.',
      concept: 'Map scale and ground distance',
    },
    {
      question: 'What are the four cardinal directions?',
      answer:
        'The four main cardinal directions are North, South, East, and West, with four intermediate directions (NE, SE, SW, NW) between them.',
      concept: 'Cardinal and intermediate directions',
    },
    {
      question: 'How does a magnetic compass help travellers?',
      answer:
        'A compass has a magnetic needle that always points toward North, letting travellers work out every other direction accurately.',
      concept: 'Magnetic compass navigation',
    },
    {
      question: 'Why do maps use conventional symbols and a legend?',
      answer:
        'Standard symbols and colours (blue for water, brown for mountains, green for plains) save space and let anyone decode the map using its legend or key.',
      concept: 'Conventional symbols, colours, and map key',
    },
  ],
};
