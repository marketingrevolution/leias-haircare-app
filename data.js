// Leia's Haircare App — Custom SVG Icons, Real Top Haircare Products, Routines & Survey Data

// Custom bespoke SVG icon library (zero standard emojis!)
const ICONS = {
  home: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5L12 3l9 7.5"/><path d="M5 9.8V20a1 1 0 0 0 1 1h4.5v-6h3v6H18a1 1 0 0 0 1-1V9.8"/></svg>`,
  shop: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8h12l1.2 12a1.5 1.5 0 0 1-1.5 1.6H6.3A1.5 1.5 0 0 1 4.8 20L6 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>`,
  scan: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8V6a2 2 0 0 1 2-2h2"/><path d="M16 4h2a2 2 0 0 1 2 2v2"/><path d="M20 16v2a2 2 0 0 1-2 2h-2"/><path d="M8 20H6a2 2 0 0 1-2-2v-2"/><line x1="6" y1="12" x2="18" y2="12"/></svg>`,
  routines: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2l2.2 5.3L20 9.5l-4.3 3.7 1.3 5.8L12 16l-5 3 1.3-5.8L4 9.5l5.8-2.2L12 2z"/></svg>`,
  crown: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 18h18v2H3v-2Zm0-2L1.5 6.5 7 11l5-7 5 7 5.5-4.5L21 16H3Z"/></svg>`,
  bag: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M6 7h12l1 13H5L6 7Z"/><path d="M9 7V5.5a3 3 0 0 1 6 0V7"/></svg>`,
  camera: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h3l2-3h6l2 3h3a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2Z"/><circle cx="12" cy="14" r="3.5"/></svg>`,
  sparkle: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l1.8 6.2L20 10l-6.2 1.8L12 18l-1.8-6.2L4 10l6.2-1.8L12 2Zm7 13l.9 2.6L22.5 18.5l-2.6.9L19 22l-.9-2.6-2.6-.9 2.6-.9L19 15Z"/></svg>`,
  heart: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20.5s-7.5-4.7-9.5-9.2C1.1 8 3.2 4.5 6.8 4.5c2 0 3.7 1.1 5.2 2.8 1.5-1.7 3.2-2.8 5.2-2.8 3.6 0 5.7 3.5 4.3 6.8-2 4.5-9.5 9.2-9.5 9.2Z"/></svg>`,
  heartFilled: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 21s-7.8-4.9-9.8-9.5C.7 8 2.9 4.2 6.7 4.2c2.1 0 3.8 1.1 5.3 2.9 1.5-1.8 3.2-2.9 5.3-2.9 3.8 0 6 3.8 4.5 7.3C19.8 16.1 12 21 12 21Z"/></svg>`,
  bell: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9a6 6 0 1 1 12 0c0 5 2 6.5 2 6.5H4s2-1.5 2-6.5Z"/><path d="M10 19a2 2 0 0 0 4 0"/></svg>`,
  check: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="5 12.5 10 17.5 19 7.5"/></svg>`,
  star: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4 6.1 20.5l1.2-6.5-4.8-4.6 6.6-.9L12 2.5z"/></svg>`,
  arrowRight: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="13 6 19 12 13 18"/></svg>`,
  external: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M14 5h5v5"/><path d="M10 14L19 5"/><path d="M19 13v5a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5"/></svg>`,
  droplet: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3s6.5 7.2 6.5 11.5a6.5 6.5 0 1 1-13 0C5.5 10.2 12 3 12 3Z"/></svg>`,
  shieldCheck: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l7 3v6c0 4.5-3 7.8-7 9-4-1.2-7-4.5-7-9V6l7-3Z"/><polyline points="9 12 11 14 15 10"/></svg>`,
  alert: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3L2.5 20h19L12 3Z"/><line x1="12" y1="10" x2="12" y2="14"/><circle cx="12" cy="17" r="0.8" fill="currentColor"/></svg>`,
  clock: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15.5 14"/></svg>`
};

