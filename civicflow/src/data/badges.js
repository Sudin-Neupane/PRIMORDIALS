/**
 * CivicFlow — Citizen Honour Badges + National Civic Reputation Score (NCRS).
 * 20 core badges across 3 categories × 4 progressive levels, 6 prestige
 * awards, reversible points. Mirrors handoff/badge_catalogue.json.
 * Levels: Pahad (Beginner) → Himal (Active) → Sagarmatha (Elite) →
 * Rastriya Gaurav (Iconic). Thresholds are configurable and reward verified
 * quality, not raw posting volume.
 */

export const BADGE_LEVELS = [
  { id: 'pahad', en: 'Pahad', np: 'पहाड', enLabel: 'Beginner', npLabel: 'सुरुवात', min: 0, color: '#8D6E63' },
  { id: 'himal', en: 'Himal', np: 'हिमाल', enLabel: 'Active', npLabel: 'सक्रिय', min: 25, color: '#1976D2' },
  { id: 'sagarmatha', en: 'Sagarmatha', np: 'सगरमाथा', enLabel: 'Elite', npLabel: 'उत्कृष्ट', min: 75, color: '#F57F17' },
  { id: 'rastriya-gaurav', en: 'Rastriya Gaurav', np: 'राष्ट्रिय गौरव', enLabel: 'Iconic', npLabel: 'प्रतिष्ठित', min: 150, color: '#2E7D32' },
];

const cat = (id, en, np) => ({ id, en, np });

export const BADGE_CATEGORIES = [
  cat('community', 'Community & Leadership', 'समुदाय र नेतृत्व'),
  cat('integrity', 'Integrity & Knowledge', 'इमानदारी र ज्ञान'),
  cat('sector', 'Sector & Safety Watch', 'क्षेत्र र सुरक्षा निगरानी'),
];

/**
 * Each core badge: id, name (en/np), category, purpose, points per level
 * (same badge icon scales across the 4 progressive levels).
 */
