// Enriched structured catalog built strictly on Disha's existing content plus verifiable public portals.
// No salaries, scholarship income caps, deadlines, exam dates, or college rows are fabricated.
import { careers, domains, scholarships, exams, skillList, myths, streams } from '../data.js';

// Home interest tiles map to specific career families, not broad assessment domains.
export const INTEREST_CATEGORIES = [
  { id: 'technology', icon: '⌘', label: 'Technology|टेक्नोलॉजी|तंत्रज्ञान', families: ['tech', 'emerging'] },
  { id: 'science', icon: '⚗', label: 'Science|विज्ञान|विज्ञान', families: ['science'] },
  { id: 'business', icon: '₹', label: 'Business|व्यवसाय|व्यवसाय', families: ['business', 'finance'] },
  { id: 'healthcare', icon: '✚', label: 'Healthcare|स्वास्थ्य|आरोग्य', families: ['healthcare'] },
  { id: 'design', icon: '✦', label: 'Design|डिज़ाइन|डिझाइन', families: ['design', 'architecture'] },
  { id: 'arts', icon: '✎', label: 'Arts & Media|कला और मीडिया|कला व माध्यमे', families: ['design'], careerIds: ['photographer', 'filmmaker', 'video-editor', 'content-strategist', 'copywriter', 'media', 'media-producer', 'sound-designer', 'vfx-artist', 'animator', 'illustrator', '3d-artist', 'motion-designer', 'art-director', 'entertainment-producer', 'talent-manager'] },
  { id: 'law', icon: '⚖', label: 'Law & Civics|कानून|कायदा', families: ['law'] },
  { id: 'engineering', icon: '⚙', label: 'Engineering|इंजीनियरिंग|अभियांत्रिकी', families: ['engineering'] },
  { id: 'environment', icon: '♣', label: 'Environment|पर्यावरण|पर्यावरण', families: ['environment', 'agriculture'] },
  { id: 'sports', icon: '◎', label: 'Sports & Fitness|खेल और फिटनेस|क्रीडा व तंदुरुस्ती', families: ['sports'], excludeIds: ['esports-manager', 'game-analyst'] },
  { id: 'defence', icon: '⛨', label: 'Defence & Uniformed Services|रक्षा और वर्दीधारी सेवाएँ|संरक्षण व गणवेशधारी सेवा', families: ['defence'] }
];

export function matchesInterestCategory(career, id) {
  const category = INTEREST_CATEGORIES.find(c => c.id === id);
  return !category || (category.families.includes(career.family)
    && (!category.careerIds || category.careerIds.includes(career.id))
    && !category.excludeIds?.includes(career.id));
}

export const NEWS_FIELDS_EXTENDED = [
  ['tech', 'Technology & AI|टेक्नोलॉजी और AI|तंत्रज्ञान व AI', 'technology AI innovation India'],
  ['business', 'Finance & Business|वित्त और व्यवसाय|वित्त व व्यवसाय', 'business finance economy India'],
  ['health', 'Healthcare & Biotech|स्वास्थ्य और बायोटेक|आरोग्य व बायोटेक', 'healthcare biotechnology medical India'],
  ['engineering', 'Engineering|इंजीनियरिंग|अभियांत्रिकी', 'engineering infrastructure manufacturing India'],
  ['design', 'Design & Creative|डिज़ाइन और रचनात्मकता|डिझाइन व सर्जनशीलता', 'design creative media industries India'],
  ['science', 'Science & Research|विज्ञान और शोध|विज्ञान व संशोधन', 'science research space India'],
  ['government', 'Government & Public|सरकार और लोक सेवा|सरकार व लोकसेवा', 'government policy public sector careers India'],
  ['education', 'Education|शिक्षा|शिक्षण', 'education scholarships entrance exams India'],
  ['environment', 'Environment & Green|पर्यावरण और हरित क्षेत्र|पर्यावरण व हरित क्षेत्र', 'environment sustainability renewable energy India'],
  ['emerging', 'Emerging Sectors|उभरते क्षेत्र|उदयोन्मुख क्षेत्रे', 'emerging careers skills vocational India']
];

