// Data-only authoring: no learner database or hosted operations.
import {readFileSync,writeFileSync} from 'node:fs';
import {topics,sourceURL} from '../content/spanish-first-conversations/authoring.mjs';
import {validateCourse} from '../public/course-schema.js';
if(process.argv.slice(2).some(x=>x!=='--check'))throw Error('Use --check or no arguments.');
const course={schema:'learnloop.course/1',id:'ll-es-a1-first-conversations',version:1,title:'Spanish A1 — Part 1: First conversations',description:'A first step into Latin American Spanish, with English help. Six short sections: greetings, names, origins, wellbeing, courtesy and asking for help. Thirty phrase targets and six short exchange tasks; use your own details or fictional ones. Local review candidate, not a complete A1 qualification. Spoken self-check is always available; listening and live conversation need separate practice.',subjectId:'language',sections:[]};
const review=['# Spanish A1 — Part 1: First conversations','','Local review candidate. Six sections, 30 phrase targets plus six short exchange tasks. Examples are original; PCIC references indicate curriculum alignment, not endorsement or verbatim source text.',''];
const notes={night:'Buenas noches can greet someone at night and can also be used when saying goodbye.',soy:'Soy identifies the speaker. Eres refers to informal you.', 'soy-de':'Soy de gives origin. Vivo en gives residence; these may be different places.',contrast:'Pero marks a contrast. Y can also connect these two facts.', 'ask-feeling':'Estás goes with informal tú. Formal usted uses está: ¿Cómo está?',well:'Bien answers how you feel. Estoy is the form you use to talk about how you are feeling.',pleasure:'Con mucho gusto is a warm response common in Colombia. De nada is also a valid response to thanks.', 'formal-help':'Puede goes with formal usted; puedes goes with informal tú. ¿Me puede ayudar? is also a valid request.'};
for(const s of topics){
 if(s.items.length!==6)throw Error('Expected six targets per short section');
 const section={id:'ll-es-a1-fc-'+s.key,title:s.title,ideas:[]};
 review.push('## '+s.title,'',s.goal,'','Curriculum reference: ['+s.locator+']('+sourceURL+')','');
 for(const t of s.items){
  const options=t.options.map(([text,feedback],n)=>({id:n?'other-'+n:'target',text,feedback,correct:n===0}));
  const idea={id:section.id+'-'+t.key,readingTitle:t.target,answer:t.example,prompt:t.prompt,required_points:t.points,explanation:t.note||'',recallMode:'auto',choice:{question:t.question,options},practice:null,presentation:{helperKind:'translation',sourceLanguage:'es',helperLanguage:'en',answerAlternative:t.english,questionAlternative:t.questionEN},source:{title:'Instituto Cervantes PCIC A1–A2 — curriculum reference',url:sourceURL,locator:s.locator+' Original LearnLoop example; not a quotation or endorsement.',excerpt:''}};
  if(t.note)idea.presentation.explanationAlternative=notes[t.key]||notes[s.key+':'+t.key];
  if(t.note&&!idea.presentation.explanationAlternative)throw Error('Missing note translation '+t.key);
  if(t.key===s.practice.slot){const {slot,helper,...practice}=s.practice;idea.practice={...practice,hint:'',...(practice.kind==='cloze'?{aliases:[]}:{} )};idea.presentation.practiceAlternative=helper;}
  section.ideas.push(idea);
  review.push('### '+t.target,'','Spanish example: '+t.example.replaceAll('\n',' / '),'','EN (hidden until requested): '+t.english.replaceAll('\n',' / '),'','Uncued task: '+t.prompt,'','Self-check: '+t.points.join(' '),'','Guided task: '+t.question,'',...options.map(o=>'- '+(o.correct?'Correct':'Alternative')+': '+o.text+' — '+o.feedback),'');
 }
 course.sections.push(section);
}
function output(name,text){const url=new URL('../content/spanish-first-conversations/'+name,import.meta.url);if(process.argv.includes('--check')){if(readFileSync(url,'utf8')!==text)throw Error('Generated file differs: '+name);}else writeFileSync(url,text);}
const valid=validateCourse(course);output('course.json',JSON.stringify(valid,null,2)+'\n');output('course-update-v2.json',JSON.stringify({...valid,version:2},null,2)+'\n');output('entry-review.md',review.join('\n').trimEnd()+'\n');
console.log(JSON.stringify({status:process.argv.includes('--check')?'first-conversations-files-match':'first-conversations-built',sections:6,targets:36,liveMutation:false}));