// Bespoke beauty product bottle SVG generator (clean Sephora/luxury-pastel look)
function renderProductIllustration(p) {
  const bg = p.color;
  const accent = p.accent;
  const shortBrand = p.brand.split(' ')[0].toUpperCase();

  if (p.bottleType === 'dropper') {
    return `
      <svg class="bottle-svg" viewBox="0 0 80 96" fill="none">
        <rect x="35" y="8" width="10" height="12" rx="4" fill="#271a2d"/>
        <rect x="31" y="19" width="18" height="7" rx="3" fill="${accent}"/>
        <path d="M24 34C24 29 29 26 40 26C51 26 56 29 56 34V78C56 84 51 88 40 88C29 88 24 84 24 78V34Z" fill="#ffffff" stroke="${accent}" stroke-width="2.5"/>
        <rect x="27" y="42" width="26" height="34" rx="6" fill="${bg}"/>
        <text x="40" y="57" text-anchor="middle" font-size="6.5" font-weight="800" fill="${accent}" font-family="Plus Jakarta Sans, sans-serif">${shortBrand}</text>
        <text x="40" y="68" text-anchor="middle" font-size="6" font-weight="700" fill="#6f5d78" font-family="Plus Jakarta Sans, sans-serif">${p.ml}ml</text>
      </svg>`;
  }
  if (p.bottleType === 'jar') {
    return `
      <svg class="bottle-svg" viewBox="0 0 80 96" fill="none">
        <rect x="18" y="30" width="44" height="11" rx="5" fill="${accent}"/>
        <rect x="15" y="41" width="50" height="42" rx="12" fill="#ffffff" stroke="${accent}" stroke-width="2.5"/>
        <rect x="20" y="49" width="40" height="26" rx="7" fill="${bg}"/>
        <text x="40" y="61" text-anchor="middle" font-size="6.5" font-weight="800" fill="${accent}" font-family="Plus Jakarta Sans, sans-serif">${shortBrand}</text>
        <text x="40" y="70" text-anchor="middle" font-size="6" font-weight="700" fill="#6f5d78" font-family="Plus Jakarta Sans, sans-serif">${p.ml}ml</text>
      </svg>`;
  }
  if (p.bottleType === 'spray') {
    return `
      <svg class="bottle-svg" viewBox="0 0 80 96" fill="none">
        <rect x="33" y="10" width="14" height="14" rx="4" fill="#271a2d"/>
        <rect x="44" y="13" width="8" height="4" rx="2" fill="${accent}"/>
        <rect x="25" y="26" width="30" height="60" rx="10" fill="#ffffff" stroke="${accent}" stroke-width="2.5"/>
        <rect x="29" y="38" width="22" height="36" rx="6" fill="${bg}"/>
        <text x="40" y="54" text-anchor="middle" font-size="6.5" font-weight="800" fill="${accent}" font-family="Plus Jakarta Sans, sans-serif">${shortBrand}</text>
        <text x="40" y="65" text-anchor="middle" font-size="6" font-weight="700" fill="#6f5d78" font-family="Plus Jakarta Sans, sans-serif">${p.ml}ml</text>
      </svg>`;
  }
  if (p.bottleType === 'brush') {
    return `
      <svg class="bottle-svg" viewBox="0 0 80 96" fill="none">
        <rect x="22" y="14" width="36" height="46" rx="18" fill="${accent}"/>
        <rect x="27" y="20" width="26" height="34" rx="13" fill="#ffffff" fill-opacity="0.9"/>
        <circle cx="34" cy="29" r="2" fill="${accent}"/><circle cx="40" cy="29" r="2" fill="${accent}"/><circle cx="46" cy="29" r="2" fill="${accent}"/>
        <circle cx="34" cy="37" r="2" fill="${accent}"/><circle cx="40" cy="37" r="2" fill="${accent}"/><circle cx="46" cy="37" r="2" fill="${accent}"/>
        <circle cx="34" cy="45" r="2" fill="${accent}"/><circle cx="40" cy="45" r="2" fill="${accent}"/><circle cx="46" cy="45" r="2" fill="${accent}"/>
        <rect x="35" y="58" width="10" height="28" rx="5" fill="${accent}"/>
      </svg>`;
  }
  if (p.bottleType === 'scrunchie') {
    return `
      <svg class="bottle-svg" viewBox="0 0 80 96" fill="none">
        <circle cx="40" cy="50" r="24" stroke="${accent}" stroke-width="14" stroke-dasharray="10 4"/>
        <circle cx="40" cy="50" r="24" stroke="${bg}" stroke-width="8" stroke-opacity="0.7"/>
        <circle cx="40" cy="50" r="10" fill="#ffffff"/>
      </svg>`;
  }
  // Default sleek pump/shampoo bottle
  return `
    <svg class="bottle-svg" viewBox="0 0 80 96" fill="none">
      <path d="M35 12H48L51 16H35V12Z" fill="#271a2d"/>
      <rect x="36" y="16" width="8" height="8" rx="2" fill="${accent}"/>
      <rect x="23" y="24" width="34" height="62" rx="12" fill="#ffffff" stroke="${accent}" stroke-width="2.5"/>
      <rect x="27" y="38" width="26" height="36" rx="7" fill="${bg}"/>
      <text x="40" y="54" text-anchor="middle" font-size="6.5" font-weight="800" fill="${accent}" font-family="Plus Jakarta Sans, sans-serif">${shortBrand}</text>
      <text x="40" y="65" text-anchor="middle" font-size="6" font-weight="700" fill="#6f5d78" font-family="Plus Jakarta Sans, sans-serif">${p.ml}ml</text>
    </svg>`;
}