export const CAREER_META = {
  software: {
    subjects: ['computer', 'math'],
    modes: ['digital', 'ideas'],
    responsibilities: [
      'Write, test, and maintain websites, apps, or software systems.|वेबसाइट, ऐप या सॉफ्टवेयर लिखना, जाँचना और सुधारना।|वेबसाइट, ॲप किंवा सॉफ्टवेअर लिहिणे, तपासणे व सुधारणे.',
      'Work with teams to break problems into smaller steps.|टीम के साथ समस्याओं को छोटे कदमों में हल करना।|टीमसोबत समस्या छोट्या टप्प्यांत सोडवणे.'
    ],
    specializations: ['Web development', 'Mobile apps', 'Cloud & backend', 'QA & testing'],
    sectors: 'IT services, startups, banks, education, healthcare, government digital platforms',
    related: ['data', 'cyber', 'uiux', 'engineer'],
    exams: ['jee-main', 'mht-cet', 'iti-diploma'],
    skillIds: ['computer-basics', 'excel-data', 'digital-skills', 'career-skills'],
    courseIds: ['btech-cs', 'bca', 'bsc-it']
  },
  data: {
    subjects: ['math', 'computer', 'business'],
    modes: ['digital', 'ideas'],
    responsibilities: [
      'Clean, organize, and chart data to answer real questions.|डेटा को व्यवस्थित करना और चार्ट बनाकर प्रश्नों के उत्तर ढूँढना।|डेटा व्यवस्थित करणे व तक्ते-चार्टद्वारे प्रश्नांची उत्तरे शोधणे.',
      'Share clear findings with decision-makers.|निर्णय लेने वालों के साथ सरल निष्कर्ष साझा करना।|निर्णय घेणाऱ्यांसोबत स्पष्ट निष्कर्ष मांडणे.'
    ],
    specializations: ['Business analytics', 'Reporting & BI', 'Research analysis'],
    sectors: 'Finance, retail, healthcare, nonprofits, logistics, technology',
    related: ['software', 'business', 'accountant', 'marketing'],
    exams: ['jee-main', 'mht-cet'],
    skillIds: ['excel-data', 'computer-basics', 'communication'],
    courseIds: ['btech-cs', 'bca', 'bsc-it', 'bcom']
  },
  cyber: {
    subjects: ['computer', 'math'],
    modes: ['digital', 'hands'],
    responsibilities: [
      'Monitor networks and protect systems from digital threats.|नेटवर्क की निगरानी और सिस्टम को डिजिटल खतरों से बचाना।|नेटवर्कवर लक्ष ठेवणे व डिजिटल धोक्यांपासून प्रणालींचे रक्षण करणे.',
      'Help people follow safe password and data-privacy practices.|लोगों को सुरक्षित पासवर्ड और गोपनीयता अभ्यास सिखाना।|लोकांना सुरक्षित पासवर्ड व गोपनीयता सवयी शिकवणे.'
    ],
    specializations: ['Network security', 'Security operations', 'Cloud security'],
    sectors: 'Banking, telecom, IT companies, government agencies, startups',
    related: ['software', 'data', 'engineer'],
    exams: ['jee-main', 'mht-cet', 'iti-diploma'],
    skillIds: ['computer-basics', 'digital-skills', 'career-skills'],
    courseIds: ['btech-cs', 'bca', 'bsc-it']
  },
  accountant: {
    subjects: ['math', 'business'],
    modes: ['ideas'],
    responsibilities: [
      'Track income, expenses, taxes, and financial records accurately.|आय, खर्च, कर और वित्तीय रिकॉर्ड सटीक रूप से संभालना।|उत्पन्न, खर्च, कर आणि आर्थिक नोंदी अचूक ठेवणे.',
      'Prepare reports that help organizations stay financially healthy.|संगठनों की वित्तीय स्थिति समझाने वाली रिपोर्ट तैयार करना।|संस्थांच्या आर्थिक स्थितीचे अहवाल तयार करणे.'
    ],
    specializations: ['Taxation', 'Auditing', 'Management accounting'],
    sectors: 'Accounting firms, corporations, NGOs, banks, government audit offices',
    related: ['business', 'data', 'law'],
    exams: ['ca-foundation'],
    skillIds: ['excel-data', 'communication', 'career-skills'],
    courseIds: ['bcom', 'ca']
  },
  business: {
    subjects: ['business', 'math', 'society'],
    modes: ['people', 'ideas'],
    responsibilities: [
      'Coordinate teams, customers, budgets, and daily operations.|टीम, ग्राहकों, बजट और दैनिक कामकाज का समन्वय।|टीम, ग्राहक, अंदाजपत्रक आणि दैनंदिन कामकाजाचा समन्वय.',
      'Evaluate new opportunities and plan sustainable growth.|नए अवसरों का आकलन और विकास की योजना बनाना।|नवीन संधी ओळखणे व विकासाची योजना आखणे.'
    ],
    specializations: ['Banking operations', 'Retail management', 'Operations & HR', 'Entrepreneurship'],
    sectors: 'Banks, startups, manufacturing, retail, social enterprises',
    related: ['accountant', 'marketing', 'data'],
    exams: ['mht-cet'],
    skillIds: ['excel-data', 'communication', 'career-skills'],
    courseIds: ['bcom', 'bba']
  },
  marketing: {
    subjects: ['business', 'language', 'art'],
    modes: ['digital', 'people'],
    responsibilities: [
      'Research audiences and plan honest, helpful campaigns.|दर्शकों को समझना और उपयोगी अभियान बनाना।|प्रेक्षकांना समजून उपयुक्त मोहिमा आखणे.',
      'Measure campaign reach using basic analytics tools.|साधारण विश्लेषण से अभियान के असर को मापना।|साध्या विश्लेषणातून मोहिमेचा परिणाम मोजणे.'
    ],
    specializations: ['Content & social media', 'Search & analytics', 'Brand communication'],
    sectors: 'Startups, agencies, media, e-commerce, nonprofits',
    related: ['media', 'business', 'designer', 'uiux'],
    exams: ['college-portfolio'],
    skillIds: ['communication', 'digital-skills', 'excel-data'],
    courseIds: ['bba', 'bcom', 'ba-media']
  },
  designer: {
    subjects: ['art', 'language'],
    modes: ['hands', 'digital'],
    responsibilities: [
      'Turn ideas into clear visuals for print, products, and screens.|विचारों को पोस्टर, उत्पादों और स्क्रीन के लिए स्पष्ट चित्रों में बदलना।|कल्पनांचे पोस्टर, उत्पादने व स्क्रीनसाठी स्पष्ट दृश्य स्वरूपात रूपांतर.',
      'Gather feedback and refine designs to solve user needs.|प्रतिक्रिया लेकर डिज़ाइन को बेहतर बनाना।|अभिप्राय घेऊन डिझाइन सुधारणे.'
    ],
    specializations: ['Graphic design', 'Illustration', 'Branding', 'Product design'],
    sectors: 'Design studios, publishing, media, startups, education',
    related: ['uiux', 'media', 'architecture', 'marketing'],
    exams: ['college-portfolio'],
    skillIds: ['communication', 'digital-skills', 'career-skills'],
    courseIds: ['bdes', 'iti-diploma']
  },
  uiux: {
    subjects: ['art', 'computer', 'society'],
    modes: ['digital', 'people'],
    responsibilities: [
      'Understand how people use apps/websites and remove confusion.|समझना कि लोग ऐप/वेबसाइट कैसे उपयोग करते हैं और कठिनाई दूर करना।|लोक ॲप/वेबसाइट कसे वापरतात ते समजून अडचणी दूर करणे.',
      'Sketch wireframes, prototypes, and accessible interfaces.|वायरफ्रेम, प्रोटोटाइप और सुलभ इंटरफ़ेस बनाना।|वायरफ्रेम, प्रोटोटाइप व सुलभ इंटरफेस तयार करणे.'
    ],
    specializations: ['User research', 'Interaction design', 'Accessibility design'],
    sectors: 'Tech companies, startups, banking apps, EdTech, health tech',
    related: ['designer', 'software', 'psychology', 'marketing'],
    exams: ['college-portfolio'],
    skillIds: ['digital-skills', 'communication', 'computer-basics'],
    courseIds: ['bdes', 'bca']
  },
  media: {
    subjects: ['language', 'art', 'society'],
    modes: ['digital', 'people'],
    responsibilities: [
      'Research, verify, write, shoot, or edit clear stories.|तथ्यों की जाँच कर लेख, वीडियो या ऑडियो तैयार करना।|तथ्यांची पडताळणी करून लेख, व्हिडिओ किंवा ऑडिओ तयार करणे.',
      'Follow accuracy and ethical reporting standards.|सटीकता और जिम्मेदार पत्रकारिता नियमों का पालन करना।|अचूकता आणि जबाबदार पत्रकारिता मूल्यांचे पालन करणे.'
    ],
    specializations: ['Journalism', 'Video & audio production', 'Public communication'],
    sectors: 'News organizations, digital media, nonprofits, education, studios',
    related: ['marketing', 'designer', 'law', 'teaching'],
    exams: ['college-portfolio'],
    skillIds: ['communication', 'digital-skills', 'career-skills'],
    courseIds: ['ba-media']
  },
  nurse: {
    subjects: ['biology', 'society'],
    modes: ['people', 'hands'],
    responsibilities: [
      'Care for patients, track vital signs, and support recovery.|मरीजों की देखभाल, जाँच और स्वस्थ होने में मदद करना।|रुग्णांची काळजी, तपासणी व बरे होण्यास मदत करणे.',
      'Coordinate closely with doctors, families, and care teams.|डॉक्टरों और परिवारों के साथ समन्वय करना।|डॉक्टर व कुटुंबियांसोबत समन्वय साधणे.'
    ],
    specializations: ['Hospital nursing', 'Community health', 'Critical care'],
    sectors: 'Hospitals, clinics, public health missions, schools, community care',
    related: ['doctor', 'pharmacy', 'psychology'],
    exams: ['neet-ug', 'mht-cet'],
    skillIds: ['communication', 'career-skills'],
    courseIds: ['bsc-nursing']
  },
  doctor: {
    subjects: ['biology', 'physics'],
    modes: ['people', 'ideas'],
    responsibilities: [
      'Diagnose illnesses, explain treatments, and guide prevention.|रोग पहचानना, उपचार समझाना और रोकथाम सिखाना।|आजार ओळखणे, उपचार समजावणे व प्रतिबंधाविषयी मार्गदर्शन करणे.',
      'Keep learning as medical evidence and practice evolve.|नई चिकित्सा जानकारी के साथ लगातार सीखना।|नवीन वैद्यकीय ज्ञानासोबत सातत्याने शिकणे.'
    ],
    specializations: ['General medicine', 'Pediatrics', 'Surgery', 'Public health'],
    sectors: 'Hospitals, primary health centres, research, public health organizations',
    related: ['nurse', 'pharmacy', 'psychology'],
    exams: ['neet-ug'],
    skillIds: ['communication', 'career-skills'],
    courseIds: ['mbbs']
  },
  pharmacy: {
    subjects: ['biology', 'physics', 'math'],
    modes: ['ideas', 'hands'],
    responsibilities: [
      'Ensure safe dispensing, storage, and guidance on medicines.|दवाइयों की सुरक्षित उपलब्धता, भंडारण और मार्गदर्शन सुनिश्चित करना।|औषधांचे सुरक्षित वितरण, साठवण व मार्गदर्शन सुनिश्चित करणे.',
      'Support quality testing and medicine safety research.|गुणवत्ता जाँच और दवा सुरक्षा कार्य में योगदान।|गुणवत्ता तपासणी व औषध सुरक्षा कार्यात सहभाग.'
    ],
    specializations: ['Community pharmacy', 'Pharmaceutical quality', 'Clinical research'],
    sectors: 'Hospitals, pharmacies, pharma industry, labs, regulatory bodies',
    related: ['doctor', 'nurse', 'engineer'],
    exams: ['mht-cet', 'neet-ug'],
    skillIds: ['excel-data', 'communication', 'career-skills'],
    courseIds: ['bpharm']
  },
  technician: {
    subjects: ['workshop', 'physics'],
    modes: ['hands'],
    responsibilities: [
      'Install, inspect, maintain, and safely repair equipment.|उपकरण लगाना, जाँचना, रखरखाव और सुरक्षित मरम्मत करना।|उपकरणे बसवणे, तपासणे, देखभाल व सुरक्षित दुरुस्ती करणे.',
      'Follow safety standards and read technical manuals.|सुरक्षा नियमों का पालन और तकनीकी निर्देश पढ़ना।|सुरक्षा नियमांचे पालन व तांत्रिक माहिती वाचणे.'
    ],
    specializations: ['Electrical', 'Mechanical', 'Electronics', 'Solar & HVAC'],
    sectors: 'Manufacturing, railways, power & solar, telecom, workshops, service centres',
    related: ['engineer', 'architecture', 'cyber'],
    exams: ['iti-diploma'],
    skillIds: ['computer-basics', 'digital-skills', 'career-skills'],
    courseIds: ['iti-diploma']
  },
  engineer: {
    subjects: ['math', 'physics', 'workshop'],
    modes: ['hands', 'ideas'],
    responsibilities: [
      'Design, test, and improve machines, structures, or systems.|मशीन, संरचना या सिस्टम का डिज़ाइन और सुधार करना।|यंत्रे, संरचना किंवा प्रणालींचे डिझाइन व सुधारणा करणे.',
      'Balance safety, reliability, materials, and cost.|सुरक्षा, गुणवत्ता, सामग्री और लागत का संतुलन।|सुरक्षा, गुणवत्ता, साहित्य आणि खर्चाचा समतोल.'
    ],
    specializations: ['Mechanical', 'Civil', 'Electrical', 'Electronics', 'Environmental'],
    sectors: 'Infrastructure, energy, manufacturing, automotive, technology, public works',
    related: ['technician', 'architecture', 'software', 'data'],
    exams: ['jee-main', 'mht-cet', 'iti-diploma'],
    skillIds: ['excel-data', 'computer-basics', 'communication'],
    courseIds: ['btech-cs', 'iti-diploma']
  },
  architecture: {
    subjects: ['art', 'math', 'physics'],
    modes: ['hands', 'digital'],
    responsibilities: [
      'Plan functional, safe, and sustainable buildings and spaces.|उपयोगी, सुरक्षित और टिकाऊ भवन एवं स्थान डिज़ाइन करना।|उपयुक्त, सुरक्षित व टिकाऊ इमारती आणि जागा डिझाइन करणे.',
      'Work closely with engineers, builders, and communities.|इंजीनियरों, निर्माताओं और समुदायों के साथ काम करना।|अभियंते, बांधकाम व्यावसायिक व समुदायांसोबत काम करणे.'
    ],
    specializations: ['Building design', 'Urban planning', 'Sustainable architecture'],
    sectors: 'Architecture studios, urban planning agencies, construction, NGOs',
    related: ['engineer', 'designer', 'technician'],
    exams: ['jee-main', 'college-portfolio'],
    skillIds: ['digital-skills', 'communication', 'career-skills'],
    courseIds: ['barch']
  },
  law: {
    subjects: ['language', 'society'],
    modes: ['ideas', 'people'],
    responsibilities: [
      'Research laws, rights, and evidence to advise or represent people.|कानून, अधिकार और तथ्यों का अध्ययन कर सलाह या पैरवी करना।|कायदे, हक्क आणि पुराव्यांचा अभ्यास करून सल्ला किंवा प्रतिनिधित्व करणे.',
      'Draft clear agreements, notices, and policy notes.|स्पष्ट दस्तावेज़ और नीति नोट तैयार करना।|स्पष्ट दस्तऐवज आणि धोरणात्मक नोंदी तयार करणे.'
    ],
    specializations: ['Litigation', 'Corporate & contracts', 'Human rights & legal aid'],
    sectors: 'Courts, law firms, companies, NGOs, public policy institutions',
    related: ['psychology', 'accountant', 'media', 'teaching'],
    exams: ['college-portfolio', 'mht-cet'],
    skillIds: ['communication', 'digital-skills', 'career-skills'],
    courseIds: ['llb']
  },
  psychology: {
    subjects: ['society', 'biology', 'language'],
    modes: ['people', 'ideas'],
    responsibilities: [
      'Listen carefully and support well-being in schools or communities.|ध्यान से सुनना और स्कूलों या समुदायों में सहायता प्रदान करना।|लक्षपूर्वक ऐकणे व शाळा किंवा समुदायांत सहकार्य करणे.',
      'Plan community programs and ethical support referrals.|सामुदायिक कार्यक्रम और उचित सहायता मार्गदर्शन बनाना।|सामुदायिक कार्यक्रम व योग्य मदतीचे मार्गदर्शन आखणे.'
    ],
    specializations: ['School counselling*', 'Social work', 'Community programmes'],
    sectors: 'Schools, NGOs, hospitals, community health, HR & research',
    related: ['teaching', 'nurse', 'law', 'uiux'],
    exams: ['college-portfolio'],
    skillIds: ['communication', 'career-skills'],
    courseIds: ['ba-psych']
  },
  teaching: {
    subjects: ['language', 'society'],
    modes: ['people', 'ideas'],
    responsibilities: [
      'Explain concepts clearly and adapt lessons for diverse learners.|संकल्पनाओं को सरल भाषा में समझाना और विद्यार्थियों की मदद करना।|संकल्पना सोप्या भाषेत समजावणे व विविध विद्यार्थ्यांना मदत करणे.',
      'Encourage curiosity, confidence, and safe classrooms.|जिज्ञासा, आत्मविश्वास और सुरक्षित सीखने का माहौल बनाना।|जिज्ञासा, आत्मविश्वास व सुरक्षित वातावरण तयार करणे.'
    ],
    specializations: ['Primary & secondary teaching', 'Curriculum design', 'Special education'],
    sectors: 'Schools, colleges, NGOs, EdTech, public education programmes',
    related: ['psychology', 'media', 'law'],
    exams: ['mht-cet'],
    skillIds: ['communication', 'computer-basics', 'digital-skills'],
    courseIds: ['bed']
  }
};