export const CORE_BADGES = [
  // ---- Community & Leadership ----
  { id: 'nation-builder', cat: 'community', icon: 'flag', en: 'Nation Builder', np: 'राष्ट्र निर्माता',
    purpose: { en: 'Outstanding long-term contribution to Nepal', np: 'नेपालमा उत्कृष्ट दीर्घकालीन योगदान' },
    points: { pahad: 10, himal: 30, sagarmatha: 80, 'rastriya-gaurav': 180 } },
  { id: 'peoples-voice', cat: 'community', icon: 'megaphone', en: "People's Voice", np: 'जनताको आवाज',
    purpose: { en: 'Constructive civic issues, feedback and advocacy', np: 'रचनात्मक नागरिक मुद्दा, प्रतिक्रिया र वकालत' },
    points: { pahad: 5, himal: 15, sagarmatha: 40, 'rastriya-gaurav': 100 } },
  { id: 'community-leader', cat: 'community', icon: 'users', en: 'Community Leader', np: 'सामुदायिक नेता',
    purpose: { en: 'Organising community initiatives and volunteers', np: 'सामुदायिक पहल र स्वयंसेवक संगठन' },
    points: { pahad: 8, himal: 24, sagarmatha: 60, 'rastriya-gaurav': 150 } },
  { id: 'peace-ambassador', cat: 'community', icon: 'dove', en: 'Peace Ambassador', np: 'शान्ति राजदूत',
    purpose: { en: 'Peace, harmony and social unity', np: 'शान्ति, सद्भाव र सामाजिक एकता' },
    points: { pahad: 6, himal: 18, sagarmatha: 48, 'rastriya-gaurav': 120 } },
  { id: 'ward-champion', cat: 'community', icon: 'map-pin', en: 'Ward Champion', np: 'वडा च्याम्पियन',
    purpose: { en: 'High-impact activity within a local ward', np: 'स्थानीय वडा भित्र उच्च प्रभावकारी गतिविधि' },
    points: { pahad: 6, himal: 18, sagarmatha: 48, 'rastriya-gaurav': 120 } },
  { id: 'civic-mentor', cat: 'community', icon: 'compass', en: 'Civic Mentor', np: 'नागरिक मार्गदर्शक',
    purpose: { en: 'Guidance and encouragement for new participants', np: 'नयाँ सहभागीहरूको मार्गदर्शन र प्रोत्साहन' },
    points: { pahad: 5, himal: 15, sagarmatha: 40, 'rastriya-gaurav': 100 } },
  { id: 'peoples-choice', cat: 'community', icon: 'award', en: "People's Choice", np: 'जनताको रोजाइ',
    purpose: { en: 'Community-trusted and highly appreciated contribution', np: 'समुदायद्वारा विश्वसनीय र उच्च प्रशंसित योगदान' },
    points: { pahad: 7, himal: 20, sagarmatha: 50, 'rastriya-gaurav': 130 } },
  { id: 'heritage-guardian', cat: 'community', icon: 'temple', en: 'Heritage Guardian', np: 'सम्पदा संरक्षक',
    purpose: { en: 'Protection of cultural heritage and historic sites', np: 'सांस्कृतिक सम्पदा र ऐतिहासिक स्थलहरूको संरक्षण' },
    points: { pahad: 7, himal: 20, sagarmatha: 50, 'rastriya-gaurav': 130 } },

  // ---- Integrity & Knowledge ----
  { id: 'integrity-guardian', cat: 'integrity', icon: 'shield', en: 'Integrity Guardian', np: 'इमानदारी संरक्षक',
    purpose: { en: 'Honesty, accountable reporting and integrity', np: 'इमानदारी, जवाफदेही रिपोर्टिङ र सत्यनिष्ठा' },
    points: { pahad: 10, himal: 30, sagarmatha: 80, 'rastriya-gaurav': 180 } },
  { id: 'transparency-champion', cat: 'integrity', icon: 'eye', en: 'Transparency Champion', np: 'पारदर्शिता च्याम्पियन',
    purpose: { en: 'Open government and public accountability', np: 'खुला सरकार र सार्वजनिक जवाफदेहिता' },
    points: { pahad: 7, himal: 20, sagarmatha: 50, 'rastriya-gaurav': 130 } },
  { id: 'data-contributor', cat: 'integrity', icon: 'database', en: 'Data Contributor', np: 'तथ्याङ्क योगदानकर्ता',
    purpose: { en: 'Accurate, useful and high-quality civic information', np: 'सटीक, उपयोगी र उच्च गुणस्तरको नागरिक जानकारी' },
    points: { pahad: 5, himal: 15, sagarmatha: 40, 'rastriya-gaurav': 100 } },
  { id: 'fact-verifier', cat: 'integrity', icon: 'check', en: 'Fact Verifier', np: 'तथ्य प्रमाणक',
    purpose: { en: 'Verification of evidence, truth and accuracy', np: 'प्रमाण, सत्य र शुद्धताको प्रमाणीकरण' },
    points: { pahad: 6, himal: 18, sagarmatha: 48, 'rastriya-gaurav': 120 } },
  { id: 'sustainable-citizen', cat: 'integrity', icon: 'leaf', en: 'Sustainable Citizen', np: 'दिगो नागरिक',
    purpose: { en: 'Sustainable and eco-friendly civic action', np: 'दिगो र वातावरणमैत्री नागरिक कार्य' },
    points: { pahad: 5, himal: 15, sagarmatha: 40, 'rastriya-gaurav': 100 } },
  { id: 'education-advocate', cat: 'integrity', icon: 'book', en: 'Education Advocate', np: 'शिक्षा अभियन्ता',
    purpose: { en: 'Support for schools, libraries and learning', np: 'विद्यालय, पुस्तकालय र सिकाइका लागि समर्थन' },
    points: { pahad: 6, himal: 18, sagarmatha: 48, 'rastriya-gaurav': 120 } },

  // ---- Sector & Safety Watch ----
  { id: 'environment-protector', cat: 'sector', icon: 'tree', en: 'Environment Protector', np: 'वातावरण संरक्षक',
    purpose: { en: 'Nature protection, tree planting and conservation', np: 'प्रकृति संरक्षण, वृक्षारोपण र संरक्षण' },
    points: { pahad: 7, himal: 20, sagarmatha: 50, 'rastriya-gaurav': 130 } },
  { id: 'water-guardian', cat: 'sector', icon: 'water', en: 'Water Guardian', np: 'पानी संरक्षक',
    purpose: { en: 'Water resources, leaks, waste and supply monitoring', np: 'जलस्रोत, चुहावट, फोहोर र आपूर्ति निगरानी' },
    points: { pahad: 6, himal: 18, sagarmatha: 48, 'rastriya-gaurav': 120 } },
  { id: 'infrastructure-watch', cat: 'sector', icon: 'road', en: 'Infrastructure Watch', np: 'पूर्वाधार निगरानी',
    purpose: { en: 'Damaged public infrastructure and hazard reporting', np: 'क्षतिग्रस्त सार्वजनिक पूर्वाधार र जोखिम रिपोर्टिङ' },
    points: { pahad: 6, himal: 18, sagarmatha: 48, 'rastriya-gaurav': 120 } },
  { id: 'road-safety-champion', cat: 'sector', icon: 'traffic', en: 'Road Safety Champion', np: 'सडक सुरक्षा च्याम्पियन',
    purpose: { en: 'Road safety awareness and responsible behaviour', np: 'सडक सुरक्षा जागरूकता र जिम्मेवार व्यवहार' },
    points: { pahad: 6, himal: 18, sagarmatha: 48, 'rastriya-gaurav': 120 } },
  { id: 'health-hero', cat: 'sector', icon: 'cross', en: 'Health Hero', np: 'स्वास्थ्य नायक',
    purpose: { en: 'Health camps, blood donation and public wellness', np: 'स्वास्थ्य शिविर, रक्तदान र सार्वजनिक कल्याण' },
    points: { pahad: 8, himal: 24, sagarmatha: 60, 'rastriya-gaurav': 150 } },
  { id: 'disaster-responder', cat: 'sector', icon: 'bolt', en: 'Disaster Responder', np: 'विपद् उत्तरदाता',
    purpose: { en: 'Support during disasters and emergencies', np: 'विपद् र आपतकालीन समयमा सहयोग' },
    points: { pahad: 10, himal: 30, sagarmatha: 80, 'rastriya-gaurav': 180 } },
];

