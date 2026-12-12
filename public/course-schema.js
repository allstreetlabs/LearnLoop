// The browser editor, imports and server all validate the same data-only contract.
import {validateExercise} from './learning.js';
export const COURSE_SCHEMA='learnloop.course/1';
export const DEFAULT_SUBJECTS=Object.freeze([
 {id:'language',label:'Language',active:true},{id:'industry',label:'Industry',active:true},
 {id:'technology',label:'Technology',active:true},{id:'other',label:'Other',active:true}
]);
export const SPECIFIC_SUBJECTS=Object.freeze([
 {id:'spanish',label:'Spanish',active:true},
 {id:'data-centers',label:'Data Centers',active:true},
 {id:'petroleum-trade',label:'Petroleum Trade & Inspection',active:true},
]);
export const INITIAL_BROWSE_GROUPS=Object.freeze([
 {id:'languages',label:'Languages',subjects:['language','spanish']},
 {id:'industry-engineering',label:'Industry & Engineering',subjects:['industry','data-centers','petroleum-trade']},
 {id:'technology-ai',label:'Technology & AI',subjects:['technology']},
]);
export function subjectFor(set){
 if(set.subjectId)return set.subjectId;
 if(/spanish|español|language/i.test(set.title))return 'language';
 if(/data.center|commission|power|industry/i.test(set.title))return 'industry';
 if(/cyber|software|comput|technology/i.test(set.title))return 'technology';
 return 'other';
}
export function browseSubjectFor(set,library,subjects){
 const saved=subjectFor(set);
 if(saved!=='language'||!subjects.some(s=>s.id==='spanish'&&s.active!==false))return saved;
 const reviewed=set.id==='ll-es-a1-first-conversations'||library.pilotCatalogReceipts?.some(r=>r.key==='spanish-b1'&&r.setId===set.id);
 return reviewed?'spanish':saved;
}
const insist=(v,m)=>{if(!v)throw new Error(m);};
const identifier=(v,name)=>insist(typeof v==='string'&&/^[a-zA-Z0-9_-]{1,100}$/.test(v),name+' needs a stable identifier.');
function string(v,name,max=6000,required=true){insist(typeof v==='string'&&v.length<=max&&(!required||v.trim()),name+' is required and must fit within '+max+' characters.');return v.trim();}
export function validateChoice(input,{draft=false}={}){
 if(input==null)return null;
 insist(input&&typeof input==='object','Invalid multiple choice.');
 const question=string(input.question,'Choice question',1500,!draft);
 insist(Array.isArray(input.options)&&input.options.length>=2&&input.options.length<=5,'Use 2–5 choices.');
 const ids=new Set();const options=input.options.map(o=>{identifier(o.id,'Choice');insist(!ids.has(o.id),'Choice identifiers must be unique.');ids.add(o.id);insist(typeof o.correct==='boolean','Mark the correct choice.');return {id:o.id,text:string(o.text,'Choice text',1000,!draft),correct:o.correct,feedback:string(o.feedback??'','Choice explanation',2000,!draft)};});
 insist(options.filter(o=>o.correct).length===1,'Mark exactly one correct choice.');
 return {question,options};
}
export function validateCourse(input,{draft=false,subjects=DEFAULT_SUBJECTS}={}){
 insist(input&&input.schema===COURSE_SCHEMA,'Use a learnloop.course/1 JSON course.');
 insist(JSON.stringify(input).length<=1000000,'Keep one course under 1 MB.');
 insist(Object.keys(input).every(k=>['schema','id','version','title','description','subjectId','sections'].includes(k)),'Unsupported course field. Publisher/access roles cannot be imported.');
 identifier(input.id,'Course');insist(Number.isSafeInteger(input.version)&&input.version>0,'Use a positive course version.');
 identifier(input.subjectId,'Subject');
 insist(subjects.some(s=>s.id===input.subjectId&&s.active!==false),'Choose an active admin-managed subject.');
 const out={schema:COURSE_SCHEMA,id:input.id,version:input.version,title:string(input.title,'Course title',200,!draft),description:string(input.description??'','Description',1000,false),subjectId:input.subjectId,sections:[]};
 insist(Array.isArray(input.sections)&&input.sections.length>=1&&input.sections.length<=50,'Use 1–50 sections.');
 const sectionIds=new Set(),ideaIds=new Set();
 for(const s of input.sections){
  identifier(s.id,'Section');insist(!sectionIds.has(s.id),'Section identifiers must be unique.');sectionIds.add(s.id);
  insist(Array.isArray(s.ideas)&&s.ideas.length>=1&&s.ideas.length<=20,'Each section needs 1–20 ideas.');
  const section={id:s.id,title:string(s.title,'Section title',200,!draft),ideas:[]};
  for(const i of s.ideas){
   identifier(i.id,'Idea');insist(!ideaIds.has(i.id),'Idea identifiers must be unique within a course.');ideaIds.add(i.id);
   insist(i.source&&typeof i.source==='object','Each idea needs its source.');
   const url=string(i.source.url??'','Source URL',2000,false);
   if(url&&!draft){let u;try{u=new URL(url);}catch{throw new Error('Use an HTTP or HTTPS source URL.');}insist(['http:','https:'].includes(u.protocol),'Use an HTTP or HTTPS source URL.');}
   let practice=i.practice??null;
   if(practice){
    practice={...practice,hint:String(practice.hint||'')};if(practice.kind==='cloze')practice.aliases??=[];
    insist(['cloze','sequence','match'].includes(practice.kind),'Choose a supported practice format.');
    if(!draft)practice=validateExercise(practice);
    else{insist(typeof practice.question==='string'&&practice.question.length<=1000,'Keep the practice question under1000characters.');if(practice.kind==='cloze')insist(typeof practice.template==='string'&&Array.isArray(practice.aliases)&&practice.aliases.every(a=>typeof a==='string'),'Invalid gap draft.');if(practice.kind==='sequence')insist(Array.isArray(practice.steps)&&practice.steps.length<=8&&practice.steps.every(a=>typeof a==='string'),'Invalid sequence draft.');if(practice.kind==='match')insist(Array.isArray(practice.pairs)&&practice.pairs.length<=8&&practice.pairs.every(p=>Array.isArray(p)&&p.length===2&&p.every(a=>typeof a==='string')),'Invalid matching draft.');}
   }
   insist(Array.isArray(i.required_points)&&i.required_points.length>=1&&i.required_points.length<=3,'Use 1–3 required ideas for recall.');
   insist(['auto','aloud','typed'].includes(i.recallMode??'auto'),'Choose auto, aloud or typed recall.');
   const presentation={};for(const k of ['answerAlternative','explanationAlternative','questionAlternative','practiceAlternative'])if(i.presentation?.[k])presentation[k]=string(i.presentation[k],'Passage helper',6000);
   if(i.presentation?.helperKind){insist(['translation','plain'].includes(i.presentation.helperKind),'Choose translation or plain-language helpers.');presentation.helperKind=i.presentation.helperKind;}
   for(const k of ['sourceLanguage','helperLanguage'])if(i.presentation?.[k]){insist(typeof i.presentation[k]==='string'&&/^[a-z]{2,3}(?:-[a-zA-Z0-9]{2,8})*$/.test(i.presentation[k])&&i.presentation[k].length<=35,'Use a language code such as es or en.');presentation[k]=i.presentation[k];}
   if(!draft&&presentation.helperKind==='translation')insist(presentation.sourceLanguage&&presentation.helperLanguage,'Give both original and translation language codes.');
   section.ideas.push({id:i.id,prompt:string(i.prompt,'Recall prompt',1500,!draft),answer:string(i.answer,'Reading / reference answer',6000,!draft),explanation:string(i.explanation??'','Explanation',6000,false),readingTitle:string(i.readingTitle??'','Reading title',200,false),required_points:i.required_points.map(p=>string(p,'Required idea',250,!draft)),recallMode:i.recallMode??'auto',choice:validateChoice(i.choice,{draft}),practice,presentation,source:{title:string(i.source.title,'Source title',300,!draft),url,locator:string(i.source.locator??'','Source location',500,false),excerpt:string(i.source.excerpt??'','Source excerpt',20000,false)}});
  }
  out.sections.push(section);
 }
 insist(ideaIds.size<=500,'Use at most 500 ideas per course.');return out;
}
export function newCourse(subjectId='other'){
 return {schema:COURSE_SCHEMA,id:crypto.randomUUID(),version:1,title:'',description:'',subjectId,sections:[{id:crypto.randomUUID(),title:'',ideas:[newIdea()]}]};
}
export function newIdea(){return {id:crypto.randomUUID(),prompt:'',answer:'',required_points:[''],explanation:'',readingTitle:'',recallMode:'auto',choice:null,practice:null,presentation:{},source:{title:'',url:'',locator:'',excerpt:''}};}
