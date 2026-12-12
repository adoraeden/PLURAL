import { PracticeQuestion, SubjectWorld } from '../types';

export const MAYA_AVATAR_URL =
  'https://lh3.googleusercontent.com/aida/ALJJyrCr4F7g9RkRF3jPdSYo4LFMdx0IQs_can4dJOGLAkoNgvaXbnQHFxSTVG5mSXzXcBjJr9mr98A-V9X00jMJNFYwO3lyPTEbRDcikoPmohpd4xlI8DP_qmX2AJ9ovmfda0khMelc0u2cimgSmWoyi4Ra_yrgRs-pcmcXtMrpj286_qzKvTi7q88ebJwSt4kI3A0ganZ-2qaO4vUSmXAgj5n6-MLg4OVbVT6a35sTLpSHJYmweOUI9Q9KhM9xBUw';

export const SUBJECT_WORLDS: SubjectWorld[] = [
  {
    id: 'science',
    badgeLabel: 'Science Discovery',
    badgeIcon: 'public',
    metaRight: 'Preview · 3 sample topics',
    title: 'Integrated Science & Inquiry',
    description:
      'Start with everyday phenomena—weather, ecosystems, and energy—before diving into Biology, Physics, or Chemistry.',
    modalitiesText: 'Visual • Audio • Guided',
    ctaLabel: 'Enter Science',
    imageUrl:
      'https://lh3.googleusercontent.com/aida/ALJJyrCQAjvY9PHMpp_eEDECCZOE8ppfg7VZNWoMuj3EFiORhGDooc0CejB_qFg7qYe5r-g_mF4nzmwYoGqzJuNmX67fM0zOjjJMxr8IY17VTH8j5jyfVnMSu9MZw49cM7zIv2zFBc5LEzrt50HsyQByaNhJp-5DOpzQGZGJCRfraMmlTp6F49YgvpRO0equp_Bg2anEfyrd1YVZQVA5C8voxZjc4mIP63NqreD73Nd2V82wBz5YvbeuxEvQRUadjzic',
    imageAlt: 'Telescope, magnifying glass, and globe illustration',
    featured: true,
    supportsInteractiveLabs: true,
    supportsAudioFirst: true,
    colorTheme: 'coral',
    labTitle: 'Ecosystem & Weather Energy Simulator',
    labIntro:
      'Adjust sunlight, rainfall, and temperature to observe how energy moves across soil, plants, and atmospheric water cycles.',
    narrationSummary:
      'Integrated Science and Inquiry connects weather, ecosystems, and energy flow. Use the sliders to balance sunlight, rainfall, and temperature in a live valley biome.',
    topics: [
      {
        id: 'sci-energy-flow',
        title: 'Sunlight to Food Webs',
        duration: '6 min',
        format: 'Visual + Audio',
        summary: 'Trace how solar radiation powers producers, consumers, and decomposers.',
        narrationText:
          'Every ecosystem starts with sunlight. Producers like grasses and trees capture light energy and convert it into stored food that supports the entire web of life.',
      },
      {
        id: 'sci-water-cycle',
        title: 'Weather & The Water Cycle',
        duration: '5 min',
        format: 'Interactive Guide',
        summary: 'See how evaporation, condensation, and precipitation respond to heat.',
        narrationText:
          'Warm sunlight turns liquid water from rivers and leaves into invisible vapor. As that vapor rises and cools, it forms clouds and returns as rain.',
      },
      {
        id: 'sci-inquiry-method',
        title: 'Asking Testable Questions',
        duration: '4 min',
        format: 'Guided Steps',
        summary: 'Turn everyday curiosity into clear variables you can test safely.',
        narrationText:
          'Scientific inquiry begins by changing one condition at a time—like rainfall or temperature—while watching carefully what changes in response.',
      },
    ],
  },
  {
    id: 'biology',
    badgeLabel: 'Biology Space',
    badgeIcon: 'biotech',
    metaRight: 'Demo extension · 3 sample topics',
    title: 'Living Systems & Cellular Energy',
    description:
      'Grow virtual plants, inspect cell diagrams layer by layer, and hear narrated walk-throughs.',
    modalitiesText: 'Visual • Audio • Guided',
    ctaLabel: 'Enter Biology',
    imageUrl:
      'https://lh3.googleusercontent.com/aida/ALJJyrCAJGTVDyRQ7-izFFzKNR5n7le90q3v24_XOzNkzIrLXdKj4OLnHU5Wnkkb8HPIgPpwPssq-OPSc45djIulESV5Ud_PCLxS1uKq8CO7VGbuEW8Gh3b3OI7mq-1uObBbRoUg7EBzrG7x3-R_A4j1GV-4v9Fc49eBiRdzYNa7HKphlBvMeHlSHuidKNJ2lTw6KlfUEDuUbGbfloC8jmo_uHBOJNXs_f-UjvYITqFxN7d7Kgbkrgg0JwiK5giaDZKCZQ',
    imageAlt: 'Microscope, botanical leaves, and butterfly illustration',
    supportsInteractiveLabs: true,
    supportsAudioFirst: true,
    colorTheme: 'lime',
    labTitle: 'Virtual Plant Growth & Cell Layer Explorer',
    labIntro:
      'Experiment with sunlight, water, and carbon dioxide to grow a virtual sprout, or inspect plant cell organelles one layer at a time.',
    narrationSummary:
      'Welcome to Biology Space. Grow a virtual plant by tuning light, water, and carbon dioxide, then switch to the cell inspector to explore organelles layer by layer.',
    topics: [
      {
        id: 'bio-photosynthesis',
        title: 'How Leaves Make Food',
        duration: '7 min',
        format: 'Virtual Lab',
        summary: 'Balance light, water, and carbon dioxide inside chloroplasts.',
        narrationText:
          'Inside leaf cells, green chloroplasts use light energy to combine water from the roots and carbon dioxide from the air into glucose sugar and oxygen gas.',
      },
      {
        id: 'bio-cell-layers',
        title: 'Plant Cell Organelles',
        duration: '6 min',
        format: 'Layered Diagram',
        summary: 'Tap cell wall, nucleus, vacuole, and mitochondria to hear each role.',
        narrationText:
          'A plant cell is organized like a tiny workshop. Its rigid cell wall provides structure, the large central vacuole stores water, and the nucleus holds DNA instructions.',
      },
      {
        id: 'bio-transport',
        title: 'Xylem & Phloem Pathways',
        duration: '5 min',
        format: 'Audio Walk-Through',
        summary: 'Follow water moving upward and sugars travelling to growing roots.',
        narrationText:
          'Plants rely on two transport tubes: xylem lifts water and minerals up from the soil, while phloem carries energy-rich sugars wherever the plant needs them.',
      },
    ],
  },
  {
    id: 'physics',
    badgeLabel: 'Physics Space',
    badgeIcon: 'bolt',
    metaRight: 'Core subject · Electricity learning journey',
    title: 'Forces, Light & Motion',
    description:
      'Adjust gravity, friction, and prism angles with keyboard-friendly sliders and tactile vectors.',
    modalitiesText: 'Simulations • Step-by-Step',
    ctaLabel: 'Enter Physics',
    imageUrl:
      'https://lh3.googleusercontent.com/aida/ALJJyrB7lUBlNtu1DU4mHFwZReSwNrR-PJi-n9EUsEwQIZq0i-X8HzmKIh1xzCsazQ-Ij3zjw30v_ccTqM7EYU3IJcFVwNn-V59-Uz9lIwSwm31mO8v4Zh2WTZMCoILXEzk9W3o8o9p0WLlHEKGplBTsz-NInOcmtTM8ZHf1YRakZxlSwDGxfPXLQJ5hv5fQQ9bbVtUxiXbBemgI7ZX2sFBjEh84ONSB9Ph4rGnsBt0etoz2QyBQavKszAB3evO9_3vw',
    imageAlt: 'Glass prism, pendulum, and planetary orbits illustration',
    supportsInteractiveLabs: true,
    supportsAudioFirst: false,
    colorTheme: 'sky',
    labTitle: 'Electricity, Circuits, Prism Optics & Ramp Forces',
    labIntro:
      'Build and test electric circuits with Ohm’s Law, bend white light through a glass prism, or explore gravity and friction vectors on a ramp.',
    narrationSummary:
      'Welcome to Physics Space. Use keyboard-friendly sliders to test electricity and circuits, refract light through a glass prism, or balance gravity and friction vectors.',
    topics: [
      {
        id: 'phy-circuits',
        title: 'Electricity, Circuits & Ohm’s Law',
        duration: '7 min',
        format: 'Illustrated Circuit Lab',
        summary: 'Close switches, tune voltage and resistance, and compare series vs. parallel loops.',
        narrationText:
          'Electric current flows only through a complete closed loop. Higher battery voltage pushes more current, while higher resistance slows it down according to Ohm’s Law: I equals V divided by R.',
      },
      {
        id: 'phy-prism-refraction',
        title: 'Light Bending & Dispersion',
        duration: '6 min',
        format: 'Interactive Sim',
        summary: 'Watch white light separate into colours as refractive index changes.',
        narrationText:
          'When light enters glass from air, it slows down and bends. Shorter blue wavelengths bend slightly more than longer red wavelengths, fanning out into a spectrum.',
      },
      {
        id: 'phy-ramp-forces',
        title: 'Gravity, Normal & Friction Vectors',
        duration: '8 min',
        format: 'Step-by-Step Sim',
        summary: 'Compare parallel gravity pull against surface friction on a slope.',
        narrationText:
          'A block resting on a ramp feels gravity pulling straight down, a normal force pushing perpendicular to the ramp, and friction resisting motion along the surface.',
      },
      {
        id: 'phy-orbits',
        title: 'Gravity & Balanced Motion',
        duration: '5 min',
        format: 'Visual Guide',
        summary: 'See why sideways velocity and inward gravity keep planets in orbit.',
        narrationText:
          'Orbits happen when an object moves sideways fast enough that as gravity curves its path downward, the planet curves away underneath it.',
      },
    ],
  },
  {
    id: 'math',
    badgeLabel: 'Mathematics Space',
    badgeIcon: 'calculate',
    metaRight: 'Preview · 3 sample topics',
    title: 'Patterns, Ratios & Geometry',
    description:
      'Manipulate colour-coded blocks, explore worked examples one line at a time, and check shapes.',
    modalitiesText: 'Colour-Coded • Worked Steps',
    ctaLabel: 'Enter Mathematics',
    imageUrl:
      'https://lh3.googleusercontent.com/aida/ALJJyrD1ZBtNC0-lI1tOUD-5BPTio_yggCj_JGCdvoxtJYuUzkp7vESUkNdjyS1a_wXIR6rTY5xrdMZNDQFLV9aDzaKS56gt_xaTgk7wPxYxD29ND6eh0oi7Uu6HbAgsJuGkYBtPrgxEP7EI75RxICQcgzE02m-EH_ofCMJl8rikL_4sWWCY5A6oLjcK_UBLSlXT3IK6aVNFUXQMkwhAKQKPQ9zzBmYDn9_KotI-iNAa7P4vY9jBQnD5cMImA5HOJg',
    imageAlt: 'Geometric polyhedra, golden spiral, and sine waves illustration',
    supportsInteractiveLabs: true,
    supportsAudioFirst: false,
    colorTheme: 'violet',
    labTitle: 'Ratio Block Builder & Polygon Geometry Studio',
    labIntro:
      'Stack colour-coded ratio blocks to see equivalent proportions, step through worked examples line by line, or inspect regular polygons.',
    narrationSummary:
      'Welcome to Mathematics Space. Build ratios with tactile colour-coded blocks, reveal worked steps one line at a time, and explore polygon angles.',
    topics: [
      {
        id: 'math-ratios',
        title: 'Equivalent Ratios & Scaling',
        duration: '6 min',
        format: 'Block Builder',
        summary: 'Multiply both parts of a ratio equally while preserving balance.',
        narrationText:
          'A ratio compares two quantities side by side. When you double or triple both groups of blocks together, the simplified relationship stays exactly the same.',
      },
      {
        id: 'math-worked-steps',
        title: 'Proportional Word Problems',
        duration: '5 min',
        format: 'Worked Steps',
        summary: 'Reveal one clean step at a time without overwhelming walls of algebra.',
        narrationText:
          'Breaking a proportion problem into unit rates lets you find the value for one part first, then scale smoothly to any target amount.',
      },
      {
        id: 'math-polygons',
        title: 'Interior Angles & Symmetry',
        duration: '7 min',
        format: 'Shape Inspector',
        summary: 'Discover how adding sides changes interior angles using (n - 2) × 180°.',
        narrationText:
          'Every time you add one side to a polygon, you add another triangle inside it—increasing the total interior angles by 180 degrees.',
      },
    ],
  },
  {
    id: 'chemistry',
    badgeLabel: 'Chemistry Space',
    badgeIcon: 'science',
    metaRight: 'Preview · 3 sample topics',
    title: 'Matter, Bonds & Reactions',
    description:
      'Combine molecules safely in a visual beaker, compare pH colours with labels, and hear reactions.',
    modalitiesText: 'Interactive Mixer • Transcripts',
    ctaLabel: 'Enter Chemistry',
    imageUrl:
      'https://lh3.googleusercontent.com/aida/ALJJyrABJVF0N84FC0XyLewk90-vUS71o8dV2W-HpQhwjEY7ZLr8f3PpIEK285tikndDo0UkI2g5OKN3GvcE8xtK10xRM8D7Sf74Eb77-WSmAnCf0g9YWfTxLQuJzFgh72KnwUS7x4KktKR4HF0sOcj6toNDxrC1QagKN1uCuwInLEpkrxw82BposeffxkgEvmqrag0UYHFr-xad106mP2u-igVU8C8_Sx_KSZBKZ3v8ZZYkS_NbcVUzFeHtYbf19dm9g5_s',
    imageAlt: 'Bubbling flasks and molecular orbital rings illustration',
    supportsInteractiveLabs: true,
    supportsAudioFirst: true,
    colorTheme: 'pink',
    labTitle: 'Safe Visual Beaker & Accessible pH Mixer',
    labIntro:
      'Pour household acids, neutral water, and gentle bases into the beaker to observe colour + text pH indicators, fizzing CO₂ reactions, and audio transcripts.',
    narrationSummary:
      'Welcome to Chemistry Space. Mix safe solutions in the visual beaker, compare both pH indicator colours and text labels, and listen to narrated reaction transcripts.',
    topics: [
      {
        id: 'chem-ph-scale',
        title: 'Acids, Bases & The pH Scale',
        duration: '6 min',
        format: 'Visual Mixer',
        summary: 'Compare pH from 0 to 14 using colour strips paired with clear text labels.',
        narrationText:
          'The pH scale measures how acidic or basic a liquid is. Pure water sits at neutral 7. Lower numbers are acidic like lemon juice, and higher numbers are basic like baking soda.',
      },
      {
        id: 'chem-neutralization',
        title: 'Fizzing Neutralization Reactions',
        duration: '7 min',
        format: 'Transcript + Audio',
        summary: 'Combine vinegar and baking soda to release carbon dioxide bubbles.',
        narrationText:
          'When acetic acid in vinegar meets sodium bicarbonate in baking soda, they react immediately to produce water, a mild salt, and bubbling carbon dioxide gas.',
      },
      {
        id: 'chem-bonds',
        title: 'Molecules & Conservation of Mass',
        duration: '5 min',
        format: 'Visual Guide',
        summary: 'Count atoms before and after a reaction to see nothing disappears.',
        narrationText:
          'In every chemical reaction, atoms rearrange into new molecules—never vanishing or appearing from nowhere.',
      },
    ],
  },
];

