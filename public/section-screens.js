import {pilotPassages} from './pilot-guidance.js';
import {spanishStarterId,spanishStarterSupport} from './spanish-a1-support.js';
import { sections, courseShelf, findSection, sectionEvidence, sessionCurrent, extraFor, lessonContent, sectionGoal, selfCheckPoints, remainingLearningItems } from './sections.js';
import { clozeParts } from './learning.js';
import {libraryNavigation,courseCard,breadcrumbs} from './library-navigation.js';

export const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const current = item => item.revisions.at(-1);
const starterTopics=[
 'From project need to handover','Planning for verification','Two workstreams, two milestones','When the owner’s needs change',
 'What a site needs','The cost beyond the purchase price','A substation near the site','Water and fiber access',
 'UPS and generator roles','Power for cooling','Coordinating cooling units','When the IT load rises',
 'Who does what','Owner requirements and design decisions','Who resolves a design issue','Handing over a change',
 'Equipment submittals','Review before fabrication','A proposed substitution','Documenting installed changes',
 'From components to systems','Three readiness questions','Factory and site testing','Evidence for handover'
];
const button = (label, attrs, style='') => '<button type="button" class="'+style+'" '+attrs+'>'+label+'</button>';
const nav = (label, dest, style='minor') => button(label,'data-nav="'+dest+'"',style);
const cmd = (label, action, style='primary', disabled=false) => button(label,'data-lesson-command="'+action+'" '+(disabled?'disabled':''),style);
const launch = (s, label, mode='learn', style='',restart=false) => button(label,'data-lesson-section="'+esc(s.id)+'" data-lesson-mode="'+mode+'" '+(restart||mode==='weak'?'data-restart="true"':''),style);
const heading = (kicker,title) => '<div class="kicker">'+esc(kicker)+'</div><h1>'+title+'</h1>';
const card = body => '<article class="card lesson-card">'+body+'</article>';
const meter = (n,total) => '<progress aria-label="Activities covered" value="'+n+'" max="'+Math.max(total,1)+'"></progress>';
const sessionMeter=(n,total)=>'<progress aria-label="Section activity progress" aria-valuetext="Activity '+(n+1)+' of '+total+'; '+n+' advanced" value="'+n+'" max="'+Math.max(total,1)+'"></progress>';
const mark = ok => '<svg class="answer-mark '+(ok?'correct':'incorrect')+'" viewBox="0 0 24 24" role="img" aria-label="'+(ok?'Correct':'Incorrect')+'"><path d="'+(ok?'M3 13l6 7L21 3':'M4 4l16 16M20 4L4 20')+'"/></svg>';
const resume = (label,r,style='primary') => button(label,'data-lesson-resume="'+esc(r.id)+'"',style);
const roundsFor = (lib,s) => (lib.lessonSessions||[]).filter(r=>r.sectionId===s.id);
const disclosure = (id,title,body,open=false) => '<details data-fold="'+esc(id)+'" '+(open?'open':'')+'><summary>'+title+'</summary>'+body+'</details>';
const compactTitle = course => esc(course.title.split(' · ')[0]);
const fraction = e => e.covered+' of '+e.total+' activities covered';

function history(rounds) {
 return rounds.slice().reverse().map(r=>'<div class="history">'+resume(esc(new Date(r.createdAt).toLocaleDateString())+' · '+(r.mode==='quick'?'Quick review':r.mode==='weak'?'Relearning':'Section round')+' · '+(r.completedAt?'Finished':'In progress')+' · '+r.results.filter(s=>s.kind==='recall'&&s.outcome==='matched').length+' of '+r.plan.filter(s=>s.kind==='recall').length+' recalled',r,'text-link')+'</div>').join('');
}

