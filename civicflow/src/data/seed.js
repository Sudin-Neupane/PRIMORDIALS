/**
 * CivicFlow — Seed demo data.
 * Reports, the 5 approved news seeds (§6.11), the 3 approved impact story
 * seeds (§6.12), medical directory, help content, notifications.
 * All photo paths point to watermarked demo assets under /assets/img/.
 */

/* Bilingual helper shape: { en, np } */
const bi = (en, np) => ({ en, np });

export const SEED_PROFILE = {
  id: 'u-citizen-001',
  name: bi('Sita Sharma', 'सीता शर्मा'),
  email: 'demo.citizen@civicflow.local',
  role: 'citizen', // citizen | official | moderator
  verified: true,
  district: 'Kathmandu',
  ward: 15,
  level: 'himal',
  points: 1240,
  ncrs: {
    verified: 86, volunteer: 64, endorsements: 78, accuracy: 92, resolution: 70, participation: 88,
  },
  earnedBadgeLevels: {
    'nation-builder': 'pahad', 'peoples-voice': 'himal', 'community-leader': 'pahad',
    'integrity-guardian': 'himal', 'transparency-champion': 'pahad', 'data-contributor': 'himal',
    'fact-verifier': 'pahad', 'environment-protector': 'himal', 'water-guardian': 'himal',
    'infrastructure-watch': 'himal', 'road-safety-champion': 'pahad', 'health-hero': 'pahad',
    'disaster-responder': 'pahad',
  },
  earnedPrestige: ['sagarmatha-award'],
};

export const SEED_OFFICIAL_PROFILE = {
  id: 'u-official-001',
  name: bi('Er. Rajan Thapa', 'इन्जि. राजन थापा'),
  email: 'demo.official@civicflow.local',
  role: 'official',
  verified: true,
  department: bi('Kathmandu Metropolitan City — Roads & Bridges', 'काठमाडौं महानगरपालिका — सडक तथा पुल'),
  level: 'sagarmatha',
  points: 3450,
};



/** Reverse-geocode stub: nearest municipality from a small lookup. */
export const PLACE_LOOKUP = [
  { en: 'Kathmandu', np: 'काठमाडौं', district: 'Kathmandu', municipality: bi('Kathmandu Metropolitan City', 'काठमाडौं महानगरपालिका'), lat: 27.7172, lng: 85.3240 },
  { en: 'Kalanki Chowk', np: 'कालंकी चोक', district: 'Kathmandu', municipality: bi('Kathmandu Metropolitan City', 'काठमाडौं महानगरपालिका'), lat: 27.7034, lng: 85.2843 },
  { en: 'Baneshwor', np: 'बानेश्वर', district: 'Kathmandu', municipality: bi('Kathmandu Metropolitan City', 'काठमाडौं महानगरपालिका'), lat: 27.6894, lng: 85.3375 },
  { en: 'Balkumari', np: 'बालकुमारी', district: 'Kathmandu', municipality: bi('Kathmandu Metropolitan City', 'काठमाडौं महानगरपालिका'), lat: 27.6758, lng: 85.3309 },
  { en: 'Sisdole', np: 'सिसडोल', district: 'Kathmandu', municipality: bi('Kathmandu Metropolitan City', 'काठमाडौं महानगरपालिका'), lat: 27.7522, lng: 85.3239 },
  { en: 'Pokhara Lakeside', np: 'पोखरा लेकसाइड', district: 'Kaski', municipality: bi('Pokhara Metropolitan City', 'पोखरा महानगरपालिका'), lat: 28.2096, lng: 83.9856 },
  { en: 'Birtamod', np: 'बिर्तामोड', district: 'Jhapa', municipality: bi('Birtamod Municipality', 'बिर्तामोड नगरपालिका'), lat: 26.6294, lng: 87.9903 },
  { en: 'Dumre', np: 'दुम्रे', district: 'Tanahun', municipality: bi('Bandipur Municipality', 'बन्दीपुर नगरपालिका'), lat: 27.9762, lng: 84.1572 },
  { en: 'Uttargaya', np: 'उत्तरगया', district: 'Rasuwa', municipality: bi('Uttargaya Rural Municipality', 'उत्तरगया गाउँपालिका'), lat: 28.1357, lng: 85.3180 },
  { en: 'Kaligandaki Corridor', np: 'कालीगण्डकी करिडोर', district: 'Baglung', municipality: bi('Baglung Municipality', 'बागलुङ नगरपालिका'), lat: 28.2719, lng: 83.5991 },
  { en: 'Tatopani', np: 'तातोपानी', district: 'Sindhupalchok', municipality: bi('Bhotekoshi Rural Municipality', 'भोटेकोशी गाउँपालिका'), lat: 27.9115, lng: 85.9315 },
  { en: 'Dolakha', np: 'दोलखा', district: 'Dolakha', municipality: bi('Bhimeshwar Municipality', 'भीमेश्वर नगरपालिका'), lat: 27.7223, lng: 86.0876 },
  { en: 'Taudaha', np: 'तौदह', district: 'Kathmandu', municipality: bi('Kirtipur Municipality', 'कीर्तिपुर नगरपालिका'), lat: 27.6483, lng: 85.2878 },
  { en: 'Jorpati', np: 'जोरपाटी', district: 'Kathmandu', municipality: bi('Kathmandu Metropolitan City', 'काठमाडौं महानगरपालिका'), lat: 27.7360, lng: 85.3852 },
  { en: 'Chitwan', np: 'चितवन', district: 'Chitwan', municipality: bi('Bharatpur Metropolitan City', 'भरतपुर महानगरपालिका'), lat: 27.6833, lng: 84.4333 },
];

const daysAgo = (n) => {
  const d = new Date('2026-08-01T09:00:00');
  d.setDate(d.getDate() - n);
  return d.toISOString();
};

const T = (title, desc) => ({ title: bi(title, title), description: bi(desc, desc) });

