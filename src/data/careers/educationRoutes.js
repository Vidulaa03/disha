// India-oriented, illustrative education routes, not guaranteed admission.
// Every career has an explicit reviewed pathway group. Stream labels are not
// eligibility certificates: exact subject combinations and course notices govern.
const S='science', C='commerce', A='arts', V='vocational';
const school='Finish a recognized 10+2 or equivalent and check the institution’s marks, subjects and entrance criteria.';
const math='Mathematics / statistics preparation is important; check whether Mathematics is required for this programme.';
const pcm='Standard engineering routes normally require the specified science subjects, including Physics and Mathematics; check branch and counselling criteria.';
const bio='Check the required science subjects (often Biology, Chemistry, Physics) and recognized programme / entrance requirements.';
const dip='An eligible related diploma or equivalent qualification may permit further study or lateral entry; verify institutional rules. An ITI certificate alone does not automatically qualify.';
const bca='Choose a BCA programme accepting your 10+2 subject combination (some require Mathematics). Build computing skills and check any further-study requirements.';
const route=(course,requirements=school,kind='Typical route',courseIds=[])=>({course,requirements,kind,courseIds});
const direct=(course,requirements=school,courseIds=[])=>route(course,requirements,'Typical route',courseIds);
const conditional=(course,requirements=school,courseIds=[])=>route(course,requirements,'Subject / institution dependent',courseIds);
const later=(course,requirements=school,courseIds=[])=>route(course,requirements,'Alternative / further training',courseIds);
const any=(course,requirements=school,courseIds=[])=>({[S]:direct(course,requirements,courseIds),[C]:direct(course,requirements,courseIds),[A]:direct(course,requirements,courseIds)});
const broad=(course,requirements=school,courseIds=[])=>({...any(course,requirements,courseIds),[V]:conditional(course,'Check recognized 10+2 equivalence or relevant diploma. '+requirements,courseIds)});
const sci=(course,requirements=bio,courseIds=[])=>({[S]:conditional(course,requirements,courseIds)});
const engineering=(branch)=>({[S]:conditional('B.E. / B.Tech '+branch,pcm,['btech-cs']),[V]:later('Relevant polytechnic diploma → eligible engineering degree',dip,['iti-diploma'])});
const computing=(specialty)=>({[S]:conditional('B.Tech CS / B.Sc. CS / BCA → '+specialty,'B.Tech usually requires prescribed Physics and Mathematics subjects; BCA/B.Sc. admissions have separate institution-specific prerequisites.',['btech-cs','bsc-it','bca']),[C]:later('Eligible BCA → '+specialty,bca,['bca']),[A]:later('Eligible BCA → '+specialty,bca,['bca']),[V]:later('Relevant IT diploma or eligible BCA → '+specialty,dip+' '+bca,['bca','iti-diploma'])});
const analytics=(specialty)=>({[S]:conditional('Statistics / CS / Data Analytics degree → '+specialty,math,['bsc-it','bca']),[C]:later('B.Com / BBA / eligible BCA → '+specialty,school+' Learn statistics, spreadsheets, SQL and relevant tools.',['bcom','bba','bca']),[A]:later('Economics / eligible BCA → '+specialty,math+' '+bca,['bca']),[V]:later('Eligible computing diploma or BCA → '+specialty,dip,['bca','iti-diploma'])});
const business=(specialty)=>any('BBA / relevant business degree → '+specialty,school,['bba']);
const finance=(specialty)=>({[C]:direct('B.Com / BBA Finance → '+specialty,school,['bcom','bba']),[S]:conditional('Finance / Economics / eligible quantitative degree → '+specialty,math,['bba']),[A]:conditional('Economics / Finance / BBA → '+specialty,math,['bba'])});
const quant=(specialty)=>({[S]:conditional('Mathematics / Statistics / CS degree → '+specialty,math+' Advanced quantitative study and coding are important.',['bsc-it','btech-cs']),[C]:later('Eligible Economics / Statistics degree with mathematics → '+specialty,math+' Advanced mathematics and programming, often postgraduate training, are necessary.'),[A]:later('Eligible Economics / Statistics degree with mathematics → '+specialty,math+' Advanced mathematics and programming, often postgraduate training, are necessary.')});
const design=(specialty)=>broad('Design / fine arts or relevant media training → '+specialty,school+' Check portfolio, aptitude test and programme-specific eligibility.',['bdes']);
const media=(specialty)=>broad('Journalism / media / relevant creative training → '+specialty,school+' Build a portfolio and seek practical experience.',['ba-media']);
const law=any('Recognized integrated LLB or bachelor’s degree → LLB',school+' Check CLAT or applicable law admission route and professional practice requirements.',['llb']);
const psych=(specialty)=>any('BA / eligible B.Sc. Psychology → '+specialty,school+' Further specialization may be required.',['ba-psych']);
const policy=(specialty)=>any('Political Science / Economics / Sociology / Law → '+specialty,school+' Choose the degree meeting your subject requirements.');
const sport=(course,requirements=school)=>any(course,requirements);
const groups=new Map();
function group(ids,routes,pg=[],extra={}) {for(const id of ids.split(' ')) {if(groups.has(id))throw Error('Duplicate education route '+id);groups.set(id,{routes,pg,...extra});}}

