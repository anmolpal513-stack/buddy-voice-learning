import type { Chapter } from '../types/app';

export const PHOTOSYNTHESIS_CHAPTER: Chapter = {
  id: 'photosynthesis',
  title: 'Photosynthesis',
  subtitle: 'The Sunlight Kitchen Inside Every Green Leaf',
  subject: 'Science',
  classLevel: 'Class 6',
  ageRange: 'Class 6 (Ages 11–12)',
  durationMinutes: 5,
  introSummary:
    'Discover how a tulsi plant on a sunny balcony turns morning light, cool water, and gentle breezes into its own sweet food.',
  buddyIntroSpeech:
    'Namaste! Ready to peek inside a green leaf? Every sunny morning, plants open a tiny kitchen right inside their leaves. Let us see how they cook without a stove!',
  quickPrompts: [
    'Why are leaves green?',
    'What do plants cook for lunch?',
    'How do plants help us breathe?',
  ],
  sourceText:
    'Every sunny morning, green plants quietly run a tiny food factory inside their leaves through a process called photosynthesis. Unlike people and animals, plants do not walk to a kitchen or pack a tiffin box. Instead, a tulsi plant on a bright balcony spreads its leaves to catch warm sunlight, which acts as the power switch for cooking food. Deep under the pot or garden soil, thin roots work like underground drinking straws, pulling water up through the stem into every leaf after watering or a monsoon shower. At the same time, microscopic pores on the underside of each leaf, called stomata, breathe in a gas from the surrounding air known as carbon dioxide. Inside the leaf sits a special natural green pigment called chlorophyll. Chlorophyll gives leaves their bright green colour and traps sunlight energy so the plant can gently mix water and carbon dioxide together without any flame or smoke. Once this sunny recipe is complete, the plant creates two important things. First, it makes a mild natural sugar called glucose that travels through the plant to feed growing stems, fresh buds, flowers, and juicy fruits like mangoes. Extra food is often stored as starch in roots, stems, or seeds for later use. Second, leaves release fresh oxygen back into the air through their stomata—the very gas humans and animals breathe every moment. Because green plants make their own food and refill the air with oxygen, every tree, shrub, and balcony sapling keeps our living world healthy and bright.',
  concepts: [
    'Sunlight energy',
    'Roots & water uptake',
    'Stomata & carbon dioxide',
    'Chlorophyll',
    'Glucose & oxygen',
  ],
  conceptExplanations: [
    {
      concept: 'Sunlight energy',
      explanation:
        'Sunlight acts like the solar power switch for a plant’s leaf kitchen. Green leaves soak up morning sunbeams to get the energy needed to turn water and air into food.',
    },
    {
      concept: 'Roots & water uptake',
      explanation:
        'Underground roots work like tiny drinking straws that sip water from damp soil after watering or rain and send it upward through the stem to every leaf.',
    },
    {
      concept: 'Stomata & carbon dioxide',
      explanation:
        'Stomata are microscopic pores under each leaf that open like tiny doors to breathe in carbon dioxide gas from the surrounding air.',
    },
    {
      concept: 'Chlorophyll',
      explanation:
        'Chlorophyll is the natural green pigment inside leaves that gives plants their green colour and acts like the head chef catching sunlight energy.',
    },
    {
      concept: 'Glucose & oxygen',
      explanation:
        'Photosynthesis produces a sweet plant sugar called glucose for growth and releases fresh oxygen gas into the breeze for people and animals to breathe.',
    },
  ],
  steps: [
    {
      id: 'morning-sunlight',
      stepNumber: 1,
      shortLabel: 'Sunlight',
      title: 'Catching Morning Sunlight',
      subtitle: 'Light is the fuel for the leaf kitchen',
      narration:
        'Imagine stepping onto a verandah just after sunrise. A little tulsi plant stretches its leaves wide open. Unlike us, plants do not walk to the kitchen or open a tiffin box. Instead, their leaves catch warm sunbeams and save that bright energy to power their cooking.',
      analogy:
        'Think of every green leaf like a tiny solar panel soaking up sunshine all morning.',
      takeaway: 'Sunlight gives the plant the energy it needs to start making food.',
      expression: 'welcome',
      accent: 'sun',
    },
    {
      id: 'water-and-air',
      stepNumber: 2,
      shortLabel: 'Water & Air',
      title: 'Sipping Water and Breathing Air',
      subtitle: 'Two simple ingredients from soil and sky',
      narration:
        'Deep beneath the pot or garden soil, thin roots act like thirsty straws, sipping up water after you water the plant or after a monsoon shower. At the very same time, tiny hidden pores called stomata under each leaf gently breathe in a gas from the air called carbon dioxide.',
      analogy:
        'Roots are drinking straws for water, while microscopic doors under the leaf welcome in fresh air.',
      takeaway:
        'Plants gather water through their roots and carbon dioxide through tiny leaf pores called stomata.',
      expression: 'listening',
      accent: 'sky',
    },
    {
      id: 'green-kitchen',
      stepNumber: 3,
      shortLabel: 'Chlorophyll',
      title: 'The Green Helper Called Chlorophyll',
      subtitle: 'Why leaves glow in shades of green',
      narration:
        'Inside every leaf sits a special natural green colour called chlorophyll. Chlorophyll is the head chef! It grabs the sunlight energy and mixes the water and carbon dioxide together quietly, with zero smoke and zero clatter.',
      analogy:
        'If the leaf is a kitchen, chlorophyll is the bright green apron-wearing chef who brings every ingredient together.',
      takeaway: 'Chlorophyll gives leaves their green colour and captures sunlight for cooking.',
      expression: 'thinking',
      accent: 'violet',
    },
    {
      id: 'sweet-food-and-oxygen',
      stepNumber: 4,
      shortLabel: 'Food & Air',
      title: 'Sweet Food and a Gift of Fresh Air',
      subtitle: 'Glucose for the plant, oxygen for the world',
      narration:
        'Once the leaf finishes cooking, two wonderful things are ready! First, the plant makes a mild natural sugar called glucose that helps it grow tall stems, mango blossoms, and new buds. Second, the leaf releases fresh oxygen back into the breeze—the very air we breathe every moment.',
      analogy:
        'Every time a leaf makes its own lunch, it shares a free breath of crisp oxygen with everyone nearby.',
      takeaway:
        'Photosynthesis produces glucose food for the plant and fresh oxygen for people and animals.',
      expression: 'celebrating',
      accent: 'leaf',
    },
  ],
  quiz: [
    {
      id: 'q-energy-source',
      prompt: 'What gives a green leaf the energy to start cooking its food?',
      options: ['Warm sunlight', 'Cold moonlight', 'Loud thunder'],
      correctIndex: 0,
      celebrationNote:
        'Spot on! Bright sunlight powers the leaf kitchen so the plant can cook.',
      gentleHint:
        'Good try! Remember how a balcony tulsi plant stretches toward the morning sky for bright light.',
      difficulty: 'easy',
      sourceExcerpt:
        'A tulsi plant on a bright balcony spreads its leaves to catch warm sunlight, which acts as the power switch for cooking food.',
    },
    {
      id: 'q-green-helper',
      prompt: 'What is the special green helper inside leaves that catches sunlight?',
      options: ['Raindrops', 'Chlorophyll', 'Pebbles'],
      correctIndex: 1,
      celebrationNote:
        'Yay! Chlorophyll gives leaves their lovely green colour and captures sunbeams.',
      gentleHint:
        'Almost there! Think of the name of the green pigment living inside every leaf.',
      difficulty: 'easy',
      sourceExcerpt:
        'Inside the leaf sits a special natural green pigment called chlorophyll. Chlorophyll gives leaves their bright green colour and traps sunlight energy.',
    },
    {
      id: 'q-gift-to-us',
      prompt: 'Which helpful gas do plants release into the air after making their food?',
      options: ['Smoke', 'Oxygen', 'Sand'],
      correctIndex: 1,
      celebrationNote:
        'Brilliant! Plants gift fresh oxygen to the air so we can breathe happily.',
      gentleHint:
        'Think of the fresh gas humans and animals breathe in every single second!',
      difficulty: 'easy',
      sourceExcerpt:
        'Leaves release fresh oxygen back into the air through their stomata—the very gas humans and animals breathe every moment.',
    },
    {
      id: 'q-extra-food-starch',
      prompt: 'How do plants often store extra food made during photosynthesis for later use?',
      options: ['As starch', 'As chalk dust', 'As iron rust'],
      correctIndex: 0,
      celebrationNote:
        'Great job! Plants store extra glucose as starch in roots, stems, or seeds.',
      gentleHint:
        'Check what form plants keep their saved extra food in for later.',
      difficulty: 'easy',
      sourceExcerpt:
        'Extra food is often stored as starch in roots, stems, or seeds for later use.',
    },
    {
      id: 'q-roots-role',
      prompt: 'How does water travel from garden soil into a tulsi plant?',
      options: [
        'Through thin roots acting like straws',
        'Through flower petals',
        'Through dry fallen leaves',
      ],
      correctIndex: 0,
      celebrationNote:
        'Correct! Roots pull water up from damp soil like tiny underground drinking straws.',
      gentleHint:
        'Look below the pot soil—which part of the plant sips water after you water it?',
      difficulty: 'medium',
      sourceExcerpt:
        'Deep under the pot or garden soil, thin roots work like underground drinking straws, pulling water up through the stem into every leaf.',
    },
    {
      id: 'q-leaf-pores',
      prompt: 'What are the tiny hidden pores under each leaf that breathe in carbon dioxide?',
      options: ['Branches', 'Stomata', 'Seeds'],
      correctIndex: 1,
      celebrationNote:
        'Super! Stomata are the tiny leaf doors that welcome carbon dioxide inside.',
      gentleHint:
        'Recall the special science name of the microscopic pores under a leaf.',
      difficulty: 'medium',
      sourceExcerpt:
        'Microscopic pores on the underside of each leaf, called stomata, breathe in a gas from the surrounding air known as carbon dioxide.',
    },
    {
      id: 'q-plant-sugar',
      prompt: 'What is the mild natural sugar plants cook to grow stems and new buds?',
      options: ['Salt', 'Glucose', 'Chalk'],
      correctIndex: 1,
      celebrationNote:
        'Awesome! Glucose is the gentle plant sugar that feeds growing stems, buds, and blossoms.',
      gentleHint:
        'It is the sweet natural sugar made right inside the leaf kitchen.',
      difficulty: 'medium',
      sourceExcerpt:
        'First, it makes a mild natural sugar called glucose that travels through the plant to feed growing stems, fresh buds, flowers, and juicy fruits.',
    },
    {
      id: 'q-gas-in',
      prompt: 'Which gas from the surrounding air do leaves breathe in as an ingredient?',
      options: ['Carbon dioxide', 'Steam', 'Helium'],
      correctIndex: 0,
      celebrationNote:
        'Spot on! Plants take in carbon dioxide from the air and combine it with water and sunlight.',
      gentleHint:
        'Remember the two gases: plants release oxygen out, and breathe in another gas through stomata.',
      difficulty: 'medium',
      sourceExcerpt:
        'Microscopic pores on the underside of each leaf, called stomata, breathe in a gas from the surrounding air known as carbon dioxide.',
    },
    {
      id: 'q-dark-room-challenge',
      prompt: 'If you keep a potted plant in a dark cupboard for days, why does its cooking slow down?',
      options: [
        'It misses bright sunlight energy',
        'Its roots turn into leaves',
        'Soil disappears overnight',
      ],
      correctIndex: 0,
      celebrationNote:
        'Clever thinking! Without sunlight energy, chlorophyll cannot power the leaf kitchen.',
      gentleHint: 'Ask yourself what acts like the solar power switch in photosynthesis.',
      difficulty: 'challenge',
      sourceExcerpt:
        'A tulsi plant on a bright balcony spreads its leaves to catch warm sunlight, which acts as the power switch for cooking food.',
    },
    {
      id: 'q-three-ingredients-challenge',
      prompt: 'Which trio does chlorophyll bring together inside a green leaf to make glucose?',
      options: [
        'Sunlight, water, and carbon dioxide',
        'Moonlight, stones, and oxygen',
        'Wind, soil pebbles, and nectar',
      ],
      correctIndex: 0,
      celebrationNote:
        'Champion answer! Sunlight, water, and carbon dioxide are the exact three essentials for photosynthesis.',
      gentleHint: 'Combine light energy from the sun with the ingredients from roots and air.',
      difficulty: 'challenge',
      sourceExcerpt:
        'Chlorophyll gives leaves their bright green colour and traps sunlight energy so the plant can gently mix water and carbon dioxide together.',
    },
  ],
  trueFalseStatements: [
    {
      id: 'ps-tf-1',
      statement: 'Chlorophyll gives green leaves their colour and captures sunlight energy.',
      isTrue: true,
      explanation: 'True! Chlorophyll is the green pigment that traps sunlight for cooking plant food.',
      sourceExcerpt:
        'Chlorophyll gives leaves their bright green colour and traps sunlight energy.',
      concept: 'Chlorophyll',
      difficulty: 'easy',
    },
    {
      id: 'ps-tf-2',
      statement: 'Plants release fresh oxygen gas into the air after making food.',
      isTrue: true,
      explanation: 'True! Leaves release oxygen through stomata so humans and animals can breathe.',
      sourceExcerpt:
        'Leaves release fresh oxygen back into the air through their stomata—the very gas humans and animals breathe every moment.',
      concept: 'Glucose & oxygen',
      difficulty: 'easy',
    },
    {
      id: 'ps-tf-3',
      statement: 'Roots pull water up from the soil like tiny underground drinking straws.',
      isTrue: true,
      explanation: 'True! Roots sip water from damp soil and send it through the stem to the leaves.',
      sourceExcerpt:
        'Deep under the pot or garden soil, thin roots work like underground drinking straws, pulling water up through the stem into every leaf.',
      concept: 'Roots & water uptake',
      difficulty: 'medium',
    },
    {
      id: 'ps-tf-4',
      statement: 'Plants cook food best inside a dark cupboard using moonlight and rocks.',
      isTrue: false,
      explanation: 'False! Plants need bright sunlight, water, and carbon dioxide—not moonlight or rocks.',
      sourceExcerpt:
        'A tulsi plant on a bright balcony spreads its leaves to catch warm sunlight, which acts as the power switch for cooking food.',
      concept: 'Sunlight energy',
      difficulty: 'easy',
    },
    {
      id: 'ps-tf-5',
      statement: 'Stomata are giant holes in the soil where roots store pebbles.',
      isTrue: false,
      explanation: 'False! Stomata are microscopic pores on the underside of leaves that take in carbon dioxide.',
      sourceExcerpt:
        'Microscopic pores on the underside of each leaf, called stomata, breathe in a gas from the surrounding air known as carbon dioxide.',
      concept: 'Stomata & carbon dioxide',
      difficulty: 'medium',
    },
    {
      id: 'ps-tf-6',
      statement: 'Glucose is a salty mineral that plants dig out of dry sand.',
      isTrue: false,
      explanation: 'False! Glucose is a mild natural sugar made inside green leaves during photosynthesis.',
      sourceExcerpt:
        'First, it makes a mild natural sugar called glucose that travels through the plant to feed growing stems, fresh buds, flowers, and juicy fruits.',
      concept: 'Glucose & oxygen',
      difficulty: 'challenge',
    },
  ],
  faqs: [
    {
      question: 'Why are leaves green?',
      answer:
        'Leaves look green because they contain a natural green pigment called chlorophyll, which catches sunlight energy to help the leaf cook food.',
      concept: 'Chlorophyll',
    },
    {
      question: 'What do plants cook for lunch?',
      answer:
        'Plants cook a mild natural sugar called glucose by mixing sunlight, water from their roots, and carbon dioxide from the air.',
      concept: 'Glucose & oxygen',
    },
    {
      question: 'How do plants help us breathe?',
      answer:
        'While making food, leaves take in carbon dioxide and release fresh oxygen gas through their stomata—the very oxygen we breathe every moment.',
      concept: 'Glucose & oxygen',
    },
    {
      question: 'What are stomata?',
      answer:
        'Stomata are tiny microscopic pores on the underside of leaves that open like small doors to take in carbon dioxide and release oxygen.',
      concept: 'Stomata & carbon dioxide',
    },
    {
      question: 'How does water reach the leaves of a plant?',
      answer:
        'Thin underground roots act like drinking straws, sipping water from damp soil and sending it upward through the stem to every leaf.',
      concept: 'Roots & water uptake',
    },
  ],
};

