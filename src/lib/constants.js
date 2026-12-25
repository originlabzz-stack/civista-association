export const ASSOCIATION_NAME = 'CIVISTA';
export const ASSOCIATION_FULL_NAME = 'CIVISTA — Civil Engineering Association';
export const COLLEGE_NAME = 'Government Polytechnic College Meenangadi';
export const COLLEGE_SHORT_NAME = 'GPTC Meenangadi';
export const COLLEGE_LOCATION = 'Meenangadi, Wayanad, Kerala';

export const LOGO_URL = 'https://cdn.corenexis.com/f/93HPuyKEktp.png';
export const COLLEGE_EMBLEM_URL = '/college-emblem.png';
export const INFOSPHERE_URL = 'https://gptc-mngdi-civilians.vercel.app';
export const LENSFED_URL = 'https://lensfed.org';
export const LENSFED_FULL_NAME = 'Licensed Engineers & Supervisors Federation (LENSFED) Kerala';

/** Default contact & social channels shown in the top utility bar and footer */
export const ASSOCIATION_EMAIL = 'civista@gptcmeenangadi.ac.in';
export const ASSOCIATION_PHONE = '+91 4936 248 250';
export const DEFAULT_CONTACT_CONFIG = {
  email: ASSOCIATION_EMAIL,
  phone: ASSOCIATION_PHONE,
  // TODO: Set actual association social URLs via Admin → Contact & Social
  instagramUrl: '',
  youtubeUrl: '',
  linkedinUrl: '',
  websiteUrl: INFOSPHERE_URL,
};

/**
 * Temporary local admin credentials used ONLY when Firebase (.env.local) is not configured.
 * Once VITE_FIREBASE_* environment variables are provided, Firebase Auth replaces this completely.
 */
export const TEMP_ADMIN_PASSCODE = 'civista-admin';

export const DEPARTMENT_LABS_DEFAULT = [
  {
    id: 'default-survey',
    name: 'Survey Practical',
    description:
      'Field surveying and levelling laboratory training students in chain, prismatic compass, plane table, levelling, theodolite traversing, tacheometry, and total station practice.',
    imageUrl: '/images/slide-lab.jpg',
    equipment: [
      'Total Station',
      'Digital Theodolite',
      'Dumpy Level',
      'Auto Level',
      'Plane Table & Alidade',
      'Prismatic Compass',
    ],
    order: 1,
  },
  {
    id: 'default-bpd',
    name: 'Building Planning and Drawing',
    description:
      'Drafting studio focused on functional planning, residential and public building floor plans, elevations, sections, and Kerala Municipality Building Rules (KMBR) compliance.',
    imageUrl: '/images/lab-bpd.jpg',
    equipment: [
      'Inclined Drafting Tables',
      'Drawing Boards & T-Squares',
      'Architectural Scale Sets',
      'Building Component Models',
    ],
    order: 2,
  },
  {
    id: 'default-cad',
    name: 'CAD',
    description:
      'Computer-Aided Drafting laboratory for 2D architectural/structural drafting, working drawings, site layouts, and digital civil engineering plan plotting.',
    imageUrl: '/images/lab-cad.jpg',
    equipment: [
      'CAD Workstations',
      '2D & 3D Drafting Suite',
      'Large-Format Plotter',
      'Civil Estimation Tools',
    ],
    order: 3,
  },
  {
    id: 'default-geotech',
    name: 'Geotechnical Lab',
    description:
      'Soil mechanics and foundation testing laboratory conducting grain-size sieve analysis, Atterberg limits, Standard Proctor compaction, shear strength, and field density investigations.',
    imageUrl: '/images/lab-geotech.jpg',
    equipment: [
      'Motorized Sieve Shaker',
      'Proctor Compaction Apparatus',
      'Direct Shear Apparatus',
      'Core Cutter & Sand Replacement',
      'Casagrande Liquid Limit Device',
      'Pycnometer & Specific Gravity',
    ],
    order: 4,
  },
  {
    id: 'default-structural-irrigation',
    name: 'Structural and Irrigation Engineering Drawing',
    description:
      'Specialized drawing studio covering RCC beam/slab/column reinforcement detailing, steel roof truss connections, box culverts, weirs, and irrigation canal structures.',
    imageUrl: '/images/lab-structural.jpg',
    equipment: [
      'RCC Detailing Reference Charts',
      'Irrigation Headworks Models',
      'Steel Connection Specimens',
      'Drafting Benches',
    ],
    order: 5,
  },
  {
    id: 'default-environmental',
    name: 'Environmental Engineering Lab',
    description:
      'Water quality and wastewater analysis laboratory testing pH, turbidity, total hardness, alkalinity, chloride content, dissolved solids, and biological oxygen demand.',
    imageUrl: '/images/lab-environmental.jpg',
    equipment: [
      'Digital pH Meter',
      'Nephelometric Turbidity Meter',
      'BOD Incubator',
      'Flocculation Jar Test Apparatus',
      'Titration & Hardness Analysis Kit',
      'Conductivity / TDS Meter',
    ],
    order: 6,
  },
];