export const COURSES = [
  { id: 'btech-cs', name: 'B.E. / B.Tech (Engineering & CS)', level: 'undergraduate', durationNote: 'Typically 4 years (verify with institution)', streams: ['science', 'vocational'], subjects: ['math', 'physics', 'computer'], careers: ['software', 'web-dev', 'mobile-dev', 'qa-engineer', 'data', 'cyber', 'ai-engineer', 'ml-engineer', 'cv-engineer', 'nlp-engineer', 'engineer'], exams: ['jee-main', 'mht-cet'] },
  { id: 'bca', name: 'BCA (Bachelor of Computer Applications)', level: 'undergraduate', durationNote: 'Typically 3–4 years (NEP/university rules apply)', streams: ['science', 'commerce', 'arts', 'vocational'], subjects: ['computer', 'math'], careers: ['software', 'web-dev', 'mobile-dev', 'qa-engineer', 'data', 'cyber', 'ai-engineer', 'ml-engineer', 'cv-engineer', 'nlp-engineer', 'uiux'], exams: ['mht-cet'] },
  { id: 'bsc-it', name: 'B.Sc. IT / Computer Science', level: 'undergraduate', durationNote: 'Typically 3–4 years (verify with university)', streams: ['science'], subjects: ['computer', 'math'], careers: ['software', 'web-dev', 'mobile-dev', 'qa-engineer', 'data', 'cyber', 'ai-engineer', 'ml-engineer', 'cv-engineer', 'nlp-engineer'], exams: [] },
  { id: 'bcom', name: 'B.Com (Commerce)', level: 'undergraduate', durationNote: 'Typically 3–4 years', streams: ['commerce'], subjects: ['business', 'math'], careers: ['accountant', 'business', 'data', 'marketing'], exams: [] },
  { id: 'ca', name: 'Chartered Accountancy (CA Route)', level: 'professional', durationNote: 'Multi-stage qualification; duration depends on attempts & articleship', streams: ['commerce', 'science', 'arts'], subjects: ['math', 'business'], careers: ['accountant'], exams: ['ca-foundation'] },
  { id: 'bba', name: 'BBA / BBM (Business Management)', level: 'undergraduate', durationNote: 'Typically 3–4 years', streams: ['commerce', 'arts', 'science'], subjects: ['business', 'language'], careers: ['business', 'marketing'], exams: ['mht-cet'] },
  { id: 'mbbs', name: 'MBBS (Medicine)', level: 'undergraduate', durationNote: 'Typically 5.5 years incl. internship (verify NMC norms)', streams: ['science'], subjects: ['biology', 'physics'], careers: ['doctor'], exams: ['neet-ug'] },
  { id: 'bsc-nursing', name: 'B.Sc. Nursing / GNM', level: 'undergraduate', durationNote: 'Typically 3–4 years (varies by route)', streams: ['science'], subjects: ['biology'], careers: ['nurse'], exams: ['neet-ug', 'mht-cet'] },
  { id: 'bpharm', name: 'B.Pharm / D.Pharm (Pharmacy)', level: 'undergraduate', durationNote: 'Typically 2–4 years depending on diploma vs degree', streams: ['science'], subjects: ['biology', 'physics'], careers: ['pharmacy'], exams: ['mht-cet'] },
  { id: 'bdes', name: 'B.Des / BFA (Design & Applied Arts)', level: 'undergraduate', durationNote: 'Typically 4 years', streams: ['arts', 'science', 'commerce', 'vocational'], subjects: ['art', 'computer'], careers: ['designer', 'uiux'], exams: ['college-portfolio'] },
  { id: 'ba-media', name: 'BA / Mass Communication', level: 'undergraduate', durationNote: 'Typically 3–4 years', streams: ['arts', 'commerce', 'science'], subjects: ['language', 'art', 'society'], careers: ['media', 'marketing'], exams: ['college-portfolio'] },
  { id: 'iti-diploma', name: 'ITI / Polytechnic Diploma', level: 'diploma', durationNote: 'Typically 1–3 years by trade/branch', streams: ['vocational', 'science'], subjects: ['workshop', 'physics'], careers: ['technician', 'engineer', 'software', 'web-dev', 'mobile-dev', 'qa-engineer', 'ai-engineer', 'ml-engineer', 'cv-engineer', 'nlp-engineer'], exams: ['iti-diploma'] },
  { id: 'barch', name: 'B.Arch (Architecture)', level: 'undergraduate', durationNote: 'Typically 5 years (verify CoA norms)', streams: ['science', 'vocational'], subjects: ['art', 'math', 'physics'], careers: ['architecture'], exams: ['jee-main', 'college-portfolio'] },
  { id: 'llb', name: 'Integrated LLB / LLB', level: 'undergraduate', durationNote: 'Typically 5 years integrated or 3 years post-degree', streams: ['arts', 'commerce', 'science'], subjects: ['language', 'society'], careers: ['law'], exams: ['mht-cet', 'college-portfolio'] },
  { id: 'ba-psych', name: 'BA Psychology / BSW', level: 'undergraduate', durationNote: 'Typically 3–4 years (clinical roles require further study)', streams: ['arts', 'science', 'commerce'], subjects: ['society', 'biology', 'language'], careers: ['psychology'], exams: [] },
  { id: 'bed', name: 'Degree + Teacher Education / Integrated Ed.', level: 'undergraduate', durationNote: 'Typically 4 years integrated or degree + B.Ed.', streams: ['arts', 'science', 'commerce'], subjects: ['language', 'society'], careers: ['teaching'], exams: ['mht-cet'] }
];