function sectionRow(lib,s,showResults) {
 const e=sectionEvidence(lib,s), rounds=roundsFor(lib,s);
 const existing=rounds.findLast(r=>r.mode==='learn'&&!r.completedAt&&sessionCurrent(lib,r))||rounds.findLast(r=>r.mode==='learn'&&sessionCurrent(lib,r));
 const expanded=existing?.completedAt&&remainingLearningItems(lib,s).length>0;
 const action=expanded?'Continue':existing?.completedAt?'See results':existing?'Resume':'Start';
 const row='<span class="line"><strong>'+esc(s.title)+'</strong><small>'+e.percent+'% covered</small></span>'+meter(e.covered,e.total)+'<span class="line"><small>'+fraction(e)+'</small><span class="row-action">'+action+' ›</span></span>';
 const start=existing&&!expanded?resume(row,existing,'section-row'):launch(s,row,'learn','section-row');
 const tools=launch(s,'Quick review · recall only','quick','text-link')+(e.weak.length?launch(s,'Relearn '+e.weak.length+' to revisit','weak','text-link'):'');
 return '<div class="section-entry">'+start+disclosure('practice-'+s.id,showResults?'Recall &amp; history':'Review options','<p>'+esc(sectionGoal(s))+'</p><p>'+e.recalled+' of '+e.recallTotal+' ideas recalled without hints · '+e.weak.length+' to revisit</p>'+tools+(showResults?history(rounds):''))+'</div>';
}

export function sectionsView(lib,_sources,options={}){return libraryNavigation(lib,options,sectionRow);}
export function progressView(lib,dueCount=0,options={}){
 const practiced=sections(lib).flatMap(c=>c.sections.map(s=>({c,s}))).filter(({s})=>roundsFor(lib,s).length||sectionEvidence(lib,s).covered>0);
 const delayed=lib.events.filter(e=>e.kind==='recall'&&e.learningContext!=='section_same_session'&&e.before?.last_review&&(+new Date(e.at)-+new Date(e.before.last_review))>=86400000);
 const total=practiced.reduce((n,{s})=>n+sectionEvidence(lib,s).recalled,0);
 const reviewDue=dueCount?button('Review '+dueCount+' due','data-do="start-due"','primary'):'';
 const courses=sections(lib).filter(c=>practiced.some(p=>p.c.id===c.id));
 return '<div class="shelf">'+heading('Your learning','Progress')+reviewDue+(practiced.length?'<p>'+total+' '+(total===1?'idea':'ideas')+' recalled without hints across '+practiced.length+' '+(practiced.length===1?'section.':'sections.')+'</p>'+courses.map(c=>courseCard(lib,c,{...options,progress:true})+disclosure('progress-'+c.id,'Section recall &amp; history',practiced.filter(p=>p.c.id===c.id).map(({s})=>sectionRow(lib,s,true)).join(''))).join(''):'<p>Your first section will appear here as soon as you start it.</p>'+nav('Choose a section','sections','primary'))+disclosure('delayed','Recall after a day',delayed.length?'<p>'+delayed.filter(e=>e.rating!=='Again').length+' of '+delayed.length+' scheduled attempts recalled after at least 24 hours.</p>':'<p>No delayed checks yet. Return to Study when a scheduled review is due.</p>')+'</div>';
}

function answerReference(c,gap,sources){
 const reference=gap?esc(gap.before)+'<strong>'+esc(gap.answer)+'</strong>'+esc(gap.after):esc(c.answer);
 const source=sources(c);
 const context=gap?source.replace('<summary>Read the source</summary>','<summary>Read the source</summary><p>Lesson example · '+esc(c.answer)+'</p>'):source;
 return '<div class="answer-box">'+reference+'</div>'+context;
}