/** Seed reports across categories/statuses. `loc` is a place index or {lat,lng}. */
export const SEED_REPORTS = [
  {
    id: 'CF-1042', status: 'in-progress', priority: 'high', category: 'road', privacy: 'exact',
    place: 'Kalanki Chowk', district: 'Kathmandu', municipality: 'Kathmandu Metropolitan City', ward: 11,
    lat: 27.7034, lng: 85.2843,
    ...T(
      'Large pothole at Kalanki Chowk damaging vehicles',
      'A deep pothole (~1m wide) on the Kalanki–Sitapaila road near the chowk has damaged at least three motorbikes this week. It is at the bus stop area and is dangerous at night. Please repair before the monsoon worsens it.'
    ),
    author: SEED_PROFILE, reportedAt: daysAgo(6), support: 214, urgent: 58, saved: 37,
    views: 1240, images: ['/assets/img/report-pothole.jpg'],
    assignedTo: bi('KMC Roads & Bridges Division', 'काठमाडौं महानगर सडक तथा पुल डिभिजन'), targetDate: '2026-08-14',
    ai: { sector: 'road', subcategory: 'road-surface', priority: 'high', confidence: 0.93, tags: ['pothole', 'kalanki', 'roads'], status: 'auto', explanation: ['pothole', 'damaging vehicles', 'bus stop'] },
    timeline: [
      { status: 'new', at: daysAgo(6), by: bi('Citizen', 'नागरिक'), note: bi('Report submitted and routed.', 'रिपोर्ट पेश भई मार्ग निर्धारण भयो।') },
      { status: 'review', at: daysAgo(5), by: bi('Moderator — P. Gurung', 'मध्यस्थकर्ता — पी. गुरुङ'), note: bi('Verified location and photos. No duplicates found.', 'स्थान र फोटो प्रमाणित। दोहोरो भेटिएन।') },
      { status: 'progress', at: daysAgo(3), by: bi('KMC Roads & Bridges', 'सडक तथा पुल डिभिजन'), note: bi('Assigned to Ward 11 maintenance team. Patching scheduled.', 'वडा ११ मर्मत टोलीलाई जिम्मेवारी। प्याचिङ तालिका बनाइयो।') },
    ],
    comments: [
      { id: 'c1', author: bi('Ram B.', 'राम बी.'), at: daysAgo(4), text: bi('I almost fell off my scooter here. Thank you for reporting!', 'यहाँ मेरो स्कुटरबाट झन्डै लडें। रिपोर्ट गर्नुभएकोमा धन्यवाद!') },
      { id: 'c2', author: bi('Anita K.', 'अनिता के.'), at: daysAgo(3), text: bi('Please add reflector markers at night — very hard to see.', 'राति धेरै गाह्रो छ — कृपया रिफ्लेक्टर चिन्ह थप्नुहोस्।') },
    ],
  },
  {
    id: 'CF-1041', status: 'under-review', priority: 'medium', category: 'electricity', privacy: 'exact',
    place: 'Balkumari', district: 'Kathmandu', municipality: 'Kathmandu Metropolitan City', ward: 14,
    lat: 27.6758, lng: 85.3309,
    ...T(
      'Streetlights out along Balkumari–Koteshwor stretch for 5 nights',
      'All streetlights on the Balkumari to Koteshwor road have been off for five consecutive nights. Pedestrians, especially women and students, feel unsafe walking after dark.'
    ),
    author: SEED_PROFILE, reportedAt: daysAgo(2), support: 96, urgent: 71, saved: 12,
    views: 640, images: ['/assets/img/report-streetlight.jpg'],
    ai: { sector: 'electricity', subcategory: 'street-lighting', priority: 'medium', confidence: 0.88, tags: ['streetlight', 'safety', 'koteshwor'], status: 'auto', explanation: ['streetlights off', 'unsafe walking'] },
    timeline: [
      { status: 'new', at: daysAgo(2), by: bi('Citizen', 'नागरिक'), note: bi('Report submitted.', 'रिपोर्ट पेश भयो।') },
      { status: 'review', at: daysAgo(1), by: bi('Moderator', 'मध्यस्थकर्ता'), note: bi('Evidence confirmed. Forwarded to NEA streetlight unit.', 'प्रमाण पुष्टि। एनईए सडक बत्ती एकाइमा पठाइयो।') },
    ],
    comments: [],
  },
  {
    id: 'CF-1040', status: 'new', priority: 'high', category: 'water', privacy: 'exact',
    place: 'Baneshwor', district: 'Kathmandu', municipality: 'Kathmandu Metropolitan City', ward: 10,
    lat: 27.6894, lng: 85.3375,
    ...T(
      'Major water leak wasting supply on Baneshwor–Minbhawan road',
      'A broken distribution pipe is gushing clean drinking water onto the road for over 24 hours. KUKL supply is already limited — this leak is wasting a huge volume and flooding the footpath.'
    ),
    author: bi('Hari Pradhan', 'हरि प्रधान'), reportedAt: daysAgo(1), support: 41, urgent: 33, saved: 8,
    views: 380, images: ['/assets/img/report-waterleak.jpg'],
    ai: { sector: 'water', subcategory: 'pipe-leak', priority: 'high', confidence: 0.91, tags: ['leak', 'kukl', 'wastage'], status: 'auto', explanation: ['broken pipe', 'gushing water', '24 hours'] },
    timeline: [
      { status: 'new', at: daysAgo(1), by: bi('Citizen', 'नागरिक'), note: bi('Report submitted and routed to KUKL.', 'रिपोर्ट पेश भई केयूकेएलमा पठाइयो।') },
    ],
    comments: [],
  },
  {
    id: 'CF-1038', status: 'in-progress', priority: 'medium', category: 'sanitation', privacy: 'exact',
    place: 'Pokhara Lakeside', district: 'Kaski', municipality: 'Pokhara Metropolitan City', ward: 6,
    lat: 28.2096, lng: 83.9856,
    ...T(
      'Blocked open drain on Lakeside–Baidam road overflowing onto street',
      'The open drain near the Baidam temple is fully blocked with solid waste. During the last rain it overflowed across the walking path. Smell is strong and mosquitoes are increasing.'
    ),
    author: bi('Maya Tamang', 'माया तामाङ'), reportedAt: daysAgo(8), support: 150, urgent: 44, saved: 20,
    views: 900, images: ['/assets/img/report-drain.jpg'],
    assignedTo: bi('Pokhara Metro Sanitation Unit', 'पोखरा महानगर सरसफाइ एकाइ'), targetDate: '2026-08-09',
    ai: { sector: 'sanitation', subcategory: 'drain-blockage', priority: 'medium', confidence: 0.86, tags: ['drain', 'waste', 'lakeside'], status: 'auto', explanation: ['blocked drain', 'solid waste', 'overflow'] },
    timeline: [
      { status: 'new', at: daysAgo(8), by: bi('Citizen', 'नागरिक'), note: bi('Report submitted.', 'रिपोर्ट पेश भयो।') },
      { status: 'review', at: daysAgo(7), by: bi('Moderator', 'मध्यस्थकर्ता'), note: bi('Confirmed with photos. Routed to Pokhara Metro.', 'फोटोसहित पुष्टि। पोखरा महानगरमा पठाइयो।') },
      { status: 'progress', at: daysAgo(2), by: bi('Pokhara Metro Sanitation', 'पोखरा महानगर सरसफाइ'), note: bi('Cleaning crew scheduled for desilting this week.', 'यस हप्ता फोहोर पन्छाउने कामको तालिका बनाइयो।') },
    ],
    comments: [{ id: 'c1', author: bi('Sunil G.', 'सुनील जी.'), at: daysAgo(3), text: bi('The drain near my cafe has been like this for months. Thank you!', 'मेरो क्याफे नजिकको नाली महिनौंदेखि यस्तै छ। धन्यवाद!') }],
  },
  {
    id: 'CF-1036', status: 'new', priority: 'medium', category: 'environment', privacy: 'exact',
    place: 'Sisdole', district: 'Kathmandu', municipality: 'Kathmandu Metropolitan City', ward: 22,
    lat: 27.7522, lng: 85.3239,
    ...T(
      'Landfill overflow near Sisdole affecting nearby settlements',
      'The Sisdole landfill site is overflowing with unmanaged waste. Residents report smell and stray animals. Municipal dumping schedules need review.'
    ),
    author: SEED_PROFILE, reportedAt: daysAgo(0), support: 18, urgent: 9, saved: 3,
    views: 150, images: ['/assets/img/report-landfill.jpg'],
    ai: { sector: 'environment', subcategory: 'waste-management', priority: 'medium', confidence: 0.74, tags: ['landfill', 'waste', 'smell'], status: 'pending', explanation: ['overflowing', 'waste management'] },
    timeline: [{ status: 'new', at: daysAgo(0), by: bi('Citizen', 'नागरिक'), note: bi('Report submitted. AI suggests Environment sector — pending verification.', 'रिपोर्ट पेश भयो। एआईले वातावरण क्षेत्र सुझायो — प्रमाणीकरण बाँकी।') }],
    comments: [],
  },
  {
    id: 'CF-1034', status: 'resolved', priority: 'medium', category: 'road', privacy: 'exact',
    place: 'Jorpati', district: 'Kathmandu', municipality: 'Kathmandu Metropolitan City', ward: 7,
    lat: 27.7360, lng: 85.3852,
    ...T(
      'Broken footbridge plank near Jorpati school',
      'A wooden plank on the footbridge used by school children is broken, creating a fall risk. Requesting urgent repair before school hours.'
    ),
    author: bi('Laxmi Shrestha', 'लक्ष्मी श्रेष्ठ'), reportedAt: daysAgo(21), support: 88, urgent: 62, saved: 15,
    views: 760, resolvedAt: daysAgo(10), images: ['/assets/img/report-school.jpg'],
    assignedTo: bi('KMC Ward 7 Office', 'काठमाडौं महानगर वडा ७ कार्यालय'),
    ai: { sector: 'road', subcategory: 'footbridge', priority: 'medium', confidence: 0.9, tags: ['footbridge', 'school'], status: 'auto', explanation: ['broken plank', 'school children'] },
    timeline: [
      { status: 'new', at: daysAgo(21), by: bi('Citizen', 'नागरिक'), note: bi('Report submitted.', 'रिपोर्ट पेश भयो।') },
      { status: 'review', at: daysAgo(20), by: bi('Moderator', 'मध्यस्थकर्ता'), note: bi('High safety priority confirmed.', 'उच्च सुरक्षा प्राथमिकता पुष्टि।') },
      { status: 'progress', at: daysAgo(16), by: bi('Ward 7 Office', 'वडा ७ कार्यालय'), note: bi('Materials ordered.', 'सामग्री अर्डर गरियो।') },
      { status: 'resolved', at: daysAgo(10), by: bi('Ward 7 Office', 'वडा ७ कार्यालय'), note: bi('Plank replaced and bridge inspected. Photos attached.', 'फलक बदलियो र पुल निरीक्षण गरियो। फोटो संलग्न।') },
    ],
    comments: [{ id: 'c1', author: bi('Principal, Jorpati School', 'जोरपाटी विद्यालय प्रिन्सिपल'), at: daysAgo(9), text: bi('Repaired within days — our children are safe now. Thank you!', 'केही दिनमै मर्मत — अब हाम्रा बालबालिका सुरक्षित छन्। धन्यवाद!') }],
  },
  {
    id: 'CF-1031', status: 'rejected', priority: 'low', category: 'others', privacy: 'rounded',
    place: 'Pokhara Lakeside', district: 'Kaski', municipality: 'Pokhara Metropolitan City', ward: 6,
    lat: 28.2096, lng: 83.9856,
    ...T(
      'Complaint about neighbourhood parking (personal dispute)',
      'Neighbours park in front of my house and I cannot get out in the morning. (Personal dispute — rejected per guidelines.)'
    ),
    author: bi('Demo Rejected User', 'डेमो अस्वीकृत प्रयोगकर्ता'), reportedAt: daysAgo(12), support: 2, urgent: 1, saved: 0,
    views: 90, images: [],
    ai: { sector: 'others', subcategory: 'parking', priority: 'low', confidence: 0.42, tags: ['parking', 'dispute'], status: 'manual', explanation: ['personal dispute', 'residential'] },
    timeline: [
      { status: 'new', at: daysAgo(12), by: bi('Citizen', 'नागरिक'), note: bi('Report submitted.', 'रिपोर्ट पेश भयो।') },
      { status: 'rejected', at: daysAgo(11), by: bi('Moderator', 'मध्यस्थकर्ता'), note: bi('Rejected: personal residential dispute, not a public civic issue. Points reversed per CivicFlow integrity rules.', 'अस्वीकृत: व्यक्तिगत आवासीय विवाद, सार्वजनिक नागरिक मुद्दा होइन। नियम अनुसार अंक फिर्ता गरियो।') },
    ],
    comments: [],
    rejection: { reason: 'fabrication', note: bi('Personal dispute — not a public civic issue.', 'व्यक्तिगत विवाद — सार्वजनिक नागरिक मुद्दा होइन।') },
  },
  {
    id: 'CF-1029', status: 'in-progress', priority: 'high', category: 'others', privacy: 'rounded',
    place: 'Jorpati', district: 'Kathmandu', municipality: 'Kathmandu Metropolitan City', ward: 7,
    lat: 27.7365, lng: 85.3855,
    ...T(
      'Health post short of essential medicines in Jorpati ward 7',
      'The ward health post has run out of paracetamol, ORS and basic antibiotics for 3 days. Elderly residents cannot reach the big hospitals. Please restock.'
    ),
    subcategory: 'health', author: bi('Mina Gurung', 'मीना गुरुङ'), reportedAt: daysAgo(4), support: 77, urgent: 88, saved: 19,
    views: 520, images: ['/assets/img/report-healthpost.jpg'],
    assignedTo: bi('Health Office Kathmandu', 'स्वास्थ्य कार्यालय काठमाडौं'), targetDate: '2026-08-07',
    ai: { sector: 'health', subcategory: 'medicine-shortage', priority: 'high', confidence: 0.8, tags: ['health', 'medicines'], status: 'pending', sensitive: true, explanation: ['medicines', 'health post', 'elderly'] },
    timeline: [
      { status: 'new', at: daysAgo(4), by: bi('Citizen', 'नागरिक'), note: bi('Report submitted. Sensitive category — manual review required.', 'रिपोर्ट पेश भयो। संवेदनशील वर्ग — म्यानुअल समीक्षा आवश्यक।') },
      { status: 'review', at: daysAgo(3), by: bi('Health Office', 'स्वास्थ्य कार्यालय'), note: bi('Reviewed. Location rounded for privacy. Stock transfer approved.', 'समीक्षा गरियो। गोपनीयताका लागि स्थान गोलाकार। स्टक स्थानान्तरण स्वीकृत।') },
      { status: 'progress', at: daysAgo(1), by: bi('Health Office', 'स्वास्थ्य कार्यालय'), note: bi('Dispatch scheduled tomorrow morning.', 'भोलि बिहान पठाउने तालिका।') },
    ],
    comments: [{ id: 'c1', author: bi('Ward 7 Health Post In-charge', 'वडा ७ स्वास्थ्य चौकी प्रमुख'), at: daysAgo(2), text: bi('Confirmed shortage. Stock is on its way — thank you for alerting us.', 'अभाव पुष्टि भयो। स्टक बाटोमा छ — सूचना दिनुभएकोमा धन्यवाद।') }],
  },
  {
    id: 'CF-1026', status: 'resolved', priority: 'medium', category: 'environment', privacy: 'exact',
    place: 'Taudaha', district: 'Kathmandu', municipality: 'Kirtipur Municipality', ward: 12,
    lat: 27.6483, lng: 85.2878,
    ...T(
      'Illegal waste dumping on Taudaha lake shore',
      'Construction debris and household waste are being dumped on the Taudaha lake shore near the wetland. This threatens migratory birds and water quality.'
    ),
    author: bi('Deepak Maharjan', 'दीपक महर्जन'), reportedAt: daysAgo(30), support: 120, urgent: 40, saved: 25,
    views: 830, resolvedAt: daysAgo(14), images: ['/assets/img/report-landfill.jpg'],
    assignedTo: bi('Kirtipur Municipality Environment Unit', 'कीर्तिपुर नगरपालिका वातावरण एकाइ'),
    ai: { sector: 'environment', subcategory: 'illegal-dumping', priority: 'medium', confidence: 0.89, tags: ['taudaha', 'dumping'], status: 'auto', explanation: ['waste dumping', 'lake shore'] },
    timeline: [
      { status: 'new', at: daysAgo(30), by: bi('Citizen', 'नागरिक'), note: bi('Report submitted.', 'रिपोर्ट पेश भयो।') },
      { status: 'review', at: daysAgo(28), by: bi('Moderator', 'मध्यस्थकर्ता'), note: bi('Photos verified.', 'फोटो प्रमाणित।') },
      { status: 'progress', at: daysAgo(20), by: bi('Kirtipur Environment', 'कीर्तिपुर वातावरण'), note: bi('Fencing and patrol started.', 'बार र गस्ती सुरु भयो।') },
      { status: 'resolved', at: daysAgo(14), by: bi('Kirtipur Environment', 'कीर्तिपुर वातावरण'), note: bi('Debris cleared, fencing installed, signage posted.', 'फोहोर हटाइयो, बार जडान, सूचना बोर्ड राखियो।') },
    ],
    comments: [{ id: 'c1', author: bi('Bird watcher', 'चरा हेर्ने'), at: daysAgo(12), text: bi('The shore looks clean again. Great work.', 'किनारा फेरि सफा देखिन्छ। राम्रो काम।') }],
  },
  {
    id: 'CF-1021', status: 'resolved', priority: 'high', category: 'road', privacy: 'exact',
    place: 'Birtamod', district: 'Jhapa', municipality: 'Birtamod Municipality', ward: 3,
    lat: 26.6294, lng: 87.9903,
    ...T(
      'Flooded culvert blocking Birtamod–Charali road',
      'The culvert at Birtamod–Charali is blocked by silt and plastic, flooding the road during rain. Traffic is diverted and locals cannot cross safely.'
    ),
    author: bi('Ramesh Limbu', 'रमेश लिम्बू'), reportedAt: daysAgo(38), support: 94, urgent: 52, saved: 11,
    views: 700, resolvedAt: daysAgo(22), images: ['/assets/img/report-highway-flood.jpg'],
    assignedTo: bi('Birtamod Infrastructure Division', 'बिर्तामोड पूर्वाधार डिभिजन'),
    ai: { sector: 'road', subcategory: 'culvert', priority: 'high', confidence: 0.92, tags: ['culvert', 'flood'], status: 'auto', explanation: ['blocked culvert', 'flooded road'] },
    timeline: [
      { status: 'new', at: daysAgo(38), by: bi('Citizen', 'नागरिक'), note: bi('Report submitted.', 'रिपोर्ट पेश भयो।') },
      { status: 'progress', at: daysAgo(30), by: bi('Birtamod Infrastructure', 'बिर्तामोड पूर्वाधार'), note: bi('Excavator deployed for desilting.', 'फोहोर पन्छाउन एक्स्काभेटर खटाइयो।') },
      { status: 'resolved', at: daysAgo(22), by: bi('Birtamod Infrastructure', 'बिर्तामोड पूर्वाधार'), note: bi('Culvert cleared and road reopened.', 'नाली सफा गरी सडक पुनः खोलियो।') },
    ],
    comments: [],
  },
  {
    id: 'CF-1018', status: 'under-review', priority: 'medium', category: 'others', privacy: 'rounded',
    place: 'Pokhara Lakeside', district: 'Kaski', municipality: 'Pokhara Metropolitan City', ward: 6,
    lat: 28.2102, lng: 83.9861,
    ...T(
      'Agriculture: irrigation channel leaking near Lakeside farm plots',
      'The community irrigation channel feeding vegetable plots has a leak and farmers are losing water. (Agriculture — absorbed into Others category in v1.)'
    ),
    subcategory: 'agriculture', author: bi('Gopal Bhandari', 'गोपाल भण्डारी'), reportedAt: daysAgo(3), support: 33, urgent: 12, saved: 5,
    views: 260, images: ['/assets/img/report-waterleak.jpg'],
    ai: { sector: 'agriculture', subcategory: 'irrigation', priority: 'medium', confidence: 0.62, tags: ['irrigation', 'farm'], status: 'pending', explanation: ['irrigation channel', 'leaking'] },
    timeline: [{ status: 'new', at: daysAgo(3), by: bi('Citizen', 'नागरिक'), note: bi('Report submitted. AI suggestion pending verification.', 'रिपोर्ट पेश भयो। एआई सुझाव प्रमाणीकरण बाँकी।') }],
    comments: [],
  },
  {
    id: 'CF-1014', status: 'in-progress', priority: 'high', category: 'road', privacy: 'exact',
    place: 'Tatopani', district: 'Sindhupalchok', municipality: 'Bhotekoshi Rural Municipality', ward: 2,
    lat: 27.9115, lng: 85.9315,
    ...T(
      'Landslide debris on Tatopani border trade route',
      'Following recent landslides, debris and boulders partially block the Tatopani approach road used for Nepal–China trade. Truck movement is slow and risky.'
    ),
    author: bi('Passang Sherpa', 'पासाङ शेर्पा'), reportedAt: daysAgo(5), support: 66, urgent: 80, saved: 9,
    views: 590, images: ['/assets/img/report-highway-flood.jpg'],
    assignedTo: bi('DoS Road Division Sindhupalchok', 'सडक डिभिजन सिन्धुपाल्चोक'), targetDate: '2026-08-10',
    ai: { sector: 'road', subcategory: 'landslide', priority: 'high', confidence: 0.95, tags: ['landslide', 'border route'], status: 'auto', explanation: ['landslide', 'debris', 'trade route'] },
    timeline: [
      { status: 'new', at: daysAgo(5), by: bi('Citizen', 'नागरिक'), note: bi('Report submitted. Border-route priority acknowledged.', 'रिपोर्ट पेश भयो। सीमा मार्ग प्राथमिकता स्वीकृत।') },
      { status: 'review', at: daysAgo(4), by: bi('Moderator', 'मध्यस्थकर्ता'), note: bi('Cross-checked with news feed. Verified.', 'समाचारसँग जाँच गरियो। प्रमाणित।') },
      { status: 'progress', at: daysAgo(1), by: bi('DoS Sindhupalchok', 'सडक डिभिजन सिन्धुपाल्चोक'), note: bi('Loader dispatched; clearance in progress.', 'लोडर पठाइयो; खाली गर्ने काम जारी।') },
    ],
    comments: [{ id: 'c1', author: bi('Truck operator', 'ट्रक सञ्चालक'), at: daysAgo(2), text: bi('This route is our lifeline. Please keep the updates coming.', 'यो मार्ग हाम्रो जीवनरेखा हो। अपडेट दिइरहनुहोस्।') }],
  },
  {
    id: 'CF-1009', status: 'resolved', priority: 'high', category: 'electricity', privacy: 'exact',
    place: 'Birtamod', district: 'Jhapa', municipality: 'Birtamod Municipality', ward: 5,
    lat: 26.6310, lng: 87.9921,
    ...T(
      'Transformer failure cutting power to Birtamod ward 5',
      'The distribution transformer near the market burst, cutting power to ~400 households for 6 hours. Shops and a small clinic are affected.'
    ),
    author: bi('Kabita Adhikari', 'कविता अधिकारी'), reportedAt: daysAgo(45), support: 71, urgent: 65, saved: 6,
    views: 610, resolvedAt: daysAgo(44), images: ['/assets/img/report-streetlight.jpg'],
    assignedTo: bi('NEA Jhapa Branch', 'एनईए झापा शाखा'),
    ai: { sector: 'electricity', subcategory: 'transformer', priority: 'high', confidence: 0.94, tags: ['transformer', 'powercut'], status: 'auto', explanation: ['transformer burst', 'power cut'] },
    timeline: [
      { status: 'new', at: daysAgo(45), by: bi('Citizen', 'नागरिक'), note: bi('Report submitted.', 'रिपोर्ट पेश भयो।') },
      { status: 'progress', at: daysAgo(45), by: bi('NEA Jhapa', 'एनईए झापा'), note: bi('Crew on site.', 'टोली स्थलमा।') },
      { status: 'resolved', at: daysAgo(44), by: bi('NEA Jhapa', 'एनईए झापा'), note: bi('Transformer replaced, power restored.', 'ट्रान्सफर्मर बदलियो, बिजुली आपूर्ति बहाल।') },
    ],
    comments: [{ id: 'c1', author: bi('Local shopkeeper', 'स्थानीय पसले'), at: daysAgo(43), text: bi('Power back within a day. Impressive.', 'एक दिनभित्रै बिजुली फर्कियो। प्रभावशाली।') }],
  },
  {
    id: 'CF-1061', status: 'under-review', priority: 'high', category: 'others', privacy: 'exact',
    subcategory: 'education', place: 'Baneshwor', district: 'Kathmandu', municipality: 'Kathmandu Metropolitan City', ward: 10,
    lat: 27.689, lng: 85.339,
    ...T(
      'Classroom roof leaking at Shree Jana Jyoti School',
      'During monsoon rain, water leaks into two classrooms at Shree Jana Jyoti School. Books and benches have been damaged. Urgent repair is requested before the exams.'
    ),
    author: bi('Sunita Karki', 'सुनिता कार्की'), reportedAt: daysAgo(1), support: 35, urgent: 22, saved: 6,
    views: 300, images: ['/assets/img/report-school.jpg'],
    ai: { sector: 'education', subcategory: 'school-infrastructure', priority: 'high', confidence: 0.87, tags: ['school', 'roof', 'leak'], status: 'auto', explanation: ['roof', 'classrooms', 'leaking'] },
    timeline: [
      { status: 'new', at: daysAgo(1), by: bi('Citizen', 'नागरिक'), note: bi('Report submitted.', 'रिपोर्ट पेश भयो।') },
      { status: 'review', at: daysAgo(0), by: bi('Moderator', 'मध्यस्थकर्ता'), note: bi('Verified with photos. Routed to education infrastructure.', 'फोटोसहित प्रमाणित। शिक्षा पूर्वाधारमा पठाइयो।') },
    ],
    comments: [{ id: 'c1', author: bi('Teacher, Jana Jyoti', 'जना ज्योति शिक्षक'), at: daysAgo(0), text: bi('The roof leaks right over the students\' desks. Please prioritize us.', 'विद्यार्थीको डेस्कको ठीक माथि छत चुहिन्छ। कृपया प्राथमिकता दिनुहोस्।') }],
  },
  {
    id: 'CF-1060', status: 'new', priority: 'medium', category: 'others', privacy: 'exact',
    subcategory: 'education', place: 'Pokhara Lakeside', district: 'Kaski', municipality: 'Pokhara Metropolitan City', ward: 8,
    lat: 28.2075, lng: 83.989,
    ...T(
      'School library books damaged by damp after monsoon',
      'Water seepage in the library of Shree Siddhartha School has damaged a stack of donated books. Shelves need repair and the room needs ventilation.'
    ),
    author: bi('Kiran Thapa', 'किरण थापा'), reportedAt: daysAgo(2), support: 12, urgent: 4, saved: 2,
    views: 140, images: ['/assets/img/report-school.jpg'],
    ai: { sector: 'education', subcategory: 'library', priority: 'medium', confidence: 0.78, tags: ['library', 'books', 'damp'], status: 'pending', explanation: ['library', 'books', 'damp'] },
    timeline: [{ status: 'new', at: daysAgo(2), by: bi('Citizen', 'नागरिक'), note: bi('Report submitted. AI suggestion pending verification.', 'रिपोर्ट पेश भयो। एआई सुझाव प्रमाणीकरण बाँकी।') }],
    comments: [],
  },
  {
    id: 'CF-1063', status: 'under-review', priority: 'high', category: 'water', privacy: 'exact',
    place: 'Jorpati', district: 'Kathmandu', municipality: 'Kathmandu Metropolitan City', ward: 15,
    lat: 27.7365, lng: 85.3862,
    ...T(
      'Community water tap broken at ward 15 square',
      'The public water tap near the ward 15 community square has been leaking for three days, wasting water and flooding the walkway.'
    ),
    author: bi('Rita Maharjan', 'रिता महर्जन'), reportedAt: daysAgo(1), support: 28, urgent: 17, saved: 4,
    views: 260, images: ['/assets/img/report-waterleak.jpg'],
    ai: { sector: 'water', subcategory: 'public-tap', priority: 'high', confidence: 0.9, tags: ['tap', 'leak', 'ward15'], status: 'auto', explanation: ['tap', 'leaking', 'wasting'] },
    timeline: [
      { status: 'new', at: daysAgo(1), by: bi('Citizen', 'नागरिक'), note: bi('Report submitted.', 'रिपोर्ट पेश भयो।') },
      { status: 'review', at: daysAgo(0), by: bi('Moderator', 'मध्यस्थकर्ता'), note: bi('Location verified. Routed to KUKL.', 'स्थान प्रमाणित। केयूकेएलमा पठाइयो।') },
    ],
    comments: [{ id: 'c1', author: bi('Ward 15 resident', 'वडा १५ बासिन्दा'), at: daysAgo(0), text: bi('This tap is used by many households — please fix it soon.', 'यो धारा धेरै घरले प्रयोग गर्छन् — कृपया चाँडै मर्मत गर्नुहोस्।') }],
  },
  {
    id: 'CF-1062', status: 'new', priority: 'medium', category: 'electricity', privacy: 'exact',
    place: 'Baneshwor', district: 'Kathmandu', municipality: 'Kathmandu Metropolitan City', ward: 15,
    lat: 27.6901, lng: 85.336,
    ...T(
      'Streetlight out near ward 15 health post',
      'The streetlight beside the ward 15 health post has been out for four nights, leaving the clinic entrance dark for evening patients.'
    ),
    author: bi('Prakash Shrestha', 'प्रकाश श्रेष्ठ'), reportedAt: daysAgo(0), support: 19, urgent: 11, saved: 3,
    views: 210, images: ['/assets/img/report-streetlight.jpg'],
    ai: { sector: 'electricity', subcategory: 'street-lighting', priority: 'medium', confidence: 0.88, tags: ['streetlight', 'health post'], status: 'auto', explanation: ['streetlight', 'dark'] },
    timeline: [{ status: 'new', at: daysAgo(0), by: bi('Citizen', 'नागरिक'), note: bi('Report submitted.', 'रिपोर्ट पेश भयो।') }],
    comments: [],
  },
  {
    id: 'CF-1064', status: 'under-review', priority: 'medium', category: 'sanitation', privacy: 'exact',
    place: 'Birtamod', district: 'Jhapa', municipality: 'Birtamod Municipality', ward: 3,
    lat: 26.6299, lng: 87.9907,
    ...T(
      'Garbage not collected in Birtamod-3 lanes for a week',
      'Household waste in the lanes behind Birtamod-3 market has not been collected for a week; bins are overflowing and stray dogs are scattering it.'
    ),
    author: bi('Krishna Pokharel', 'कृष्ण पोखरेल'), reportedAt: daysAgo(2), support: 44, urgent: 12, saved: 7,
    views: 330, images: ['/assets/img/report-drain.jpg'],
    ai: { sector: 'sanitation', subcategory: 'waste-collection', priority: 'medium', confidence: 0.85, tags: ['garbage', 'birtamod', 'collection'], status: 'auto', explanation: ['garbage', 'not collected', 'overflowing'] },
    timeline: [
      { status: 'new', at: daysAgo(2), by: bi('Citizen', 'नागरिक'), note: bi('Report submitted.', 'रिपोर्ट पेश भयो।') },
      { status: 'review', at: daysAgo(1), by: bi('Moderator', 'मध्यस्थकर्ता'), note: bi('Confirmed. Routed to Birtamod sanitation.', 'पुष्टि। बिर्तामोड सरसफाइमा पठाइयो।') },
    ],
    comments: [{ id: 'c1', author: bi('Market vendor', 'बजार व्यापारी'), at: daysAgo(1), text: bi('The smell is getting worse each day. Please act.', 'गन्ध दिनप्रति दिन बढ्दै छ। कृपया कारबाही गर्नुहोस्।') }],
  },

  {
    id: 'CF-1070', status: 'in-progress', priority: 'high', category: 'road', privacy: 'exact',
    place: 'Kalanki–Balaju', district: 'Kathmandu', municipality: 'Kathmandu Metropolitan City', ward: 10,
    lat: 27.7034, lng: 85.2843,
    ...T(
      'Large potholes on Kalanki–Balaju road causing daily accidents',
      'Multiple large potholes along the Kalanki–Balaju stretch are causing daily accidents. Bikes are swerving, buses bottom out, and the risk increases after dark.'
    ),
    author: { name: bi('Sita Gurung', 'सीता गुरुङ'), location: bi('Ward 10, Kathmandu', 'वडा १०, काठमाडौं'), verified: true, role: 'citizen' },
    reportedAt: daysAgo(0.083), support: 143, urgent: 61, saved: 22,
    views: 980, images: ['/assets/img/report-pothole.jpg'],
    assignedTo: bi('KMC Roads & Bridges Division', 'काठमाडौं महानगर सडक तथा पुल डिभिजन'),
    ai: { sector: 'road', subcategory: 'road-surface', priority: 'high', confidence: 0.93, tags: ['potholes', 'kalanki'], status: 'auto', explanation: ['potholes', 'accidents'] },
    timeline: [
      { status: 'new', at: daysAgo(0.083), by: bi('Citizen', 'नागरिक'), note: bi('Report submitted.', 'रिपोर्ट पेश भयो।') },
      { status: 'review', at: daysAgo(0.05), by: bi('Moderator', 'मध्यस्थकर्ता'), note: bi('Location verified.', 'स्थान प्रमाणित।') },
      { status: 'progress', at: daysAgo(0.02), by: bi('KMC Roads & Bridges', 'सडक तथा पुल डिभिजन'), note: bi('Patching crew assigned.', 'प्याचिङ टोली खटाइयो।') },
    ],
    comments: [
      { id: 'c1', author: bi('Kalanki commuter', 'कालंकी यात्रु'), at: daysAgo(0.04), text: bi('Two bikes slipped here yesterday. Please hurry.', 'हिजो यहाँ दुई मोटरसाइकल चिप्लिए। कृपया चाँडो गर्नुहोस्।') },
      { id: 'c2', author: bi('Ward 10 office', 'वडा १० कार्यालय'), at: daysAgo(0.01), text: bi('Crew scheduled for tomorrow morning.', 'भोलि बिहान टोली खटिनेछ।') },
    ],
  },
  {
    id: 'CF-1071', status: 'under-review', priority: 'medium', category: 'electricity', privacy: 'exact',
    place: 'Dharan-2', district: 'Koshi', municipality: 'Dharan Sub-metropolitan', ward: 2,
    lat: 26.8128, lng: 87.2834,
    ...T(
      'Street light not working in Phase 2 area',
      'The street light in the Phase 2 area of Dharan has been out for several nights, leaving the lane dark for pedestrians and students returning home.'
    ),
    author: { name: bi('Ramesh Adhikari', 'रमेश अधिकारी'), location: bi('Dharan Sub-metropolitan', 'धरान उप-महानगरपालिका'), verified: true, role: 'citizen' },
    reportedAt: daysAgo(0.208), support: 58, urgent: 24, saved: 9,
    views: 410, images: ['/assets/img/report-streetlight.jpg'],
    ai: { sector: 'electricity', subcategory: 'street-lighting', priority: 'medium', confidence: 0.88, tags: ['streetlight', 'dharan'], status: 'auto', explanation: ['street light', 'dark'] },
    timeline: [
      { status: 'new', at: daysAgo(0.208), by: bi('Citizen', 'नागरिक'), note: bi('Report submitted.', 'रिपोर्ट पेश भयो।') },
      { status: 'review', at: daysAgo(0.1), by: bi('Moderator', 'मध्यस्थकर्ता'), note: bi('Forwarded to NEA.', 'एनईएमा पठाइयो।') },
    ],
    comments: [{ id: 'c1', author: bi('Lane resident', 'गल्ली बासिन्दा'), at: daysAgo(0.05), text: bi('Please fix before the weekend — it is very dark.', 'कृपया साताको अन्त्य अघि मर्मत गर्नुहोस् — धेरै अँध्यारो छ।') }],
  },
  {
    id: 'CF-1072', status: 'resolved', priority: 'medium', category: 'sanitation', privacy: 'exact',
    place: 'Biratnagar-7', district: 'Koshi', municipality: 'Biratnagar Metropolitan City', ward: 7,
    lat: 26.4525, lng: 87.2718,
    ...T(
      'Garbage not collected from ward 7 for several days',
      'Household garbage in Biratnagar ward 7 was not collected for several days, causing overflowing bins and smell near the market area.'
    ),
    author: { name: bi('Anita Shrestha', 'अनिता श्रेष्ठ'), location: bi('Biratnagar', 'विराटनगर'), verified: true, role: 'citizen' },
    reportedAt: daysAgo(1), support: 96, urgent: 18, saved: 12,
    views: 720, resolvedAt: daysAgo(0.3), images: ['/assets/img/report-drain.jpg'],
    assignedTo: bi('Biratnagar Sanitation Unit', 'विराटनगर सरसफाइ एकाइ'),
    ai: { sector: 'sanitation', subcategory: 'waste-collection', priority: 'medium', confidence: 0.91, tags: ['garbage', 'biratnagar'], status: 'auto', explanation: ['garbage', 'not collected'] },
    timeline: [
      { status: 'new', at: daysAgo(1), by: bi('Citizen', 'नागरिक'), note: bi('Report submitted.', 'रिपोर्ट पेश भयो।') },
      { status: 'review', at: daysAgo(0.8), by: bi('Moderator', 'मध्यस्थकर्ता'), note: bi('Confirmed.', 'पुष्टि।') },
      { status: 'progress', at: daysAgo(0.5), by: bi('Biratnagar Sanitation', 'विराटनगर सरसफाइ'), note: bi('Collection truck dispatched.', 'संकलन ट्रक खटाइयो।') },
      { status: 'resolved', at: daysAgo(0.3), by: bi('Biratnagar Sanitation', 'विराटनगर सरसफाइ'), note: bi('Area cleared and bins emptied.', 'क्षेत्र सफा गरी डिब्बा खाली गरियो।') },
    ],
    comments: [{ id: 'c1', author: bi('Market shopkeeper', 'बजार पसले'), at: daysAgo(0.2), text: bi('Collected today. Thank you!', 'आज संकलन भयो। धन्यवाद!') }],
  },
];