// 10 Real, Beloved Haircare Products (affiliate-ready structure for Amazon, Bol.com & Beauty Partners)
const PRODUCTS = [
  {
    id: 'kerastase-bain-satin',
    name: 'Nutritive Bain Satin Hydrating Shampoo',
    brand: 'Kérastase',
    category: 'Shampoo',
    bottleType: 'bottle',
    ml: 250,
    price: 28.50,
    rating: 4.9,
    reviews: 1420,
    reviewSource: 'Amazon & Douglas',
    affiliatePartner: 'Amazon / Bol.com',
    affiliateUrl: '#affiliate-ready-kerastase',
    color: '#FFF1E6',
    accent: '#E07A5F',
    restockDays: 42,
    hairTypes: ['Dry', 'Normal', 'Wavy'],
    tags: ['dry', 'normal', 'wavy', 'frizzy', 'shine'],
    shortDesc: 'Iconic salon hydrating shampoo for soft, silky, weightless hair.',
    whyGood: 'Plant-based proteins and niacinamide gently nourish dry lengths without making roots heavy.',
    reviewQuote: '95% of reviewers with dry or wavy hair say it leaves hair salon-soft after the very first wash.'
  },
  {
    id: 'ouai-detox-shampoo',
    name: 'Detox Clarifying Shampoo',
    brand: 'OUAI',
    category: 'Shampoo',
    bottleType: 'bottle',
    ml: 300,
    price: 32.00,
    rating: 4.8,
    reviews: 2180,
    reviewSource: 'Sephora & Amazon',
    affiliatePartner: 'Amazon / Douglas',
    affiliateUrl: '#affiliate-ready-ouai',
    color: '#E6F9F0',
    accent: '#10B981',
    restockDays: 55,
    hairTypes: ['Oily', 'Straight', 'Flaky Scalp'],
    tags: ['oily', 'greasy', 'flakes', 'dandruff', 'itchy', 'buildup'],
    shortDesc: 'Apple cider vinegar clarifying wash that melts away grease, chlorine & buildup.',
    whyGood: 'Deeply refreshes oily scalps and removes hard-water minerals while keratin keeps strands smooth.',
    reviewQuote: '93% of reviewers with oily roots noticed fresher, bouncier hair for 2 extra days.'
  },
  {
    id: 'olaplex-no3',
    name: 'No. 3 Hair Perfector Bond Repair',
    brand: 'Olaplex',
    category: 'Treatment',
    bottleType: 'bottle',
    ml: 100,
    price: 29.50,
    rating: 4.9,
    reviews: 9840,
    reviewSource: 'Amazon & Bol.com',
    affiliatePartner: 'Amazon / Bol.com',
    affiliateUrl: '#affiliate-ready-olaplex3',
    color: '#F3E8FF',
    accent: '#9333EA',
    restockDays: 60,
    hairTypes: ['Damaged', 'Colored', 'Split Ends'],
    tags: ['damaged', 'split-ends', 'dry', 'frizzy', 'colored'],
    shortDesc: 'World-famous 10-minute pre-wash bond builder that strengthens brittle hair.',
    whyGood: 'Repairs broken disulfide bonds from heat, brushing, or highlights so hair feels thick and healthy.',
    reviewQuote: '96% of reviewers with damaged or highlighted hair saw visibly fewer split ends in 3 uses.'
  },
  {
    id: 'gisou-honey-oil',
    name: 'Honey Infused Hair Oil',
    brand: 'Gisou',
    category: 'Hair Oil',
    bottleType: 'dropper',
    ml: 50,
    price: 39.00,
    rating: 4.9,
    reviews: 3410,
    reviewSource: 'Sephora & Douglas',
    affiliatePartner: 'Douglas / Affiliate',
    affiliateUrl: '#affiliate-ready-gisou',
    color: '#FFF7DB',
    accent: '#D97706',
    restockDays: 75,
    hairTypes: ['All Hair Types', 'Wavy', 'Frizzy'],
    tags: ['dry', 'frizzy', 'shine', 'normal', 'wavy', 'curly'],
    shortDesc: 'Viral Mirsalehi honey hair oil for instant glossy shine and smooth ends.',
    whyGood: 'Natural humectant honey locks in moisture and tames flyaways without leaving hair greasy.',
    reviewQuote: '97% of reviewers love the lightweight honey glow and say just 2 drops tame frizz all day.'
  },
  {
    id: 'moroccanoil-treatment',
    name: 'Moroccanoil Treatment Original',
    brand: 'Moroccanoil',
    category: 'Hair Oil',
    bottleType: 'dropper',
    ml: 100,
    price: 44.00,
    rating: 4.9,
    reviews: 7650,
    reviewSource: 'Amazon & Bol.com',
    affiliatePartner: 'Amazon / Bol.com',
    affiliateUrl: '#affiliate-ready-moroccanoil',
    color: '#E0F2FE',
    accent: '#0284C7',
    restockDays: 90,
    hairTypes: ['Dry', 'Thick', 'Frizzy'],
    tags: ['dry', 'frizzy', 'split-ends', 'shine', 'tangled'],
    shortDesc: 'Cult-favorite argan oil serum that speeds up drying and boosts mirror shine.',
    whyGood: 'Antioxidant-rich argan oil detangles, softens coarse strands, and smells incredible.',
    reviewQuote: '96% of reviewers with medium-to-long frizzy hair call it their #1 holy grail hair oil.'
  },
  {
    id: 'sheamoisture-curl-smoothie',
    name: 'Coconut & Hibiscus Curl Enhancing Smoothie',
    brand: 'SheaMoisture',
    category: 'Conditioner',
    bottleType: 'jar',
    ml: 340,
    price: 15.95,
    rating: 4.8,
    reviews: 5120,
    reviewSource: 'Amazon & Bol.com',
    affiliatePartner: 'Amazon / Bol.com',
    affiliateUrl: '#affiliate-ready-sheamoisture',
    color: '#FCE7F3',
    accent: '#DB2777',
    restockDays: 65,
    hairTypes: ['Curly', 'Coily', 'Dry'],
    tags: ['curly', 'coily', 'dry', 'frizzy', 'tangled'],
    shortDesc: 'Rich, sulfate-free curl cream that defines bouncy curls and fights humidity.',
    whyGood: 'Silk protein, neem oil, and coconut oil deeply hydrate curls and eliminate puffiness.',
    reviewQuote: '94% of curly-haired reviewers say their curls stay soft, defined, and frizz-free for days.'
  },
  {
    id: 'colorwow-dream-coat',
    name: 'Dream Coat Supernatural Anti-Frizz Spray',
    brand: 'Color Wow',
    category: 'Treatment',
    bottleType: 'spray',
    ml: 200,
    price: 30.00,
    rating: 4.8,
    reviews: 6290,
    reviewSource: 'Amazon & Sephora',
    affiliatePartner: 'Amazon / Douglas',
    affiliateUrl: '#affiliate-ready-colorwow',
    color: '#EDE9FE',
    accent: '#7C3AED',
    restockDays: 70,
    hairTypes: ['Frizzy', 'Wavy', 'Straight'],
    tags: ['frizzy', 'shine', 'wavy', 'normal', 'humidity'],
    shortDesc: 'Humidity-blocking glass-hair spray that lasts through 3–4 washes.',
    whyGood: 'Creates an invisible waterproof cloak around every strand so rain and humidity cannot cause frizz.',
    reviewQuote: '95% of reviewers with frizzy hair get ultra-glossy "glass hair" even on rainy days.'
  },
  {
    id: 'k18-repair-mask',
    name: 'Leave-In Molecular Repair Hair Mask',
    brand: 'K18',
    category: 'Treatment',
    bottleType: 'bottle',
    ml: 50,
    price: 59.00,
    rating: 4.9,
    reviews: 4100,
    reviewSource: 'Sephora & Douglas',
    affiliatePartner: 'Douglas / Affiliate',
    affiliateUrl: '#affiliate-ready-k18',
    color: '#F1F5F9',
    accent: '#475569',
    restockDays: 80,
    hairTypes: ['Damaged', 'Bleached', 'Dry'],
    tags: ['damaged', 'split-ends', 'dry', 'colored'],
    shortDesc: '4-minute leave-in peptide mask that reverses heat and bleach damage.',
    whyGood: 'No rinse needed — clinical peptides restore elasticity and softness fast.',
    reviewQuote: '96% of reviewers with dry or bleached hair saw dramatically softer hair in 4 minutes.'
  },
  {
    id: 'tangle-teezer',
    name: 'The Ultimate Detangler Wet Brush',
    brand: 'Tangle Teezer',
    category: 'Tools',
    bottleType: 'brush',
    ml: 1,
    price: 16.50,
    rating: 4.9,
    reviews: 8920,
    reviewSource: 'Amazon & Bol.com',
    affiliatePartner: 'Amazon / Bol.com',
    affiliateUrl: '#affiliate-ready-tangleteezer',
    color: '#FDE8F3',
    accent: '#EC4899',
    restockDays: 365,
    hairTypes: ['All Hair Types', 'Tangled', 'Long'],
    tags: ['tangled', 'knots', 'curly', 'normal', 'wavy'],
    shortDesc: 'Two-tiered soft flex teeth glide through wet knots with zero pulling.',
    whyGood: 'Prevents snapping and makes brushing long or tangled hair completely painless.',
    reviewQuote: '98% of reviewers with long or knot-prone hair say it completely stopped ouchy brushing.'
  },
  {
    id: 'slip-silk-scrunchies',
    name: 'Pure Mulberry Silk Scrunchies (3-Pack)',
    brand: 'Slip',
    category: 'Tools',
    bottleType: 'scrunchie',
    ml: 3,
    price: 22.00,
    rating: 4.9,
    reviews: 2840,
    reviewSource: 'Sephora & Amazon',
    affiliatePartner: 'Amazon / Douglas',
    affiliateUrl: '#affiliate-ready-slip',
    color: '#FCE7F3',
    accent: '#F472B6',
    restockDays: 180,
    hairTypes: ['All Hair Types', 'Sleep Care'],
    tags: ['tangled', 'knots', 'frizzy', 'split-ends', 'normal'],
    shortDesc: 'Ultra-gentle 100% silk hair ties that prevent creases and breakage overnight.',
    whyGood: 'Glides off hair without snagging — ideal for protective braids and ponytails.',
    reviewQuote: '95% of reviewers noticed zero hair dents and way less morning bedhead.'
  }
];