// TECHNOLOGY — software routes differ from hardware engineering and research.
group('software web-dev mobile-dev qa-engineer',computing('software development and portfolio'),['MCA / M.Sc. CS (check prerequisites)']);
group('cyber digital-forensics',computing('cybersecurity / digital forensics training'),['M.Sc. Cybersecurity / MCA (check prerequisites)']);
group('cloud-architect sre-devops it-infra db-admin',computing('IT infrastructure, databases or cloud specialization'),['MCA / M.Sc. IT (optional; experience matters)']);
group('data-engineer',computing('database and data engineering projects'),['M.Sc. Data Engineering / MCA (where eligible)']);
group('data bi-analyst',analytics('data analysis / business intelligence'),['M.Sc. Analytics / MBA Business Analytics (check prerequisites)']);
group('data-scientist',quant('data science'),['M.Sc. Statistics / Data Science or related PG']);
group('ai-engineer ml-engineer cv-engineer nlp-engineer',computing('AI/ML with strong mathematics and programming'),['M.Sc. / M.Tech AI or related PG (check prerequisites)']);
group('ai-research-scientist',sci('CS / Mathematics / AI degree → research specialization',math),['M.Sc. / M.Tech / Ph.D. in AI or related research']);
group('robotics-engineer',engineering('Robotics / Mechatronics / Electronics'),['M.Tech Robotics / Mechatronics']);
group('embedded-systems iot-engineer',engineering('Electronics / Electrical / Computer Engineering'),['M.Tech Embedded Systems / Electronics']);
group('blockchain-dev',computing('distributed systems and blockchain development'),['MCA / M.Sc. CS (optional)']);
group('game-dev arvr-dev',computing('game / XR development and portfolio'),['Specialized game/XR development PG (optional)']);
group('hci-researcher',any('Computing / Psychology / Design degree → HCI research',school+' Research and methods training usually needed.'),['M.Sc. / M.Des HCI, Cognitive Science or related research']);
group('tech-consultant',any('Business / eligible computing degree → technology consulting',school+' Combine business knowledge with practical IT skills.',['bba','bca']),['MBA / MCA (depending on background)']);
group('quantum-computing',sci('B.Sc. / BS Physics, Mathematics or relevant engineering',math+' Physics, advanced maths and postgraduate training are important.'),['M.Sc. / M.Tech / Ph.D. Quantum technologies']);