function feedback(step,c,ex,r,draft){
 if(r.outcome==='skipped') return heading('Saved for relearning','Skipped for now.');
 if(step.kind==='read')return heading('Reading','Ready to practise?');
 const ok=r.outcome==='matched';
 if(step.kind==='exercise'&&ex.kind==='sequence'){
  const list=ids=>'<ol class="ordered-answer">'+ids.map(i=>'<li>'+esc(ex.steps[i])+'</li>').join('')+'</ol>';
  return heading('Practice feedback',ok?'You have the sequence.':'Compare the two orders.')+'<h2>Your order'+mark(ok)+'</h2>'+list(r.selection)+(ok?'':'<h2>Correct order'+mark(true)+'</h2>'+list(ex.steps.map((_,i)=>i)));
 }
 if(step.kind==='exercise'&&ex.kind==='match')return heading('Practice feedback',ok?'The pairs match.':'Compare your matches.')+ex.pairs.map(([term,correct],i)=>'<p><strong>'+esc(term)+'</strong><br>'+esc(ex.pairs[r.selection[i]][1])+mark(r.selection[i]===i)+(r.selection[i]===i?'':'<br>'+esc(correct)+mark(true))+'</p>').join('');
 const choice=step.kind==='choice'?c.choice.options.find(o=>o.id===r.optionId):null;
 return heading('Practice feedback',(ok?'That’s right.':'Take another look.')+mark(ok))+(choice?'<p>Your choice · '+esc(choice.text)+'</p>'+(!ok?'<p>Correct choice · '+esc(c.choice.options.find(o=>o.correct).text)+mark(true)+'</p>':'')+'<p class="choice-explanation">'+esc(choice.feedback)+'</p>':draft.response?'<p>Your answer · '+esc(draft.response)+'</p>':'');
}