export const SOLAR_SYSTEM_CHAPTER: Chapter = {
  id: 'solar-system',
  title: 'Solar System',
  subtitle: 'Our Cosmic Neighbourhood Around the Bright Sun',
  subject: 'Science',
  classLevel: 'Class 6',
  ageRange: 'Class 6 (Ages 11–12)',
  durationMinutes: 5,
  introSummary:
    'Zoom out past your rooftop night sky to meet the glowing Sun, four rocky inner planets, and four giant outer worlds.',
  buddyIntroSpeech:
    'Namaste, space explorer! Ever gazed up at the stars from a terrace at night? Let us hop into our imagination spaceship and visit all eight planets circling our Sun!',
  quickPrompts: [
    'Why does the Sun hold the planets in orbit?',
    'Which planet has bright icy rings?',
    'Why is Earth just right for life?',
  ],
  sourceText:
    'High above our rooftop sky stretches a vast cosmic neighbourhood called the Solar System. Right at its centre shines the Sun, a huge ball of hot glowing gas that lights up our mornings, powers weather, and warms our entire world. The Sun’s invisible pull, called gravity, acts like a steady ribbon keeping eight planets travelling around it along smooth oval paths known as orbits. Closest to the Sun move four solid, rocky inner planets: Mercury, Venus, Earth, and Mars. Speedy Mercury zips around the Sun fastest of all, while thick-clouded Venus traps heat like a blanket and glows as the hottest planet in our sky. Earth sits in a cozy middle zone that is neither too scorching nor too freezing, sparkling with deep liquid oceans, green forests, and breathable air for living things. Next comes dusty Mars, whose iron-rich soil gives it a famous reddish-orange glow. Beyond a wide belt of rocky asteroids spin four colossal outer planets with no solid ground to stand on. Jupiter is the largest planet of all, painted with colourful stormy cloud bands and a giant swirling Great Red Spot. Beside Jupiter orbits Saturn, famous for its wide shimmering rings made of countless chunks of ice and rock. Still farther out in the chilly distance travel two icy blue giants: Uranus, which rolls tilted sideways like a tumbling barrel, and deep-blue Neptune, swept by the fastest winds in our Solar System. Alongside planets, natural moons like Earth’s Moon orbit their host worlds, making space an endless wonder to study and explore.',
  concepts: [
    'The Sun & gravity',
    'Orbits',
    'Rocky inner planets',
    'Gas giants (Jupiter & Saturn)',
    'Ice giants (Uranus & Neptune)',
  ],
  conceptExplanations: [
    {
      concept: 'The Sun & gravity',
      explanation:
        'The Sun is the glowing star at the centre of our Solar System. Its invisible pulling force called gravity holds all eight planets steadily around it.',
    },
    {
      concept: 'Orbits',
      explanation:
        'An orbit is the smooth oval path each planet follows as it travels round and round the Sun without flying off into deep space.',
    },
    {
      concept: 'Rocky inner planets',
      explanation:
        'Mercury, Venus, Earth, and Mars are the four inner planets closest to the Sun. They have solid rocky surfaces, and Earth has liquid water and air for life.',
    },
    {
      concept: 'Gas giants (Jupiter & Saturn)',
      explanation:
        'Jupiter and Saturn are huge outer planets made mostly of swirling gases with no solid ground. Jupiter is the largest planet, and Saturn wears bright rings of ice and rock.',
    },
    {
      concept: 'Ice giants (Uranus & Neptune)',
      explanation:
        'Uranus and Neptune are chilly blue giants at the far edge of the Solar System. Uranus rolls tilted sideways, and Neptune whips with the fastest winds.',
    },
  ],
  steps: [
    {
      id: 'sun-the-anchor',
      stepNumber: 1,
      shortLabel: 'The Sun',
      title: 'The Sun: Our Glowing Star Anchor',
      subtitle: 'Light, warmth, and an invisible pull called gravity',
      narration:
        'Right at the centre of our Solar System shines a huge ball of hot glowing gas—our Sun! Even though the Sun is millions of kilometres away, its warmth lights up Indian mornings and its invisible pull called gravity keeps all eight planets travelling around it on smooth oval paths called orbits.',
      analogy:
        'Imagine swinging a spinning top tied to an invisible ribbon—gravity is the Sun’s gentle ribbon holding every planet on track.',
      takeaway:
        'The Sun is a star whose light warms our worlds and whose gravity keeps eight planets in orbit.',
      expression: 'welcome',
      accent: 'sun',
    },
    {
      id: 'rocky-inner-planets',
      stepNumber: 2,
      shortLabel: 'Rocky Worlds',
      title: 'The Four Rocky Inner Neighbours',
      subtitle: 'Mercury, Venus, Earth, and rusty red Mars',
      narration:
        'Closest to the Sun live four solid, rocky planets. Speedy Mercury zips around the Sun fastest, cloudy Venus glows hottest like a bright evening star, our home Earth sparkles with blue oceans and breathable air, and dusty Mars shines reddish-orange because of iron-rich soil.',
      analogy:
        'Picture four solid cricket balls circling closest to a campfire—Earth sits at the cozy spot that is neither too hot nor too freezing.',
      takeaway:
        'Mercury, Venus, Earth, and Mars are the four rocky inner planets closest to the Sun.',
      expression: 'listening',
      accent: 'sky',
    },
    {
      id: 'giant-outer-worlds',
      stepNumber: 3,
      shortLabel: 'Gas Giants',
      title: 'Jupiter and Saturn: The Swirling Giants',
      subtitle: 'Colossal worlds of clouds and dazzling rings',
      narration:
        'Farther out past the rocky asteroid belt float two enormous gas giants with no solid ground to stand on. Jupiter is the largest planet of all, wearing colourful stormy stripes and a swirling Great Red Spot. Next is Saturn, famous for its wide, shimmering rings made of countless chunks of ice and rock.',
      analogy:
        'If Earth were the size of a little marble, giant Jupiter would be as big as a basketball!',
      takeaway:
        'Jupiter is the biggest planet, and Saturn is known for its bright rings of ice and rock.',
      expression: 'thinking',
      accent: 'violet',
    },
    {
      id: 'icy-far-edge',
      stepNumber: 4,
      shortLabel: 'Ice Giants',
      title: 'Uranus, Neptune, and Our Place in Space',
      subtitle: 'Blue breezy worlds at the chilly edge',
      narration:
        'Way out in the freezing outer neighbourhood spin two icy blue giants: Uranus, which rolls along tilted sideways like a tumbling barrel, and deep-blue Neptune, whipped by the fastest winds in the Solar System. Looking back from so far away, our Earth looks like a tiny, precious blue pearl.',
      analogy:
        'While other planets spin upright like spinning tops, Uranus rolls sideways like a wheel down a lane.',
      takeaway:
        'Uranus tilts sideways as it orbits, and windy Neptune sits farthest among the eight planets.',
      expression: 'celebrating',
      accent: 'leaf',
    },
  ],
  quiz: [
    {
      id: 'ss-q1',
      prompt: 'What sits right at the centre of our Solar System?',
      options: ['The Moon', 'The Sun', 'Saturn'],
      correctIndex: 1,
      celebrationNote: 'Spot on! The Sun is our glowing star right at the centre.',
      gentleHint: 'Think of the bright glowing star that lights up every morning!',
      difficulty: 'easy',
      sourceExcerpt:
        'Right at its centre shines the Sun, a huge ball of hot glowing gas that lights up our mornings and warms our planet.',
    },
    {
      id: 'ss-q2',
      prompt: 'How many planets travel in orbits around our Sun?',
      options: ['Four planets', 'Eight planets', 'Twenty planets'],
      correctIndex: 1,
      celebrationNote: 'Yay! Eight planets—four rocky inner worlds and four giant outer worlds.',
      gentleHint: 'Count the four inner planets plus the four outer giants.',
      difficulty: 'easy',
      sourceExcerpt:
        'The Sun’s invisible pull, called gravity, acts like a steady ribbon keeping eight planets travelling around it along smooth oval paths known as orbits.',
    },
    {
      id: 'ss-q3',
      prompt: 'Which planet is famous for its wide shimmering rings of ice and rock?',
      options: ['Mercury', 'Saturn', 'Mars'],
      correctIndex: 1,
      celebrationNote:
        'Brilliant! Saturn’s glittering rings are made of countless pieces of ice and rock.',
      gentleHint: 'Look at the ringed gas giant orbiting beside Jupiter.',
      difficulty: 'easy',
      sourceExcerpt:
        'Beside Jupiter orbits Saturn, famous for its wide shimmering rings made of countless chunks of ice and rock.',
    },
    {
      id: 'ss-q4',
      prompt: 'Which rocky planet is closest to the Sun and travels around it fastest?',
      options: ['Mercury', 'Neptune', 'Jupiter'],
      correctIndex: 0,
      celebrationNote: 'Speedy answer! Mercury orbits closest to the Sun and zips around fastest.',
      gentleHint: 'Remember the first of the four rocky inner planets.',
      difficulty: 'easy',
      sourceExcerpt:
        'Speedy Mercury zips around the Sun fastest, while thick-clouded Venus traps heat and glows as the hottest planet.',
    },
    {
      id: 'ss-q5',
      prompt: 'What invisible force from the Sun keeps every planet moving smoothly in its orbit?',
      options: ['Gravity', 'Raindrops', 'Thunder'],
      correctIndex: 0,
      celebrationNote: 'Awesome! Gravity acts like an invisible ribbon keeping planets on track.',
      gentleHint: 'Recall the name of the Sun’s gentle invisible pull.',
      difficulty: 'medium',
      sourceExcerpt:
        'The Sun’s invisible pull, called gravity, acts like a steady ribbon keeping eight planets travelling around it.',
    },
    {
      id: 'ss-q6',
      prompt: 'Why does dusty Mars glow with a reddish-orange colour?',
      options: [
        'Because of iron-rich soil',
        'Because it is covered in red flowers',
        'Because it is made of fire',
      ],
      correctIndex: 0,
      celebrationNote: 'Correct! Rusty, iron-rich dust gives Mars its famous reddish glow.',
      gentleHint: 'Think about the mineral in Mars’s dusty soil.',
      difficulty: 'medium',
      sourceExcerpt:
        'Next comes dusty Mars, whose iron-rich soil gives it a reddish-orange glow.',
    },
    {
      id: 'ss-q7',
      prompt: 'Which planet is the largest in our entire Solar System?',
      options: ['Venus', 'Jupiter', 'Neptune'],
      correctIndex: 1,
      celebrationNote:
        'Spot on! Giant Jupiter is so huge that Earth would look like a marble next to a basketball.',
      gentleHint: 'Remember the giant planet with stormy stripes and the Great Red Spot!',
      difficulty: 'medium',
      sourceExcerpt:
        'Jupiter is the largest planet of all, painted with stormy cloud bands and a giant swirling Great Red Spot.',
    },
    {
      id: 'ss-q8',
      prompt: 'Which icy outer planet rolls along tilted sideways like a tumbling barrel?',
      options: ['Uranus', 'Mercury', 'Earth'],
      correctIndex: 0,
      celebrationNote: 'Nice catch! Uranus spins tilted on its side unlike the other planets.',
      gentleHint: 'Look at the icy blue giant that rolls sideways like a wheel.',
      difficulty: 'medium',
      sourceExcerpt:
        'Uranus, which rolls tilted sideways like a tumbling barrel, and deep-blue Neptune.',
    },
    {
      id: 'ss-q9',
      prompt: 'Why can an astronaut stand on Mars but not walk on the surface of Jupiter?',
      options: [
        'Mars is rocky, while Jupiter is a gas giant with no solid ground',
        'Jupiter has too many trees',
        'Mars is farther from the Sun than Neptune',
      ],
      correctIndex: 0,
      celebrationNote:
        'Clever deduction! Inner planets like Mars have solid rock, whereas gas giants are swirling clouds.',
      gentleHint: 'Compare the rocky inner planets with the outer gas giants.',
      difficulty: 'challenge',
      sourceExcerpt:
        'Beyond a belt of rocky asteroids spin four colossal outer planets with no solid ground to stand on.',
    },
    {
      id: 'ss-q10',
      prompt: 'Which planet is known for the fastest winds at the chilly outer edge of our Solar System?',
      options: ['Venus', 'Neptune', 'Mercury'],
      correctIndex: 1,
      celebrationNote:
        'Space champion! Deep-blue Neptune sits farthest out and whips with the fastest winds.',
      gentleHint: 'Revisit the windy deep-blue giant farthest from the Sun.',
      difficulty: 'challenge',
      sourceExcerpt:
        'Deep-blue Neptune, swept by the fastest winds in our Solar System.',
    },
  ],
  trueFalseStatements: [
    {
      id: 'ss-tf-1',
      statement: 'The Sun’s gravity keeps all eight planets moving in smooth oval orbits.',
      isTrue: true,
      explanation: 'True! Gravity is the Sun’s invisible pull that holds every planet in its orbit.',
      sourceExcerpt:
        'The Sun’s invisible pull, called gravity, acts like a steady ribbon keeping eight planets travelling around it along smooth oval paths known as orbits.',
      concept: 'The Sun & gravity',
      difficulty: 'easy',
    },
    {
      id: 'ss-tf-2',
      statement: 'Mercury, Venus, Earth, and Mars are the four rocky inner planets.',
      isTrue: true,
      explanation: 'True! These four planets closest to the Sun all have solid rocky surfaces.',
      sourceExcerpt:
        'Closest to the Sun move four solid, rocky inner planets: Mercury, Venus, Earth, and Mars.',
      concept: 'Rocky inner planets',
      difficulty: 'easy',
    },
    {
      id: 'ss-tf-3',
      statement: 'Saturn’s wide shimmering rings are made of chunks of ice and rock.',
      isTrue: true,
      explanation: 'True! Countless pieces of ice and rock orbit Saturn to form its dazzling rings.',
      sourceExcerpt:
        'Beside Jupiter orbits Saturn, famous for its wide shimmering rings made of countless chunks of ice and rock.',
      concept: 'Gas giants (Jupiter & Saturn)',
      difficulty: 'medium',
    },
    {
      id: 'ss-tf-4',
      statement: 'Earth is the largest planet in the Solar System.',
      isTrue: false,
      explanation: 'False! Jupiter is the largest planet of all—much bigger than Earth.',
      sourceExcerpt:
        'Jupiter is the largest planet of all, painted with stormy cloud bands and a giant swirling Great Red Spot.',
      concept: 'Gas giants (Jupiter & Saturn)',
      difficulty: 'easy',
    },
    {
      id: 'ss-tf-5',
      statement: 'Mercury is the coldest planet because it sits farthest from the Sun.',
      isTrue: false,
      explanation: 'False! Mercury is the closest planet to the Sun; Neptune sits farthest out.',
      sourceExcerpt:
        'Speedy Mercury zips around the Sun fastest, while thick-clouded Venus traps heat and glows as the hottest planet.',
      concept: 'Rocky inner planets',
      difficulty: 'medium',
    },
    {
      id: 'ss-tf-6',
      statement: 'Uranus spins straight upright while Neptune has no wind at all.',
      isTrue: false,
      explanation: 'False! Uranus rolls tilted sideways, and Neptune has the fastest winds in our Solar System.',
      sourceExcerpt:
        'Uranus, which rolls tilted sideways like a tumbling barrel, and deep-blue Neptune, swept by the fastest winds in our Solar System.',
      concept: 'Ice giants (Uranus & Neptune)',
      difficulty: 'challenge',
    },
  ],
  faqs: [
    {
      question: 'Why does the Sun hold the planets in orbit?',
      answer:
        'The Sun has a strong invisible pulling force called gravity that acts like a steady ribbon, keeping all eight planets moving smoothly around it.',
      concept: 'The Sun & gravity',
    },
    {
      question: 'Which planet has bright icy rings?',
      answer:
        'Saturn is famous for its wide shimmering rings made of countless chunks of ice and rock circling around the planet.',
      concept: 'Gas giants (Jupiter & Saturn)',
    },
    {
      question: 'Why is Earth just right for life?',
      answer:
        'Earth sits at a cozy distance from the Sun—neither too hot nor too freezing—and has liquid blue oceans and breathable air.',
      concept: 'Rocky inner planets',
    },
    {
      question: 'What is an orbit?',
      answer:
        'An orbit is the smooth oval path a planet follows as it travels around the Sun, held steadily in place by gravity.',
      concept: 'Orbits',
    },
    {
      question: 'Why is Mars called the red planet?',
      answer:
        'Mars glows reddish-orange because its dusty surface is packed with iron-rich soil.',
      concept: 'Rocky inner planets',
    },
  ],
};