// Honest scholarship metadata: NO fabricated rupee amounts, income caps, or deadlines.
export const SCHOLARSHIPS_RICH = scholarships.map(([name, scope, desc, url], i) => {
  const id = ['mahadbt', 'pm-usp-csss', 'aicte-pragati', 'aicte-saksham', 'pm-yasasvi', 'sc-st-schemes'][i] || 'sch-' + i;
  const rulesById = {
    mahadbt: { stateCode: 'MH', gradeMin: 11, gradeMax: 12, note: 'State portal hosting multiple schemes; verify exact eligibility, income limit, and deadline inside MahaDBT.' },
    'pm-usp-csss': { stateCode: 'ALL', gradeMin: 12, gradeMax: 12, note: 'Listed on NSP for post-Class-12 higher education; verify merit cut-off, income cap, and deadline on NSP.' },
    'aicte-pragati': { stateCode: 'ALL', gradeMin: 11, gradeMax: 12, gender: 'female', streamTags: ['science', 'vocational'], note: 'For eligible female students entering AICTE-approved technical degree/diploma programmes. Verify current criteria on NSP/AICTE.' },
    'aicte-saksham': { stateCode: 'ALL', gradeMin: 11, gradeMax: 12, streamTags: ['science', 'vocational'], note: 'For eligible students with disabilities entering technical education. Verify disability threshold and income cap on NSP.' },
    'pm-yasasvi': { stateCode: 'ALL', gradeMin: 9, gradeMax: 12, note: 'Covers eligible OBC, EBC, and DNT schemes; confirm exact scheme window and rules on NSP.' },
    'sc-st-schemes': { stateCode: 'ALL', gradeMin: 9, gradeMax: 12, note: 'Directory of central and state schemes for eligible SC/ST students; confirm exact portal rules.' }
  };
  return {
    id,
    name,
    scope,
    desc,
    url,
    rules: rulesById[id] || { stateCode: 'ALL', gradeMin: 7, gradeMax: 12 },
    incomeLimitInr: null,
    deadlineDate: null,
    requiredDocs: ['Academic marksheets / bonafide certificate (confirm scheme-specific list)', 'Income certificate if required by scheme', 'Bank account & identity documents as requested by official portal'],
    verificationStatus: 'check_portal',
    lastVerifiedAt: null
  };
});

