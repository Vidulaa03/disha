import {careers,streams,scholarships,skillList,tr,domains} from './data.js';
import {scoreInterests} from './logic.js';
export const subjects=[
 ['math','Maths|गणित|गणित'],['computer','Computers|कंप्यूटर|संगणक'],['biology','Biology|जीवविज्ञान|जीवशास्त्र'],['physics','Physics|भौतिकी|भौतिकशास्त्र'],['business','Business & economics|व्यवसाय और अर्थशास्त्र|व्यवसाय व अर्थशास्त्र'],['art','Art & design|कला और डिज़ाइन|कला व डिझाइन'],['language','Languages|भाषाएँ|भाषा'],['society','Social studies|सामाजिक अध्ययन|समाजशास्त्र'],['workshop','Practical work|व्यावहारिक कार्य|प्रात्यक्षिक काम']
];
export const modes=[['any','Not sure yet|अभी तय नहीं|अजून ठरवले नाही'],['hands','Hands-on activities|व्यावहारिक गतिविधियाँ|प्रात्यक्षिक उपक्रम'],['ideas','Reading & ideas|पढ़ना और विचार|वाचन व विचार'],['people','Working with people|लोगों के साथ काम|लोकांसोबत काम'],['digital','Digital projects|डिजिटल प्रोजेक्ट|डिजिटल प्रकल्प']];
const alignment={
 tech:[['math','computer'],['digital','ideas']], finance:[['math','business'],['ideas','people']], creative:[['art','language','computer'],['digital','hands']], health:[['biology','physics'],['people','hands']], practical:[['physics','math','workshop'],['hands']], social:[['language','society'],['people','ideas']]
};
const careerAlignment={
 software:[['computer','math'],['digital','ideas']],data:[['math','computer','business'],['digital','ideas']],
 cyber:[['computer','math'],['digital','hands']],accountant:[['math','business'],['ideas']],business:[['business','math','society'],['people','ideas']],marketing:[['business','language','art'],['digital','people']],
 designer:[['art','language'],['hands','digital']],uiux:[['art','computer','society'],['digital','people']],media:[['language','art','society'],['digital','people']],
 nurse:[['biology','society'],['people','hands']],doctor:[['biology','physics'],['people','ideas']],pharmacy:[['biology','physics','math'],['ideas','hands']],
 technician:[['workshop','physics'],['hands']],engineer:[['math','physics','workshop'],['hands','ideas']],architecture:[['art','math','physics'],['hands','digital']],
 law:[['language','society'],['ideas','people']],psychology:[['society','biology','language'],['people','ideas']],teaching:[['language','society'],['people','ideas']]
};
export function profileMatches(answers,completed,selected=[],mode='any'){
 const scores=Object.fromEntries(scoreInterests(answers));
 return careers.map(c=>{
  const [subs,styles]=careerAlignment[c.id]??alignment[c.domain]??[[],[]];
  const overlap=selected.filter(s=>subs.includes(s));
  const interest=completed?(scores[c.domain]||0):null;
  const styleMatch=mode!=='any'&&styles.includes(mode);
  const score=(interest??0)*4+overlap.length*3+(styleMatch?2:0);
  return {...c,score,interest,overlap,styleMatch};
 }).filter(c=>c.score>0).sort((a,b)=>b.score-a.score);
}
export const projects={
 software:['Build a simple personal webpage.|एक सरल निजी वेबपेज बनाएँ।|एक साधे वैयक्तिक वेबपेज तयार करा.','Learn HTML, CSS and basic JavaScript.|HTML, CSS और JavaScript सीखें।|HTML, CSS आणि JavaScript शिका.'],
 data:['Make a spreadsheet of class survey results.|कक्षा सर्वेक्षण का स्प्रेडशीट बनाएँ।|वर्ग सर्वेक्षणाचा स्प्रेडशीट तयार करा.','Practise charts and basic SQL.|चार्ट और SQL का अभ्यास करें।|चार्ट व SQL चा सराव करा.'],
 accountant:['Track a pretend monthly budget.|एक काल्पनिक मासिक बजट बनाएँ।|एक काल्पनिक मासिक अंदाजपत्रक करा.','Learn spreadsheet formulas and bookkeeping.|स्प्रेडशीट फ़ॉर्मूले और लेखांकन सीखें।|स्प्रेडशीट सूत्रे व लेखांकन शिका.'],
 business:['Plan a small school event on a budget.|बजट में छोटा स्कूल कार्यक्रम प्लान करें।|अंदाजपत्रकात छोटा शालेय कार्यक्रम आखा.','Interview a local business owner with a trusted adult.|विश्वसनीय वयस्क के साथ स्थानीय व्यवसायी से बात करें।|विश्वसनीय प्रौढासोबत स्थानिक व्यावसायिकाशी बोला.'],
 nurse:['Learn about hygiene and patient communication.|स्वच्छता और रोगी संवाद के बारे में सीखें।|स्वच्छता व रुग्ण संवाद यांविषयी शिका.','Ask a teacher about supervised health-related learning.|शिक्षक से स्वास्थ्य से जुड़े मार्गदर्शित अध्ययन के बारे में पूछें।|शिक्षकांना मार्गदर्शित आरोग्य अभ्यासाबद्दल विचारा.'],
 doctor:['Explore a biology chapter and make a concept map.|जीवविज्ञान का अध्याय पढ़कर मानचित्र बनाएँ।|जीवशास्त्राचा अध्याय वाचून संकल्पना नकाशा करा.','Discuss science subject requirements with a teacher.|शिक्षक से विज्ञान विषय की शर्तों पर बात करें।|शिक्षकांशी विज्ञान विषयांच्या अटींवर चर्चा करा.'],
 designer:['Redesign a school poster and keep both versions.|स्कूल पोस्टर का नया डिज़ाइन बनाकर दोनों रखें।|शालेय पोस्टरचे नवे डिझाइन करा व दोन्ही जतन करा.','Start a small portfolio of three designs.|तीन डिज़ाइनों का पोर्टफोलियो बनाएँ।|तीन डिझाइनचा पोर्टफोलिओ सुरू करा.'],
 media:['Write a short article about a school activity.|स्कूल गतिविधि पर छोटा लेख लिखें।|शालेय उपक्रमावर छोटा लेख लिहा.','Practise editing and responsible fact-checking.|एडिटिंग और जिम्मेदार तथ्य जाँच का अभ्यास करें।|संपादन व जबाबदार तथ्य तपासणीचा सराव करा.'],
 technician:['Draw a labelled diagram of a common tool.|सामान्य उपकरण का नामांकित चित्र बनाएँ।|सामान्य साधनाचे नामांकित चित्र काढा.','Visit a training workshop with a teacher; learn safety first.|शिक्षक के साथ प्रशिक्षण केंद्र जाएँ; सुरक्षा पहले सीखें।|शिक्षकांसोबत प्रशिक्षण केंद्र पहा; प्रथम सुरक्षा शिका.'],
 engineer:['Build a paper bridge and compare its strength.|कागज़ का पुल बनाएँ और मजबूती की तुलना करें।|कागदाचा पूल तयार करून ताकद तुलना करा.','Practise measurement and technical drawing.|माप और तकनीकी चित्र का अभ्यास करें।|मोजमाप व तांत्रिक रेखाटनाचा सराव करा.'],
 law:['Read a simple civics topic and explain both sides of an issue.|नागरिकशास्त्र पढ़ें और मुद्दे के दोनों पक्ष समझाएँ।|नागरिकशास्त्र वाचा व मुद्द्याच्या दोन्ही बाजू समजावून सांगा.','Practise debating with evidence and respect.|तथ्यों और सम्मान के साथ बहस का अभ्यास करें।|पुरावे व आदराने वादविवादाचा सराव करा.'],
 psychology:['Keep a journal of communication and listening skills.|संचार और सुनने के कौशल की डायरी रखें।|संवाद व ऐकण्याच्या कौशल्यांची नोंद ठेवा.','Explore community volunteering with adult guidance.|वयस्क के मार्गदर्शन में सामुदायिक सेवा खोजें।|प्रौढांच्या मार्गदर्शनाखाली समुदायसेवा शोधा.'],
 cyber:['Create strong sample passwords and learn about phishing.|मजबूत उदाहरण पासवर्ड बनाएँ और फ़िशिंग समझें।|मजबूत नमुना पासवर्ड तयार करा व फिशिंग समजा.','Practise on a legal beginner cybersecurity lab.|कानूनी शुरुआती साइबर सुरक्षा लैब में अभ्यास करें।|कायदेशीर प्रारंभिक सायबर सुरक्षा लॅबमध्ये सराव करा.'],
 uiux:['Sketch three screens for a useful student app.|छात्र ऐप की तीन स्क्रीन बनाएँ।|विद्यार्थी ॲपची तीन स्क्रीन रेखाटा.','Test a paper prototype with classmates.|सहपाठियों के साथ कागज़ी प्रोटोटाइप जाँचें।|वर्गमित्रांसोबत कागदी नमुना तपासा.'],
 pharmacy:['Explore how medicines are labelled and stored safely with a teacher.|शिक्षक के साथ दवाइयों के लेबल और सुरक्षित भंडारण को समझें।|शिक्षकांसोबत औषधांचे लेबल व सुरक्षित साठवण समजा.','Study chemistry and biology fundamentals.|रसायन और जीवविज्ञान की मूल बातें पढ़ें।|रसायनशास्त्र व जीवशास्त्राची मूलतत्त्वे शिका.'],
 teaching:['Explain a favourite topic to a friend.|मित्र को पसंदीदा विषय समझाएँ।|मित्राला आवडता विषय समजावून सांगा.','Make a short lesson plan and collect feedback.|छोटी पाठ योजना बनाएँ और प्रतिक्रिया लें।|छोटी पाठयोजना करा व अभिप्राय घ्या.'],
 marketing:['Plan a responsible poster campaign for a school event.|स्कूल कार्यक्रम के लिए जिम्मेदार प्रचार पोस्टर बनाएँ।|शालेय कार्यक्रमासाठी जबाबदार प्रचार पोस्टर करा.','Compare audience needs and messaging.|दर्शकों की ज़रूरत और संदेश की तुलना करें।|प्रेक्षकांच्या गरजा व संदेश तुलना करा.'],
 architecture:['Sketch the layout of a classroom or home.|कक्षा या घर का नक्शा बनाएँ।|वर्ग किंवा घराचा आराखडा काढा.','Learn scale, measurement and spatial drawing.|स्केल, माप और स्थानिक चित्रण सीखें।|प्रमाण, मोजमाप व अवकाशीय रेखाटन शिका.']
};
export function roadmapSteps(c){
 const tasks=projects[c.id]||['Explore an introductory lesson.|एक परिचयात्मक पाठ देखें।|एक परिचयात्मक धडा पहा.','Discuss the path with a teacher.|शिक्षक से रास्ते पर चर्चा करें।|शिक्षकांशी मार्गाबद्दल बोला.'];
 return [
 {label:'Try it today|आज आज़माएँ|आज आजमावा',text:tasks[0],time:'Today|आज|आज'},
 {label:'Build a foundation|नींव बनाएँ|पाया तयार करा',text:tasks[1],time:'This month|इस महीने|या महिन्यात'},
 {label:'Choose your pathway|अपना रास्ता चुनें|तुमचा मार्ग निवडा',text:c.streams.map(id=>streams.find(s=>s.id===id).name).reduce((a,b)=>a?a.map((v,i)=>v+' / '+b.split('|')[i]):b.split('|'),null).join('|'),time:'After Class 10|10वीं के बाद|दहावीनंतर'},
 {label:'Explore courses|कोर्स खोजें|अभ्यासक्रम शोधा',text:c.course,time:'Before applying|आवेदन से पहले|अर्जापूर्वी'},
 {label:'Check admission|प्रवेश देखें|प्रवेश तपासा',text:c.entry,time:'Before applying|आवेदन से पहले|अर्जापूर्वी'},
 {label:'Build job-ready skills|नौकरी के कौशल विकसित करें|नोकरीसाठी कौशल्ये विकसित करा',text:c.skills,time:'During studies|पढ़ाई के दौरान|शिक्षणादरम्यान'},
 {label:'Explore first jobs|पहली नौकरी के विकल्प|पहिल्या नोकरीचे पर्याय',text:c.job,time:'After training|प्रशिक्षण के बाद|प्रशिक्षणानंतर'}
 ];
}
export const newsFields=[
 ['tech','Technology|टेक्नोलॉजी|तंत्रज्ञान','technology innovation India'],
 ['science','Science & health|विज्ञान और स्वास्थ्य|विज्ञान व आरोग्य','science research health education India'],
 ['business','Business & finance|व्यवसाय और वित्त|व्यवसाय व वित्त','business economy financial literacy India'],
 ['design','Design & media|डिज़ाइन और मीडिया|डिझाइन व माध्यमे','design creative industries media India'],
 ['education','Education & careers|शिक्षा और करियर|शिक्षण व करिअर','education scholarships entrance examinations India'],
 ['technical','Engineering & skills|इंजीनियरिंग और कौशल|अभियांत्रिकी व कौशल्ये','engineering skills vocational training India']
];
const examRows=[['JEE Main','Engineering|इंजीनियरिंग|अभियांत्रिकी','exams'],['NEET-UG','Medical|चिकित्सा|वैद्यकीय','exams'],['MHT-CET','Maharashtra courses|महाराष्ट्र कोर्स|महाराष्ट्र अभ्यासक्रम','exams'],['CA Foundation','Accountancy|लेखांकन|लेखांकन','exams'],['ITI / Diploma','Technical admission|तकनीकी प्रवेश|तांत्रिक प्रवेश','exams']];
export function buildSearchIndex(){
 return [
 ...careers.map(c=>({id:c.id,type:'career',title:c.name,desc:c.desc,terms:[c.course,c.skills,c.entry,c.job,domains.find(d=>d[0]===c.domain)?.[1]].join(' '),target:'detail'})),
 ...streams.map(s=>({id:s.id,type:'pathway',title:s.name,desc:s.desc,terms:s.desc,target:'explore'})),
 ...scholarships.map(([name,id,desc,url],i)=>({id:'sch-'+i,type:'scholarship',title:name,desc,terms:desc+' funding fee scholarship '+id,target:'funding'})),
 ...examRows.map(([title,desc,target],i)=>({id:'ex-'+i,type:'exam',title,desc,terms:desc+' exam admission entrance',target})),
 ...skillList.map(([title,desc],i)=>({id:'skill-'+i,type:'skill',title,desc,terms:desc,target:'skills'})),
 ...newsFields.map(([id,title,terms])=>({id:'news-'+id,type:'news',title,desc:'Latest field news|क्षेत्र की ताज़ा खबरें|क्षेत्रातील ताज्या बातम्या',terms:terms+' news updates',target:'news',field:id})),
 {id:'assessment',type:'tool',title:'Career assessment|करियर आकलन|करिअर चाचणी',desc:'Interest and basic aptitude practice|रुचि और कौशल अभ्यास|आवड व कौशल्य सराव',terms:'quiz test aptitude',target:'quiz'},
 {id:'calculator',type:'tool',title:'Fee calculator|फीस कैलकुलेटर|शुल्क गणक',desc:'Estimate your study costs|पढ़ाई का खर्च अनुमान|शिक्षण खर्च अंदाज',terms:'money budget tuition fees',target:'funding'},
 {id:'recommend',type:'tool',title:'Career recommendations|करियर सुझाव|करिअर सूचना',desc:'Personalised suggestions|व्यक्तिगत सुझाव|वैयक्तिक सूचना',terms:'matching engine subjects',target:'recommend'},
 {id:'roadmap',type:'tool',title:'Career roadmaps|करियर रोडमैप|करिअर मार्ग',desc:'Step-by-step plan|कदम दर कदम योजना|टप्प्याटप्प्याने योजना',terms:'plan course steps',target:'roadmaps'}
 ];
}
export function searchAll(query,lang='en'){
 const terms=query.toLocaleLowerCase().normalize('NFC').trim().split(/\s+/).filter(Boolean);
 if(!terms.length)return [];
 return buildSearchIndex().map(r=>{
 const title=(r.title+' '+tr(r.title,lang)).toLowerCase().normalize('NFC');
 const hay=(title+' '+r.desc+' '+r.terms).toLowerCase().normalize('NFC');
 return {...r,rank:terms.every(t=>hay.includes(t))?terms.reduce((n,t)=>n+(title.includes(t)?5:1),0):0};
 }).filter(r=>r.rank>0).sort((a,b)=>b.rank-a.rank);
}
export const types={career:'Career|करियर|करिअर',pathway:'Pathway|रास्ता|मार्ग',scholarship:'Scholarship|छात्रवृत्ति|शिष्यवृत्ती',exam:'Exam|परीक्षा|परीक्षा',skill:'Skill|कौशल|कौशल्य',news:'News field|समाचार क्षेत्र|बातमी क्षेत्र',tool:'Tool|टूल|साधन'};
