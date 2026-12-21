export const languages = [['en','English','English'], ['hi','हिन्दी','Hindi'], ['mr','मराठी','Marathi']];
export const localize = (s, lang) => s.split('|')[Math.max(0, languages.findIndex(x => x[0] === lang))] || s.split('|')[0];
export const copy = {
  tour:'Disha guide|दिशा गाइड|दिशा मार्गदर्शक', replay:'Quick tour|छोटी सैर|छोटी सफर', skip:'Skip tour|गाइड छोड़ें|मार्गदर्शन वगळा', next:'Next|आगे|पुढे', back:'Back|पीछे|मागे', start:'Let’s explore|चलो खोजें|चला शोधूया',
  preview:'Interactive preview · not saved to your profile|इंटरैक्टिव झलक · प्रोफाइल में नहीं सहेजी जाएगी|संवादात्मक झलक · प्रोफाइलमध्ये जतन होणार नाही',
  choose:'Tap a card to try it|कार्ड दबाकर देखें|कार्ड दाबून पहा',
  selected:'Selected|चुना गया|निवडले', later:'You can change the language in the app anytime. Some catalogue content may be in English.|ऐप में कभी भी भाषा बदलें। कुछ जानकारी अंग्रेज़ी में हो सकती है।|ॲपमध्ये भाषा कधीही बदला. काही माहिती इंग्रजीत असू शकते.',
  optional:'Optional · skip this choice if you prefer|वैकल्पिक · चाहें तो यह चयन छोड़ें|ऐच्छिक · हवे असल्यास निवड वगळा',
  grade:'Class|कक्षा|इयत्ता', current:'Current preference|वर्तमान पसंद|सध्याची निवड', gradeSkip:'Continue without changing|बिना बदले आगे बढ़ें|न बदलता पुढे जा',
  question:'Which activity sounds fun to you?|आपको कौन सी गतिविधि मज़ेदार लगती है?|तुम्हाला कोणती कृती आवडेल?',
  response:'Try exploring:|इसे खोजकर देखें:|हे शोधून पहा:',
  caveat:'Suggestions are starting points, never a decision about your future. Skill practice scores are separate.|सुझाव बस शुरुआत हैं, आपके भविष्य का फैसला नहीं। कौशल के अंक अलग हैं।|सूचना ही सुरुवात आहे, तुमच्या भविष्याचा निर्णय नाही. कौशल्याचे गुण वेगळे आहेत.',
  searchPlaceholder:'Try searching a sample career|उदाहरण करियर खोजें|उदाहरण करिअर शोधा', searchLabel:'Sample career search|उदाहरण करियर खोज|उदाहरण करिअर शोध', noResults:'No sample matches. The real search has many more records.|कोई उदाहरण नहीं मिला। असली खोज में अधिक जानकारी है।|उदाहरण सापडले नाही. खऱ्या शोधात अधिक माहिती आहे.',
  searchHint:'Preview searches just these examples. In Disha, search careers, courses, exams, scholarships, colleges and skills.|यहाँ सिर्फ उदाहरण खोजें। दिशा में करियर, कोर्स, परीक्षा, छात्रवृत्ति, कॉलेज और कौशल खोजें।|इथे फक्त उदाहरणे शोधा. दिशामध्ये करिअर, अभ्यासक्रम, परीक्षा, शिष्यवृत्ती, महाविद्यालये आणि कौशल्ये शोधा.',
  save:'Save sample|उदाहरण सहेजें|उदाहरण जतन करा', saved:'Saved in preview!|झलक में सहेजा गया!|झलकेत जतन केले!', plan:'My journey · 30-day planner|मेरी यात्रा · 30 दिन की योजना|माझा प्रवास · ३० दिवसांचा आराखडा', task:'Explore one new career|एक नया करियर खोजें|एक नवीन करिअर शोधा',
  video:'Watch a short introduction|छोटा परिचय देखें|छोटी ओळख पहा', videoError:'This video is unavailable. You can still continue the tour.|वीडियो उपलब्ध नहीं है। गाइड जारी रखें।|व्हिडिओ उपलब्ध नाही. मार्गदर्शन पुढे सुरू ठेवा.',
  home:'Go to homepage|होमपेज पर जाएँ|मुख्यपृष्ठावर जा',
  roadmap:'Subjects · education · skills · earning estimates|विषय · शिक्षा · कौशल · आय का अनुमान|विषय · शिक्षण · कौशल्ये · उत्पन्नाचा अंदाज',
  demo:'Example career|उदाहरण करियर|उदाहरण करिअर',
  finance:'Check eligibility and award details on official portals. Estimate fees in the calculator.|पात्रता और राशि आधिकारिक पोर्टल पर जाँचें। कैलकुलेटर से फीस का अनुमान लें।|पात्रता व रक्कम अधिकृत पोर्टलवर तपासा. शुल्क गणक वापरा.',
  skills:'Find beginner-friendly skills and learning resources.|शुरुआती कौशल और सीखने के साधन खोजें।|सुरुवातीची कौशल्ये व शिकण्याची साधने शोधा.',
  progress:'Tour progress|गाइड की प्रगति|मार्गदर्शनाची प्रगती',
};
export const screens = [
 ['Your future has more possibilities than you think.|आपके भविष्य में आपकी सोच से भी ज़्यादा संभावनाएँ हैं।|तुमच्या भविष्यामध्ये तुम्हाला वाटते त्यापेक्षा जास्त संधी आहेत.','Discover careers, explore opportunities and find your own path. No pressure. No rush. Just start exploring.|करियर और अवसर खोजें, अपना रास्ता चुनें। कोई दबाव नहीं, कोई जल्दबाज़ी नहीं।|करिअर आणि संधी शोधा, स्वतःचा मार्ग निवडा. ना दबाव, ना घाई.'],
 ['What language would you like to explore in?|आप किस भाषा में खोजना चाहेंगे?|तुम्हाला कोणत्या भाषेत शोधायचे आहे?','Make Disha feel like yours.|दिशा को अपना बनाएँ।|दिशा तुमच्या भाषेत वापरा.'],
 ['Which class are you in?|आप किस कक्षा में हैं?|तुम्ही कोणत्या इयत्तेत आहात?','Your choice helps Disha show relevant guidance. Every career remains open to explore.|इससे दिशा को उपयोगी मार्गदर्शन दिखाने में मदद मिलेगी। सभी करियर खुले रहेंगे।|यामुळे दिशा योग्य मार्गदर्शन दाखवू शकेल. सर्व करिअर खुले राहतील.'],
 ["First, discover what’s out there.|पहले जानें कि क्या-क्या संभव है।|आधी कोणत्या संधी आहेत ते शोधा.",'Explore career families and individual professions. Tap an example to see what a career profile offers.|करियर के क्षेत्र और अलग-अलग पेशे खोजें। उदाहरण दबाकर प्रोफाइल की झलक देखें।|करिअर क्षेत्रे आणि वेगवेगळे व्यवसाय शोधा. उदाहरणावर दाबून प्रोफाइलची झलक पहा.'],
 ["Not sure where to start? That’s okay.|कहाँ से शुरू करें, समझ नहीं आ रहा? कोई बात नहीं।|कुठून सुरू करावे कळत नाही? हरकत नाही.",'Disha’s assessment explores interests and basic skills. Recommendations can suggest careers, courses, exams, skills and more using your preferences.|दिशा का आकलन रुचि और बुनियादी कौशल समझती है। आपकी पसंद से करियर, कोर्स, परीक्षा और कौशल के सुझाव मिलते हैं।|दिशाची चाचणी आवडी व मूलभूत कौशल्ये जाणून घेते. तुमच्या पसंतीनुसार करिअर, अभ्यासक्रम, परीक्षा व कौशल्यांच्या सूचना मिळतात.'],
 ['Looking for something specific? Just search.|कुछ खास ढूँढ रहे हैं? खोजें।|काही विशिष्ट शोधत आहात? शोधा.','Discover information beyond the homepage, find financial support and learn new skills.|होमपेज से आगे जानकारी खोजें, आर्थिक मदद पाएँ और नए कौशल सीखें।|मुख्यपृष्ठापलीकडे माहिती शोधा, आर्थिक मदत व नवीन कौशल्ये जाणून घ्या.'],
 ['Turn your ideas into your next steps.|अपने विचारों को अगले कदमों में बदलें।|तुमच्या कल्पनांना पुढील पावलांत बदला.','Save careers and follow your plan. There’s more to discover at your own pace.|करियर सहेजें और अपनी योजना पर आगे बढ़ें। अपनी गति से और जानें।|करिअर जतन करा आणि योजना पूर्ण करा. तुमच्या गतीने आणखी शोधा.'],
 ["Your path doesn’t have to be figured out today.|आज ही अपना पूरा रास्ता तय करना ज़रूरी नहीं है।|आजच तुमचा संपूर्ण मार्ग ठरवण्याची गरज नाही.",'Explore what interests you. Take your next step whenever you’re ready.|जो पसंद हो उसे खोजें। जब तैयार हों, अगला कदम लें।|जे आवडते ते शोधा. तयार झाल्यावर पुढचे पाऊल टाका.']
];
export const examples = [
 ['⌘','Technology|टेक्नोलॉजी|तंत्रज्ञान','Software developer|सॉफ्टवेयर डेवलपर|सॉफ्टवेअर डेव्हलपर','Build apps and solve problems.|ऐप बनाएँ और समस्याएँ हल करें।|ॲप तयार करा व समस्या सोडवा.','blue'],
 ['✚','Healthcare|स्वास्थ्य सेवा|आरोग्यसेवा','Physiotherapist|फिजियोथेरेपिस्ट|फिजिओथेरपिस्ट','Help people regain movement.|लोगों को फिर से चलने-फिरने में मदद करें।|लोकांना हालचाल सुधारण्यास मदत करा.','teal'],
 ['✳','Design|डिज़ाइन|डिझाइन','Graphic designer|ग्राफिक डिज़ाइनर|ग्राफिक डिझायनर','Communicate ideas visually.|चित्रों से विचार व्यक्त करें।|दृश्यातून कल्पना व्यक्त करा.','orange'],
 ['₹','Business & finance|व्यवसाय और वित्त|व्यवसाय आणि वित्त','Accountant|अकाउंटेंट|लेखापाल','Make sense of financial records.|वित्तीय रिकॉर्ड समझें।|आर्थिक नोंदी समजून घ्या.','gold'],
 ['⚖','Law & public service|कानून और जनसेवा|कायदा आणि लोकसेवा','Lawyer|वकील|वकील','Understand laws and advise people.|कानून समझें और सलाह दें।|कायदे समजून सल्ला द्या.','purple'],
 ['❋','Science & environment|विज्ञान और पर्यावरण|विज्ञान आणि पर्यावरण','Environmental scientist|पर्यावरण वैज्ञानिक|पर्यावरण शास्त्रज्ञ','Study and protect the environment.|पर्यावरण का अध्ययन और संरक्षण करें।|पर्यावरणाचा अभ्यास व संरक्षण करा.','lime']
];
export const activities = [
 ['✳','Creating a poster|पोस्टर बनाना|पोस्टर तयार करणे',2],
 ['⌘','Solving a puzzle|पहेली हल करना|कोडे सोडवणे',0],
 ['✚','Helping someone|किसी की मदद करना|एखाद्याला मदत करणे',1],
 ['❋','Exploring nature|प्रकृति को समझना|निसर्गाचा शोध घेणे',5]
];
export const extras = [['?','Myth or fact?|सच या मिथक?|सत्य की गैरसमज?','Challenge common assumptions.|आम धारणाएँ परखें।|सामान्य समज तपासा.'],['↗','Entrance guide|प्रवेश गाइड|प्रवेश मार्गदर्शक','Explore exams and requirements.|परीक्षा और आवश्यकताएँ जानें।|परीक्षा आणि अटी शोधा.'],['◉','Career Pulse|करियर पल्स|करिअर पल्स','Follow industry news.|क्षेत्र की खबरें देखें।|क्षेत्रातील बातम्या पहा.']];
export const finalActions = [['explore','↗','Explore careers|करियर खोजें|करिअर शोधा'],['quiz','✧','Take the assessment|आकलन दें|चाचणी द्या'],['search','⌕','Search anything|कुछ भी खोजें|काहीही शोधा']];