// 5 Complete Followable Hair Routines (users can pick their Favorite Routine!)
const HAIR_ROUTINES = [
  {
    id: 'glass-hair-routine',
    name: 'Glass Hair & Anti-Frizz Routine',
    bestFor: 'Wavy, Straight & Frizzy Hair',
    schedule: 'Wash 2–3×/week • Oil 1×/week',
    duration: '15 min wash day',
    color: '#FDE8F3',
    accent: '#DB2777',
    leiaNote: 'My favorite routine when you want super shiny, smooth hair that stays frizz-free all week!',
    productIds: ['kerastase-bain-satin', 'colorwow-dream-coat', 'gisou-honey-oil'],
    steps: [
      'Wash scalp twice with warm water using Kérastase Bain Satin Shampoo (massage fingertips gently).',
      'Squeeze out water with a soft cotton T-shirt instead of rubbing with a rough towel.',
      'Mist Color Wow Dream Coat through damp sections to block humidity and frizz.',
      'Finish dry ends with 2 drops of Gisou Honey Infused Hair Oil for mirror shine.'
    ]
  },
  {
    id: 'bouncy-curl-routine',
    name: 'Bouncy Curl & Deep Hydration Routine',
    bestFor: 'Curly, Coily & Dry Hair',
    schedule: 'Wash 1–2×/week • Oil 2×/week',
    duration: '20 min wash day',
    color: '#F3E8FF',
    accent: '#9333EA',
    leiaNote: 'Curly hair loves extra moisture! Never brush curls dry — always detangle in the shower.',
    productIds: ['kerastase-bain-satin', 'sheamoisture-curl-smoothie', 'tangle-teezer'],
    steps: [
      'Pre-oil dry ends for 30–60 minutes before washing so curls stay soft.',
      'Cleanse gently at the roots and detangle lengths in the shower with Tangle Teezer.',
      'Rake SheaMoisture Curl Enhancing Smoothie through soaking-wet sections and scrunch upward.',
      'Air-dry or diffuse on cool air, and sleep with a silk scrunchie on top ("pineapple").'
    ]
  },
  {
    id: 'fresh-scalp-routine',
    name: 'Fresh Scalp & Volume Reset Routine',
    bestFor: 'Oily Roots, Fine Hair & Buildup',
    schedule: 'Wash 3×/week • Detox 1×/week',
    duration: '10 min wash day',
    color: '#E6F9F0',
    accent: '#059669',
    leiaNote: 'If your hair gets greasy fast or after swimming, this routine keeps it light and bouncy!',
    productIds: ['ouai-detox-shampoo', 'gisou-honey-oil', 'slip-silk-scrunchies'],
    steps: [
      'Use OUAI Detox Shampoo once a week to lift away oil, chlorine, and product buildup.',
      'Keep conditioner strictly from mid-lengths to ends — never put it on your scalp!',
      'Rinse with cool water for 15 seconds to close hair cuticles and boost natural volume.',
      'Use just 1 tiny drop of Gisou Honey Oil on the very bottom tips only.'
    ]
  },
  {
    id: 'no-ouch-detangle-routine',
    name: 'Zero-Ouch Long Hair & Sleep Routine',
    bestFor: 'Long Hair, Knots & Morning Bedhead',
    schedule: 'Brush 2×/day • Braid at night',
    duration: '5 min daily',
    color: '#FFF6DC',
    accent: '#D97706',
    leiaNote: 'Always start brushing at the very bottom ends and work up slowly — zero tears!',
    productIds: ['tangle-teezer', 'moroccanoil-treatment', 'slip-silk-scrunchies'],
    steps: [
      'Smooth 2 drops of Moroccanoil Treatment through tangled ends before brushing.',
      'Brush with Tangle Teezer starting 5 cm from the bottom tips, moving upward section by section.',
      'Before bed, tie hair in a loose low braid secured with a Slip Pure Silk Scrunchie.',
      'Wake up with soft, wavy, tangle-free hair in under 2 minutes!'
    ]
  },
  {
    id: 'deep-repair-routine',
    name: 'Deep Repair & Shine Recovery Routine',
    bestFor: 'Damaged, Colored & Split Ends',
    schedule: 'Repair Mask 1×/week • Oil 2×/week',
    duration: '15 min weekly',
    color: '#EDE9FE',
    accent: '#7C3AED',
    leiaNote: 'Give tired hair a weekly spa day so it grows stronger, thicker, and super glossy.',
    productIds: ['olaplex-no3', 'k18-repair-mask', 'moroccanoil-treatment'],
    steps: [
      'Apply Olaplex No. 3 to damp hair for 10 minutes before your weekly wash.',
      'Shampoo gently and towel-dry — skip regular conditioner on K18 days.',
      'Work 1–2 pumps of K18 Leave-In Repair Mask evenly from ends to roots and wait 4 minutes.',
      'Seal in softness with Moroccanoil Treatment and avoid high heat styling.'
    ]
  }
];