export const PRACTICE_QUESTIONS: PracticeQuestion[] = [
  {
    id: 'q-bio-1',
    subjectId: 'biology',
    prompt:
      'If a healthy green plant has plenty of water and carbon dioxide, what happens to its oxygen output when sunlight drops near zero?',
    visualHint: 'Think about the energy input that powers chloroplasts.',
    options: [
      'Oxygen output drops sharply because light drives photosynthesis',
      'Oxygen output doubles to keep the leaves warm',
      'Oxygen output stays identical regardless of sunlight',
      'The plant turns oxygen into soil minerals',
    ],
    correctIndex: 0,
    explanation:
      'Photosynthesis requires light energy inside chloroplasts. Without light, the light-dependent reactions pause and oxygen release slows down.',
    stepByStepHint: [
      'Step 1: Recall the three inputs for photosynthesis: light, water, and carbon dioxide.',
      'Step 2: Removing any essential input slows the entire process down.',
      'Step 3: Because oxygen is a product of photosynthesis, less sunlight means much less oxygen released.',
    ],
  },
  {
    id: 'q-phy-1',
    subjectId: 'physics',
    prompt:
      'A wooden block rests on a tilted ramp without sliding. Which force balances the downhill pull of gravity?',
    visualHint: 'Look for the force acting parallel to the surface pointing uphill.',
    options: [
      'Static friction pointing up the ramp',
      'Magnetic attraction from the floor',
      'Air resistance pushing straight down',
      'Gravity pointing upward',
    ],
    correctIndex: 0,
    explanation:
      'Static friction acts along the contact surface in the direction opposite to potential sliding—up the ramp—keeping net force at zero.',
    stepByStepHint: [
      'Step 1: Gravity pulls the block both into the ramp and downward along the slope.',
      'Step 2: If the block is not moving, the forces along the slope must cancel out.',
      'Step 3: Static friction pushes uphill with equal strength to hold the block in place.',
    ],
  },
  {
    id: 'q-phy-2',
    subjectId: 'physics',
    prompt:
      'Two light bulbs are wired in a parallel circuit with two separate branches. If one bulb is unscrewed, what happens to the second bulb?',
    visualHint: 'Check whether electricity still has an unbroken closed loop through the other branch.',
    options: [
      'The second bulb stays lit because its branch still forms a closed loop',
      'Both bulbs go dark immediately because all current stops',
      'The battery reverses polarity and cools the wires',
      'The resistance drops to zero ohms',
    ],
    correctIndex: 0,
    explanation:
      'In a parallel circuit, each bulb sits on its own independent loop back to the battery, so opening one branch leaves the other branch powered.',
    stepByStepHint: [
      'Step 1: Compare a single-loop series circuit against a two-branch parallel circuit.',
      'Step 2: Trace the path from the battery through the second bulb.',
      'Step 3: Because the second branch is still closed, current keeps flowing and that bulb stays lit.',
    ],
  },
  {
    id: 'q-math-1',
    subjectId: 'math',
    prompt:
      'A paint mix uses 2 blue blocks for every 3 yellow blocks (ratio 2 : 3). If you use 6 blue blocks, how many yellow blocks keep the exact same shade?',
    visualHint: 'Notice how many times larger 6 is compared to 2.',
    options: ['9 yellow blocks', '6 yellow blocks', '7 yellow blocks', '12 yellow blocks'],
    correctIndex: 0,
    explanation:
      'Scaling 2 blue blocks up to 6 multiplies by 3. Multiplying 3 yellow blocks by the same factor of 3 gives 9 yellow blocks (6 : 9 simplifies to 2 : 3).',
    stepByStepHint: [
      'Step 1: Compare the blue blocks: 6 ÷ 2 = 3 groups.',
      'Step 2: Multiply the yellow blocks by the same number of groups: 3 × 3.',
      'Step 3: 3 × 3 = 9 yellow blocks.',
    ],
  },
  {
    id: 'q-chem-1',
    subjectId: 'chemistry',
    prompt:
      'A beaker tests at pH 3.0 (Acidic — Lemon Juice). What happens to the pH number if you mix in a mild base like baking soda solution (pH 9.0)?',
    visualHint: 'Acids and bases move toward neutral pH 7.0 when mixed.',
    options: [
      'The pH rises closer to neutral 7.0',
      'The pH drops down to 0.5',
      'The pH always stays frozen at 3.0',
      'The solution turns into pure solid metal',
    ],
    correctIndex: 0,
    explanation:
      'Mixing a base with an acid neutralizes excess hydrogen ions, moving the solution pH upward toward neutral 7.0.',
    stepByStepHint: [
      'Step 1: Acidic solutions have pH below 7; basic solutions have pH above 7.',
      'Step 2: Combining an acid and a base moves the mixture between their starting values.',
      'Step 3: Therefore the pH rises upward toward neutral 7.0.',
    ],
  },
  {
    id: 'q-sci-1',
    subjectId: 'science',
    prompt:
      'In a valley ecosystem, higher summer temperatures increase evaporation from lakes and plants. What usually follows when that warm moist air rises and cools?',
    visualHint: 'Follow the next phase of the water cycle after evaporation.',
    options: [
      'Condensation into clouds and eventually precipitation',
      'Water disappears permanently from Earth',
      'Sunlight reverses direction back into the soil',
      'All rivers immediately freeze solid',
    ],
    correctIndex: 0,
    explanation:
      'As warm water vapor rises into cooler upper air, it condenses into tiny liquid droplets forming clouds, which can fall back as rain.',
    stepByStepHint: [
      'Step 1: Heat drives liquid water to evaporate into gas (water vapor).',
      'Step 2: Rising air cools down at higher altitudes.',
      'Step 3: Cooling turns vapor back into liquid cloud droplets (condensation).',
    ],
  },
];