export const SEED_NEWS = [
  {
    id: 'N1', headline: bi(
      "None of Nepal's three major China trade points fully operational",
      'नेपालका तीन प्रमुख चीन व्यापार नाका मध्ये कुनै पनि पूर्ण रूपमा सञ्चालनमा छैनन्'
    ),
    summary: bi(
      'Major Nepal–China trade routes were not fully operational; landslides continued to affect the Tatopani route.',
      'प्रमुख नेपाल–चीन व्यापार मार्गहरू पूर्ण रूपमा सञ्चालनमा थिएनन्; तातोपानी मार्गमा पहिरोको जोखिम कायमै छ।'
    ),
    source: bi('The Kathmandu Post', 'द काठमान्डु पोस्ट'),
    sourceUrl: 'https://kathmandupost.com', publishedAt: '2026-07-28T08:30:00+05:45',
    location: bi('Tatopani / Transport & Trade', 'तातोपानी / यातायात र व्यापार'),
    category: 'transport', relatedReportId: 'CF-1014',
  },
  {
    id: 'N2', headline: bi(
      'Floods and landslides disrupt traffic on BP, Kanti, Araniko and Mechi highways',
      'बीपी, कान्ति, अरनिको र मेची राजमार्गमा बाढी र पहिरोले यातायात अवरुद्ध'
    ),
    summary: bi(
      'Floods and landslides disrupted traffic on the BP, Kanti, Araniko, Mechi and other highways.',
      'बाढी र पहिरोले बीपी, कान्ति, अरनिको, मेची लगायतका राजमार्गहरूमा यातायात अवरुद्ध पारेको छ।'
    ),
    source: bi('OnlineKhabar English', 'अनलाइनखबर अंग्रेजी'),
    sourceUrl: 'https://english.onlinekhabar.com', publishedAt: '2026-07-26T10:15:00+05:45',
    location: bi('Multiple provinces / Roads', 'धेरै प्रदेश / सडकहरू'),
    category: 'roads', relatedReportId: null,
  },
  {
    id: 'N3', headline: bi(
      'Floods put Dolakha settlements at risk, wash away Pushpalal Highway section',
      'बाढीले दोलखाका बस्ती जोखिममा, पुष्पलाल राजमार्गको खण्ड बगायो'
    ),
    summary: bi(
      'River erosion threatened settlements and flood damage cut a key road connection.',
      'नदी कटानले बस्तीलाई जोखिममा पारेको छ र बाढीले मुख्य सडक सम्पर्क काटेको छ।'
    ),
    source: bi('The Kathmandu Post', 'द काठमान्डु पोस्ट'),
    sourceUrl: 'https://kathmandupost.com', publishedAt: '2026-07-23T14:00:00+05:45',
    location: bi('Dolakha / Flood risk', 'दोलखा / बाढी जोखिम'),
    category: 'flood', relatedReportId: null,
  },
  {
    id: 'N4', headline: bi(
      'Taudaha people worry over Bagmati River erosion',
      'तौदहका बासिन्दा बागमती कटानबाट चिन्तित'
    ),
    summary: bi(
      'Bagmati River erosion put nearby homes and the Taudaha area at increasing risk.',
      'बागमती नदीको कटानले नजिकका घर र तौदह क्षेत्रलाई बढ्दो जोखिममा पारेको छ।'
    ),
    source: bi('OnlineKhabar English / RSS', 'अनलाइनखबर / रासस'),
    sourceUrl: 'https://english.onlinekhabar.com', publishedAt: '2026-07-15T09:45:00+05:45',
    location: bi('Taudaha, Kirtipur / Erosion', 'तौदह, कीर्तिपुर / कटान'),
    category: 'environment', relatedReportId: 'CF-1026',
  },
  {
    id: 'N5', headline: bi(
      'Drinking water supply from Melamchi to Kathmandu suspended',
      'मेलम्चीबाट काठमाडौंको खानेपानी आपूर्ति स्थगित'
    ),
    summary: bi(
      'Melamchi water supply was temporarily suspended after high turbidity at the source.',
      'स्रोतमा उच्च मैलोपनका कारण मेलम्ची खानेपानी आपूर्ति अस्थायी रूपमा स्थगित गरिएको छ।'
    ),
    source: bi('OnlineKhabar English / RSS', 'अनलाइनखबर / रासस'),
    sourceUrl: 'https://english.onlinekhabar.com', publishedAt: '2026-07-03T11:30:00+05:45',
    location: bi('Kathmandu Valley / Water', 'काठमाडौं उपत्यका / खानेपानी'),
    category: 'water', relatedReportId: null,
  },
];