// Quick Care Guides (Wash frequency, How to wash, How to oil)
const HAIR_TIPS = [
  {
    id: 'wash-frequency',
    category: 'Washing Schedule',
    color: '#FDE8F3',
    accent: '#DB2777',
    title: 'How many times a week should you wash your hair?',
    summary: 'Most people do NOT need to wash every single day! Match your schedule to your hair type:',
    steps: [
      'Straight or oily hair: 3–4 times a week (every other day).',
      'Wavy hair: 2–3 times a week.',
      'Curly or thick hair: 1–2 times a week so natural oils keep curls bouncy.',
      'Coily or very dry hair: Once every 7–10 days.',
      'After swimming in a pool, always rinse chlorine out right away with clean water.'
    ]
  },
  {
    id: 'how-to-wash',
    category: 'Step-by-Step',
    color: '#E0F2FE',
    accent: '#0284C7',
    title: 'How to wash your hair the salon way',
    summary: '5 easy steps for extra-clean roots and silky, shiny ends:',
    steps: [
      '1. Soak hair thoroughly with warm (never scalding hot) water for 30 seconds.',
      '2. Massage a coin-sized drop of shampoo into your scalp only using your fingertips (not nails).',
      '3. Rinse completely until zero bubbles remain.',
      '4. Apply conditioner from ears down to the ends — keep it off your roots.',
      '5. Wait 2–3 minutes, gently detangle, and finish with a cool-water shine rinse.'
    ]
  },
  {
    id: 'hair-oiling',
    category: 'Hair Oiling Guide',
    color: '#FFF6DC',
    accent: '#D97706',
    title: 'How often & how long should you oil your hair?',
    summary: 'Hair oiling strengthens strands and stops frizz when you use the right amount:',
    steps: [
      'How often: 1–2 times a week for dry/curly hair, or 1× a week for normal/oily hair.',
      'Pre-wash deep oil: Leave on scalp and lengths for 30 minutes to 2 hours, then shampoo out.',
      'Daily shine drops: Smooth just 1–2 drops onto damp or dry ends — no rinsing needed.',
      'Less is more: start with 1–2 drops so your hair stays fluffy and glossy, never greasy.'
    ]
  }
];