export const SUBJECT_COLOR_CLASSES = {
  coral: {
    cardBg: 'bg-coral-soft dark:bg-coral/15',
    cardBorder: 'border-coral',
    badgeBg: 'bg-coral text-on-coral',
    text: 'text-on-coral-soft dark:text-coral-soft',
    button: 'bg-coral text-on-coral hover:opacity-90',
    accentHex: '#D63E2C',
    softBg: 'bg-coral-soft text-on-coral-soft',
  },
  lime: {
    cardBg: 'bg-lime-soft dark:bg-lime/15',
    cardBorder: 'border-lime',
    badgeBg: 'bg-lime text-on-lime',
    text: 'text-on-lime-soft dark:text-lime-soft',
    button: 'bg-lime text-on-lime hover:opacity-90',
    accentHex: '#3F7D00',
    softBg: 'bg-lime-soft text-on-lime-soft',
  },
  sky: {
    cardBg: 'bg-sky-soft dark:bg-sky/15',
    cardBorder: 'border-sky',
    badgeBg: 'bg-sky text-on-sky',
    text: 'text-on-sky-soft dark:text-sky-soft',
    button: 'bg-sky text-on-sky hover:opacity-90',
    accentHex: '#0270B8',
    softBg: 'bg-sky-soft text-on-sky-soft',
  },
  violet: {
    cardBg: 'bg-violet-soft dark:bg-violet/15',
    cardBorder: 'border-violet',
    badgeBg: 'bg-violet text-on-violet',
    text: 'text-on-violet-soft dark:text-violet-soft',
    button: 'bg-violet text-on-violet hover:opacity-90',
    accentHex: '#6D35D4',
    softBg: 'bg-violet-soft text-on-violet-soft',
  },
  pink: {
    cardBg: 'bg-pink-soft dark:bg-pink/15',
    cardBorder: 'border-pink',
    badgeBg: 'bg-pink text-on-pink',
    text: 'text-on-pink-soft dark:text-pink-soft',
    button: 'bg-pink text-on-pink hover:opacity-90',
    accentHex: '#C4256A',
    softBg: 'bg-pink-soft text-on-pink-soft',
  },
} as const;