const LEGACY_EXAMS_RICH = exams.map((ex) => {
  const extras = {
    'jee-main': {
      pathway: 'Engineering / Architecture (applicable routes)',
      courses: ['btech-cs', 'barch'],
      careers: ['engineer', 'software', 'architecture'],
      eligibility: 'Verify current Class 12 subject requirements (PCM / Maths) and attempt rules on NTA portal.',
      pattern: 'Check current NTA information bulletin for paper structure and marking scheme.',
      isOfficialInfo: true
    },
    'mht-cet': {
      pathway: 'Maharashtra undergraduate professional courses',
      courses: ['btech-cs', 'bpharm', 'bsc-nursing', 'bba', 'llb', 'bed'],
      careers: ['engineer', 'software', 'pharmacy', 'nurse', 'business', 'law', 'teaching'],
      eligibility: 'Check Maharashtra State CET Cell brochure for course-specific eligibility and domicile rules.',
      pattern: 'Check latest CET Cell syllabus & exam notice.',
      isOfficialInfo: true
    },
    'neet-ug': {
      pathway: 'Medical & allied health routes',
      courses: ['mbbs', 'bsc-nursing'],
      careers: ['doctor', 'nurse'],
      eligibility: 'Verify PCB subject requirements, minimum age, and counselling norms on NTA/MCC portals.',
      pattern: 'Check latest NTA NEET-UG information bulletin.',
      isOfficialInfo: true
    },
    'ca-foundation': {
      pathway: 'Chartered Accountancy (ICAI)',
      courses: ['ca'],
      careers: ['accountant'],
      eligibility: 'Verify registration dates and eligibility rules directly with ICAI (icai.org).',
      pattern: 'Check ICAI syllabus and exam cycle updates.',
      isOfficialInfo: false
    },
    'college-portfolio': {
      pathway: 'Design, media, law & institute-specific admissions',
      courses: ['bdes', 'ba-media', 'llb', 'ba-psych', 'barch'],
      careers: ['designer', 'uiux', 'media', 'law', 'psychology', 'marketing'],
      eligibility: 'Varies by institute — some require entrance tests, interviews, or work portfolios.',
      pattern: 'Review each target college’s official admissions page.',
      isOfficialInfo: false
    },
    'iti-diploma': {
      pathway: 'Vocational / polytechnic technical trades',
      courses: ['iti-diploma', 'btech-cs'],
      careers: ['technician', 'engineer', 'software'],
      eligibility: 'Often merit-based after Class 10 (varies by trade and state directorate).',
      pattern: 'Check state DTE / ITI admission portal for seat matrix and merit dates.',
      isOfficialInfo: false
    }
  };
  return {
    ...ex,
    ...(extras[ex.id] || {}),
    datesNote: 'Verify current-year application & exam dates on the official portal.'
  };
});