// BUSINESS & FINANCE
group('business-analyst',business('business analysis and process modelling'),['MBA / PG Business Analytics']);
group('business management-consultant strategy-consultant corp-strategy',business('management / strategy'),['MBA / PGDM']);
group('product-manager ai-pm',business('product management; build technology and market knowledge'),['MBA / technology management']);
group('product-marketing marketing brand-manager market-research',business('marketing / market research'),['MBA Marketing / relevant PG']);
group('project-manager bd-manager entrepreneur',business('project, enterprise or business development experience'),['MBA / PGDM (optional)']);
group('vc-analyst pe-analyst ib-analyst',finance('investment and financial modelling'),['MBA Finance / relevant professional qualification']);
group('supply-chain-analyst procurement',business('operations / supply chain'),['MBA Operations / Logistics']);
group('hr-specialist talent-acquisition od-consultant',business('HR / organizational development'),['MBA HR / Organizational Psychology']);
group('sustainability-consultant',business('sustainability reporting and operations'),['MBA Sustainability / Environmental Management']);
group('accountant',{...any('Recognized degree or CA Foundation route',school+' For CA, follow ICAI exam and practical training rules; accounting employment and CA practice are distinct.',['ca']),[C]:direct('B.Com / CA Foundation route','Check college / ICAI eligibility.',['bcom','ca'])},['M.Com / CA professional stages'],{regulatoryNote:'Only practice as a Chartered Accountant where appropriately qualified and registered; ordinary accounting roles differ.'});
group('financial-analyst risk-analyst credit-analyst financial-modeller investment-analyst portfolio-analyst treasury-analyst insurance-analyst',finance('finance / risk analysis'),['M.Com / MBA Finance / relevant certification']);
group('quant-analyst quant-dev algo-trading fin-data-scientist',quant('quantitative finance'),['M.Sc. Quantitative Finance / Statistics / CS']);
group('actuary',quant('actuarial professional examinations'),['Actuarial professional examinations and experience']);
group('economist',quant('economics'),['MA / M.Sc. Economics (research roles often require further study)']);
group('financial-planner',finance('financial planning; check applicable registration requirements'),['Relevant financial planning qualifications']);
group('fintech-pm fraud-analyst compliance-analyst',finance('FinTech, fraud risk or compliance'),['MBA Finance / relevant risk/compliance qualification']);
group('forensic-accountant',finance('forensic accounting and audit'),['CA / forensic accounting specialization where appropriate']);

// SCIENCE
for(const [ids,degree,pg,req] of [
 ['research-scientist','B.Sc. / BS in chosen scientific discipline','M.Sc. / Ph.D. in discipline','Check subject requirements for the chosen science degree.'],
 ['physicist astrophysicist','B.Sc. / BS Physics','M.Sc. / Ph.D. Physics / Astronomy',pcm],
 ['chemist','B.Sc. Chemistry','M.Sc. / Ph.D. Chemistry','Check chemistry and science subject requirements.'],
 ['biologist microbiologist marine-biologist','B.Sc. Biology / relevant life science','M.Sc. / Ph.D. in relevant life science',bio],
 ['biotechnologist biochemist geneticist','B.Sc. Biotechnology / Biochemistry / Genetics or related life science','M.Sc. / Ph.D. Biotechnology / Life Sciences',bio],
 ['computational-biologist bioinformatician','Life Science / Bioinformatics / Computing degree with maths and biology','M.Sc. Bioinformatics / Computational Biology',bio+' '+math],
 ['neuroscientist','B.Sc. Neuroscience / Life Sciences / related discipline','M.Sc. / Ph.D. Neuroscience',bio],
 ['env-scientist','B.Sc. Environmental / Earth Science','M.Sc. Environmental Science',bio],
 ['materials-scientist','B.Sc. Physics / Materials Science or relevant engineering','M.Sc. / M.Tech / Ph.D. Materials Science',pcm],
 ['geologist','B.Sc. Geology / Earth Sciences','M.Sc. Geology / Earth Sciences','Check science and institution-specific subject requirements.'],
 ['forensic-scientist','B.Sc. Forensic Science / Chemistry / Life Sciences','M.Sc. Forensic Science',bio],
 ['science-communicator','B.Sc. in a science discipline → science communication','Science communication / journalism PG','Check chosen degree prerequisites.']
])group(ids,sci(degree,req),[pg]);

