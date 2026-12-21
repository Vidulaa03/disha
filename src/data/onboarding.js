// Central trilingual content configuration for Disha's first-time onboarding & guided tour.
// Every described feature corresponds strictly to real, working functionality in Disha.
// Localised string format: "English|Hindi|Marathi" (compatible with src/data.js tr()).

export const ONBOARDING_STORAGE_KEY = 'disha-onboarding-v1';

export const ONBOARDING_STEPS = [
  { id: 'welcome', accent: 'violet', label: 'Welcome|स्वागत है|स्वागत आहे' },
  { id: 'language', accent: 'cobalt', label: 'Language|भाषा|भाषा' },
  { id: 'grade', accent: 'marigold', label: 'Class|कक्षा|इयत्ता' },
  { id: 'careers', accent: 'violet', label: 'Careers|करियर|करिअर' },
  { id: 'assessment', accent: 'orange', label: 'Assessment|आकलन|चाचणी' },
  { id: 'recommend', accent: 'lime', label: 'Matches|सुझाव|सूचना' },
  { id: 'search', accent: 'cobalt', label: 'Search|खोज|शोध' },
  { id: 'funding', accent: 'teal', label: 'Funding|आर्थिक मदद|आर्थिक मदत' },
  { id: 'skills', accent: 'sky', label: 'Skills|कौशल|कौशल्ये' },
  { id: 'shortlist', accent: 'coral', label: 'Shortlist|पसंदीदा|निवड' },
  { id: 'journey', accent: 'marigold', label: 'My journey|मेरी यात्रा|माझा प्रवास' },
  { id: 'more', accent: 'ink', label: 'More tools|और टूल|इतर साधने' },
  { id: 'done', accent: 'lime', label: 'Start|शुरू करें|सुरू करा' }
];

export const LANGUAGE_OPTIONS = [
  { code: 'en', native: 'English', sub: 'Explore in English' },
  { code: 'hi', native: 'हिन्दी', sub: 'हिन्दी में खोजें' },
  { code: 'mr', native: 'मराठी', sub: 'मराठीत शोधा' }
];

export const GRADE_OPTIONS = [
  { value: '7', label: 'Class 7|कक्षा 7|इयत्ता 7', hint: 'Curiosity & discovery|जिज्ञासा और खोज|जिज्ञासा व शोध' },
  { value: '8', label: 'Class 8|कक्षा 8|इयत्ता 8', hint: 'Try new interests|नई रुचियाँ आज़माएँ|नवीन आवडी पहा' },
  { value: '9', label: 'Class 9|कक्षा 9|इयत्ता 9', hint: 'Subject connections|विषय और रास्ते|विषय व मार्ग' },
  { value: '10', label: 'Class 10|कक्षा 10|इयत्ता 10', hint: 'After-10th pathways|10वीं के बाद के रास्ते|दहावीनंतरचे मार्ग' },
  { value: '11', label: 'Class 11|कक्षा 11|इयत्ता 11', hint: 'Courses & exams|कोर्स और परीक्षाएँ|अभ्यासक्रम व परीक्षा' },
  { value: '12', label: 'Class 12|कक्षा 12|इयत्ता 12', hint: 'Planning & funding|योजना और छात्रवृत्ति|नियोजन व शिष्यवृत्ती' }
];

export const SAMPLE_CAREER_IDS = ['computational-biologist', 'uiux', 'climate-risk'];

export const MORE_FEATURES = [
  {
    id: 'myth',
    route: 'myth',
    color: 'coral',
    title: 'Myth or fact?|सच या मिथक?|सत्य की समज?',
    desc: 'Test common assumptions about streams, ITI, scholarships, and career switches.|स्ट्रीम, ITI और छात्रवृत्ति से जुड़े सामान्य मिथक परखें।|शाखा, ITI व शिष्यवृत्तीविषयी सामान्य समज तपासा.'
  },
  {
    id: 'exams',
    route: 'exams',
    color: 'cobalt',
    title: 'Entrance guide|प्रवेश गाइड|प्रवेश मार्गदर्शक',
    desc: 'Review JEE Main, MHT-CET, NEET-UG, CA Foundation, portfolio, and ITI/Diploma routes.|JEE Main, MHT-CET, NEET-UG और अन्य प्रवेश मार्ग देखें।|JEE Main, MHT-CET, NEET-UG व इतर प्रवेश मार्ग पहा.'
  },
  {
    id: 'news',
    route: 'news',
    color: 'ink',
    title: 'Career Pulse|करियर पल्स|करिअर पल्स',
    desc: 'Read live updates across 10 career sectors — technology, health, design, climate, and more.|10 करियर क्षेत्रों की ताज़ा खबरें पढ़ें।|10 करिअर क्षेत्रांतील ताज्या बातम्या वाचा.'
  }
];