const recruitmentExam = (id, name, pathway, careers, eligibility, pattern, url) => ({
  id, name, desc: pathway, pathway, careers, courses: [], eligibility, pattern, url,
  terms: `${name} ${pathway} ${careers.join(' ')}`,
  isOfficialInfo: true, datesNote: 'Check the current official notice for application dates, vacancies, age and physical/medical standards.'
});
const upscPortal = 'https://upsc.gov.in/exam-notification/';
const sscPortal = 'https://ssc.gov.in/';
const capfs = ['bsf','crpf','cisf','itbp','ssb'];
export const EXAMS_RICH = [...LEGACY_EXAMS_RICH,
  recruitmentExam('nda-na','NDA & Naval Academy (UPSC)','Officer entry after 12th', ['indian-army','indian-navy','indian-air-force'], 'Army wing: 12th pass or equivalent. Air Force and Naval wings: 12th with Physics, Chemistry and Mathematics. Other conditions in current notice.', 'Written examination, SSB assessment and medical examination as applicable.', upscPortal),
  recruitmentExam('cds','Combined Defence Services (CDS)','Graduate officer entry', ['indian-army','indian-navy','indian-air-force'], 'Degree requirements differ by academy and service; check UPSC notice.', 'Written examination, SSB assessment and medical checks as required.', upscPortal),
  recruitmentExam('afcat','Air Force Common Admission Test (AFCAT)','Graduate Air Force officer entry', ['indian-air-force'], 'Recognized degree and branch-specific school subjects / marks as notified.', 'AFCAT and Air Force Selection Board, followed by medical assessment for recommended candidates.', 'https://careerairforce.gov.in/afcat-entry'),
  recruitmentExam('army-agniveer','Army Agniveer recruitment','Army trade-specific entry', ['indian-army'], 'School qualification depends on the advertised trade; verify age and other conditions.', 'Recruitment stages according to the official trade notification.', 'https://joinindianarmy.nic.in/'),
  recruitmentExam('navy-agniveer','Navy Agniveer SSR / MR','Naval sailor entry', ['indian-navy'], 'SSR and MR education requirements differ; check the official recruitment notice.', 'Notified examinations, physical fitness and medical checks.', 'https://www.joinindiannavy.gov.in/'),
  recruitmentExam('agniveervayu','Agniveervayu recruitment','Air Force non-officer entry', ['indian-air-force'], 'Eligible school, diploma or vocational qualifications vary by notification.', 'Required examination and physical/medical assessment as notified.', 'https://careerairforce.gov.in/'),
  recruitmentExam('coast-guard-entry','Coast Guard recruitment','Navik / Yantrik / Assistant Commandant', ['indian-coast-guard'], 'School, technical diploma or degree qualification depends on the post.', 'Follow entry-specific testing, fitness and medical checks.', 'https://indiancoastguard.gov.in/'),
  recruitmentExam('ssc-gd','SSC Constable GD / Rifleman GD','CAPF and Assam Rifles recruitment', [...capfs,'assam-rifles'], 'Matriculation or equivalent as specified in the notification.', 'Computer-based exam, physical standards and efficiency tests, document verification and medical examination.', sscPortal),
  recruitmentExam('upsc-capf','UPSC CAPF Assistant Commandant','Officer recruitment for notified central armed police forces', ['capf-assistant-commandant',...capfs], 'Recognized degree and notified eligibility conditions.', 'Written exam, physical/medical assessment, interview/personality test.', upscPortal),
  recruitmentExam('ssc-cpo','SSC CPO Sub-Inspector','Delhi Police / CAPF Sub-Inspector recruitment', ['police-sub-inspector',...capfs], 'Recognized degree and post-specific requirements as notified.', 'Written examinations, physical tests and medical examination as notified.', sscPortal),
  recruitmentExam('state-police-entry','State police recruitment','Police Constable / State Sub-Inspector', ['police-constable','police-sub-inspector'], 'State-specific school or degree qualification. Check Maharashtra Police / MPSC or your state commission.', 'Written/physical selection and training as required by the notice.', 'https://www.mahapolice.gov.in/police-recruitment/'),
  recruitmentExam('upsc-cse','UPSC Civil Services Examination (CSE)','All India & Central Civil Services (IAS, IPS, IFS, IRS and more)', ['civil-servant','ips-officer','diplomat'], 'Minimum age 21 years; General/EWS upper age 32 (+3 yrs OBC, +5 yrs SC/ST) with graduation from any recognised university in Science, Commerce, or Arts. Verify latest official UPSC notification.', '3-stage selection: Preliminary Exam (GS + CSAT MCQs), Main Exam (descriptive Essay, GS I–IV, Optional I–II, qualifying language papers), and Personality Test (Interview).', upscPortal)
];

