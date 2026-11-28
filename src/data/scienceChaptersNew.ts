import type { Chapter } from '../types/app';

export const FOOD_CHAIN_CHAPTER: Chapter = {
  id: 'food-chain',
  title: 'Food Chain',
  subtitle: 'How Sunlight Energy Passes From Grass to Lions',
  subject: 'Science',
  classLevel: 'Class 6',
  ageRange: 'Class 6 (Ages 11–12)',
  durationMinutes: 5,
  introSummary:
    'Trace how energy travels in nature from sunny green plants to grasshoppers, frogs, snakes, and helpful soil decomposers.',
  buddyIntroSpeech:
    'Namaste! Ever seen a frog catch an insect near a rainy garden pond? That is a real-life food chain in action! Let us follow how energy flows across every living link.',
  quickPrompts: [
    'What is a food chain?',
    'Why are green plants called producers?',
    'How do decomposers help nature?',
  ],
  sourceText:
    'In every Indian meadow, forest, or village pond, living things depend closely on one another for food and energy. A food chain shows the clear step-by-step path along which energy moves from one living organism to the next. Almost every food chain begins with bright warmth from the Sun and green plants. Because green plants make their own food using sunlight, water, and air, scientists call them producers. Next in line come consumers, which are animals that cannot make their own food and must eat plants or other animals to survive and grow. Herbivores such as deer, cows, rabbits, and grasshoppers eat only plants and are called primary consumers. Carnivores such as frogs, snakes, eagles, and tigers hunt other animals for energy, while omnivores such as crows, bears, and many humans eat both plant and animal foods. Imagine a simple monsoon field chain: lush green grass feeds a hopping grasshopper, the grasshopper becomes lunch for a garden frog, a snake catches the frog, and a sharp-eyed eagle swoops down for the snake. Each arrow in a food chain points in the direction energy flows—from the food to the eater. When plants shed dry leaves or animals die, tiny helpers called decomposers, including earthworms, fungi, and soil bacteria, break down the remains into rich nutrients that return to the soil so new plants can grow strong. Because several food chains connect and overlap in a forest or pond, they form a bigger network called a food web. Protecting every single link keeps nature balanced and thriving.',
  concepts: [
    'Producers',
    'Consumers (herbivores, carnivores, omnivores)',
    'Energy flow arrows',
    'Decomposers',
    'Food web & balance',
  ],
  conceptExplanations: [
    {
      concept: 'Producers',
      explanation:
        'Green plants are called producers because they capture sunlight to make their own food, starting almost every food chain in nature.',
    },
    {
      concept: 'Consumers (herbivores, carnivores, omnivores)',
      explanation:
        'Consumers are animals that eat other living things for energy: herbivores eat plants, carnivores eat other animals, and omnivores eat both.',
    },
    {
      concept: 'Energy flow arrows',
      explanation:
        'Arrows in a food chain show which way energy travels—always pointing from the organism being eaten toward the organism that eats it.',
    },
    {
      concept: 'Decomposers',
      explanation:
        'Decomposers like earthworms, fungi, and soil bacteria act as nature’s clean-up crew, breaking down dead leaves and animals into rich soil nutrients.',
    },
    {
      concept: 'Food web & balance',
      explanation:
        'Many overlapping food chains in a forest or pond join together into a food web, and keeping every link safe keeps the whole ecosystem balanced.',
    },
  ],
  steps: [
    {
      id: 'fc-producers',
      stepNumber: 1,
      shortLabel: 'Producers',
      title: 'Green Plants Start Every Chain',
      subtitle: 'Catching sunlight to feed the whole meadow',
      narration:
        'Step into a sunny village field after the rains. Fresh green grass and leafy crops are called producers because they make their own food using sunlight. Without producers, no animal in the field would have energy to run, hop, or fly.',
      analogy:
        'Think of green plants as nature’s own kitchens that cook the very first meal for every animal.',
      takeaway: 'Green plants are producers that start almost every food chain with sunlight energy.',
      expression: 'welcome',
      accent: 'leaf',
    },
    {
      id: 'fc-consumers',
      stepNumber: 2,
      shortLabel: 'Consumers',
      title: 'Herbivores, Carnivores, and Omnivores',
      subtitle: 'Passing energy from one eater to the next',
      narration:
        'Animals are consumers because they must eat to get energy. Grasshoppers and deer are herbivores that munch plants. Frogs, snakes, and eagles are carnivores that eat other animals. Crows and bears are omnivores that enjoy both plant and animal food.',
      analogy:
        'Energy passes down a food chain just like a relay baton passed from runner to runner on sports day.',
      takeaway:
        'Consumers include plant-eating herbivores, meat-eating carnivores, and both-eating omnivores.',
      expression: 'listening',
      accent: 'sun',
    },
    {
      id: 'fc-decomposers',
      stepNumber: 3,
      shortLabel: 'Decomposers',
      title: 'Nature’s Soil Recyclers',
      subtitle: 'Earthworms, fungi, and bacteria complete the circle',
      narration:
        'What happens to fallen mango leaves or an old branch on the forest floor? Decomposers like earthworms, mushrooms, and tiny soil bacteria break them down into rich minerals that mix back into the earth to nourish new saplings.',
      analogy:
        'Decomposers are like tireless garden composters turning old scraps into fresh plant food.',
      takeaway: 'Decomposers recycle dead plant and animal matter back into nutrients for the soil.',
      expression: 'thinking',
      accent: 'violet',
    },
    {
      id: 'fc-food-web',
      stepNumber: 4,
      shortLabel: 'Food Web',
      title: 'Connected Chains Form a Food Web',
      subtitle: 'Why every creature matters to nature’s balance',
      narration:
        'In a real forest, an eagle might eat a snake, a mouse, or a lizard, so many food chains crisscross like threads to form a food web. If too many frogs vanish, insects can multiply too fast—showing why every link keeps nature balanced.',
      analogy:
        'A food web is like a woven spider web: tugging gently on one thread shakes the neighbouring strands too.',
      takeaway: 'Overlapping food chains create a food web that keeps ecosystems balanced.',
      expression: 'celebrating',
      accent: 'sky',
    },
  ],
  quiz: [
    {
      id: 'fc-q1',
      prompt: 'Which living things start almost every food chain by making their own food?',
      options: ['Green plants (producers)', 'Eagles', 'Snakes'],
      correctIndex: 0,
      celebrationNote: 'Spot on! Green plants are producers and start almost every food chain.',
      gentleHint: 'Think about which living things use sunlight to cook their own food.',
      difficulty: 'easy',
      sourceExcerpt:
        'Because green plants make their own food using sunlight, water, and air, scientists call them producers.',
    },
    {
      id: 'fc-q2',
      prompt: 'Animals like cows, deer, and grasshoppers that eat only plants are called what?',
      options: ['Carnivores', 'Herbivores', 'Decomposers'],
      correctIndex: 1,
      celebrationNote: 'Yay! Herbivores are plant-eating primary consumers.',
      gentleHint: 'Remember the group name for animals that only munch green plants.',
      difficulty: 'easy',
      sourceExcerpt:
        'Herbivores such as deer, cows, and grasshoppers eat only plants and are primary consumers.',
    },
    {
      id: 'fc-q3',
      prompt: 'Which of these animals is an omnivore that eats both plant and animal foods?',
      options: ['Crow', 'Cow', 'Deer'],
      correctIndex: 0,
      celebrationNote: 'Nice catch! Crows, bears, and many humans are omnivores.',
      gentleHint: 'Look for the bird that happily eats grains, fruits, and small insects too.',
      difficulty: 'easy',
      sourceExcerpt:
        'Omnivores such as crows, bears, and many humans eat both plant and animal foods.',
    },
    {
      id: 'fc-q4',
      prompt: 'Which helpers break down fallen leaves and dead matter into rich soil nutrients?',
      options: ['Decomposers like earthworms and fungi', 'Clouds', 'Pebbles'],
      correctIndex: 0,
      celebrationNote: 'Brilliant! Earthworms, fungi, and soil bacteria recycle nutrients into soil.',
      gentleHint: 'Think of nature’s clean-up crew living in damp garden soil.',
      difficulty: 'easy',
      sourceExcerpt:
        'Tiny helpers called decomposers, including earthworms, fungi, and soil bacteria, break down the remains into rich nutrients that return to the soil.',
    },
    {
      id: 'fc-q5',
      prompt: 'In the chain Grass -> Grasshopper -> Frog -> Snake -> Eagle, what do the arrows show?',
      options: [
        'The direction energy flows from food to eater',
        'Which animal runs fastest',
        'Where the wind blows',
      ],
      correctIndex: 0,
      celebrationNote: 'Exact! Each arrow points from the food toward the eater receiving energy.',
      gentleHint: 'Follow how energy moves from the grass to the grasshopper and beyond.',
      difficulty: 'medium',
      sourceExcerpt:
        'Each arrow in a food chain points in the direction energy flows—from the food to the eater.',
    },
    {
      id: 'fc-q6',
      prompt: 'Why are frogs, snakes, and tigers grouped as carnivores?',
      options: [
        'They make food with sunlight',
        'They hunt other animals for energy',
        'They eat only dry soil',
      ],
      correctIndex: 1,
      celebrationNote: 'Correct! Carnivores eat other animals to get their energy.',
      gentleHint: 'Think about what frogs, snakes, and tigers eat in the meadow or forest.',
      difficulty: 'medium',
      sourceExcerpt:
        'Carnivores such as frogs, snakes, eagles, and tigers hunt other animals for energy.',
    },
    {
      id: 'fc-q7',
      prompt: 'What do scientists call a big network formed when many food chains overlap in a forest?',
      options: ['A food web', 'A water cycle', 'A solar orbit'],
      correctIndex: 0,
      celebrationNote: 'Awesome! Overlapping food chains connect together to form a food web.',
      gentleHint: 'Picture many crisscrossing strands woven together like a spider’s home.',
      difficulty: 'medium',
      sourceExcerpt:
        'Because several food chains connect and overlap in a forest, they form a bigger network called a food web.',
    },
    {
      id: 'fc-q8',
      prompt: 'In a garden chain where a grasshopper eats grass and a frog eats the grasshopper, who is the primary consumer?',
      options: ['Grasshopper', 'Grass', 'Eagle'],
      correctIndex: 0,
      celebrationNote: 'Spot on! The plant-eating grasshopper is the primary consumer.',
      gentleHint: 'The primary consumer is the first animal that eats the green plant producer.',
      difficulty: 'medium',
      sourceExcerpt:
        'Herbivores such as deer, cows, and grasshoppers eat only plants and are primary consumers.',
    },
    {
      id: 'fc-q9',
      prompt: 'What would likely happen first in a field if almost all frogs suddenly disappeared?',
      options: [
        'Grasshoppers could multiply rapidly and eat too much grass',
        'Grass would turn into snakes',
        'Sunlight would stop reaching Earth',
      ],
      correctIndex: 0,
      celebrationNote:
        'Sharp ecosystem thinking! Without frogs eating grasshoppers, the grasshopper population can surge and upset balance.',
      gentleHint: 'Look at who frogs eat in the monsoon field chain.',
      difficulty: 'challenge',
      sourceExcerpt:
        'Lush green grass feeds a hopping grasshopper, the grasshopper becomes lunch for a garden frog... Protecting every single link keeps nature balanced and thriving.',
    },
    {
      id: 'fc-q10',
      prompt: 'Why would a forest struggle to grow healthy new trees if there were zero decomposers?',
      options: [
        'Dead leaves would pile up instead of turning back into rich soil nutrients',
        'Eagles would become producers',
        'Rain would stop falling from clouds',
      ],
      correctIndex: 0,
      celebrationNote:
        'Champion insight! Decomposers return vital nutrients to soil so fresh plants can grow.',
      gentleHint: 'Recall what earthworms, fungi, and soil bacteria return to the soil.',
      difficulty: 'challenge',
      sourceExcerpt:
        'Tiny helpers called decomposers, including earthworms, fungi, and soil bacteria, break down the remains into rich nutrients that return to the soil so new plants can grow.',
    },
  ],
  trueFalseStatements: [
    {
      id: 'fc-tf-1',
      statement: 'Green plants are called producers because they make their own food using sunlight.',
      isTrue: true,
      explanation: 'True! Producers capture sunlight energy to start almost every food chain.',
      sourceExcerpt:
        'Because green plants make their own food using sunlight, water, and air, scientists call them producers.',
      concept: 'Producers',
      difficulty: 'easy',
    },
    {
      id: 'fc-tf-2',
      statement: 'Earthworms, fungi, and soil bacteria are decomposers that return nutrients to soil.',
      isTrue: true,
      explanation: 'True! Decomposers break down dead leaves and animals into rich plant food.',
      sourceExcerpt:
        'Tiny helpers called decomposers, including earthworms, fungi, and soil bacteria, break down the remains into rich nutrients that return to the soil.',
      concept: 'Decomposers',
      difficulty: 'easy',
    },
    {
      id: 'fc-tf-3',
      statement: 'When many food chains overlap in a forest, they create a connected food web.',
      isTrue: true,
      explanation: 'True! Animals often eat more than one kind of food, linking chains into a food web.',
      sourceExcerpt:
        'Because several food chains connect and overlap in a forest, they form a bigger network called a food web.',
      concept: 'Food web & balance',
      difficulty: 'medium',
    },
    {
      id: 'fc-tf-4',
      statement: 'A tiger is a herbivore because it eats only green grass and leaves.',
      isTrue: false,
      explanation: 'False! A tiger is a carnivore that hunts other animals for energy.',
      sourceExcerpt:
        'Carnivores such as frogs, snakes, eagles, and tigers hunt other animals for energy.',
      concept: 'Consumers (herbivores, carnivores, omnivores)',
      difficulty: 'easy',
    },
    {
      id: 'fc-tf-5',
      statement: 'Arrows in a food chain point from the hunter back toward the Sun.',
      isTrue: false,
      explanation: 'False! Arrows always point in the direction energy flows—from food to eater.',
      sourceExcerpt:
        'Each arrow in a food chain points in the direction energy flows—from the food to the eater.',
      concept: 'Energy flow arrows',
      difficulty: 'medium',
    },
    {
      id: 'fc-tf-6',
      statement: 'Removing one animal group from a food chain never affects any other living thing.',
      isTrue: false,
      explanation: 'False! Every link is connected, so losing one group can upset the balance of the whole food web.',
      sourceExcerpt:
        'Protecting every single link keeps nature balanced and thriving.',
      concept: 'Food web & balance',
      difficulty: 'challenge',
    },
  ],
  faqs: [
    {
      question: 'What is a food chain?',
      answer:
        'A food chain is the step-by-step path showing how energy moves from green plants (producers) to plant-eating and meat-eating animals.',
      concept: 'Energy flow arrows',
    },
    {
      question: 'Why are green plants called producers?',
      answer:
        'Green plants are called producers because they use sunlight, water, and air to produce their own food, starting almost every food chain.',
      concept: 'Producers',
    },
    {
      question: 'What is the difference between herbivores, carnivores, and omnivores?',
      answer:
        'Herbivores eat only plants (like deer), carnivores eat other animals (like snakes and tigers), and omnivores eat both plants and animals (like crows and bears).',
      concept: 'Consumers (herbivores, carnivores, omnivores)',
    },
    {
      question: 'How do decomposers help nature?',
      answer:
        'Decomposers like earthworms, fungi, and soil bacteria break down dead leaves and animal remains into rich nutrients that return to the soil for new plants.',
      concept: 'Decomposers',
    },
    {
      question: 'What is a food web?',
      answer:
        'A food web is a bigger network formed when many overlapping food chains in a forest, meadow, or pond connect together.',
      concept: 'Food web & balance',
    },
  ],
};