export const SEED_IMPACT_STORIES = [
  {
    id: 'IS-001', reportId: 'CF-1050', status: 'verified', resolutionStatus: 'resolved',
    title: bi('Dumre–Beshisahar road safe again after landslide-control works', 'पहिरो नियन्त्रण कार्यपछि दुम्रे–बेसीशहर सडक फेरि सुरक्षित'),
    location: bi('Udipur, Dumre–Beshisahar road', 'उदीपुर, दुम्रे–बेसीशहर सडक'),
    unit: bi('DoR — Tanahun Division', 'सडक विभाग — तनहुँ डिभिजन'),
    resolvedAt: '2026-07-12', reportDate: '2026-05-18', reportTitle: bi('Recurring landslide risk and route diversions at Udipur', 'उदीपुरमा दोहोरिने पहिरो जोखिम र मार्ग मोड'),
    severity: bi('High', 'उच्च'),
    images: ['/assets/img/impact-dumre-before.jpg', '/assets/img/impact-dumre-after.jpg'],
    verification: { official: true, community: true, note: bi('Approved by DoR after site inspection; community confirmed smoother monsoon travel.', 'स्थल निरीक्षणपछि सडक विभागद्वारा स्वीकृत; सहज मनसुन यात्रा समुदायले पुष्टि गर्यो।') },
    impact: { people: 12000, timeToResolve: bi('55 days', '५५ दिन'), hazard: bi('Landslide risk removed', 'पहिरो जोखिम हट्यो') },
    before: bi('Recurring landslide risk and route diversions at Udipur on the Dumre–Beshisahar road caused long delays and safety hazards.', 'दुम्रे–बेसीशहर सडकको उदीपुरमा दोहोरिने पहिरो जोखिम र मार्ग मोडले लामो ढिलाइ र सुरक्षा जोखिम निम्त्याउँथ्यो।'),
    after: bi('Landslide-control structures, retaining works, road surfacing and slope treatment enabled smoother monsoon travel.', 'पहिरो नियन्त्रण संरचना, भित्ते पर्खाल, सडक सतह र ढलान उपचारले सहज मनसुन यात्रा सम्भव बनायो।'),
    source: bi('Nepal News, 12 Jul 2026', 'नेपाल न्युज, २०२६ जुलाई १२'),
  },
  {
    id: 'IS-002', reportId: 'CF-1051', status: 'verified', resolutionStatus: 'resolved',
    title: bi('Lift irrigation restored in Uttargaya, Rasuwa', 'उत्तरगया, रसुवामा लिफ्ट सिँचाइ पुनः सञ्चालन'),
    location: bi('Uttargaya, Rasuwa', 'उत्तरगया, रसुवा'),
    unit: bi('Agriculture Knowledge Center, Rasuwa', 'कृषि ज्ञान केन्द्र, रसुवा'),
    resolvedAt: '2026-06-26', reportDate: '2026-05-02', reportTitle: bi('Flood damage interrupted irrigation services in Uttargaya', 'बाढीले उत्तरगयामा सिँचाइ सेवा अवरुद्ध'),
    severity: bi('Medium', 'मध्यम'),
    images: ['/assets/img/impact-rasuwa-before.jpg', '/assets/img/impact-rasuwa-after.jpg'],
    verification: { official: true, community: true, note: bi('Officially approved; farmers confirmed water restored to farmland.', 'आधिकारिक रूपमा स्वीकृत; किसानहरूले खेतमा पानी फर्किएको पुष्टि गरे।') },
    impact: { people: 3400, timeToResolve: bi('55 days', '५५ दिन'), hazard: bi('Irrigation service restored', 'सिँचाइ सेवा पुनः सञ्चालन') },
    before: bi('Flood damage interrupted irrigation services in Uttargaya, Rasuwa; damaged infrastructure became unusable.', 'बाढीले उत्तरगया, रसुवामा सिँचाइ सेवा अवरुद्ध पारेको थियो; क्षतिग्रस्त पूर्वाधार अनुपयोगी भएको थियो।'),
    after: bi('Lift irrigation restored water to farmland after damaged infrastructure was rebuilt.', 'क्षतिग्रस्त पूर्वाधार पुनर्निर्माणपछि लिफ्ट सिँचाइले खेतमा पानी पुर्‍यायो।'),
    source: bi('Nepal News, 26 Jun 2026', 'नेपाल न्युज, २०२६ जुन २६'),
  },
  {
    id: 'IS-003', reportId: 'CF-1052', status: 'verified', resolutionStatus: 'resolved',
    title: bi('Kaligandaki Corridor reopened after eight hours', 'आठ घण्टापछि कालीगण्डकी करिडोर पुनः खुल्यो'),
    location: bi('Kaligandaki Corridor, Baglung', 'कालीगण्डकी करिडोर, बागलुङ'),
    unit: bi('DoR — Baglung Division', 'सडक विभाग — बागलुङ डिभिजन'),
    resolvedAt: '2026-07-13', reportDate: '2026-07-13', reportTitle: bi('Landslide blocked the Kaligandaki Corridor', 'पहिरोले कालीगण्डकी करिडोर अवरुद्ध'),
    severity: bi('High', 'उच्च'),
    images: ['/assets/img/impact-kaligandaki-before.jpg', '/assets/img/impact-kaligandaki-after.jpg'],
    verification: { official: true, community: true, note: bi('Route reopened after debris clearing; verified by district authorities.', 'पहिरो हटाएपछि मार्ग खोलियो; जिल्ला अधिकारीहरूद्वारा प्रमाणित।') },
    impact: { people: 8500, timeToResolve: bi('8 hours', '८ घण्टा'), hazard: bi('Route reopened', 'मार्ग पुनः खुल्यो') },
    before: bi('A landslide blocked the Kaligandaki Corridor in Baglung, stopping all traffic.', 'बागलुङमा पहिरोले कालीगण्डकी करिडोर अवरुद्ध गरी सबै यातायात रोक्यो।'),
    after: bi('Debris-clearing equipment reopened the route after approximately eight hours.', 'लगभग आठ घण्टापछि पहिरो हटाउने उपकरणले मार्ग पुनः खोल्यो।'),
    source: bi('Nepal News, 13 Jul 2026', 'नेपाल न्युज, २०२६ जुलाई १३'),
  },
];