// HEALTHCARE — don't suggest unrelated medical training.
group('doctor',sci('MBBS → internship and registration',bio+' Check NEET-UG and NMC rules.',['mbbs']),['MD / MS / DNB (optional specialization)']);
group('surgeon',sci('MBBS → surgical postgraduate training and registration',bio+' Check NEET-UG and postgraduate selection.',['mbbs']),['MS / DNB Surgical specialization']);
group('dentist',sci('BDS → internship and registration',bio+' Check NEET-UG and dental council rules.'),['MDS']);
group('radiologist',sci('MBBS → postgraduate Radiodiagnosis',bio+' Check NEET-UG, PG admission and registration.',['mbbs']),['MD / DNB Radiodiagnosis']);
group('nurse',sci('B.Sc. Nursing / eligible GNM route',bio+' Verify nursing council and institution admissions.',['bsc-nursing']),['M.Sc. Nursing / specialty training']);
group('pharmacy',sci('B.Pharm / D.Pharm / Pharm.D',bio+' Check PCM/PCB criteria and PCI recognition.',['bpharm']),['M.Pharm / related PG']);
group('physiotherapist sports-physio',sci('BPT (Physiotherapy) → clinical training',bio+' Verify program recognition and applicable registration.'),['MPT / sports physiotherapy specialization']);
group('occupational-therapist',sci('Bachelor of Occupational Therapy',bio+' Verify programme recognition and registration requirements.'),['MOT']);
group('clinical-psychologist',psych('recognized clinical psychology professional training'),['RCI-recognized qualifying clinical psychology programme; check current RCI rules'],{regulatoryNote:'Independent clinical practice requires applicable professional qualification and registration; an undergraduate Psychology degree alone is insufficient.'});
group('counsellor',psych('counselling training and supervised practice'),['MA Psychology / Counselling / supervised professional training']);
group('nutritionist sports-nutritionist',sci('Nutrition / Dietetics / Food Science degree',bio+' Check programme eligibility and applicable professional requirements.'),['M.Sc. Nutrition / Dietetics / sports nutrition']);
group('med-lab-scientist',sci('B.Sc. Medical Laboratory Technology / BMLT',bio),['M.Sc. Medical Laboratory Science']);
group('med-imaging',sci('B.Sc. Radiography / Medical Imaging Technology',bio),['M.Sc. Medical Imaging']);
group('epidemiologist',sci('Life sciences / statistics / health degree → epidemiology',bio+' '+math),['MPH / M.Sc. Epidemiology']);
group('public-health',any('Health sciences / social sciences / relevant degree → public health',school+' Verify MPH entry requirements.'),['MPH']);
group('healthcare-admin',business('healthcare / hospital administration'),['MHA / MBA Healthcare']);
group('biomedical-eng',engineering('Biomedical Engineering'),['M.Tech Biomedical Engineering']);
group('clinical-research',sci('Life Sciences / Pharmacy / Health degree → clinical research',bio),['M.Sc. Clinical Research']);
group('genetic-counsellor',sci('Life Sciences / Genetics degree → genetic counselling training',bio),['M.Sc. Genetics / recognized genetic counselling training']);
group('health-informatics',computing('health informatics with clinical data training'),['M.Sc. Health Informatics']);

// ENGINEERING
for(const [ids,branch] of [
 ['engineer','Mechanical Engineering'],['civil-eng structural-eng','Civil Engineering → structural specialization'],['electrical-eng','Electrical Engineering'],['electronics-eng','Electronics Engineering'],['chemical-eng','Chemical Engineering'],['aerospace-eng','Aeronautical / Aerospace Engineering'],['automotive-eng','Mechanical / Automobile Engineering'],['env-engineer','Environmental / Civil Engineering'],['mechatronics','Mechatronics / Mechanical Engineering'],['industrial-eng manufacturing-eng','Industrial / Production / Mechanical Engineering'],['renewable-eng','Electrical / Mechanical / Energy Engineering'],['nuclear-eng','Relevant Engineering → nuclear specialization'],['materials-eng','Materials / Metallurgical Engineering'],['marine-eng','Marine Engineering (approved route)'],['petroleum-eng','Petroleum / Chemical Engineering'],['railway-eng','Civil / Mechanical / Electrical Engineering']
])group(ids,engineering(branch),['Relevant M.E. / M.Tech (optional or role-specific)']);
group('technician',{[V]:direct('ITI trade or relevant polytechnic diploma','Check trade-specific 10th/12th eligibility.',['iti-diploma']),[S]:conditional('Relevant ITI / polytechnic diploma','Check trade-specific 10th/12th entry.',['iti-diploma'])},[]);