export const PARTS_OF_A_PLANT_CHAPTER: Chapter = {
  id: 'parts-of-a-plant',
  title: 'Parts of a Plant',
  subtitle: 'From Underground Roots to Bright Blossoms and Seeds',
  subject: 'Science',
  classLevel: 'Class 6',
  ageRange: 'Class 6 (Ages 11–12)',
  durationMinutes: 5,
  introSummary:
    'Explore how roots, stems, leaves, flowers, fruits, and seeds work together like a well-planned team inside every plant.',
  buddyIntroSpeech:
    'Namaste! Next time you see a marigold or mango tree, look closely—every single part has a special job! Let us explore the root team underground and the shoot team above the soil.',
  quickPrompts: [
    'What is the difference between a taproot and a fibrous root?',
    'What job does the stem do?',
    'Why do flowers have bright petals?',
  ],
  sourceText:
    'Look closely at a hibiscus bush or a mustard plant growing in a school garden, and you will see two main systems working together like a well-planned team: the root system hidden underground and the shoot system rising into the bright sunlight. Roots anchor the plant firmly in the soil so heavy monsoon winds do not blow it over, and they steadily absorb water and dissolved minerals from the damp ground. Plants have two common root patterns. A taproot has one thick main root growing straight down with tiny side roots, as seen in carrots, radishes, and tall mango trees. A fibrous root forms a bushy bunch of thin roots spreading outward from the base of the stem, as seen in grass, wheat, and onions. Above the soil rises the sturdy stem, which holds branches, leaves, and flowers upright toward the sky. Inside the stem run tiny two-way pipelines: one set carries water and minerals upward from the roots, while another carries prepared food down from the leaves to all other growing parts. Broad green leaves grow along the stem and act as the plant’s food kitchen, also releasing excess water vapour through tiny pores in a gentle cooling process called transpiration. At the right season, plants bloom with colourful flowers. Bright petals and sweet nectar attract honeybees and butterflies, which carry pollen from flower to flower so blossoms can grow into fruits. Inside each fruit sit protected seeds—tiny baby plants packed with stored food, waiting for soil, water, and warmth to sprout into a brand-new plant.',
  concepts: [
    'Root system (taproot & fibrous root)',
    'Stem transport',
    'Leaves & transpiration',
    'Flowers & pollination',
    'Fruits & seeds',
  ],
  conceptExplanations: [
    {
      concept: 'Root system (taproot & fibrous root)',
      explanation:
        'Roots anchor a plant in soil and absorb water and minerals. A taproot has one thick main root (like a carrot), while a fibrous root is a bushy bunch of thin roots (like grass).',
    },
    {
      concept: 'Stem transport',
      explanation:
        'The stem holds the plant upright and acts like a two-way highway carrying water up from roots and cooked food down from leaves.',
    },
    {
      concept: 'Leaves & transpiration',
      explanation:
        'Green leaves make food using sunlight and also cool the plant by releasing extra water vapour through tiny leaf pores in a process called transpiration.',
    },
    {
      concept: 'Flowers & pollination',
      explanation:
        'Flowers use bright petals and sweet nectar to invite bees and butterflies that carry pollen so new fruits and seeds can form.',
    },
    {
      concept: 'Fruits & seeds',
      explanation:
        'Fruits protect growing seeds inside them. Each seed holds a tiny baby plant and stored food ready to sprout when given water, soil, and warmth.',
    },
  ],
  steps: [
    {
      id: 'pop-roots',
      stepNumber: 1,
      shortLabel: 'Roots',
      title: 'Underground Anchors and Drinkers',
      subtitle: 'Taproots like carrots vs fibrous roots like grass',
      narration:
        'Beneath the soil, roots grip the earth tightly so strong breezes cannot topple the plant, while drinking up water and minerals. Carrots and mango trees grow one thick central taproot, whereas grass and wheat grow a bushy tuft of thin fibrous roots.',
      analogy:
        'A taproot is like a single tent peg hammered straight down, while fibrous roots are like a net of threads gripping the soil.',
      takeaway:
        'Roots anchor the plant and absorb water and minerals; common types are taproots and fibrous roots.',
      expression: 'welcome',
      accent: 'leaf',
    },
    {
      id: 'pop-stem',
      stepNumber: 2,
      shortLabel: 'Stem',
      title: 'The Stem: A Two-Way Highway',
      subtitle: 'Supporting branches and moving water and food',
      narration:
        'The stem lifts leaves toward sunlight and acts like a busy two-way pipeline. Tiny tubes inside carry water and minerals upward from the roots, while neighbouring tubes deliver cooked food from the leaves to stems, roots, and buds.',
      analogy:
        'Imagine an apartment lift going both ways—carrying water groceries up and tiffins of food back down!',
      takeaway:
        'Stems keep the plant upright and transport water upward and prepared food throughout the plant.',
      expression: 'listening',
      accent: 'sky',
    },
    {
      id: 'pop-leaves',
      stepNumber: 3,
      shortLabel: 'Leaves',
      title: 'Leaves Cook and Stay Cool',
      subtitle: 'Food making plus gentle transpiration',
      narration:
        'Broad green leaves catch morning sunshine to cook food for the whole plant. On warm afternoons, leaves also release extra water vapour into the air through tiny pores—a cooling process called transpiration that keeps the plant fresh.',
      analogy:
        'Transpiration works a bit like sweating on a hot summer day—it helps cool the plant down gently.',
      takeaway:
        'Leaves make food for the plant and release excess water vapour through transpiration.',
      expression: 'thinking',
      accent: 'sun',
    },
    {
      id: 'pop-flowers-seeds',
      stepNumber: 4,
      shortLabel: 'Flowers & Seeds',
      title: 'From Bright Flowers to Baby Seeds',
      subtitle: 'Bees, fruits, and the start of new life',
      narration:
        'Colourful petals and sweet nectar call honeybees and butterflies to visit flowers and spread pollen. After pollination, the flower develops into a fruit that shields the seeds inside—each seed carrying a tiny baby plant ready to sprout.',
      analogy:
        'A seed is like a miniature travel suitcase holding a baby plant plus a packed lunch for its first days of growth.',
      takeaway:
        'Flowers help plants reproduce by forming fruits that protect seeds capable of growing into new plants.',
      expression: 'celebrating',
      accent: 'violet',
    },
  ],
  quiz: [
    {
      id: 'pop-q1',
      prompt: 'Which part of a plant anchors it firmly in the soil and absorbs water?',
      options: ['Roots', 'Petals', 'Fruits'],
      correctIndex: 0,
      celebrationNote: 'Spot on! Roots hold the plant steady and soak up water and minerals.',
      gentleHint: 'Look underground at the system holding the plant in place.',
      difficulty: 'easy',
      sourceExcerpt:
        'Roots anchor the plant firmly in the soil so monsoon winds do not blow it over, and they absorb water and dissolved minerals from the ground.',
    },
    {
      id: 'pop-q2',
      prompt: 'Which plant has a thick central taproot that we also eat as a crunchy vegetable?',
      options: ['Carrot', 'Grass', 'Wheat'],
      correctIndex: 0,
      celebrationNote: 'Yum and right! Carrots and radishes have one thick main taproot.',
      gentleHint: 'Think of an orange or red root vegetable growing straight down in soil.',
      difficulty: 'easy',
      sourceExcerpt:
        'A taproot has one thick main root growing straight down with tiny side roots, as seen in carrots, radishes, and mango trees.',
    },
    {
      id: 'pop-q3',
      prompt: 'Which part of a plant acts like a two-way pipeline carrying water up and food down?',
      options: ['The stem', 'The seed coat', 'Flower pollen'],
      correctIndex: 0,
      celebrationNote: 'Awesome! The stem supports the shoot and transports both water and food.',
      gentleHint: 'Think of the upright stalk connecting roots below to leaves above.',
      difficulty: 'easy',
      sourceExcerpt:
        'Inside the stem run tiny two-way pipelines: one set carries water and minerals upward from the roots, while another carries prepared food down from the leaves.',
    },
    {
      id: 'pop-q4',
      prompt: 'What sits protected inside a ripe fruit waiting to grow into a new plant?',
      options: ['Seeds', 'Pebbles', 'Taproots'],
      correctIndex: 0,
      celebrationNote: 'Yay! Fruits shield seeds, which hold tiny baby plants and stored food.',
      gentleHint: 'Think about what you find inside a mango, papaya, or pea pod.',
      difficulty: 'easy',
      sourceExcerpt:
        'Inside each fruit sit protected seeds—tiny baby plants packed with stored food, waiting for soil, water, and warmth to sprout.',
    },
    {
      id: 'pop-q5',
      prompt: 'How is a fibrous root different from a taproot?',
      options: [
        'A fibrous root is a bushy bunch of thin roots, while a taproot has one thick main root',
        'A fibrous root grows only on flowers',
        'A taproot floats in clouds',
      ],
      correctIndex: 0,
      celebrationNote: 'Clear and exact! Grass and wheat have bushy fibrous roots, unlike a single thick taproot.',
      gentleHint: 'Compare the root of a carrot with the roots of a tuft of grass.',
      difficulty: 'medium',
      sourceExcerpt:
        'A fibrous root forms a bushy bunch of thin roots spreading from the base of the stem, as seen in grass, wheat, and onions.',
    },
    {
      id: 'pop-q6',
      prompt: 'What is the science name for leaves releasing extra water vapour through tiny pores?',
      options: ['Transpiration', 'Germination', 'Pollination'],
      correctIndex: 0,
      celebrationNote: 'Super! Transpiration releases extra water vapour and helps cool the plant.',
      gentleHint: 'Recall the cooling process happening through tiny leaf pores on warm days.',
      difficulty: 'medium',
      sourceExcerpt:
        'Green leaves grow along the stem and act as the plant’s food kitchen, also releasing excess water vapour through tiny pores in a cooling process called transpiration.',
    },
    {
      id: 'pop-q7',
      prompt: 'Why do many flowers have bright colourful petals and sweet nectar?',
      options: [
        'To attract bees and butterflies that carry pollen',
        'To dig deeper into soil',
        'To block sunlight from reaching leaves',
      ],
      correctIndex: 0,
      celebrationNote: 'Lovely! Bright petals and nectar invite pollinators so flowers can form fruits.',
      gentleHint: 'Think about which winged visitors love sweet nectar and spread pollen.',
      difficulty: 'medium',
      sourceExcerpt:
        'Bright petals and sweet nectar attract bees and butterflies, which carry pollen so flowers can grow into fruits.',
    },
    {
      id: 'pop-q8',
      prompt: 'Together, the stem, branches, leaves, and flowers growing above the soil form which system?',
      options: ['The shoot system', 'The root system', 'The soil system'],
      correctIndex: 0,
      celebrationNote: 'Spot on! Everything growing above ground belongs to the shoot system.',
      gentleHint: 'There are two main systems: the root system below soil, and the ____ system above.',
      difficulty: 'medium',
      sourceExcerpt:
        'You will see two main systems working together: the root system hidden underground and the shoot system rising into the sunlight.',
    },
    {
      id: 'pop-q9',
      prompt: 'If you place a white flower stalk in blue-tinted water and its petals turn pale blue, which plant part carried the colour upward?',
      options: [
        'Tiny pipelines inside the stem',
        'Pollen from the air',
        'Seeds inside the petal',
      ],
      correctIndex: 0,
      celebrationNote: 'Clever lab thinking! Water-carrying pipelines inside the stem lift water all the way to the petals.',
      gentleHint: 'Which upright part carries water upward like an elevator?',
      difficulty: 'challenge',
      sourceExcerpt:
        'Inside the stem run tiny two-way pipelines: one set carries water and minerals upward from the roots.',
    },
    {
      id: 'pop-q10',
      prompt: 'Why do grass clumps help hold garden soil tightly during heavy monsoon rain?',
      options: [
        'Their spreading fibrous roots grip the soil like a fine net',
        'Grass flowers turn rain into ice',
        'Grass has no roots at all',
      ],
      correctIndex: 0,
      celebrationNote: 'Champion answer! Spreading fibrous roots weave through topsoil and keep it from washing away.',
      gentleHint: 'Remember what kind of root system grass grows from the base of its stem.',
      difficulty: 'challenge',
      sourceExcerpt:
        'Roots anchor the plant firmly in the soil... A fibrous root forms a bushy bunch of thin roots spreading from the base of the stem, as seen in grass, wheat, and onions.',
    },
  ],
  trueFalseStatements: [
    {
      id: 'pop-tf-1',
      statement: 'Roots absorb water and dissolved minerals from the soil and anchor the plant.',
      isTrue: true,
      explanation: 'True! Roots hold plants firmly in the earth and sip up water and minerals.',
      sourceExcerpt:
        'Roots anchor the plant firmly in the soil so monsoon winds do not blow it over, and they absorb water and dissolved minerals from the ground.',
      concept: 'Root system (taproot & fibrous root)',
      difficulty: 'easy',
    },
    {
      id: 'pop-tf-2',
      statement: 'The stem contains tiny two-way pipelines that move water upward and food downward.',
      isTrue: true,
      explanation: 'True! The stem acts like a two-way highway connecting roots and leaves.',
      sourceExcerpt:
        'Inside the stem run tiny two-way pipelines: one set carries water and minerals upward from the roots, while another carries prepared food down from the leaves.',
      concept: 'Stem transport',
      difficulty: 'easy',
    },
    {
      id: 'pop-tf-3',
      statement: 'Bees and butterflies help flowers grow into fruits by carrying pollen.',
      isTrue: true,
      explanation: 'True! Bright petals and nectar attract bees and butterflies for pollination.',
      sourceExcerpt:
        'Bright petals and sweet nectar attract bees and butterflies, which carry pollen so flowers can grow into fruits.',
      concept: 'Flowers & pollination',
      difficulty: 'medium',
    },
    {
      id: 'pop-tf-4',
      statement: 'Grass and wheat have a single thick taproot like a carrot.',
      isTrue: false,
      explanation: 'False! Grass and wheat have bushy fibrous roots, while carrots have a taproot.',
      sourceExcerpt:
        'A fibrous root forms a bushy bunch of thin roots spreading from the base of the stem, as seen in grass, wheat, and onions.',
      concept: 'Root system (taproot & fibrous root)',
      difficulty: 'easy',
    },
    {
      id: 'pop-tf-5',
      statement: 'Transpiration is the process where seeds turn into metal stones.',
      isTrue: false,
      explanation: 'False! Transpiration is when leaves release excess water vapour through tiny pores.',
      sourceExcerpt:
        'Also releasing excess water vapour through tiny pores in a cooling process called transpiration.',
      concept: 'Leaves & transpiration',
      difficulty: 'medium',
    },
    {
      id: 'pop-tf-6',
      statement: 'Seeds have no stored food inside them and can never sprout into a new plant.',
      isTrue: false,
      explanation: 'False! Each seed carries a tiny baby plant packed with stored food ready to sprout with water and warmth.',
      sourceExcerpt:
        'Inside each fruit sit protected seeds—tiny baby plants packed with stored food, waiting for soil, water, and warmth to sprout into a brand-new plant.',
      concept: 'Fruits & seeds',
      difficulty: 'challenge',
    },
  ],
  faqs: [
    {
      question: 'What is the difference between a taproot and a fibrous root?',
      answer:
        'A taproot has one thick main root going straight down with tiny side roots (like carrots and mango trees), while a fibrous root is a bushy bunch of thin roots spreading out (like grass and wheat).',
      concept: 'Root system (taproot & fibrous root)',
    },
    {
      question: 'What job does the stem do?',
      answer:
        'The stem holds branches and leaves upright toward sunlight and works like a two-way pipeline, carrying water up from roots and cooked food down from leaves.',
      concept: 'Stem transport',
    },
    {
      question: 'What is transpiration?',
      answer:
        'Transpiration is the gentle cooling process in which plant leaves release extra water vapour into the air through tiny pores.',
      concept: 'Leaves & transpiration',
    },
    {
      question: 'Why do flowers have bright petals?',
      answer:
        'Bright petals and sweet nectar attract honeybees and butterflies so they carry pollen and help flowers grow into fruits with seeds.',
      concept: 'Flowers & pollination',
    },
    {
      question: 'What is inside a seed?',
      answer:
        'Inside every seed sits a tiny baby plant packed with stored food, waiting for soil, water, and warmth to sprout into a new plant.',
      concept: 'Fruits & seeds',
    },
  ],
};