export const SEED_HOSPITALS = [
  {
    id: 'H1', name: bi('Kathmandu Model Hospital', 'काठमाडौं मोडल अस्पताल'), district: 'Kathmandu',
    address: bi('Exhibition Road, Kathmandu', 'एक्जिबिसन रोड, काठमाडौं'),
    phone: '+977-1-4228109', emergency: true, icu: true, beds: 120, image: '/assets/img/hospital-kathmandu.jpg',
    services: ['Emergency', 'ICU', 'Surgery', 'Maternity'], verified: true,
  },
  {
    id: 'H2', name: bi('Bir Hospital (NAMS)', 'वीर अस्पताल (नाम्स)'), district: 'Kathmandu',
    address: bi('Kantipath, Kathmandu', 'कान्तिपथ, काठमाडौं'),
    phone: '+977-1-4221119', emergency: true, icu: true, beds: 450, image: '/assets/img/hospital-kathmandu.jpg',
    services: ['Emergency', 'ICU', 'Surgery', 'Cardiology'], verified: true,
  },
  {
    id: 'H3', name: bi('Patan Hospital', 'पाटन अस्पताल'), district: 'Lalitpur',
    address: bi('Lagankhel, Lalitpur', 'लगनखेल, ललितपुर'),
    phone: '+977-1-5522295', emergency: true, icu: true, beds: 250, image: '/assets/img/hospital-kathmandu.jpg',
    services: ['Emergency', 'ICU', 'Maternity', 'Paediatrics'], verified: true,
  },
  {
    id: 'H4', name: bi('Manipal Teaching Hospital', 'मनिपाल शिक्षण अस्पताल'), district: 'Kaski',
    address: bi('Phulbari, Pokhara', 'फूलबारी, पोखरा'),
    phone: '+977-61-526416', emergency: true, icu: true, beds: 700, image: '/assets/img/hospital-pokhara.jpg',
    services: ['Emergency', 'ICU', 'Cardiology', 'Oncology'], verified: true,
  },
  {
    id: 'H5', name: bi('Charak Memorial Hospital', 'चरक मेमोरियल अस्पताल'), district: 'Kaski',
    address: bi('Pardi, Pokhara', 'पार्दी, पोखरा'),
    phone: '+977-61-462119', emergency: true, icu: false, beds: 100, image: '/assets/img/hospital-pokhara.jpg',
    services: ['Emergency', 'General', 'Maternity'], verified: true,
  },
  {
    id: 'H6', name: bi('B&C Medical College Teaching Hospital', 'बी एण्ड सी मेडिकल कलेज अस्पताल'), district: 'Jhapa',
    address: bi('Birtamod, Jhapa', 'बिर्तामोड, झापा'),
    phone: '+977-23-546050', emergency: true, icu: true, beds: 650, image: '/assets/img/hospital-jhapa.jpg',
    services: ['Emergency', 'ICU', 'Surgery', 'Paediatrics'], verified: true,
  },
];