/**
 * Converts shared Google Drive file links (/file/d/ID/view, open?id=ID, uc?id=ID)
 * into direct high-reliability CDN image URLs (`https://lh3.googleusercontent.com/d/ID`).
 */
export function normalizeImageUrl(rawUrl) {
  const url = String(rawUrl || '').trim();
  if (!url) return '';
  const driveMatch = url.match(
    /(?:drive\.google\.com\/(?:file\/d\/|open\?[^#]*id=|uc\?[^#]*id=|thumbnail\?[^#]*id=))([a-zA-Z0-9_-]{10,})/i
  );
  if (driveMatch && driveMatch[1]) {
    return `https://lh3.googleusercontent.com/d/${driveMatch[1]}`;
  }
  return url;
}

export function resolveLabImage(lab) {
  if (lab?.imageUrl) return normalizeImageUrl(lab.imageUrl);
  const targetName = (lab?.name || '').trim().toLowerCase();
  const fallback = DEPARTMENT_LABS_DEFAULT.find(
    (d) => d.id === lab?.id || d.name.toLowerCase() === targetName
  );
  return fallback?.imageUrl || '';
}

export const SLIDESHOW_DEFAULT = [
  {
    id: 'default-slide-lab',
    category: 'Lab',
    imageUrl: '/images/slide-lab.jpg',
    caption: 'Hands-on surveying, material testing, and geotechnical laboratories',
    linkTo: '/labs',
    order: 1,
  },
  {
    id: 'default-slide-activity',
    category: 'Activity',
    imageUrl: '/images/slide-activity.jpg',
    caption: 'Field surveying & hands-on engineering practice across Wayanad',
    linkTo: '/about',
    order: 2,
  },
  {
    id: 'default-slide-fest',
    category: 'Activity',
    imageUrl: '/images/fest-karnak.jpg',
    caption: 'Karnak Tech Fest — inter-polytechnic civil engineering competitions',
    linkTo: '/techfest',
    order: 3,
  },
  {
    id: 'default-slide-college',
    category: 'College',
    imageUrl: '/images/slide-college.jpg',
    caption: '20-acre green campus at Government Polytechnic College Meenangadi',
    linkTo: '/about',
    order: 4,
  },
];

export const FESTS_DEFAULT = [
  {
    id: 'default-fest-karnak',
    title: 'Karnak Tech Fest',
    year: 2026,
    date: 'Annual Inter-Polytechnic Meet',
    description:
      'Flagship technical festival hosted by CIVISTA at GPTC Meenangadi, bringing civil engineering students across Kerala polytechnics together for competitions, workshops, and model exhibitions.',
    imageUrl: '/images/fest-karnak.jpg',
    highlights: [
      'Total Station Surveying Challenge',
      'AutoCAD Drafting Competition',
      'Balsa Bridge Load Testing',
      'Concrete Cube Strength Contest',
    ],
    order: 1,
  },
];

/**
 * Sample engineering company strip seeded into local preview / fallback recruiters.
 * Can be hidden individually, deleted one-by-one, or removed altogether from Admin → Recruiters.
 */
export const SAMPLE_RECRUITER_MARQUEE = [
  { id: 'sample-rec-1', name: 'Malabar InfraBuild Ltd.', sector: 'Roads & Bridges', icon: 'truck', isSample: true, order: 1 },
  { id: 'sample-rec-2', name: 'Wayanad GeoStruct Consultants', sector: 'Geotechnical', icon: 'layers', isSample: true, order: 2 },
  { id: 'sample-rec-3', name: 'Sahyadri Civil Works', sector: 'Public Infrastructure', icon: 'landmark', isSample: true, order: 3 },
  { id: 'sample-rec-4', name: 'Kaveri Concrete Systems', sector: 'Ready-Mix & Precast', icon: 'building', isSample: true, order: 4 },
  { id: 'sample-rec-5', name: 'Highland Surveying & GIS', sector: 'Total Station & Survey', icon: 'compass', isSample: true, order: 5 },
  { id: 'sample-rec-6', name: 'Deccan Steel & Trusses', sector: 'Structural Engineering', icon: 'hammer', isSample: true, order: 6 },
  { id: 'sample-rec-7', name: 'Nila Hydro & Environmental', sector: 'Water Resources', icon: 'waves', isSample: true, order: 7 },
  { id: 'sample-rec-8', name: 'Western Ghats Housing Corp.', sector: 'Building Technology', icon: 'hardhat', isSample: true, order: 8 },
  { id: 'sample-rec-9', name: 'Apex BIM & CAD Studio', sector: 'CAD & Estimation', icon: 'drafting', isSample: true, order: 9 },
  { id: 'sample-rec-10', name: 'Vembanad Urban Builders', sector: 'Construction Mgmt', icon: 'ruler', isSample: true, order: 10 },
];

export const DEFAULT_VISIBILITY = {
  pages: {
    notices: true,
    gallery: true,
    about: true,
    committee: true,
    faculty: true,
    labs: true,
    techfest: true,
    recruiters: true,
    lensfed: true,
    links: true,
    feedback: true,
  },
  homeSections: {
    topBar: true,
    slideshow: true,
    logosQuote: true,
    civilLabs: true,
    homeAbout: true,
    mascot: true,
    metrics: true,
    notices: true,
    techfest: true,
    showcase: true,
    quickLinks: true,
    recruiterMarquee: true,
    infosphere: true,
  },
  showSampleRecruiters: true,
};

export const GALLERY_CATEGORIES = ['Labs', 'Tech Fest', 'Events', 'Campus', 'Archive'];

export const GALLERY_DEFAULT = [
  {
    id: 'gal-survey-lab',
    title: 'Surveying & Material Testing Lab',
    category: 'Labs',
    imageUrl: '/images/slide-lab.jpg',
    caption: 'Total station equipment and concrete compression testing setup in the Civil Engineering lab.',
    order: 1,
  },
  {
    id: 'gal-field-survey',
    title: 'Wayanad Field Surveying Practice',
    category: 'Events',
    imageUrl: '/images/slide-activity.jpg',
    caption: 'Diploma civil engineering students performing live field traversing and station readings.',
    order: 2,
  },
  {
    id: 'gal-karnak-fest',
    title: 'Karnak Tech Fest Competition',
    category: 'Tech Fest',
    imageUrl: '/images/fest-karnak.jpg',
    caption: 'Student teams testing structural bridge models and prototypes during Karnak Tech Fest.',
    order: 3,
  },
  {
    id: 'gal-campus-building',
    title: 'GPTC Meenangadi Main Block',
    category: 'Campus',
    imageUrl: '/images/slide-college.jpg',
    caption: '20-acre green campus of Government Polytechnic College Meenangadi in Wayanad.',
    order: 4,
  },
  {
    id: 'gal-lab-bpd',
    title: 'Building Planning & Drafting Hall',
    category: 'Labs',
    imageUrl: '/images/lab-bpd.jpg',
    caption: 'Inclined wooden drafting tables equipped for architectural floor plan and KMBR drawing practicals.',
    order: 5,
  },
  {
    id: 'gal-lab-cad',
    title: 'Computer-Aided Drafting (CAD) Lab',
    category: 'Labs',
    imageUrl: '/images/lab-cad.jpg',
    caption: 'CAD workstations used for 2D/3D civil structural planning and automated plotting.',
    order: 6,
  },
  {
    id: 'gal-lab-geotech',
    title: 'Geotechnical Soil Testing Bench',
    category: 'Labs',
    imageUrl: '/images/lab-geotech.jpg',
    caption: 'Brass sieve shaker, Proctor compaction mould, and soil testing instrumentation.',
    order: 7,
  },
  {
    id: 'gal-lab-structural',
    title: 'Structural & Irrigation Studio',
    category: 'Labs',
    imageUrl: '/images/lab-structural.jpg',
    caption: 'RCC reinforcement detailing sheets alongside scale arch bridge and weir teaching models.',
    order: 8,
  },
  {
    id: 'gal-lab-environmental',
    title: 'Environmental Water Quality Lab',
    category: 'Labs',
    imageUrl: '/images/lab-environmental.jpg',
    caption: 'Analytical titration setups, pH, and turbidity testing benches for public health engineering.',
    order: 9,
  },
];

export const FEST_EVENTS_DEFAULT = [
  {
    id: 'evt-survey-chase',
    name: 'Surveying Challenge',
    type: 'team',
    fee: 0,
    track: 'Flagship Lab',
    description:
      'High-accuracy Total Station & compass traversing challenge testing rapid coordinate closing under timed site rules.',
    order: 1,
  },
  {
    id: 'evt-cad-draft',
    name: 'AutoCAD Draftsman',
    type: 'individual',
    fee: 0,
    track: 'CAD Studio',
    description:
      'Architectural floor plan and structural elevation drafting marathon adhering to KMBR clearances and line standards.',
    order: 2,
  },
  {
    id: 'evt-concrete-mix',
    name: 'Concrete Mix Design',
    type: 'team',
    fee: 0,
    track: 'Testing Lab',
    description:
      'Proportioning, slump workability checks, and compressive cube casting engineered for optimum target strength.',
    order: 3,
  },
  {
    id: 'evt-bridge-model',
    name: 'Balsa Bridge Contest',
    type: 'team',
    fee: 0,
    track: 'Structural',
    description:
      'Truss bridge model fabrication tested step-by-step for maximum load-to-weight structural efficiency.',
    order: 4,
  },
  {
    id: 'evt-tech-hunt',
    name: 'Site Cipher Hunt',
    type: 'team',
    fee: 0,
    track: 'Campus Track',
    description:
      'Multi-checkpoint civil engineering treasure hunt decoding benchmark bearings, IS codes, and level clues.',
    order: 5,
  },
];

export const USEFUL_LINKS_DEFAULT = [
  {
    id: 'default-link-sitttr',
    label: "SITTTR Kalamassery | State Institute of Technical Teachers' Training & Research",
    url: 'https://sitttrkerala.ac.in/index.php?r=site%2Fhome',
    description: 'Official SITTTR Kerala portal for polytechnic curriculum, academic calendars, and technical education resources.',
    category: 'SITTTR',
    order: 1,
  },
  {
    id: 'default-link-infosphere',
    label: 'Civista Infosphere | Civil Engineering Association, GPTC Meenangadi',
    url: 'https://gptc-mngdi-civilians.vercel.app/',
    description: 'Study-material platform for diploma civil engineering lecture notes, lab manuals, and previous question papers.',
    category: 'Infosphere',
    order: 2,
  },
  {
    id: 'default-link-spc',
    label: 'State Placement Cell - Kerala Polytechnics',
    url: 'https://spc.gptcpalakkad.ac.in/login',
    description: 'Centralised State Placement Cell student login portal for Kerala polytechnic campus drives.',
    category: 'External',
    order: 3,
  },
  {
    id: 'default-link-lensfed-student',
    label: 'Student Login | LENSFED KERALA STATE',
    url: 'https://www.lensfedkerala.com/student/',
    description: 'LENSFED Kerala student chapter member portal for training, events, and industry connect.',
    category: 'External',
    order: 4,
  },
  {
    id: 'default-link-vlabs',
    label: 'Virtual Labs | Civil Engineering',
    url: 'https://www.vlab.co.in/broad-area-civil-engineering',
    description: 'Interactive civil engineering virtual laboratory simulations and experiments.',
    category: 'External',
    order: 5,
  },
];

export const FEST_NAME = 'Karnak';

/**
 * Authorized Admin email addresses.
 * Add committee / faculty coordinator email addresses here (lowercase comparison is used).
 * Every email listed here must also exist in Firebase Authentication (Email/Password).
 */
export const ADMIN_EMAILS = [
  'originlabzz@gmail.com',
  'admin@gptcmeenangadi.ac.in',
  // 'coordinator@example.com',
];

export const NOTICE_CATEGORIES = ['Exam', 'Meeting', 'Event', 'Deadline'];

export const SLIDESHOW_CATEGORIES = ['Lab', 'Activity', 'College', 'Brand'];

export const USEFUL_LINK_CATEGORIES = ['SITTTR', 'Results', 'Infosphere', 'External'];

export const KNOWN_COLLEGES = [
  'Government Polytechnic College Meenangadi',
  'Government Polytechnic College Kozhikode',
  'Government Polytechnic College Kannur',
  'Government Polytechnic College Mananthavady',
  'Government Polytechnic College Meppadi',
  'Government Polytechnic College Muttil',
  'Government Polytechnic College Tirurangadi',
  'Government Polytechnic College Perinthalmanna',
  'Government Polytechnic College Palakkad',
  'Government Polytechnic College Thrissur',
  'Government Polytechnic College Kalamassery',
  'Government Polytechnic College Kottayam',
  'Government Polytechnic College Thiruvananthapuram',
  'SSM Polytechnic College Tirur',
  'IPT & GPTC Shoranur',
  'Sree Rama Government Polytechnic College Thriprayar',
  'Model Polytechnic College Vadakara',
  'Other',
];

export const YEAR_SEMESTER_OPTIONS = [
  'S1 / S2 (First Year)',
  'S3 / S4 (Second Year)',
  'S5 / S6 (Final Year)',
  'Other',
];