export const SKILLS_RICH = [
  {
    id: 'computer-basics',
    icon: '⌘',
    category: 'Digital',
    title: skillList[0][0],
    desc: skillList[0][1],
    sequence: ['Learn typing & file organization', 'Practice safe email & password habits', 'Understand online safety & phishing'],
    careers: ['software', 'cyber', 'data', 'technician', 'teaching'],
    resources: [
      { id: 'res-diksha', title: 'DIKSHA Digital Learning Portal', provider: 'Ministry of Education, India', cost: 'free', url: 'https://diksha.gov.in/' },
      { id: 'res-sid', title: 'Skill India Digital Hub', provider: 'NSDC / Govt. of India', cost: 'free', url: 'https://www.skillindiadigital.gov.in/' }
    ]
  },
  {
    id: 'excel-data',
    icon: '▦',
    category: 'Analytical',
    title: skillList[1][0],
    desc: skillList[1][1],
    sequence: ['Create clean tables & basic formulas', 'Make bar/line charts from simple data', 'Explore sorting, filtering & averages'],
    careers: ['data', 'accountant', 'business', 'marketing', 'engineer', 'pharmacy'],
    resources: [
      { id: 'res-khan-math', title: 'Khan Academy — Data & Statistics', provider: 'Khan Academy', cost: 'free', url: 'https://www.khanacademy.org/math/statistics-probability' },
      { id: 'res-swayam', title: 'SWAYAM Free Online Courses', provider: 'Ministry of Education, India', cost: 'free', url: 'https://swayam.gov.in/' }
    ]
  },
  {
    id: 'communication',
    icon: '◎',
    category: 'Communication',
    title: skillList[2][0],
    desc: skillList[2][1],
    sequence: ['Practice active listening', 'Write short, clear summaries', 'Present one topic in 2 minutes'],
    careers: ['media', 'teaching', 'law', 'psychology', 'business', 'doctor', 'nurse', 'marketing', 'uiux'],
    resources: [
      { id: 'res-swayam-comm', title: 'SWAYAM Communication & Soft Skills', provider: 'Ministry of Education, India', cost: 'free', url: 'https://swayam.gov.in/' }
    ]
  },
  {
    id: 'digital-skills',
    icon: '↗',
    category: 'Digital',
    title: skillList[3][0],
    desc: skillList[3][1],
    sequence: ['Verify reliable vs unreliable websites', 'Fill sample online forms accurately', 'Build a basic web or design sample'],
    careers: ['software', 'uiux', 'designer', 'media', 'marketing', 'cyber', 'architecture', 'law'],
    resources: [
      { id: 'res-mdn', title: 'MDN Web Docs — Learn Web Development', provider: 'Mozilla', cost: 'free', url: 'https://developer.mozilla.org/en-US/docs/Learn' },
      { id: 'res-ncs', title: 'National Career Service (NCS)', provider: 'Ministry of Labour & Employment', cost: 'free', url: 'https://www.ncs.gov.in/' }
    ]
  },
  {
    id: 'career-skills',
    icon: '✦',
    category: 'Career',
    title: skillList[4][0],
    desc: skillList[4][1],
    sequence: ['List 3 strengths and 1 project you completed', 'Draft a simple 1-page resume', 'Practice answering basic interview questions'],
    careers: ['software', 'accountant', 'business', 'nurse', 'doctor', 'designer', 'technician', 'law', 'psychology', 'teaching'],
    resources: [
      { id: 'res-ncs-skills', title: 'NCS Career & Skill Guidance', provider: 'Ministry of Labour & Employment', cost: 'free', url: 'https://www.ncs.gov.in/' },
      { id: 'res-sid-career', title: 'Skill India Digital — Career Resources', provider: 'NSDC / Govt. of India', cost: 'free', url: 'https://www.skillindiadigital.gov.in/' }
    ]
  }
];