// DESIGN, MEDIA
group('uiux product-designer industrial-designer',design('product / UX design portfolio'),['M.Des / HCI or related PG']);
group('ux-researcher',any('Psychology / Design / HCI / eligible computing degree',school+' Build research and usability-testing skills.',['ba-psych','bdes','bca']),['HCI / Psychology / Design research PG']);
group('designer motion-designer animator game-designer vfx-artist 3d-artist illustrator',design('visual design / animation / games'),['M.Des / MFA (optional)']);
group('creative-director art-director',design('design and creative leadership experience'),['M.Des (optional)']);
group('fashion-designer fashion-merchandiser',design('fashion design / merchandising'),['Fashion management / design PG']);
group('interior-designer',design('interior design'),['Interior / spatial design PG']);
group('photographer filmmaker video-editor media media-producer sound-designer entertainment-producer',media('film, photography, audio or media production'),['Relevant media / production PG (optional)']);
group('content-strategist copywriter',media('writing / communication portfolio'),['Mass communication / marketing PG (optional)']);
group('talent-manager',business('artist and talent management'),['MBA / relevant media management PG']);

// LAW & PUBLIC SERVICE
group('law corporate-lawyer criminal-lawyer ip-lawyer legal-consultant legal-researcher',law,['LLM (as appropriate)']);
group('judge',law,['Meet the current judicial service / experience and examination requirements.']);
group('civil-servant diplomat',any('Recognized bachelor’s degree → relevant civil services examination',school+' Check UPSC/State PSC notification for selection and eligibility.'),[]);
group('policy-analyst public-policy-researcher human-rights-researcher govt-prog-manager legislative-researcher',policy('policy / public administration research'),['MA / MPP / MPA or related PG']);
group('intelligence-analyst',policy('analysis and eligible agency recruitment'),['Relevant security studies / data analysis training']);

// EDUCATION AND PSYCHOLOGY
group('teaching',any('Subject degree + eligible B.Ed. / integrated teacher education',school+' Teacher-education recognition and recruitment/eligibility tests vary.',['bed']),['M.Ed. (optional)']);
group('special-ed-teacher',any('Recognized special education teacher-training route',school+' Check RCI recognition and post requirements.',['bed']),['Recognized special education PG']);
group('professor academic-researcher',any('Bachelor’s in subject → postgraduate degree and research',school+' Further qualifications and recruitment criteria depend on discipline.'),['Master’s / Ph.D.; check NET/SET and institution requirements']);
group('ed-consultant instructional-designer lxd-designer edtech-specialist',any('Education / Design / Computing or relevant degree',school+' Build instructional and digital learning projects.',['bed','bdes','bca']),['MA Education / Learning Design']);
group('ed-psychologist school-counsellor career-counsellor psychology io-psychologist child-dev',psych('education, counselling, psychology or child development specialization'),['MA Psychology / Education or related training']);
group('behavioural-scientist cognitive-scientist',psych('behavioural/cognitive research; learn statistics'),['M.Sc. Cognitive Science / Behavioural Science or related research']);

// ENVIRONMENT
group('climate-scientist',sci('Physics / Earth Science / Climate Science degree',pcm),['M.Sc. / Ph.D. Climate Science']);
group('conservation-scientist wildlife-biologist',sci('Biology / Ecology / Environmental Science degree',bio),['M.Sc. Ecology / Wildlife Science']);
group('agronomist',sci('B.Sc. Agriculture → agronomy',bio+' Check agricultural university subject criteria.'),['M.Sc. Agronomy']);
group('climate-risk esg-analyst sustainability-analyst',finance('ESG / climate risk and sustainability'),['Sustainability / Climate Finance PG']);
group('env-consultant waste-specialist water-specialist',sci('Environmental Science / Civil or Environmental Engineering',bio+' Engineering routes have separate mathematics / physics requirements.'),['Environmental Management / relevant engineering PG']);
group('renewable-consultant',{[S]:conditional('Energy / Electrical Engineering or Environmental Science',pcm),[C]:later('Business / Economics degree → renewable energy management',school),[A]:later('Policy / Economics degree → renewable energy policy',school)},['Energy Management / Policy PG']);
group('env-policy-analyst',policy('environmental policy and sustainability'),['Environmental Policy / MPP']);