// Scannable store products for Product Scanner
const SCANNABLE_PRODUCTS = [
  {
    id: 'scan-sulfate-shampoo',
    name: 'Mega Foam Budget Shampoo',
    barcode: '8901234567890',
    ingredients: ['Sodium Lauryl Sulfate (harsh)', 'Artificial Fragrance', 'Drying Alcohol'],
    goodFor: ['very-oily'],
    badFor: ['dry', 'curly', 'frizzy', 'sensitive', 'itchy', 'flakes', 'damaged', 'tangled', 'normal', 'wavy'],
    reasonBad: 'Contains harsh sulfates and drying alcohol that strip natural moisture and make frizz, dryness, or itchy scalp worse.',
    reasonGood: 'Very strong cleanser — okay only occasionally for super oily hair.',
    betterAlternativeId: 'kerastase-bain-satin'
  },
  {
    id: 'scan-argan-serum',
    name: 'Moroccanoil Argan Treatment',
    barcode: '8909876543210',
    ingredients: ['Argania Spinosa Kernel Oil', 'Linseed Extract', 'Vitamin E'],
    goodFor: ['dry', 'curly', 'frizzy', 'tangled', 'damaged', 'split-ends', 'normal', 'wavy', 'thick'],
    badFor: ['very-oily', 'greasy'],
    reasonBad: 'Rich oils can feel heavy on very greasy roots — use only 1 tiny drop on the very bottom ends.',
    reasonGood: 'Great match! Antioxidant-rich argan oil seals split ends, fights frizz, and boosts shine.',
    betterAlternativeId: 'ouai-detox-shampoo'
  },
  {
    id: 'scan-heavy-wax',
    name: 'Ultra Sticky Hair Wax Gel',
    barcode: '8905551112223',
    ingredients: ['Petrolatum', 'Heavy Mineral Wax', 'Synthetic Dye'],
    goodFor: [],
    badFor: ['oily', 'greasy', 'dry', 'curly', 'frizzy', 'fine', 'thin', 'flakes', 'dandruff', 'tangled', 'normal', 'wavy'],
    reasonBad: 'Heavy petrolatum wax causes sticky buildup, clogs the scalp, and is hard to wash out.',
    reasonGood: 'Only for occasional costume styling.',
    betterAlternativeId: 'colorwow-dream-coat'
  },
  {
    id: 'scan-aloe-detangler',
    name: 'SheaMoisture Curl Smoothie',
    barcode: '8903334445556',
    ingredients: ['Coconut Oil', 'Shea Butter', 'Silk Protein', 'Hibiscus Extract'],
    goodFor: ['dry', 'curly', 'coily', 'frizzy', 'tangled', 'knots', 'normal', 'wavy'],
    badFor: ['oily', 'greasy'],
    reasonBad: 'Rich curl butter can weigh down very fine or oily hair.',
    reasonGood: 'Sulfate-free, deeply hydrating, and amazing for soft, bouncy, frizz-free hair!',
    betterAlternativeId: 'ouai-detox-shampoo'
  },
  {
    id: 'scan-tea-tree',
    name: 'OUAI Apple Cider Detox Wash',
    barcode: '8907778889991',
    ingredients: ['Apple Cider Vinegar', 'Hydrolyzed Keratin', 'Chelating Agents'],
    goodFor: ['oily', 'greasy', 'flakes', 'dandruff', 'itchy', 'buildup', 'normal'],
    badFor: ['very-dry'],
    reasonBad: 'Strong clarifying wash — use only once every 2 weeks if your hair is very dry.',
    reasonGood: 'Awesome choice for refreshing an oily or flaky scalp and clearing pool chlorine!',
    betterAlternativeId: 'kerastase-bain-satin'
  }
];