export const ONBOARDING_COPY = {
  skip: 'Skip tour|टूर छोड़ें|टूर वगळा',
  back: 'Back|पीछे|मागे',
  next: 'Next|आगे|पुढे',
  startExploring: "Let's explore|चलिए खोजें|चला शोध घेऊया",
  welcomeTitle: 'Your future has more possibilities than you think.|आपके भविष्य में आपकी सोच से कहीं ज़्यादा रास्ते हैं।|तुमच्या भविष्यात तुमच्या विचारांपेक्षा जास्त संधी आहेत.',
  welcomeBody: 'Discover careers, explore opportunities and find your own path. No pressure. No rush. Just start exploring.|करियर खोजें, अवसर जानें और अपना रास्ता चुनें। कोई दबाव नहीं, कोई जल्दी नहीं — बस शुरुआत करें।|करिअर शोधा, संधी जाणून घ्या आणि तुमचा मार्ग निवडा. कोणतेही दडपण नाही, घाई नाही.',
  langTitle: 'What language would you like to explore in?|आप किस भाषा में खोजना चाहते हैं?|तुम्हाला कोणत्या भाषेत शोधायचे आहे?',
  langNote: 'You can change this anytime from the top bar.|आप इसे कभी भी ऊपर के मेनू से बदल सकते हैं।|तुम्ही हे वरच्या बारमधून कधीही बदलू शकता.',
  gradeTitle: 'Which class are you in?|आप किस कक्षा में हैं?|तुम्ही कोणत्या इयत्तेत आहात?',
  gradeNote: "We'll use this to make your experience more relevant. You can change it anytime. All careers stay open to explore.|हम इसका उपयोग सुझावों को अधिक उपयोगी बनाने में करेंगे। आप इसे कभी भी बदल सकते हैं।|यामुळे अनुभव अधिक उपयुक्त होईल. तुम्ही हे कधीही बदलू शकता. सर्व करिअर खुले आहेत.",
  careersTitle: "First, discover what's out there.|पहले जानें कि कौन-से रास्ते मौजूद हैं।|प्रथम कोणते मार्ग आहेत ते शोधा.",
  careersBody: 'Explore 262 specific careers across 15 families — from familiar roles to emerging paths you may never have heard of. Tap a sample card below.|15 श्रेणियों में 262 विशिष्ट करियर खोजें। नीचे एक उदाहरण कार्ड दबाकर देखें।|15 प्रकारांमध्ये 262 विशिष्ट करिअर शोधा. खालील नमुना कार्ड दाबून पहा.',
  assessTitle: "Not sure where to start? That's okay.|कहाँ से शुरू करें, यह तय नहीं? कोई बात नहीं।|कुठून सुरुवात करायची ते कळत नाही? काही हरकत नाही.",
  assessBody: 'Answer 20 short questions about your interests and practice skills to discover paths that might suit you. It gives suggestions — not a fixed label.|अपनी रुचि पर 20 छोटे प्रश्नों के उत्तर दें। यह सिर्फ सुझाव देता है, कोई पक्का निर्णय नहीं।|तुमच्या आवडींवर 20 लहान प्रश्नांची उत्तरे द्या. ही फक्त सूचना देते, अंतिम निर्णय नाही.',
  recommendTitle: 'Find opportunities that match your interests.|अपनी रुचि से मिलते अवसर खोजें।|तुमच्या आवडींशी जुळणाऱ्या संधी शोधा.',
  recommendBody: 'Disha uses your chosen subjects, class, learning style, assessment answers, and saves to suggest careers, courses, exams, scholarships, skills, and free resources. Nothing is locked away.|दिशा आपके विषय, कक्षा और पसंद के आधार पर करियर, कोर्स, परीक्षा, छात्रवृत्ति और कौशल सुझाती है।|दिशा तुमचे विषय, इयत्ता आणि आवडींवरून करिअर, अभ्यासक्रम, परीक्षा, शिष्यवृत्ती व कौशल्ये सुचवते.',
  searchTitle: 'Looking for something specific? Just search.|कुछ खास खोज रहे हैं? बस सर्च करें।|काही खास शोधायचे आहे का? फक्त शोधा.',
  searchBody: 'Search careers, courses, scholarships, entrance exams, skills, and live external sources — including natural questions like the example below.|करियर, कोर्स, छात्रवृत्ति, परीक्षा, कौशल और लाइव वेब स्रोत खोजें।|करिअर, अभ्यासक्रम, शिष्यवृत्ती, परीक्षा, कौशल्ये आणि थेट बाह्य स्रोत शोधा.',
  searchDemoQuery: 'Careers combining mathematics and creativity',
  fundingTitle: "Big dreams shouldn't stop because of money.|पैसे की वजह से बड़े सपने न रुकें।|पैशामुळे मोठी स्वप्ने थांबू नयेत.",
  fundingBody: 'Explore government and technical scholarships, estimate yearly costs with the Fee Calculator, and always verify current eligibility and deadlines on official portals.|छात्रवृत्ति और फीस कैलकुलेटर देखें। आवेदन से पहले हमेशा आधिकारिक पोर्टल पर पात्रता व तिथियाँ जाँचें।|शिष्यवृत्ती व शुल्क गणक पहा. अर्जापूर्वी नेहमी अधिकृत पोर्टलवर पात्रता व तारखा तपासा.',
  skillsTitle: 'Start building skills, one step at a time.|एक-एक कदम करके कौशल बढ़ाएँ।|टप्प्याटप्प्याने कौशल्ये विकसित करा.',
  skillsBody: 'Explore 5 skill tracks with step-by-step sequences and free public learning resources connected to real careers.|5 कौशल श्रेणियाँ और वास्तविक करियर से जुड़े मुफ्त सीखने के संसाधन देखें।|5 कौशल्य विभाग आणि करिअरशी जोडलेली मोफत साधने पहा.',
  shortlistTitle: 'Found something interesting? Keep it.|कुछ अच्छा लगा? उसे सहेज लें।|काही आवडले का? ते जतन करा.',
  shortlistBody: 'Tap the heart on any career, course, scholarship, exam, or skill to keep it in your Shortlist. Guest saves are stored on this device only.|किसी भी करियर, कोर्स, छात्रवृत्ति या परीक्षा पर दिल दबाकर सहेजें। अतिथि सूची सिर्फ इस डिवाइस पर रहती है।|कोणत्याही करिअर, अभ्यासक्रम किंवा शिष्यवृत्तीवरील हृदय दाबून जतन करा. ही यादी फक्त या उपकरणावर राहते.',
  journeyTitle: 'Turn your ideas into your next steps.|अपने विचारों को अगले कदमों में बदलें।|तुमच्या कल्पनांचे पुढील पावलांत रूपांतर करा.',
  journeyBody: 'Track personal goals, check off your 30-day starter checklist (15 tasks), follow 7-step career roadmaps, and print or save your plan as a PDF.|अपने लक्ष्य, 30-दिन के 15 कार्य और 7-कदम के रोडमैप ट्रैक करें, और योजना PDF में प्रिंट करें।|तुमची उद्दिष्टे, 30 दिवसांची 15 कामे व 7-टप्प्यांचे मार्ग ट्रॅक करा आणि योजना PDF म्हणून जतन करा.',
  moreTitle: 'And a few more ways to explore.|खोजने के कुछ और तरीके।|शोध घेण्याचे आणखी काही मार्ग.',
  moreBody: 'Everything below is live in Disha whenever you feel curious.|नीचे दी गई सभी सुविधाएँ दिशा में अभी उपलब्ध हैं।|खालील सर्व सुविधा दिशा मध्ये उपलब्ध आहेत.',
  doneTitle: "Your path doesn't have to be figured out today.|आज ही सब कुछ तय होना ज़रूरी नहीं है।|आजच सर्व काही ठरलेले असणे आवश्यक नाही.",
  doneBody: "Explore what interests you, discover new possibilities and take your next step whenever you're ready.|अपनी रुचि के अनुसार खोजें और जब तैयार हों तब अगला कदम उठाएँ।|आवडीनुसार शोधा आणि तयार झाल्यावर पुढचे पाऊल उचला.",
  goExplore: 'Explore careers|करियर खोजें|करिअर शोधा',
  goAssessment: 'Take the assessment|आकलन दें|चाचणी द्या',
  goSearch: 'Search anything|कुछ भी खोजें|काहीही शोधा',
  goHome: 'Go to homepage|होम पेज पर जाएँ|मुख्यपृष्ठावर जा'
};

export function loadOnboardingState() {
  try {
    const raw = localStorage.getItem(ONBOARDING_STORAGE_KEY);
    if (!raw) return { status: 'pending', step: 0 };
    const parsed = JSON.parse(raw);
    if (['pending', 'completed', 'skipped'].includes(parsed?.status)) {
      return {
        status: parsed.status,
        step: Math.max(0, Math.min(ONBOARDING_STEPS.length - 1, Number(parsed.step) || 0))
      };
    }
  } catch {}
  return { status: 'pending', step: 0 };
}