export const PRESTIGE_BADGES = [
  { id: 'sagarmatha-award', icon: 'mountain', en: 'Sagarmatha Award', np: 'सगरमाथा पुरस्कार',
    purpose: { en: 'The highest recognition for sustained civic excellence', np: 'निरन्तर नागरिक उत्कृष्टताको सर्वोच्च सम्मान' } },
  { id: 'rhino-guardian', icon: 'rhino', en: 'One-Horned Rhino Guardian', np: 'एकसिंगे गैंडा संरक्षक',
    purpose: { en: 'Outstanding conservation work protecting Chitwan\'s rhinos', np: 'चितवनका गैंडा संरक्षणमा उत्कृष्ट कार्य' } },
  { id: 'lali-gurans', icon: 'flower', en: 'Lali Gurans Award', np: 'लाली गुराँस पुरस्कार',
    purpose: { en: 'Celebrating beautiful, selfless community action', np: 'सुन्दर, निस्वार्थ सामुदायिक कार्यको सम्मान' } },
  { id: 'buddha-peace', icon: 'lotus', en: 'Buddha Peace Medal', np: 'बुद्ध शान्ति पदक',
    purpose: { en: 'Promoting peace, dialogue and reconciliation', np: 'शान्ति, संवाद र मेलमिलाप प्रवर्द्धन' } },
  { id: 'heritage-icon', icon: 'stupa', en: 'Heritage Icon', np: 'सम्पदा आइकन',
    purpose: { en: 'Preserving Nepal\'s living heritage for future generations', np: 'आगामी पुस्ताका लागि नेपालको जीवित सम्पदा संरक्षण' } },
  { id: 'flag-bearer', icon: 'flag-nepal', en: 'National Flag Bearer', np: 'राष्ट्रिय झण्डा वाहक',
    purpose: { en: 'Representing Nepal with pride on the national stage', np: 'राष्ट्रिय मञ्चमा नेपाललाई गर्वसाथ प्रतिनिधित्व' } },
];

/** NCRS — six weighted factors (sum of weights = 1). */
export const NCRS_FACTORS = [
  { id: 'verified', en: 'Verified Reports', np: 'प्रमाणित रिपोर्टहरू', weight: 0.25, icon: 'clipboard' },
  { id: 'volunteer', en: 'Volunteer Hours', np: 'स्वयंसेवा घण्टा', weight: 0.15, icon: 'clock' },
  { id: 'endorsements', en: 'Community Endorsements', np: 'सामुदायिक समर्थन', weight: 0.15, icon: 'thumbs' },
  { id: 'accuracy', en: 'Accuracy & Quality', np: 'शुद्धता र गुणस्तर', weight: 0.20, icon: 'check' },
  { id: 'resolution', en: 'Issue-Resolution Impact', np: 'समाधान प्रभाव', weight: 0.15, icon: 'flag' },
  { id: 'participation', en: 'Participation', np: 'सहभागिता', weight: 0.10, icon: 'users' },
];

export const NCRS_LEVELS = [
  { min: 0, en: 'Beginner', np: 'सुरुवात', color: '#8D6E63' },
  { min: 250, en: 'Active', np: 'सक्रिय', color: '#1976D2' },
  { min: 500, en: 'Elite', np: 'उत्कृष्ट', color: '#F57F17' },
  { min: 800, en: 'Iconic', np: 'प्रतिष्ठित', color: '#2E7D32' },
];

export const getNcrsLevel = (score) => NCRS_LEVELS.reduce((acc, l) => (score >= l.min ? l : acc), NCRS_LEVELS[0]);

/** Reversible credit ledger — badge points & NCRS are deducted when a report
 *  is rejected for fabrication, duplicate abuse, manipulated evidence or
 *  coordinated false engagement. */
export const REVERSAL_REASONS = [
  { id: 'fabrication', en: 'Fabricated report', np: 'नक्कली रिपोर्ट' },
  { id: 'duplicate-abuse', en: 'Duplicate abuse', np: 'दोहोरो दुरुपयोग' },
  { id: 'manipulated-evidence', en: 'Manipulated evidence', np: 'हेरफेर गरिएको प्रमाण' },
  { id: 'coordinated-false', en: 'Coordinated false engagement', np: 'संगठित झुटो संलग्नता' },
];

export const badgeById = (id) => CORE_BADGES.find((b) => b.id === id) || PRESTIGE_BADGES.find((b) => b.id === id);