export const SEED_EMERGENCY_CONTACTS = [
  { id: 'police', name: bi('Police', 'प्रहरी'), number: '100', note: bi('Emergency police assistance', 'आपतकालीन प्रहरी सहायता') },
  { id: 'ambulance', name: bi('Ambulance', 'एम्बुलेन्स'), number: '102', note: bi('National ambulance service', 'राष्ट्रिय एम्बुलेन्स सेवा') },
  { id: 'fire', name: bi('Fire Brigade', 'दमकल'), number: '101', note: bi('Fire & rescue', 'आगलागी र उद्धार') },
  { id: 'women', name: bi('Women Helpline', 'महिला हेल्पलाइन'), number: '1145', note: bi('Women safety & support', 'महिला सुरक्षा र सहयोग') },
  { id: 'child', name: bi('Child Helpline', 'बाल हेल्पलाइन'), number: '1098', note: bi('Children in need of care', 'हेरचाह आवश्यक बालबालिका') },
];

export const SEED_BLOOD_BANKS = [
  { id: 'BB1', name: bi('Nepal Red Cross Blood Bank — Kathmandu', 'नेपाल रेडक्रस रक्त बैंक — काठमाडौं'), address: bi('Kalimati, Kathmandu', 'कालीमाटी, काठमाडौं'), phone: '+977-1-4271964', hours: bi('24/7', '२४/७') },
  { id: 'BB2', name: bi('Pokhara Blood Bank (RCTS)', 'पोखरा रक्त बैंक (आरसीटीएस)'), address: bi('Bagar, Pokhara', 'बगर, पोखरा'), phone: '+977-61-464644', hours: bi('7 AM – 7 PM', 'बिहान ७ – बेलुका ७') },
  { id: 'BB3', name: bi('Birtamod Blood Bank', 'बिर्तामोड रक्त बैंक'), address: bi('Birtamod-5, Jhapa', 'बिर्तामोड-५, झापा'), phone: '+977-23-546261', hours: bi('8 AM – 6 PM', 'बिहान ८ – बेलुका ६') },
];