// ARCHITECTURE AND PLANNING
const arch={[S]:conditional('CoA-recognized B.Arch', '10+2 Physics and Mathematics with an approved third subject, plus applicable marks and aptitude test; check current CoA and admission notice.',['barch']),[V]:conditional('Eligible 10+3 diploma with Mathematics → B.Arch','Check CoA eligibility, marks and architecture aptitude admission.',['barch'])};
group('architecture',arch,['M.Arch / relevant specialization']);
group('landscape-arch urban-designer',arch,['M.Arch / Landscape Architecture / Urban Design']);
group('urban-planner town-planner transport-planner',{[S]:conditional('B.Plan / planning-related degree','Check Mathematics and admission criteria.'),[A]:later('Geography or relevant social science degree → eligible planning PG',school),[C]:later('Economics / relevant degree → eligible planning PG',school)},['M.Plan (specialization)']);
group('interior-architect',{...arch,[A]:later('Interior design degree → interior design roles (not registered architect)',school,['bdes']),[C]:later('Interior design degree → interior design roles (not registered architect)',school,['bdes'])},['M.Des / M.Arch only where eligible'],{regulatoryNote:'Interior design is distinct from using the protected title of architect; verify CoA registration requirements.'});
group('construction-pm bim-specialist',engineering('Civil Engineering / Construction Technology'),['Construction Management / BIM training']);
group('real-estate-analyst',finance('real estate research and finance'),['Real Estate Management / Finance PG']);
group('heritage-conservation',{...arch,[A]:later('History / Archaeology degree → heritage conservation training',school)},['Heritage Conservation / Conservation Architecture (check entry requirements)']);

// AVIATION / LOGISTICS
group('commercial-pilot',sci('10+2 Physics and Mathematics → DGCA commercial pilot training','DGCA requires 10+2 Physics and Mathematics or equivalent for CPL examination; check medical, age, flying training and licence criteria.'),[],{regulatoryNote:'Commercial flying requires the relevant DGCA licence and medical fitness.'});
group('air-traffic',sci('Eligible B.Sc. with Physics and Maths / B.E. or B.Tech','Check current Airports Authority of India ATC recruitment notice, subject and medical criteria.'),[]);
group('aerospace-ops aviation-safety',engineering('Aeronautical / Aerospace or relevant engineering'),['Aviation Safety / Operations PG']);
group('airline-ops travel-consultant hotel-manager event-manager hospitality-consultant',broad('Hospitality / Travel / Aviation Management or relevant diploma',school+' Check role-specific training and entry.'),['MBA Hospitality / Tourism (optional)']);
group('logistics-analyst supply-chain-manager maritime-ops port-ops',broad('Logistics / Supply Chain / Port Management or relevant degree',school+' Operational officer and technical maritime roles may require separate approved training.'),['MBA Logistics / Supply Chain']);

// AGRICULTURE
for(const [ids,degree,pg] of [
 ['veterinarian','B.V.Sc. & AH (recognized veterinary degree)','M.V.Sc.'],
 ['vet-researcher','B.V.Sc. & AH or relevant Animal Science degree','M.V.Sc. / Ph.D. Animal Science'],
 ['animal-behaviourist','Zoology / Animal Science / Veterinary Science degree','Animal Behaviour / relevant postgraduate study'],
 ['food-technologist food-scientist food-safety','Food Technology / Food Science / relevant life science degree','M.Sc. / M.Tech Food Technology'],
 ['horticulturist','B.Sc. Horticulture / Agriculture','M.Sc. Horticulture'],
 ['plant-scientist','Botany / Plant Science / Agriculture degree','M.Sc. Plant Science'],
 ['soil-scientist','B.Sc. Agriculture / Soil / Earth Science','M.Sc. Soil Science'],
 ['dairy-tech','Dairy Technology / Food Technology degree','M.Tech Dairy Technology'],
 ['aquaculture','Fisheries Science / Aquaculture degree','M.F.Sc. / Aquaculture']
])group(ids,sci(degree,bio+' Check university-specific subject criteria.'),[pg]);
group('agri-engineer',engineering('Agricultural Engineering'),['M.Tech Agricultural Engineering']);