// Reading and feedback screens are excluded from the question budget.
export function writtenSteps(lib,round){
 const questions=round.plan.filter(step=>step.kind!=='read');
 const items=new Map(lib.items.map(item=>[item.id,item]));
 const gaps=questions.filter(step=>step.kind==='exercise'&&extraFor(items.get(step.itemId))?.kind==='cloze');
 const recall=questions.filter(step=>step.kind==='recall').reverse();
 const budget=Math.round(questions.length*0.15);
 const selected=new Set([...gaps,...recall].slice(0,budget).map(step=>step.id));
 for(const step of recall){const mode=items.get(step.itemId)?.revisions.at(-1).recallMode;if(mode==='typed')selected.add(step.id);if(mode==='aloud')selected.delete(step.id);}
 return selected;
}
export function studyView(lib,r,draft,sources,dueCount=0,subjects,languagePreference='auto'){
 const all=lib.lessonSessions||[];
 if(!r){
  const prev=all.findLast(r=>!r.completedAt&&sessionCurrent(lib,r));
  return card(heading('Your study','Study')+(prev?'<p>'+esc(prev.title)+'</p>'+resume('Resume section',prev):nav('Choose a section','sections','primary'))+(dueCount?button('Review '+dueCount+' due','data-do="start-due"'):'<p class="sub centered">No scheduled reviews due.</p>'));
 }
 if(!sessionCurrent(lib,r))return card(heading('Source updated','This section has a correction.')+'<p>Open the current section to study the revised material. Your earlier round stays in history.</p>'+nav('Choose a section','sections','primary'));
 const section=findSection(lib,r.sectionId),course=lib.sets.find(s=>s.id===section.setId);
 const context=compactTitle(course)+' / '+esc(section.title);
 const wrap=body=>card(body)+breadcrumbs(course,subjects,lib)+(course.id===spanishStarterId?button('How to practice','data-course-welcome','text-link'):'');
 const allSections=button('All sections','data-library-course="'+esc(course.id)+'"','text-link all-sections');
 if(r.completedAt){
  const e=sectionEvidence(lib,section),rounds=roundsFor(lib,section);
  return wrap('<div class="lesson-header"><p class="sub">'+context+'</p>'+allSections+'</div>'+heading(r.mode==='quick'?'Quick review':'Your section','Section results')+'<p><strong>'+e.recalled+' of '+e.recallTotal+' ideas recalled without hints</strong> at their latest check.</p>'+meter(e.covered,e.total)+'<p class="sub">'+fraction(e)+' · '+rounds.filter(r=>r.completedAt).length+' completed rounds</p>'+(e.weak.length?launch(section,'Relearn '+e.weak.length+' to revisit','weak','primary'):'')+launch(section,'Quick review · recall only','quick',e.weak.length?'':'primary')+launch(section,'Repeat section','learn','',true)+nav('Choose another section','sections')+disclosure('result-history','Review history',history(rounds)));
 }
 const step=r.plan[r.cursor],item=lib.items.find(i=>i.id===step.itemId),c=lessonContent(current(item)),ex=extraFor(item),result=r.results[r.cursor];
 const spanish=spanishStarterSupport(course.id,item.id,c);
 const choiceLanguage=spanish&&(languagePreference==='auto'?(spanish.englishFirst?'en':'es'):languagePreference);
 const practiceLanguage=spanish&&(languagePreference==='auto'?'en':languagePreference);
 const passageSettings=(part,defaultLanguage)=>spanish?{language:draft.languages?.[part]||defaultLanguage,persist:true}:{};
 const top='<div class="lesson-header"><p class="sub">'+context+(r.mode==='quick'?' · Quick review':'')+' · '+(r.cursor+1)+' of '+r.plan.length+'</p>'+allSections+'</div>'+(r.plan.some(step=>step.kind==='explain')?'<details><summary>Saved earlier round</summary><p>Your existing draft and checks are kept. New rounds use guided practice before recall.</p>'+launch(section,'Start a new guided round','learn','text-link',true)+'</details>':'');
 const skip=cmd('Skip for now','skip','minor');
 if(result){
  const why=c.explanation&&c.explanation!==c.answer?'<p>'+esc(c.explanation)+'</p>':'';
  const gap=step.kind==='exercise'&&ex?.kind==='cloze'?clozeParts(ex.template):null;
  return wrap(top+sessionMeter(r.cursor,r.plan.length)+'<div class="feedback-focus feedback" tabindex="-1" role="status">'+feedback(step,c,ex,result,draft)+'</div>'+(result.outcome==='skipped'?'':answerReference(c,gap,sources).replace('<summary>Read the source</summary>','<summary>Read the source</summary>'+why))+cmd('Continue','continue'));
 }
 let body='';
 if(step.kind==='read'){
  const topic=c.readingTitle||(/^DCF-\d+$/.test(item.id)&&c.revision===1?starterTopics[Number(item.id.slice(4))-1]:null)||section.title;
  body=heading('Read the idea',esc(topic))+passage(c.answer,'example','p','',authoredHelper(c,'answerAlternative'),passageSettings('example','es'))+(c.explanation&&c.explanation!==c.answer?passage(c.explanation,'explanation','p','sub',authoredHelper(c,'explanationAlternative'),passageSettings('explanation','es')):'')+sources(c)+button('Continue','data-read-next','primary');
 }
 else if(step.kind==='choice')body=promptHeading('Choose an answer',c.choice.question,authoredHelper(c,'questionAlternative'),passageSettings('question',choiceLanguage))+orderedOptions(c.choice.options,r.id+step.id).map(o=>button(esc(o.text),'data-direct-choice="'+esc(o.id)+'"')).join('')+skip;
 else if(step.kind==='exercise'&&ex.kind==='sequence'){
  const order=draft.order||[], tiles=ex.steps.map((_,n)=>n).reverse().filter(n=>!order.includes(n));
  body=promptHeading('Sequence practice',ex.question,authoredHelper(c,'practiceAlternative'),passageSettings('question',practiceLanguage))+'<p class="sub">Tap steps to build your answer. Tap a chosen step to remove it.</p><div class="tile-label">Your order · '+order.length+' of '+ex.steps.length+'</div><div class="tray tiles">'+(order.map((n,i)=>button('<span class="position">'+(i+1)+'</span>'+esc(ex.steps[n])+' ×','data-lesson-remove="'+i+'" aria-label="Remove step '+(i+1)+', '+esc(ex.steps[n])+'"','placed')).join('')||'<small>Choose your first step below.</small>')+'</div><div class="tiles">'+tiles.map(n=>button(esc(ex.steps[n]),'data-lesson-tile="'+n+'"')).join('')+'</div>'+cmd('Check order','check','primary practice-submit',tiles.length>0)+skip;
 }else if(step.kind==='exercise'&&ex.kind==='match'){
  body=promptHeading('Matching practice',ex.question,authoredHelper(c,'practiceAlternative'),passageSettings('question',practiceLanguage));
  body+=ex.pairs.map(([text],i)=>{
    const part='match-'+(i+1),field='m'+i;
    const label=passage(text,part,'label','',spanish?.englishRows?.[i]?translation(spanish.englishRows[i],'es','en'):null,
      {...passageSettings(part,'es'),forId:field});
    const options=ex.pairs.map((_,k)=>ex.pairs.length-1-k).map(k=>'<option value="'+k+'" '+(draft.matches?.[i]===k?'selected':'')+'>'+esc(ex.pairs[k][1])+'</option>').join('');
    return label+'<select class="match" id="'+field+'" data-lesson-match="'+i+'"><option value="">Choose a match</option>'+options+'</select>';
  }).join('');
  body+=cmd('Check matches','check','primary',!ex.pairs.every((_,i)=>Number.isInteger(draft.matches?.[i])))+skip;
 }
 else {
  const gap=step.kind==='exercise'?clozeParts(ex.template):null,points=selfCheckPoints(step,c,ex);
  if(draft.revealed)body=heading('Check your recall','What did you remember?')+(draft.response?'<p>Your answer<br>'+esc(draft.response)+'</p>':'')+answerReference(c,gap,sources)+'<fieldset><legend>Ideas I recalled</legend>'+points.map((p,n)=>'<label class="check"><input type="checkbox" data-lesson-point="'+n+'" '+(draft.points?.includes(n)?'checked':'')+' '+(draft.method==='unknown'?'disabled':'')+'>'+esc(p)+'</label>').join('')+'</fieldset>'+button('I remembered it all','data-lesson-rating="Good" '+(draft.method==='unknown'||draft.points?.length!==points.length?'disabled':''),'primary')+button('I missed part of it','data-lesson-rating="Again"');
  else {
   const prompt=gap?gap.before.trimEnd()+' […]'+gap.after:c.prompt;
   const written=!!draft.response||writtenSteps(lib,r).has(step.id);
   const helper=step.kind==='exercise'?authoredHelper(c,'practiceAlternative'):spanish?translation(spanish.spanishRecall,'en','es'):(c.courseSchema?null:undefined);
   const defaultLanguage=gap&&spanish?'es':languagePreference==='es'?'es':'en';
   body=promptHeading(gap?'Fill the gap':step.kind==='recall'?'From memory':'In your own words',prompt,helper,passageSettings('question',defaultLanguage));
   if(written)body+='<label for="lesson-response">Your answer</label><textarea id="lesson-response">'+esc(draft.response||'')+'</textarea>'+cmd('Compare my answer','reveal','primary',!draft.response?.trim())+button('I answered aloud','data-spoken','minor');
   else body+='<p>Say your answer to yourself, then check it.</p>'+button('I answered · Compare','data-spoken','primary');
   body+=cmd('I don’t know yet','unknown','minor')+skip;
  }
 }
 return wrap(top+sessionMeter(r.cursor,r.plan.length)+body);
}