export const SEED_HELP_ARTICLES = [
  { id: 'a1', titleKey: 'helpArticle1T', body: bi('Open Raise Your Voice from the sidebar or hero. Choose a category (4 steps): type → describe → location → review & submit. You will receive a report ID (e.g. CF-1042) to track progress.', 'साइडबार वा हिरोबाट आफ्नो आवाज उठाउनुहोस् खोल्नुहोस्। वर्ग छान्नुहोस् (४ चरण): प्रकार → विवरण → स्थान → समीक्षा र पेश। प्रगति ट्र्याक गर्न रिपोर्ट आईडी (जस्तै CF-1042) प्राप्त हुन्छ।') },
  { id: 'a2', titleKey: 'helpArticle2T', body: bi('Every report has a public timeline: New → Under Review → In Progress → Resolved (or Rejected). Status changes append official updates. Use Track Status in the sidebar or the Track box on the dashboard with your report ID.', 'हरेक रिपोर्टमा सार्वजनिक समयरेखा हुन्छ: नयाँ → समीक्षामा → प्रगतिमा → समाधान (वा अस्वीकृत)। स्थिति परिवर्तनले आधिकारिक अपडेट थप्छ। रिपोर्ट आईडीले साइडबारको ट्र्याक स्थिति वा ड्यासबोर्डको ट्र्याक बाकस प्रयोग गर्नुहोस्।') },
  { id: 'a3', titleKey: 'helpArticle3T', body: bi('Verification prevents fake reports. Your Nagrikta or government ID is encrypted, access-limited and deleted per retention policy. Verified users get a shield label.', 'प्रमाणीकरणले नक्कली रिपोर्ट रोक्छ। तपाईंको नागरिकता वा सरकारी परिचयपत्र इन्क्रिप्टेड, सीमित पहुँच र अवधारण नीति अनुसार मेटिन्छ। प्रमाणित प्रयोगकर्ताले ढाल लेबल पाउँछन्।') },
  { id: 'a4', titleKey: 'helpArticle4T', body: bi('20 core badges across 3 categories × 4 levels (Pahad → Himal → Sagarmatha → Rastriya Gaurav) plus 6 prestige awards. NCRS combines verified reports, volunteer hours, endorsements, accuracy, resolution impact and participation. Points reverse if a report is later rejected for fabrication or abuse.', '३ वर्ग × ४ स्तर (पहाड → हिमाल → सगरमाथा → राष्ट्रिय गौरव) मा २० मुख्य ब्याज र ६ प्रतिष्ठा पुरस्कार। एनसीआरएसले प्रमाणित रिपोर्ट, स्वयंसेवा, समर्थन, शुद्धता, समाधान प्रभाव र सहभागिता जोड्छ। नक्कली वा दुरुपयोगका लागि रिपोर्ट अस्वीकृत भए अंक फिर्ता हुन्छ।') },
  { id: 'a5', titleKey: 'helpArticle5T', body: bi('Public places show exact coordinates. For home, shelter, health cases or minors, the location is rounded/shifted on the public map — officials keep the precise location. Use the privacy toggle on the Review step; Health reports default to rounded.', 'सार्वजनिक स्थानमा सटीक निर्देशांक देखिन्छ। घर, आश्रय, स्वास्थ्य वा बालबालिकाका मामिलामा सार्वजनिक नक्सामा स्थान गोलाकार/सारिएको हुन्छ — अधिकारीहरूले सटीक स्थान पाउँछन्। समीक्षा चरणमा गोपनीयता टगल प्रयोग गर्नुहोस्; स्वास्थ्य रिपोर्ट स्वतः गोलाकार हुन्छन्।') },
  { id: 'a6', titleKey: 'helpArticle6T', body: bi('Search hospitals by name, filter by service (Hospitals/Emergency/Blood Bank/Medicine) and use verified contacts. Emergency numbers (100/101/102…) are always visible. Blood and medicine requests need manual human confirmation.', 'नामले अस्पताल खोज्नुहोस्, सेवा अनुसार फिल्टर गर्नुहोस् (अस्पताल/आपतकालीन/रक्त बैंक/औषधि) र प्रमाणित सम्पर्क प्रयोग गर्नुहोस्। आपतकालीन नम्बर (१००/१०१/१०२…) सधैं देखिन्छ। रक्त र औषधि अनुरोधमा मानव पुष्टि आवश्यक छ।') },
];

export const SEED_NOTIFICATIONS = [
  { id: 'n1', kind: 'status', title: bi('CF-1042 moved to In Progress', 'CF-1042 प्रगतिमा सारियो'), body: bi('KMC Roads & Bridges assigned Ward 11 maintenance team. Patching scheduled.', 'सडक तथा पुलले वडा ११ मर्मत टोलीलाई जिम्मेवारी दियो। प्याचिङ तालिका।'), at: daysAgo(3), read: false },
  { id: 'n2', kind: 'support', title: bi('Your report CF-1042 reached 200 Support', 'तपाईंको रिपोर्ट CF-1042 ले २०० समर्थन पायो'), body: bi('Community support crossed 200.', 'सामुदायिक समर्थन २०० नाघ्यो।'), at: daysAgo(3), read: false },
  { id: 'n3', kind: 'urgent', title: bi('Urgent alert: Kalanki Chowk pothole', 'अत्यावश्यक सूचना: कालंकी चोक खाल्डो'), body: bi('Urgent reactions crossed 50 in your ward.', 'तपाईंको वडामा अत्यावश्यक प्रतिक्रिया ५० नाघ्यो।'), at: daysAgo(4), read: false },
  { id: 'n4', kind: 'badge', title: bi('Badge earned: Road Safety Champion (Pahad)', 'ब्याज कमाउनुभयो: सडक सुरक्षा च्याम्पियन (पहाड)'), body: bi('Your verified road-safety reporting earned you a badge (+5 points).', 'तपाईंको प्रमाणित सडक सुरक्षा रिपोर्टिङले ब्याज दियो (+५ अंक)।'), at: daysAgo(6), read: true },
  { id: 'n5', kind: 'news', title: bi('New incident near you: Tatopani trade route', 'तपाईंको नजिक नयाँ घटना: तातोपानी व्यापार मार्ग'), body: bi('Landslides continue to affect the Tatopani route (source: The Kathmandu Post).', 'पहिरोले तातोपानी मार्गलाई असर गर्न जारी छ (स्रोत: द काठमान्डु पोस्ट)।'), at: daysAgo(4), read: true },
];

export const SEED_HOW_IT_WORKS = [
  { step: 1, icon: 'clipboard', titleKey: 'howStep1Title', descKey: 'howStep1Desc' },
  { step: 2, icon: 'shield', titleKey: 'howStep2Title', descKey: 'howStep2Desc' },
  { step: 3, icon: 'route', titleKey: 'howStep3Title', descKey: 'howStep3Desc' },
  { step: 4, icon: 'wrench', titleKey: 'howStep4Title', descKey: 'howStep4Desc' },
  { step: 5, icon: 'sparkles', titleKey: 'howStep5Title', descKey: 'howStep5Desc' },
];

/** Demo user reports (My Reports initial set) — a subset authored by the demo citizen. */