// SPORT — selection/qualifications differ greatly by profession.
group('sports-scientist',sci('B.Sc. Sports / Exercise Science',bio),['M.Sc. Sports Science']);
group('sports-psychologist',psych('sports and performance psychology'),['MA / M.Sc. Psychology, sports specialization']);
group('sports-data game-analyst',analytics('sports / game analytics'),['Analytics or Sports Science PG']);
group('sports-manager esports-manager',business('sports or esports management'),['Sports Management / MBA']);
group('athletic-trainer fitness-trainer',broad('Recognized fitness / conditioning training or eligible Sports Science degree','Check course entry, safety training and practical experience.'),[]);
group('sports-journalist',media('sports journalism'),['Media / Journalism PG (optional)']);
group('sports-agent',business('sport management, negotiation and athlete representation'),['Sports Management / Law (where eligible)']);
group('professional-athlete',broad('Sport-specific academy / club training and trials','No universal degree; sport-specific selection, performance and age rules apply.'),[]);
group('sports-coach',broad('Recognized sport-specific coach training','Verify governing body coaching requirements and experience.'),[]);
group('physical-education-teacher',broad('Recognized Physical Education / B.P.Ed. route','Check whether the selected course requires 10+2 or prior graduation, plus teaching recruitment rules.',['bed']),['M.P.Ed.']);
group('yoga-instructor',broad('Recognized yoga instructor training','Check training provider requirements and scope of practice.'),[]);

// EMERGING / INTERDISCIPLINARY
group('ai-ethics ai-governance responsible-ai algorithm-auditor',any('Computing / Law / Philosophy / Public Policy degree → AI governance',school+' Add technical AI literacy and audit/research skills.'),['AI Governance / Technology Policy PG']);
group('human-ai-designer',design('human–AI interaction and UX'),['HCI / Interaction Design PG']);
group('digital-health',computing('digital health systems and healthcare data'),['Health Informatics PG']);
group('comp-social-scientist',quant('computational social science'),['Social Data Science / Quantitative Social Science PG']);
group('neurotech-researcher',sci('Neuroscience / Biomedical Engineering / relevant Computing degree',bio+' Technical branches require mathematics.'),['M.Sc. / M.Tech / Ph.D. Neurotechnology']);
group('space-systems',engineering('Aerospace / Electrical / Mechanical Engineering'),['Space Systems / Aerospace PG']);
group('space-policy',policy('space policy'),['MA / MPP Space Policy']);
group('climate-finance carbon-markets',finance('climate finance / carbon markets'),['Climate Finance / Sustainability PG']);
group('privacy-engineer',computing('privacy and security engineering'),['Cybersecurity / Privacy Engineering PG']);
group('trust-safety',any('Social Science / Law / Computing / Communication degree → trust and safety',school+' Learn platform policy and risk assessment.'),['Relevant policy / technology PG (optional)']);
group('computational-linguist',any('Linguistics / Computing degree → programming and language technology',school+' Learn mathematics and programming for technical routes.'),['Computational Linguistics / NLP PG']);
group('bioinformatics-ds',sci('Life Science / Bioinformatics / CS degree with maths and biology',bio+' '+math),['Bioinformatics / Data Science PG']);
group('smart-city',any('Planning / Engineering / Public Policy degree → urban technology',school+' Engineering programmes have specific science prerequisites.'),['Urban Planning / Smart Cities PG']);
group('digital-transform',business('digital transformation and technology literacy'),['MBA Technology Management']);