export const STATES_OF_MATTER_CHAPTER: Chapter = {
  id: 'states-of-matter',
  title: 'States of Matter',
  subtitle: 'Solids, Liquids, Gases, and How Heat Changes Them',
  subject: 'Science',
  classLevel: 'Class 7',
  ageRange: 'Class 7 (Ages 12–13)',
  durationMinutes: 5,
  introSummary:
    'Discover why a steel tiffin keeps its shape, why milk flows into any cup, why agarbatti scent fills a room, and how heat changes states.',
  buddyIntroSpeech:
    'Namaste! Look around your study desk—your wooden pencil, a glass of water, and the air you breathe are all matter in three different states! Let us peek at the tiny particles inside them.',
  quickPrompts: [
    'Why do solids keep their own shape?',
    'How are liquids different from gases?',
    'What happens during melting and freezing?',
  ],
  sourceText:
    'Everything around us that has mass and takes up space is called matter—from your steel lunchbox and drinking water to the cool breeze entering the classroom window. All matter is built from millions of invisible tiny particles that move and pack together differently in three main physical states: solid, liquid, and gas. In a solid such as an ice cube, brick, marble, or wooden pencil, particles are packed very tightly together and only vibrate slightly in place. Because of this tight packing, a solid keeps both a fixed shape and a fixed volume, and cannot be squashed or poured easily. In a liquid such as milk, coconut oil, fruit juice, or water, particles sit fairly close together yet can slide smoothly past one another. That is why a liquid keeps a fixed volume—half a litre of milk always stays half a litre—but flows to take the shape of whichever tumbler, bottle, or bowl holds it. In a gas such as oxygen, cooking steam, or the fragrance of a lit agarbatti, particles are spread far apart and zoom quickly in every direction. A gas has neither a fixed shape nor a fixed volume; it expands freely to fill the entire container or room and can be compressed easily, like air pumped into a bicycle tyre. Adding or removing heat makes matter switch states cleanly without creating a brand-new substance. Heating turns solid ice into liquid water (melting) and liquid water into steam (boiling or evaporation). Cooling turns steam back into liquid drops (condensation) and liquid water into solid ice (freezing).',
  concepts: [
    'Matter & particles',
    'Solids (fixed shape & volume)',
    'Liquids (fixed volume, flows)',
    'Gases (fills space & compressible)',
    'Changing states with heat',
  ],
  conceptExplanations: [
    {
      concept: 'Matter & particles',
      explanation:
        'Matter is anything that has mass and takes up space. It is made of millions of tiny invisible particles whose spacing decides whether something is solid, liquid, or gas.',
    },
    {
      concept: 'Solids (fixed shape & volume)',
      explanation:
        'In solids like a pencil or ice cube, particles are tightly packed and vibrate in place, giving solids both a fixed shape and a fixed volume.',
    },
    {
      concept: 'Liquids (fixed volume, flows)',
      explanation:
        'In liquids like milk or water, particles slide smoothly past each other so liquids flow to take the shape of their container while keeping the same volume.',
    },
    {
      concept: 'Gases (fills space & compressible)',
      explanation:
        'In gases like air or steam, particles sit far apart and zip freely in every direction, so gases spread to fill any space and can be pressed into tyres or cylinders.',
    },
    {
      concept: 'Changing states with heat',
      explanation:
        'Heating causes melting (solid to liquid) and boiling or evaporation (liquid to gas), while cooling causes condensation (gas to liquid) and freezing (liquid to solid).',
    },
  ],
  steps: [
    {
      id: 'som-solids',
      stepNumber: 1,
      shortLabel: 'Solids',
      title: 'Tightly Packed Solids',
      subtitle: 'Fixed shape and fixed volume',
      narration:
        'Pick up a wooden ruler or a steel tiffin box. It stays the exact same shape whether it sits on your desk or inside your school bag. That is because particles inside a solid are packed shoulder-to-shoulder and only wiggle in place.',
      analogy:
        'Solid particles stand neatly like students lined up in a morning school assembly—everyone stays in their fixed spot!',
      takeaway: 'Solids have tightly packed particles, giving them a fixed shape and fixed volume.',
      expression: 'welcome',
      accent: 'violet',
    },
    {
      id: 'som-liquids',
      stepNumber: 2,
      shortLabel: 'Liquids',
      title: 'Flowing Liquids',
      subtitle: 'Fixed volume, changeable shape',
      narration:
        'Pour a cup of water into a tall glass, then into a wide katori. The water changes its shape instantly to match the vessel, yet the amount (volume) stays the same because liquid particles stay close while sliding smoothly over one another.',
      analogy:
        'Liquid particles move like people walking gently through a crowded mela—close together, yet able to glide around each other.',
      takeaway: 'Liquids have a fixed volume but flow to take the shape of their container.',
      expression: 'listening',
      accent: 'sky',
    },
    {
      id: 'som-gases',
      stepNumber: 3,
      shortLabel: 'Gases',
      title: 'Free-Zooming Gases',
      subtitle: 'No fixed shape, no fixed volume',
      narration:
        'When someone lights a fragrant agarbatti in one corner of a room, the pleasant scent soon reaches the far wall. Gas particles have lots of empty space between them and zoom rapidly everywhere, spreading to fill any space and compressing easily inside cycle tyres.',
      analogy:
        'Gas particles are like kids playing tag across a wide playground—spread far apart and zooming in every direction!',
      takeaway:
        'Gases have no fixed shape or volume; their far-apart particles fill the whole space and can be compressed.',
      expression: 'thinking',
      accent: 'sun',
    },
    {
      id: 'som-changes',
      stepNumber: 4,
      shortLabel: 'State Changes',
      title: 'Heat Switches Matter Between States',
      subtitle: 'Melting, boiling, condensation, and freezing',
      narration:
        'One material—like water—can visit all three states! Heating melts solid ice into liquid water and boils water into steam. Cooling condenses steam back into liquid drops and freezes liquid water into solid ice cubes in the freezer.',
      analogy:
        'Adding heat is like turning up upbeat music—particles gain energy, move faster, and spread farther apart!',
      takeaway:
        'Heating causes melting and boiling/evaporation; cooling causes condensation and freezing.',
      expression: 'celebrating',
      accent: 'leaf',
    },
  ],
  quiz: [
    {
      id: 'som-q1',
      prompt: 'What is matter?',
      options: [
        'Anything that has mass and takes up space',
        'Only things made of metal',
        'Only invisible air',
      ],
      correctIndex: 0,
      celebrationNote: 'Spot on! Anything with mass that occupies space is matter.',
      gentleHint: 'Remember the two key features shared by solids, liquids, and gases.',
      difficulty: 'easy',
      sourceExcerpt:
        'Everything around us that has mass and takes up space is called matter—from your steel lunchbox and drinking water to the cool breeze.',
    },
    {
      id: 'som-q2',
      prompt: 'Which state of matter keeps both a fixed shape and a fixed volume?',
      options: ['Solid', 'Liquid', 'Gas'],
      correctIndex: 0,
      celebrationNote: 'Yay! Solids like bricks and pencils hold both their shape and their volume.',
      gentleHint: 'Think about your wooden pencil or steel tiffin box.',
      difficulty: 'easy',
      sourceExcerpt:
        'Because of this tight packing, a solid keeps both a fixed shape and a fixed volume, and cannot be squashed easily.',
    },
    {
      id: 'som-q3',
      prompt: 'What happens when solid ice absorbs heat and turns into liquid water?',
      options: ['Melting', 'Freezing', 'Condensation'],
      correctIndex: 0,
      celebrationNote: 'Cool and right! Heating solid ice melts it into liquid water.',
      gentleHint: 'Think of a kulfi or ice cube left out on a warm afternoon!',
      difficulty: 'easy',
      sourceExcerpt:
        'Heating turns solid ice into liquid water (melting) and liquid water into steam (boiling or evaporation).',
    },
    {
      id: 'som-q4',
      prompt: 'Which state of matter takes the shape of any cup or bowl while keeping the same volume?',
      options: ['Liquid', 'Solid', 'Rock'],
      correctIndex: 0,
      celebrationNote: 'Spot on! Liquids flow to match their container while keeping a fixed volume.',
      gentleHint: 'Think of pouring half a litre of milk from a jug into a bowl.',
      difficulty: 'easy',
      sourceExcerpt:
        'A liquid keeps a fixed volume—half a litre of milk stays half a litre—but flows to take the shape of whichever tumbler or bowl holds it.',
    },
    {
      id: 'som-q5',
      prompt: 'How are particles arranged inside a solid like a wooden pencil?',
      options: [
        'Packed very tightly together, vibrating in place',
        'Spread very far apart zooming everywhere',
        'Floating freely with huge gaps',
      ],
      correctIndex: 0,
      celebrationNote: 'Exact! Tightly packed particles explain why solids stay rigid and firm.',
      gentleHint: 'Picture students standing neatly shoulder-to-shoulder in assembly.',
      difficulty: 'medium',
      sourceExcerpt:
        'In a solid such as an ice cube, brick, or wooden pencil, particles are packed very tightly together and only vibrate in place.',
    },
    {
      id: 'som-q6',
      prompt: 'Why can extra air be pumped and squeezed inside a bicycle tyre?',
      options: [
        'Gas particles are far apart and can be compressed easily',
        'Air is a hard solid',
        'Tyres melt air into rocks',
      ],
      correctIndex: 0,
      celebrationNote: 'Awesome! Large spaces between gas particles allow gases to be compressed easily.',
      gentleHint: 'Think about how much empty space sits between gas particles.',
      difficulty: 'medium',
      sourceExcerpt:
        'A gas has neither a fixed shape nor a fixed volume; it expands to fill the entire container or room and can be compressed easily, like air pumped into a bicycle tyre.',
    },
    {
      id: 'som-q7',
      prompt: 'What is the change called when cooling turns hot steam back into liquid water drops?',
      options: ['Condensation', 'Melting', 'Freezing'],
      correctIndex: 0,
      celebrationNote: 'Great job! Cooling a gas back into a liquid is condensation.',
      gentleHint: 'Think of steam hitting a cool steel plate held over a hot pot.',
      difficulty: 'medium',
      sourceExcerpt:
        'Cooling turns steam back into liquid drops (condensation) and liquid water into solid ice (freezing).',
    },
    {
      id: 'som-q8',
      prompt: 'Why can milk or coconut oil flow smoothly when poured?',
      options: [
        'Their particles stay close but can slide past one another freely',
        'They have no particles at all',
        'Their particles are glued rigid',
      ],
      correctIndex: 0,
      celebrationNote: 'Right! Sliding particles let liquids pour smoothly from one container to another.',
      gentleHint: 'Remember how liquid particles move compared to locked solid particles.',
      difficulty: 'medium',
      sourceExcerpt:
        'In a liquid such as milk, coconut oil, or water, particles sit close together yet can slide past one another freely.',
    },
    {
      id: 'som-q9',
      prompt: 'Why does the fragrance of a lit agarbatti in one corner soon spread across the whole room?',
      options: [
        'Gas particles move quickly in every direction and expand to fill the entire room',
        'The incense stick turns the room into a liquid',
        'Solid particles jump across walls',
      ],
      correctIndex: 0,
      celebrationNote: 'Brilliant reasoning! Fast-moving gas particles spread out to fill the whole room.',
      gentleHint: 'Think about how gas particles travel when released into open air.',
      difficulty: 'challenge',
      sourceExcerpt:
        'In a gas such as oxygen, cooking steam, or the fragrance of a lit agarbatti, particles are spread far apart and zoom quickly in every direction.',
    },
    {
      id: 'som-q10',
      prompt: 'When an ice cube melts into water and then boils into steam, does it become a brand-new chemical substance?',
      options: [
        'No—it is still water changing physical states with heat',
        'Yes—it turns into wood and iron',
        'Yes—it disappears from matter completely',
      ],
      correctIndex: 0,
      celebrationNote: 'Champion science insight! Changing state with heat only changes particle spacing, not the substance itself.',
      gentleHint: 'Check what the chapter says about switching states when heat is added or removed.',
      difficulty: 'challenge',
      sourceExcerpt:
        'Adding or removing heat makes matter switch states without creating a new substance.',
    },
  ],
  trueFalseStatements: [
    {
      id: 'som-tf-1',
      statement: 'Solids keep both a fixed shape and a fixed volume because their particles are tightly packed.',
      isTrue: true,
      explanation: 'True! Tightly packed particles only vibrate in place, keeping solids firm.',
      sourceExcerpt:
        'Because of this tight packing, a solid keeps both a fixed shape and a fixed volume, and cannot be squashed easily.',
      concept: 'Solids (fixed shape & volume)',
      difficulty: 'easy',
    },
    {
      id: 'som-tf-2',
      statement: 'Half a litre of milk poured into a bowl still has a volume of half a litre.',
      isTrue: true,
      explanation: 'True! Liquids change shape to fit their vessel, but their volume stays fixed.',
      sourceExcerpt:
        'A liquid keeps a fixed volume—half a litre of milk stays half a litre—but flows to take the shape of whichever tumbler or bowl holds it.',
      concept: 'Liquids (fixed volume, flows)',
      difficulty: 'easy',
    },
    {
      id: 'som-tf-3',
      statement: 'Gases can be compressed easily because their particles are spread far apart.',
      isTrue: true,
      explanation: 'True! That is why we can pump extra air into bicycle tyres.',
      sourceExcerpt:
        'It expands to fill the entire container or room and can be compressed easily, like air pumped into a bicycle tyre.',
      concept: 'Gases (fills space & compressible)',
      difficulty: 'medium',
    },
    {
      id: 'som-tf-4',
      statement: 'Air is not matter because we cannot see it with our eyes.',
      isTrue: false,
      explanation: 'False! Air has mass and takes up space (like filling a tyre or balloon), so air is definitely matter.',
      sourceExcerpt:
        'Everything around us that has mass and takes up space is called matter—from your steel lunchbox and drinking water to the cool breeze.',
      concept: 'Matter & particles',
      difficulty: 'easy',
    },
    {
      id: 'som-tf-5',
      statement: 'Freezing happens when we heat solid ice until it turns into steam.',
      isTrue: false,
      explanation: 'False! Freezing happens when cooling turns liquid water into solid ice.',
      sourceExcerpt:
        'Cooling turns steam back into liquid drops (condensation) and liquid water into solid ice (freezing).',
      concept: 'Changing states with heat',
      difficulty: 'medium',
    },
    {
      id: 'som-tf-6',
      statement: 'Liquids have tightly locked particles that can never slide past one another.',
      isTrue: false,
      explanation: 'False! Liquid particles slide past one another freely, which allows liquids to flow.',
      sourceExcerpt:
        'In a liquid such as milk, coconut oil, or water, particles sit close together yet can slide past one another freely.',
      concept: 'Liquids (fixed volume, flows)',
      difficulty: 'challenge',
    },
  ],
  faqs: [
    {
      question: 'Why do solids keep their own shape?',
      answer:
        'In a solid, tiny particles are packed very tightly together and only vibrate in place, so the object keeps a fixed shape and volume.',
      concept: 'Solids (fixed shape & volume)',
    },
    {
      question: 'How are liquids different from gases?',
      answer:
        'Liquids have close sliding particles with a fixed volume, while gases have far-apart fast-moving particles with no fixed shape or volume that spread to fill any room.',
      concept: 'Liquids (fixed volume, flows)',
    },
    {
      question: 'What happens during melting and freezing?',
      answer:
        'Heating causes melting (turning solid ice into liquid water), while cooling causes freezing (turning liquid water back into solid ice).',
      concept: 'Changing states with heat',
    },
    {
      question: 'Why can air be pumped tightly into a bicycle tyre?',
      answer:
        'Air is a gas with lots of space between its particles, so it can be compressed easily into a tyre.',
      concept: 'Gases (fills space & compressible)',
    },
    {
      question: 'What is matter made of?',
      answer:
        'All matter—solid, liquid, or gas—has mass, takes up space, and is built from millions of tiny invisible particles.',
      concept: 'Matter & particles',
    },
  ],
};