// First-Launch Onboarding Survey (7 questions)
const ONBOARDING_SURVEY = [
  {
    id: 'hairType',
    question: 'What is your natural hair type?',
    subtitle: 'We match you with verified reviews from people who have the exact same hair!',
    options: [
      { label: 'Straight', value: 'Straight', tags: ['normal', 'oily'] },
      { label: 'Wavy', value: 'Wavy', tags: ['wavy', 'frizzy', 'normal'] },
      { label: 'Curly', value: 'Curly', tags: ['curly', 'dry', 'frizzy'] },
      { label: 'Coily / Very Curly', value: 'Coily', tags: ['curly', 'coily', 'dry', 'tangled'] }
    ]
  },
  {
    id: 'hairLength',
    question: 'How long is your hair right now?',
    subtitle: 'Helps calculate how many days each bottle lasts for your Buy Again reminders!',
    options: [
      { label: 'Short (above shoulders)', value: 'Short', mlPerWash: 8 },
      { label: 'Medium (shoulder length)', value: 'Medium', mlPerWash: 12 },
      { label: 'Long (past shoulders)', value: 'Long', mlPerWash: 18 }
    ]
  },
  {
    id: 'hairColor',
    question: 'What is your hair color?',
    subtitle: 'Different colors & highlights need tailored care for maximum gloss.',
    options: [
      { label: 'Blonde', value: 'Blonde', tags: ['dry', 'shine'] },
      { label: 'Brown', value: 'Brown', tags: ['shine'] },
      { label: 'Black', value: 'Black', tags: ['shine'] },
      { label: 'Red / Copper', value: 'Red', tags: ['dry'] },
      { label: 'Colored / Highlights', value: 'Colored', tags: ['damaged', 'colored', 'dry'] }
    ]
  },
  {
    id: 'washesPerWeek',
    question: 'How often do you usually wash your hair?',
    subtitle: 'Used to automatically time your restock reminders before you run out.',
    options: [
      { label: 'Every day (6–7× a week)', value: 6, tags: ['oily'] },
      { label: '3–4 times a week', value: 3.5, tags: ['normal'] },
      { label: '1–2 times a week', value: 1.5, tags: ['dry', 'curly'] },
      { label: 'Less than once a week', value: 1, tags: ['dry', 'curly'] }
    ]
  },
  {
    id: 'goal',
    question: 'What is your #1 hair goal?',
    subtitle: 'Pick what matters most for your dream hair!',
    options: [
      { label: 'Less frizz & mirror shine', value: 'Less frizz & shine', tags: ['frizzy', 'shine', 'dry'] },
      { label: 'No more ouchy knots & tangles', value: 'No more tangles', tags: ['tangled', 'knots'] },
      { label: 'Less greasy & fresher scalp', value: 'Fresher scalp', tags: ['oily', 'greasy', 'flakes'] },
      { label: 'Stronger, repaired hair', value: 'Stronger hair', tags: ['damaged', 'split-ends'] }
    ]
  },
  {
    id: 'important',
    question: 'What is most important to you in products?',
    subtitle: 'We prioritize review-backed products that fit what you love.',
    options: [
      { label: 'Gentle & nourishing ingredients', value: 'Gentle ingredients' },
      { label: 'Salon-quality results', value: 'Salon quality' },
      { label: 'Quick & easy routine', value: 'Quick routine' },
      { label: 'Best value & VIP discounts', value: 'Great value' }
    ]
  },
  {
    id: 'honestCheck',
    question: 'Honest check! Do you ever get greasy roots, itchy flakes, or giant knots?',
    subtitle: 'The slightly gross stuff helps Leia’s matcher find your exact best products!',
    options: [
      { label: 'Lots of times', value: 'Lots of times', tags: ['oily', 'tangled', 'flakes'] },
      { label: 'Sometimes', value: 'Sometimes', tags: ['tangled', 'frizzy'] },
      { label: 'Not recently', value: 'Not recently', tags: ['normal'] },
      { label: 'In the past', value: 'In the past', tags: ['dry'] }
    ]
  }
];