function orderedOptions(options,seed){
 const weight=id=>{let h=2166136261;for(const ch of seed+id)h=Math.imul(h^ch.charCodeAt(0),16777619);return h>>>0;};
 return [...options].sort((a,b)=>weight(a.id)-weight(b.id));
}

// Local, authored alternatives. Exact passage keys prevent a revised text from inheriting an old translation.
const englishPassages = new Map([...pilotPassages,
 ['No conoces todavía el hotel. Pide uno con recepción las 24 horas.','You don’t know the hotel yet. Ask for one with a 24-hour front desk.'],
 ['Ya conoces el hotel Sol. Explica a una amiga por qué lo recomiendas.','You already know the Hotel Sol. Explain to a friend why you recommend it.'],
 ['El único alojamiento disponible queda lejos. Negocia una alternativa sin perder el requisito del transporte.','The only available accommodation is far away. Negotiate an alternative while keeping your transportation requirement.'],
 ['No llegó el paquete y nadie sabe por qué. Propón una explicación sin presentarla como un hecho.','The package hasn’t arrived and nobody knows why. Suggest an explanation without presenting it as a fact.'],
 ['Es de noche y la luz de la biblioteca sigue encendida. Da dos explicaciones posibles.','It’s nighttime and the library light is still on. Give two possible explanations.'],
 ['Una compañera afirma que el tren se canceló. Solo has visto que lleva retraso. Respóndele con cautela.','A colleague says the train was canceled. You’ve only seen that it’s delayed. Give her a cautious reply.'],
 ['Sabes que está lloviendo. Explica por qué mantienes un plan al aire libre.','You know it’s raining. Explain why you’re keeping your outdoor plans.'],
 ['La votación será mañana. Expresa que mantendrás tu postura incluso si pierdes.','The vote is tomorrow. Say that you’ll stand by your position even if you lose.'],
 ['Responde a alguien que quiere ampliar el horario del museo. Concede una ventaja y formula una objeción.','Respond to someone who wants to extend the museum’s hours. Acknowledge a benefit and raise an objection.'],
 ['Ayer no viste el aviso y perdiste el tren. Explica qué habría cambiado.','Yesterday you missed the notice and the train. Explain what would have changed.'],
 ['Transforma «No reservamos y nos quedamos sin mesa» en una hipótesis contraria a los hechos.','Turn “We didn’t book and were left without a table” into a statement imagining a different past.'],
 ['Una compañera lamenta una entrega tardía. Formula una hipótesis sobre el pasado y ofrece una medida para la próxima vez.','A colleague regrets a late delivery. Imagine a different past and suggest one thing to do next time.'],
 ['Quiero una habitación que […] al patio.','I want a room that […] the courtyard.'],
 ['Es posible que el mensajero se […] equivocado de calle.','It’s possible the courier […] taken the wrong street.'],
 ['Aunque mañana […]\u002c saldremos a la hora prevista.','Even if it […] tomorrow, we’ll leave at the planned time.'],
 ['Si nos […] avisado, habríamos cambiado de andén.','If they […] warned us, we would have changed platforms.'],
 ['Buscas un hotel cualquiera con piscina.','You’re looking for any hotel with a pool.'],
 ['¿Qué frase expresa ese requisito?','Which sentence expresses that requirement?'],
 ['¿Qué frase describe un hotel que ya conoces?','Which sentence describes a hotel you already know?'],
 ['El hotel está lejos. Solo te sirve con transporte nocturno.','The hotel is far away. It only works for you if there is transportation at night.'],
 ['¿Qué dices?','What do you say?'],
 ['¿Qué respuesta presenta la lluvia como una posible causa del retraso?','Which response suggests rain as a possible cause of the delay?'],
 ['Ves una luz encendida.','You see a light on.'],['¿Qué frase deja abiertas dos explicaciones?','Which sentence leaves two possible explanations open?'],
 ['El panel indica retraso.','The board shows a delay.'],['¿Qué puedes afirmar con certeza?','What can you say for certain?'],
 ['Ves la lluvia.','You can see the rain.'],['¿Qué frase reconoce ese hecho y mantiene el plan?','Which sentence acknowledges that fact and keeps the plan in place?'],
 ['Todavía no se ha votado.','The vote hasn’t taken place yet.'],['¿Qué frase trata la derrota como una posibilidad?','Which sentence treats losing as a possibility?'],
 ['¿Qué respuesta reconoce una ventaja antes de plantear una objeción?','Which response acknowledges an advantage before raising an objection?'],
 ['Ayer perdiste el tren.','Yesterday you missed the train.'],['¿Qué frase imagina un pasado distinto?','Which sentence imagines a different past?'],
 ['No reservasteis.','You didn’t make a reservation.'],['¿Qué frase imagina el resultado de haber reservado?','Which sentence imagines what would have happened if you had booked?'],
 ['¿Qué opción combina una hipótesis pasada con una medida futura?','Which option combines a hypothesis about the past with a future action?'],
 ['Busco un hotel que tenga recepción las veinticuatro horas.','I’m looking for a hotel with a 24-hour front desk.'],
 ['Expresa una necesidad y describe un hotel aún sin identificar.','This expresses a need and describes a hotel you haven’t identified yet.'],
 ['Te recomiendo el hotel Sol, que tiene recepción toda la noche.','I recommend the Hotel Sol, which has a front desk open all night.'],
 ['El indicativo presenta una característica conocida de un lugar concreto.','The indicative describes a known feature of a specific place.'],
 ['Me serviría uno más alejado siempre que hubiera un autobús nocturno. ¿Podría comprobarlo?','One farther away would work for me as long as there were a night bus. Could you check?'],
 ['Hay varias respuestas válidas. La condición debe dejar claro cuándo aceptarías la alternativa.','Several answers work. The condition should make clear when you would accept the alternative.'],
 ['Quizá se haya retrasado el reparto por la lluvia.','Perhaps the delivery was delayed by the rain.'],
 ['La hipótesis se refiere a algo que ya pudo haber ocurrido.','The hypothesis refers to something that may already have happened.'],
 ['Puede que quede alguien estudiando o que se hayan olvidado de apagarla.','Someone may still be studying, or they may have forgotten to turn it off.'],
 ['Una misma observación admite explicaciones distintas.','The same observation can have different explanations.'],
 ['Puede que lo hayan cancelado, pero el panel solo indica un retraso. Voy a preguntar.','They may have canceled it, but the board only shows a delay. I’ll ask.'],
 ['Distingue lo observado de lo que todavía es una conjetura.','Distinguish what you observed from what is still a guess.'],
 ['Aunque está lloviendo, mantendremos la visita porque hay zonas cubiertas.','Although it’s raining, we’ll go ahead with the visit because there are covered areas.'],
 ['Si presentas la lluvia como un hecho, puedes usar indicativo.','When you present the rain as a fact, you can use the indicative.'],
 ['Aunque pierda la votación, seguiré defendiendo la propuesta.','Even if I lose the vote, I’ll keep defending the proposal.'],
 ['El subjuntivo permite presentar una situación todavía hipotética.','The subjunctive lets you describe a situation that is still hypothetical.'],
 ['Es cierto que vendría más gente. Sin embargo, antes de ampliar el horario habría que contratar personal.','It’s true that more people would come. However, we’d need to hire staff before extending the hours.'],
 ['Una concesión específica facilita que la objeción sea comprensible.','Acknowledging a specific advantage makes the objection easier to understand.'],
 ['Si hubiera visto el aviso, habría salido antes.','If I had seen the notice, I would have left earlier.'],
 ['La condición y su consecuencia se sitúan en un pasado que ya no se puede cambiar.','Both the condition and its consequence belong to a past that can no longer be changed.'],
 ['Si hubiéramos reservado, habríamos conseguido una mesa.','If we had booked, we would have gotten a table.'],
 ['También vale «hubiésemos reservado». Se evalúan el tiempo y el sentido.','«Hubiésemos reservado» also works. What matters is the tense and the meaning.'],
 ['Si hubiéramos repartido las tareas antes, habríamos entregado a tiempo. La próxima vez podemos fijar dos revisiones.','If we had divided the work earlier, we would have delivered on time. Next time we can schedule two check-ins.'],
 ['Alterna una reflexión retrospectiva y una propuesta que todavía se puede aplicar.','Pair a reflection on the past with a suggestion you can still put into practice.'],
 ['Forma la recomendación. Empieza con «Te recomiendo».','Build the recommendation. Start with “I recommend.”'],
 ['Forma una hipótesis. Empieza con «Puede».','Build a hypothesis. Start with “Puede” (“It may be…”).'],
 ['Reconoce primero la lluvia y después expresa el plan.','First acknowledge the rain, then state the plan.'],
 ['Forma la hipótesis. Empieza con la condición.','Build the hypothesis. Start with the condition.']
]);
const plainPassages = new Map([
 ['Needs and feasibility → design → procurement/construction → verification → handover/operation. Decisions and evidence link the stages; changed assumptions can send work back.','First check what is needed and whether it can work. Design it, buy and build it, test it, then hand it over. New information can send the team back a step.'],
 ['Each stage produces decisions, deliverables or evidence needed downstream.','Each stage gives the next team decisions, work or proof it needs.'],
 ['Which description best captures the route to an operating facility?','Which answer best describes how a project goes from an idea to a working data center?'],
 ['The UPS supports continuity through short interruptions and power disturbances; a generator can support a longer loss of the normal supply when the designed backup arrangement takes over.','A UPS keeps equipment powered through a brief interruption. A generator can supply power for longer once the backup system takes over.'],
 ['How do OPR and BOD relate?','How do the owner’s project requirements and the basis of design fit together?'],
 ['The OPR describes the outcomes and criteria the owner needs. The BOD explains the design team\'s technical approach for meeting them.','One document says what the owner needs. The other explains how the design will meet those needs.'],
 ['A leaked password from another service will not also open your email. Email often controls resets for other accounts.','If a shopping password leaks, a different email password helps keep your inbox safe. Your inbox often lets you reset other passwords.'],
 ['Protecting the recovery channel limits how far a single breach can spread.','Keeping your inbox safe helps stop one stolen account from putting others at risk.'],
 ['A shopping account password leaks. What helps keep the same leak from opening your email?','Someone learns your shopping password. What helps keep them out of your inbox?']
]);
function authoredHelper(c,key){const text=c.presentation?.[key];return text?{text,kind:c.presentation.helperKind||'alternative',sourceLanguage:c.presentation.sourceLanguage||'',helperLanguage:c.presentation.helperLanguage||''}:c.courseSchema?null:undefined;}
const translation=(text,sourceLanguage,helperLanguage)=>({text,kind:'translation',sourceLanguage,helperLanguage});
const languageName=code=>({en:'English',es:'Spanish',fr:'French',de:'German',pt:'Portuguese'}[String(code).split('-')[0]]||code);
function passage(text,part,tag='p',cls='',alternative,{language,persist=false,forId}={}){
 const translated=alternative!==null&&englishPassages.has(text),alt=alternative===null?null:alternative||(translated?englishPassages.get(text):plainPassages.get(text));
 const attrs=(cls?' class="'+cls+'"':'')+(forId?' for="'+esc(forId)+'"':'');
 if(!alt)return '<'+tag+attrs+'>'+esc(text)+'</'+tag+'>';
 const meta=typeof alt==='object'?alt:{text:alt,kind:translated?'translation':'plain',sourceLanguage:translated?'es':'en',helperLanguage:'en'};
 const id='passage-'+part,label=meta.kind==='translation'?(meta.helperLanguage||'Translation').toUpperCase():meta.kind==='plain'?'Simpler':'Alternative';
 const name=meta.kind==='translation'?languageName(meta.helperLanguage)+' translation':meta.kind==='plain'?(meta.helperLanguage==='en'?'Plain English':'Plain language'):'Alternative wording';
 const alternate=meta.kind==='translation'&&meta.helperLanguage===language;
 const originalLabel=meta.kind==='translation'&&meta.sourceLanguage?meta.sourceLanguage.toUpperCase():'Original';
 const originalName='Original '+languageName(meta.sourceLanguage)+' for '+part;
 const helperName=name+' for '+part;
 return '<div class="passage"><'+tag+attrs+' id="'+id+'"><span'+(meta.sourceLanguage?' lang="'+esc(meta.sourceLanguage)+'"':'')+(alternate?' hidden':'')+'>'+esc(text)+'</span><span'+(meta.helperLanguage?' lang="'+esc(meta.helperLanguage)+'"':'')+(alternate?'':' hidden')+'>'+esc(meta.text)+'</span></'+tag+'>'+button(alternate?esc(originalLabel):esc(label),'data-passage="'+id+'" data-source-label="'+esc(originalLabel)+'" data-source-name="'+esc(originalName)+'" data-original-label="'+esc(label)+'" data-original-name="'+esc(helperName)+'" '+(persist?'data-remember-passage="'+esc(part)+'" ':'')+'aria-controls="'+id+'" aria-pressed="'+alternate+'" aria-label="'+esc(alternate?originalName:helperName)+'"', 'passage-toggle')+'</div>';
}
function promptHeading(kicker,text,alternative,options){
 if(alternative===null)return heading(kicker,esc(text));
 if(alternative)return '<div class="kicker">'+esc(kicker)+'</div>'+passage(text,'question','h1','',alternative,options);
 const split=text.indexOf(' ¿');
 const context=split>=0?text.slice(0,split):'';
 const question=split>=0?text.slice(split+1):text;
 const hasContext=englishPassages.has(context)&&englishPassages.has(question);
 return '<div class="kicker">'+esc(kicker)+'</div>'+(hasContext?passage(context,'context','p','prompt-context')+passage(question,'question','h1'):passage(text,'question','h1'));
}