export const ALL_RESOURCES = SKILLS_RICH.flatMap((sk) =>
  sk.resources.map((r) => ({ ...r, skillId: sk.id, skillTitle: sk.title, category: sk.category, careers: sk.careers }))
).filter((r, i, arr) => arr.findIndex((x) => x.id === r.id) === i);

export const MYTHS_RICH = myths.map(([statement, isFact, explanation], i) => {
  const extras = [
    {
      sourceLabel: 'National Career Service (NCS)',
      sourceUrl: 'https://www.ncs.gov.in/',
      relatedCareers: ['designer', 'accountant', 'law', 'media']
    },
    {
      sourceLabel: 'Skill India / NCVET pathways overview',
      sourceUrl: 'https://www.skillindiadigital.gov.in/',
      relatedCareers: ['technician', 'engineer']
    },
    {
      sourceLabel: 'National Scholarship Portal (NSP)',
      sourceUrl: 'https://scholarships.gov.in/All-Scholarships',
      relatedCareers: ['software', 'nurse', 'accountant']
    },
    {
      sourceLabel: 'UGC / institutional eligibility norms',
      sourceUrl: 'https://www.ugc.gov.in/',
      relatedCareers: ['uiux', 'marketing', 'data', 'teaching']
    }
  ];
  return {
    id: 'myth-' + i,
    statement,
    isFact,
    explanation,
    ...(extras[i] || { relatedCareers: [] })
  };
});

export function getCareerById(id) {
  return careers.find((c) => c.id === id) || null;
}

export function getDomain(id) {
  return domains.find((d) => d[0] === id) || domains[0];
}

export function getStream(id) {
  return streams.find((s) => s.id === id) || streams[0];
}