export const WATER_CYCLE_CHAPTER: Chapter = {
  id: 'water-cycle',
  title: 'The Water Cycle',
  subtitle: 'A Monsoon Raindrop’s Big Sky Adventure',
  subject: 'Science',
  classLevel: 'Class 6',
  ageRange: 'Class 6 (Ages 11–12)',
  durationMinutes: 4,
  introSummary:
    'Follow a tiny drop of water as summer sunshine lifts it from a village pond into monsoon clouds and back to earth.',
  buddyIntroSpeech:
    'Namaste! Have you ever wondered where monsoon rain comes from? Let us follow one cheerful raindrop on its round trip from pond to cloud and back!',
  quickPrompts: [
    'How do clouds form in the sky?',
    'What is evaporation?',
    'Where does rainwater go?',
  ],
  sourceText:
    'Have you ever wondered where the dark monsoon clouds above your rooftop come from? Earth recycles the exact same water again and again in an endless natural journey called the water cycle, powered every day by warmth from the Sun. It begins on a bright sunny afternoon when warm sunbeams gently heat oceans, rivers, village ponds, wet courtyards, and damp clothes hanging on a balcony. Liquid water warms up and floats silently into the sky as invisible water vapour—just like soft steam drifting off a hot cup of chai. Scientists call this upward change from liquid water to water vapour evaporation. As the warm water vapour rises high above trees, rooftops, and hills, the upper air becomes much cooler. When vapour cools down, it clings to tiny floating specks of dust and turns back into millions of miniature liquid droplets that gather together to paint fluffy clouds across the sky. This cooling change from vapour back into tiny water droplets is called condensation—the same thing you observe when cool droplets appear outside a chilled steel glass of nimbu pani. Inside thick, dark clouds, tiny droplets keep bumping into one another until they grow too heavy to float in the air. Down they tumble to Earth as refreshing rain, hailstones, or mountain snow, a step called precipitation. Finally, falling rainwater streams into ponds, rivers, wells, oceans, and deep underground soil during collection. That stored water feeds green paddy fields, tall mango trees, and thirsty towns across India until warm sunshine lifts those droplets upward all over again.',
  concepts: [
    'Sun-powered cycle',
    'Evaporation',
    'Condensation',
    'Precipitation',
    'Collection',
  ],
  conceptExplanations: [
    {
      concept: 'Sun-powered cycle',
      explanation:
        'The water cycle is Earth’s endless Ferris wheel for water, powered by warm sunlight so nature can reuse every drop again and again.',
    },
    {
      concept: 'Evaporation',
      explanation:
        'Evaporation happens when warmth from the Sun turns liquid water from ponds, rivers, or wet clothes into invisible water vapour rising into the air.',
    },
    {
      concept: 'Condensation',
      explanation:
        'Condensation happens when rising water vapour cools high in the sky and turns back into millions of tiny water droplets that form clouds.',
    },
    {
      concept: 'Precipitation',
      explanation:
        'Precipitation is water falling from heavy clouds back to Earth as monsoon rain, hailstones, or mountain snow.',
    },
    {
      concept: 'Collection',
      explanation:
        'Collection is the stage where fallen rainwater gathers in streams, rivers, ponds, oceans, wells, and underground soil until the cycle starts again.',
    },
  ],
  steps: [
    {
      id: 'sun-lifts-water',
      stepNumber: 1,
      shortLabel: 'Evaporation',
      title: 'Warm Sunshine Lifts Water Up',
      subtitle: 'Turning liquid drops into invisible vapour',
      narration:
        'On a bright Indian summer afternoon, warm sunbeams gently heat rivers, lakes, and wet courtyards. Tiny water drops warm up and float upward into the air as invisible water vapour—just like steam rising from hot chai! Scientists call this upward lift evaporation.',
      analogy:
        'Watch a wet handkerchief dry on a sunny balcony—the water did not vanish, it drifted gently into the sky.',
      takeaway:
        'Sunlight warms water so it rises into the air as vapour. This is called evaporation.',
      expression: 'welcome',
      accent: 'sun',
    },
    {
      id: 'clouds-gather',
      stepNumber: 2,
      shortLabel: 'Clouds',
      title: 'Cooling High Into Fluffy Clouds',
      subtitle: 'Vapour turns back into tiny droplets',
      narration:
        'High above the trees, the air feels crisp and cool. As the rising water vapour cools down, it hugs tiny specks of dust and turns back into millions of little water droplets that gather together to paint clouds across the sky. This cooling change is called condensation.',
      analogy:
        'It is just like the cool water droplets that appear on the outside of a cold steel glass of nimbu pani.',
      takeaway: 'Cooling vapour turning back into tiny cloud droplets is called condensation.',
      expression: 'thinking',
      accent: 'sky',
    },
    {
      id: 'monsoon-rain',
      stepNumber: 3,
      shortLabel: 'Rain',
      title: 'Raindrops Dance Back Down',
      subtitle: 'Heavy clouds share water with the earth',
      narration:
        'When cloud droplets bump into each other and grow too heavy to float, down they tumble as refreshing rain—or hail and snow in high mountains! Falling water returning to Earth is called precipitation. That rain fills ponds, waters paddy fields, and makes paper boats sail down the street.',
      analogy:
        'Think of a sponge soaked full of water—once it cannot hold any more, droplets start falling.',
      takeaway:
        'Water falling from clouds back to Earth as rain, hail, or snow is called precipitation.',
      expression: 'listening',
      accent: 'violet',
    },
    {
      id: 'back-to-rivers',
      stepNumber: 4,
      shortLabel: 'Collection',
      title: 'Filling Rivers and Starting Again',
      subtitle: 'Nature recycles every single drop',
      narration:
        'Rainwater flows into streams, rivers, wells, and deep under the soil so trees, farmers, and people can drink. Gathering water back into oceans, rivers, and underground stores is called collection. When the sun shines again, the whole joyful circle starts all over!',
      analogy: 'Earth’s water rides an endless giant Ferris wheel powered by the sun.',
      takeaway:
        'Collection gathers rainwater in ponds, rivers, and underground soil to continue the cycle.',
      expression: 'celebrating',
      accent: 'leaf',
    },
  ],
  quiz: [
    {
      id: 'wc-q1',
      prompt: 'What heats pond water so it floats up into the air as vapour?',
      options: ['Warm sunlight', 'Tree shadows', 'River stones'],
      correctIndex: 0,
      celebrationNote: 'Awesome! Warm sunshine gives water drops the energy to rise as vapour.',
      gentleHint: 'Think about what dries wet clothes on a terrace on a bright afternoon!',
      difficulty: 'easy',
      sourceExcerpt:
        'It begins on a sunny afternoon when warm sunbeams heat oceans, rivers, village ponds, and even wet clothes hanging on a balcony.',
    },
    {
      id: 'wc-q2',
      prompt: 'What happens when water vapour cools high up in the sky?',
      options: ['It turns into sand', 'It forms clouds', 'It disappears forever'],
      correctIndex: 1,
      celebrationNote:
        'Spot on! Cooling vapour gathers into millions of tiny droplets to form clouds.',
      gentleHint: 'Look up before a monsoon shower—those fluffy shapes are made of cooled droplets!',
      difficulty: 'easy',
      sourceExcerpt:
        'When vapour cools down, it clings to tiny specks of dust and turns back into millions of miniature liquid droplets that gather together to paint fluffy clouds across the sky.',
    },
    {
      id: 'wc-q3',
      prompt: 'Why is the water cycle called a cycle?',
      options: [
        'Because it uses bicycles',
        'Because it only happens once',
        'Because water keeps moving round and round',
      ],
      correctIndex: 2,
      celebrationNote: 'Yay! Nature recycles every raindrop round and round again.',
      gentleHint: 'After rain falls into rivers, sunshine lifts it upward again!',
      difficulty: 'easy',
      sourceExcerpt:
        'Earth recycles the same water again and again in an endless journey called the water cycle, powered by warmth from the Sun.',
    },
    {
      id: 'wc-q4',
      prompt: 'Which invisible form does liquid water become when it evaporates?',
      options: ['Water vapour', 'Solid pebbles', 'Dry leaves'],
      correctIndex: 0,
      celebrationNote: 'Right! Liquid water turns into invisible water vapour in the air.',
      gentleHint: 'Remember what drifts upward like gentle steam from hot chai.',
      difficulty: 'easy',
      sourceExcerpt:
        'Liquid water warms up and floats silently into the air as invisible water vapour—just like steam drifting off a hot cup of chai.',
    },
    {
      id: 'wc-q5',
      prompt: 'What is the science name for liquid water turning into invisible vapour and rising up?',
      options: ['Evaporation', 'Collection', 'Freezing'],
      correctIndex: 0,
      celebrationNote: 'Spot on! Evaporation lifts liquid water upward into the sky as vapour.',
      gentleHint: 'Recall the name scientists give to the upward lift of warm water vapour.',
      difficulty: 'medium',
      sourceExcerpt: 'Scientists call this change from liquid water to vapour evaporation.',
    },
    {
      id: 'wc-q6',
      prompt: 'Water droplets forming on the outside of a cold glass of nimbu pani show which step?',
      options: ['Condensation', 'Evaporation', 'Collection'],
      correctIndex: 0,
      celebrationNote:
        'Brilliant connection! Just like cloud formation, cool air turns vapour back into droplets.',
      gentleHint: 'Think of the cooling change from vapour back into tiny droplets.',
      difficulty: 'medium',
      sourceExcerpt:
        'This cooling change from vapour back to water droplets is called condensation—the same thing you see when cool droplets appear outside a chilled steel glass of nimbu pani.',
    },
    {
      id: 'wc-q7',
      prompt: 'What causes cloud droplets to finally fall down as monsoon rain?',
      options: [
        'They bump together and grow too heavy to float',
        'Trees pull clouds down with branches',
        'Clouds melt into rocks',
      ],
      correctIndex: 0,
      celebrationNote:
        'Right! Once cloud droplets bump together and grow heavy, they tumble down as rain.',
      gentleHint: 'Think about what happens when tiny droplets join and become too heavy.',
      difficulty: 'medium',
      sourceExcerpt:
        'Inside thick clouds, tiny droplets keep bumping into one another until they grow too heavy to float in the air.',
    },
    {
      id: 'wc-q8',
      prompt: 'What is the science word for rain, hail, or snow falling back to Earth?',
      options: ['Precipitation', 'Evaporation', 'Rotation'],
      correctIndex: 0,
      celebrationNote: 'Great memory! Precipitation brings water from clouds back down to Earth.',
      gentleHint: 'It is the special word for falling rain, hail, and mountain snow.',
      difficulty: 'medium',
      sourceExcerpt:
        'Down they tumble to Earth as rain, hail, or mountain snow, a step called precipitation.',
    },
    {
      id: 'wc-q9',
      prompt: 'After a heavy shower, where does rainwater go during the collection stage?',
      options: [
        'Into streams, rivers, ponds, wells, oceans, and underground soil',
        'Straight to outer space',
        'Only onto rooftops forever',
      ],
      correctIndex: 0,
      celebrationNote: 'Spot on! Collection refills rivers, ponds, wells, oceans, and groundwater.',
      gentleHint: 'Think of all the natural places that hold rainwater on Earth.',
      difficulty: 'challenge',
      sourceExcerpt:
        'Finally, falling rainwater streams into ponds, rivers, wells, oceans, and underground soil during collection.',
    },
    {
      id: 'wc-q10',
      prompt: 'Why do wet clothes dry much faster on a sunny balcony than in a cool shady room?',
      options: [
        'Warm sunbeams speed up evaporation into water vapour',
        'Shady rooms turn cloth into clouds',
        'Sunlight freezes droplets into ice',
      ],
      correctIndex: 0,
      celebrationNote:
        'Super science thinking! Extra warmth from sunlight turns liquid water into vapour much faster.',
      gentleHint: 'Connect bright afternoon sunshine with the evaporation step.',
      difficulty: 'challenge',
      sourceExcerpt:
        'It begins on a sunny afternoon when warm sunbeams heat oceans, rivers, village ponds, and even wet clothes hanging on a balcony.',
    },
  ],
  trueFalseStatements: [
    {
      id: 'wc-tf-1',
      statement: 'Warm sunlight powers the water cycle by turning liquid water into water vapour.',
      isTrue: true,
      explanation: 'True! Sunbeams warm ponds, rivers, and oceans so water evaporates upward.',
      sourceExcerpt:
        'Earth recycles the same water again and again in an endless journey called the water cycle, powered by warmth from the Sun.',
      concept: 'Sun-powered cycle',
      difficulty: 'easy',
    },
    {
      id: 'wc-tf-2',
      statement: 'Condensation is when cooling water vapour turns back into tiny cloud droplets.',
      isTrue: true,
      explanation: 'True! High in the cool sky, water vapour condenses around tiny dust specks to form clouds.',
      sourceExcerpt:
        'This cooling change from vapour back to water droplets is called condensation.',
      concept: 'Condensation',
      difficulty: 'easy',
    },
    {
      id: 'wc-tf-3',
      statement: 'Rain, hail, and mountain snow falling to Earth are all forms of precipitation.',
      isTrue: true,
      explanation: 'True! Precipitation includes rain, hail, and snow falling from heavy clouds.',
      sourceExcerpt:
        'Down they tumble to Earth as rain, hail, or mountain snow, a step called precipitation.',
      concept: 'Precipitation',
      difficulty: 'medium',
    },
    {
      id: 'wc-tf-4',
      statement: 'Evaporation means heavy raindrops falling from dark clouds onto the ground.',
      isTrue: false,
      explanation: 'False! Falling rain is precipitation; evaporation is liquid water rising as vapour.',
      sourceExcerpt:
        'Scientists call this change from liquid water to vapour evaporation.',
      concept: 'Evaporation',
      difficulty: 'easy',
    },
    {
      id: 'wc-tf-5',
      statement: 'Once rainwater reaches the ocean, the water cycle stops forever.',
      isTrue: false,
      explanation: 'False! Collection gathers rainwater in oceans and rivers so the Sun can lift it again in a continuous cycle.',
      sourceExcerpt:
        'Finally, falling rainwater streams into ponds, rivers, wells, oceans, and underground soil during collection, ready for the Sun to lift it upward all over again.',
      concept: 'Collection',
      difficulty: 'medium',
    },
    {
      id: 'wc-tf-6',
      statement: 'Droplets on the outside of a cold glass of nimbu pani are caused by evaporation.',
      isTrue: false,
      explanation: 'False! Those cool droplets form by condensation when water vapour in warm air cools on the cold glass.',
      sourceExcerpt:
        'This cooling change from vapour back to water droplets is called condensation—the same thing you see when cool droplets appear outside a chilled steel glass of nimbu pani.',
      concept: 'Condensation',
      difficulty: 'challenge',
    },
  ],
  faqs: [
    {
      question: 'What is evaporation?',
      answer:
        'Evaporation is when warmth from the Sun heats liquid water in ponds, rivers, or wet clothes so it rises into the air as invisible water vapour.',
      concept: 'Evaporation',
    },
    {
      question: 'How do clouds form in the sky?',
      answer:
        'As rising water vapour cools high above the ground, it condenses around tiny dust specks into millions of small droplets that gather together as clouds.',
      concept: 'Condensation',
    },
    {
      question: 'Why does rain fall from clouds?',
      answer:
        'Cloud droplets bump into each other and join until they become too heavy to float in the air, so they fall down as rain, hail, or snow (precipitation).',
      concept: 'Precipitation',
    },
    {
      question: 'Where does rainwater go after it falls?',
      answer:
        'During collection, rainwater flows into streams, rivers, ponds, wells, oceans, and underground soil, ready to start the cycle again.',
      concept: 'Collection',
    },
    {
      question: 'Why does a cold glass of nimbu pani get wet on the outside?',
      answer:
        'Water vapour floating in the warm air cools down when it touches the cold glass and turns into tiny liquid droplets through condensation.',
      concept: 'Condensation',
    },
  ],
};