/**
 * DEMO FALLBACK CONTENT — Notices & Alerts (official-authored posts).
 * Used ONLY in the demo/staging build when a category has zero real items.
 * HARD BOUNDARY: gated by an environment flag + demo mode in
 * ReportContext.load(); in production the fallback is disabled and an honest
 * empty state is shown instead. Never auto-generate emergency content for real
 * users. See README / env note (REACT_APP_DEMO_FALLBACK_CONTENT).
 */
const official = (name) => ({ name: { en: name, np: name }, verified: true, role: 'official', id: `u-official-${name.toLowerCase().replace(/[^a-z]/g, '')}` });

export const DEMO_NOTICES = [
  {
    id: 'NT-001', kind: 'notice', status: 'new', priority: 'medium', category: 'road', privacy: 'exact',
    place: 'Kalanki–Balaju', district: 'Kathmandu', municipality: 'Kathmandu Metropolitan City', ward: 10,
    lat: 27.7034, lng: 85.2843,
    title: bi('Road maintenance on Kalanki–Balaju from 10 Aug', 'कालंकी–बालाजु सडक मर्मत १० अगस्टदेखि'),
    description: bi('Kathmandu Metropolitan City will carry out road patching on the Kalanki–Balaju stretch starting 10 August. Expect lane closures 10 AM – 4 PM; please use alternate routes.', 'काठमाडौं महानगरपालिकाले १० अगस्टदेखि कालंकी–बालाजु खण्डमा सडक प्याचिङ गर्नेछ। बिहान १०–बेलुका ४ बजेसम्म लेन बन्द हुनेछ; वैकल्पिक मार्ग प्रयोग गर्नुहोस्।'),
    author: official('Kathmandu Metropolitan City'), reportedAt: daysAgo(0.1), support: 0, urgent: 0, saved: 0, views: 0,
    images: ['/assets/img/report-pothole.jpg'], demoFallback: true,
    ai: { sector: 'road', subcategory: 'notice', priority: 'medium', confidence: 0.96, tags: ['notice', 'maintenance'], status: 'auto', explanation: ['road maintenance'] },
    timeline: [{ status: 'new', at: daysAgo(0.1), by: bi('Kathmandu Metropolitan City', 'काठमाडौं महानगरपालिका'), note: bi('Official notice published.', 'आधिकारिक सूचना प्रकाशित।') }],
    comments: [],
  },
  {
    id: 'NT-002', kind: 'notice', status: 'new', priority: 'medium', category: 'electricity', privacy: 'exact',
    place: 'Baneshwor', district: 'Kathmandu', municipality: 'Kathmandu Metropolitan City', ward: 10,
    lat: 27.6894, lng: 85.3375,
    title: bi('Scheduled power maintenance in Baneshwor Ward 10', 'बानेश्वर वडा १० मा निर्धारित बिजुली मर्मत'),
    description: bi('NEA will suspend supply in parts of Baneshwor Ward 10 on 12 Aug, 9 AM – 12 PM for grid maintenance. Hospitals and emergency services are exempt.', 'एनईएले १२ अगस्ट बिहान ९–१२ बजे ग्रिड मर्मतका लागि बानेश्वर वडा १० का केही भागमा आपूर्ति रोक्नेछ। अस्पताल र आपतकालीन सेवाहरू छुट हुनेछन्।'),
    author: official('Nepal Electricity Authority'), reportedAt: daysAgo(0.2), support: 0, urgent: 0, saved: 0, views: 0,
    images: ['/assets/img/report-streetlight.jpg'], demoFallback: true,
    ai: { sector: 'electricity', subcategory: 'notice', priority: 'medium', confidence: 0.95, tags: ['notice', 'maintenance'], status: 'auto', explanation: ['scheduled maintenance'] },
    timeline: [{ status: 'new', at: daysAgo(0.2), by: bi('Nepal Electricity Authority', 'नेपाल विद्युत प्राधिकरण'), note: bi('Official notice published.', 'आधिकारिक सूचना प्रकाशित।') }],
    comments: [],
  },
  {
    id: 'NT-003', kind: 'notice', status: 'new', priority: 'medium', category: 'water', privacy: 'exact',
    place: 'Baneshwor–Minbhawan', district: 'Kathmandu', municipality: 'Kathmandu Metropolitan City', ward: 10,
    lat: 27.6898, lng: 85.3382,
    title: bi('Pipe rehabilitation on Baneshwor–Minbhawan road', 'बानेश्वर–मिनभवन सडकमा पाइप पुनर्स्थापना'),
    description: bi('KUKL is replacing a distribution pipe on the Baneshwor–Minbhawan road from 11 Aug. Water supply will be intermittent for two days.', 'केयूकेएलले ११ अगस्टदेखि बानेश्वर–मिनभवन सडकमा वितरण पाइप बदल्दैछ। दुई दिनसम्म खानेपानी आपूर्ति रुकावट हुनसक्छ।'),
    author: official('Kathmandu Upatyaka Khanepani Limited'), reportedAt: daysAgo(0.3), support: 0, urgent: 0, saved: 0, views: 0,
    images: ['/assets/img/report-waterleak.jpg'], demoFallback: true,
    ai: { sector: 'water', subcategory: 'notice', priority: 'medium', confidence: 0.94, tags: ['notice', 'pipe'], status: 'auto', explanation: ['pipe rehabilitation'] },
    timeline: [{ status: 'new', at: daysAgo(0.3), by: bi('KUKL', 'केयूकेएल'), note: bi('Official notice published.', 'आधिकारिक सूचना प्रकाशित।') }],
    comments: [],
  },
];

export const DEMO_ALERTS = [
  {
    id: 'AL-001', kind: 'alert', status: 'new', priority: 'critical', category: 'road', privacy: 'exact',
    place: 'Tatopani route', district: 'Sindhupalchok', municipality: 'Bhotekoshi Rural Municipality', ward: 2,
    lat: 27.9115, lng: 85.9315,
    title: bi('Landslide warning: Tatopani border route', 'पहिरो चेतावनी: तातोपानी सीमा मार्ग'),
    description: bi('High landslide risk on the Tatopani approach road after heavy rain. Avoid non-essential travel; route clearance is under way.', 'भारी वर्षापछि तातोपानी सडकमा उच्च पहिरो जोखिम। अनावश्यक यात्रा नगर्नुहोस्; मार्ग खुलाउने काम जारी छ।'),
    author: official('DoR — Sindhupalchok'), reportedAt: daysAgo(0.05), support: 0, urgent: 0, saved: 0, views: 0,
    images: ['/assets/img/report-highway-flood.jpg'], demoFallback: true,
    ai: { sector: 'disaster', subcategory: 'landslide', priority: 'critical', confidence: 0.97, tags: ['alert', 'landslide'], status: 'auto', explanation: ['landslide warning'] },
    timeline: [{ status: 'new', at: daysAgo(0.05), by: bi('DoR — Sindhupalchok', 'सडक डिभिजन — सिन्धुपाल्चोक'), note: bi('Emergency alert issued.', 'आपतकालीन चेतावनी जारी।') }],
    comments: [],
  },
  {
    id: 'AL-002', kind: 'alert', status: 'new', priority: 'critical', category: 'environment', privacy: 'exact',
    place: 'BP & Kanti highways', district: 'Kathmandu', municipality: '—', ward: 0,
    lat: 27.55, lng: 85.4,
    title: bi('Monsoon flood advisory: BP & Kanti highways', 'मनसुन बाढी परामर्श: बीपी र कान्ति राजमार्ग'),
    description: bi('Flooding has been reported on sections of the BP and Kanti highways. Drive with caution, expect delays, and follow local guidance.', 'बीपी र कान्ति राजमार्गका खण्डमा बाढी रिपोर्ट भएको छ। सावधानीपूर्वक चलाउनुहोस्, ढिलाइ हुनसक्छ।'),
    author: official('NDRRMA'), reportedAt: daysAgo(0.08), support: 0, urgent: 0, saved: 0, views: 0,
    images: ['/assets/img/report-highway-flood.jpg'], demoFallback: true,
    ai: { sector: 'disaster', subcategory: 'flood', priority: 'critical', confidence: 0.96, tags: ['alert', 'flood'], status: 'auto', explanation: ['flood advisory'] },
    timeline: [{ status: 'new', at: daysAgo(0.08), by: bi('NDRRMA', 'एनडीआरआरएमए'), note: bi('Emergency alert issued.', 'आपतकालीन चेतावनी जारी।') }],
    comments: [],
  },
  {
    id: 'AL-003', kind: 'alert', status: 'new', priority: 'high', category: 'environment', privacy: 'exact',
    place: 'Bagmati near Taudaha', district: 'Kathmandu', municipality: 'Kirtipur Municipality', ward: 12,
    lat: 27.6483, lng: 85.2878,
    title: bi('River surge risk: Bagmati near Taudaha', 'नदी बहाव जोखिम: तौदह नजिक बागमती'),
    description: bi('Bagmati water level is rising near Taudaha. Communities close to the bank should stay alert and avoid the riverbank tonight.', 'तौदह नजिक बागमतीको पानीको सतह बढ्दैछ। किनारका बासिन्दा सतर्क रहनुहोस् र राति नदी किनार नजानुहोस्।'),
    author: official('Kirtipur Municipality'), reportedAt: daysAgo(0.1), support: 0, urgent: 0, saved: 0, views: 0,
    images: ['/assets/img/report-drain.jpg'], demoFallback: true,
    ai: { sector: 'disaster', subcategory: 'flood', priority: 'high', confidence: 0.93, tags: ['alert', 'river'], status: 'auto', explanation: ['river surge'] },
    timeline: [{ status: 'new', at: daysAgo(0.1), by: bi('Kirtipur Municipality', 'कीर्तिपुर नगरपालिका'), note: bi('Emergency alert issued.', 'आपतकालीन चेतावनी जारी।') }],
    comments: [],
  },
];