// DEFENCE — distinguish PCM officer entries, alternate recruitment and post-degree pathways.
const recruit=(label,requirements)=>broad(label,requirements);
group('indian-army',recruit('Eligible NDA Army wing / Army recruitment route','NDA Army wing: recognized 10+2 or equivalent. Technical, Agniveer and graduate routes have separate notices and age, medical and physical criteria.'),[]);
group('indian-navy',{[S]:conditional('NDA Naval wing / 10+2 officer entry (PCM)','10+2 PCM and current selection criteria; other Navy entries vary.'),[C]:later('Check Navy branch-specific recruitment / eligible graduate route','NDA Naval wing requires PCM; no direct general Commerce officer route. Check exact MR / other entry qualifications.'),[A]:later('Check Navy branch-specific recruitment / eligible graduate route','NDA Naval wing requires PCM; no direct general Arts officer route. Check exact MR / other entry qualifications.'),[V]:later('Check eligible Navy trade-specific entry','SSR/MR or technical routes have distinct qualifications; check current recruitment notice.')},[]);
group('indian-air-force',{[S]:conditional('NDA Air Force wing (PCM) / eligible AFCAT route','10+2 PCM for NDA Air Force wing; graduate branches and medical criteria vary.'),[C]:later('Eligible degree → branch-specific AFCAT ground duty entry','NDA Air Force wing requires PCM; check degree, subjects, branch, age and medical requirements.'),[A]:later('Eligible degree → branch-specific AFCAT ground duty entry','NDA Air Force wing requires PCM; check degree, subjects, branch, age and medical requirements.'),[V]:later('Eligible Agniveervayu / trade-specific entry','Check advertised vocational or diploma qualification and all selection criteria.')},[]);
group('indian-coast-guard',recruit('Check entry-specific Navik / Yantrik / officer recruitment','Different entries require school science subjects, technical diplomas or branch-specific degrees; check current notification.'),[]);
group('police-constable firefighter',recruit('Meet state / municipal recruitment and training requirements','School-level qualification, age, physical and medical conditions vary by post and state.'),[]);
group('police-sub-inspector ips-officer capf-assistant-commandant',recruit('Recognized bachelor’s degree → applicable recruitment examination','Check recruitment notice, age, nationality, medical and physical criteria; 10+2 alone is not a graduate-entry qualification.'),[]);
group('bsf crpf cisf itbp ssb assam-rifles',recruit('Entry-specific SSC GD or other notified recruitment','Check the advertised post for matriculation/degree requirements, eligibility, physical and medical criteria.'),[]);

export const EDUCATION_SOURCES = {
 bca:{label:'IGNOU BCA programme eligibility (example)',url:'https://www.ignou.ac.in/schools/programme/bca_new'},
 engineering:{label:'NTA engineering admission subject criteria',url:'https://www.nta.ac.in/exams/jee/'},
 architecture:{label:'Council of Architecture eligibility notice',url:'https://coa.gov.in/showfile.php?lang=1&level=1&lid=1304&sublinkid=1421'},
 pilot:{label:'DGCA flight crew eligibility FAQs',url:'https://pariksha.dgca.gov.in/Form/PLT_FAQs'},
 law:{label:'CLAT official eligibility',url:'https://clat2026.consortiumofnlus.ac.in/clat-2026/ug-eligibility.html'},
 nda:{label:'UPSC NDA official examination notice',url:'https://upsc.gov.in/uploads/2026/06/Notif-NDA-II-2026-Engl-200526.pdf'}
};
export function educationForCareer(id) {
 const result=groups.get(id);
 if(!result) throw Error('Missing audited education route for '+id);
 return result;
}
export function getStreamRoute(career,stream) {
 return stream && stream!=='all' ? career.streamRoutes?.[stream] || null : null;
}
export function pathwayLabel(career,stream='all') {
 const selected=getStreamRoute(career,stream);
 if(selected)return selected.course;
 if(stream!=='all')return 'No mapped route for this stream';
 const options=[...new Set(Object.values(career.streamRoutes||{}).map(r=>r.course))];
 return options[0] || career.course;
}
export function careerMatchesStream(career,stream='all') {
 return stream==='all' || Boolean(getStreamRoute(career,stream));
}
