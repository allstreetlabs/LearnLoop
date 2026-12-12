import {createRequire} from 'node:module';
import {writeFileSync} from 'node:fs';
import {join} from 'node:path';
import assert from 'node:assert/strict';
import {personalTracksFixture} from './personal-tracks-preview.mjs';

const require=createRequire(import.meta.url);
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'C:/Users/studi/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const {app,dataDir,origin}=await personalTracksFixture(process.env.LEARNLOOP_TEST_ROOT);
const errors=[];
let browser;
try{
  browser=await chromium.launch({channel:'chrome',headless:true});
  const mobile=await browser.newContext({viewport:{width:390,height:840}});
  const owner=await mobile.newPage();owner.on('pageerror',error=>errors.push(error.message));
  await owner.goto(origin);await owner.getByRole('button',{name:'Open local library'}).click();
  const goAcct=page=>page.getByRole('button',{name:'My Account',exact:true}).click();
  await goAcct(owner);
  await owner.getByLabel('Display name').fill('Fictional course owner');
  await owner.getByRole('button',{name:'Save display name'}).click();
  await owner.getByText('Display name saved.').waitFor();
  assert.equal(await owner.getByRole('link',{name:'AllStreet Labs'}).getAttribute('href'),'https://allstreetlabs.com/');
  await owner.getByRole('button',{name:'Library',exact:true}).last().click();
  await owner.locator('[data-library-subject="group:industry-engineering"]').click();
  await owner.locator('[data-library-subject="petroleum-trade"]').click();
  await owner.getByRole('button',{name:'View sections',exact:true}).click();
  await owner.getByRole('button',{name:'Invite someone'}).click();
  await owner.getByLabel('I understand that the recipient keeps their accepted copy.').check();
  await owner.getByRole('button',{name:'Create invitation code'}).click();
  const code=await owner.locator('#created-code').inputValue();
  const firstRef=await owner.getByRole('button',{name:/Revoke invitation/}).getAttribute('aria-label');
  await owner.getByLabel('I understand that the recipient keeps their accepted copy.').check();
  await owner.getByRole('button',{name:'Create invitation code'}).click();
  await owner.waitForFunction(code=>document.querySelector('#created-code')?.value!==code,code);
  const otherCode=await owner.locator('#created-code').inputValue();
  const revoke=owner.getByRole('button',{name:/Revoke invitation/});
  assert.equal(await revoke.count(),2);
  const secondRef=(await revoke.evaluateAll(buttons=>buttons.map(b=>b.getAttribute('aria-label')))).find(ref=>ref!==firstRef);
  await owner.getByRole('button',{name:secondRef,exact:true}).click();
  await owner.getByRole('button',{name:secondRef,exact:true}).waitFor({state:'hidden'});
  assert.equal(await owner.getByRole('button',{name:firstRef,exact:true}).count(),1);
  const desktop=await browser.newContext({viewport:{width:1180,height:900}});
  const recipient=await desktop.newPage();recipient.on('pageerror',error=>errors.push(error.message));
  await recipient.goto(origin);await recipient.getByRole('button',{name:'Open local library'}).click();
  await goAcct(recipient);await recipient.getByRole('button',{name:'Local profiles',exact:true}).click();
  await recipient.getByLabel('Name',{exact:true}).fill('Fictional invite recipient');
  await recipient.getByRole('button',{name:'Create local profile'}).click();
  await recipient.locator('#profile-form').waitFor({state:'hidden'});
  await goAcct(recipient);await recipient.getByRole('button',{name:'Course invitations'}).click();
  await recipient.getByLabel('Invitation code',{exact:true}).fill(code);
  await recipient.getByRole('button',{name:'Preview course',exact:true}).click();
  await recipient.getByRole('heading',{name:'Petroleum Trade & Inspection Fundamentals'}).waitFor();
  const add=recipient.getByRole('button',{name:'Add to my library'});
  await recipient.getByLabel('Invitation code',{exact:true}).fill(otherCode);
  await add.waitFor({state:'hidden'});
  let started,release,finished;
  const requestStarted=new Promise(resolve=>{started=resolve;});
  const responseReady=new Promise(resolve=>{release=resolve;});
  const responseSent=new Promise(resolve=>{finished=resolve;});
  await recipient.route('**/api/course-invites',async route=>{
    if(route.request().postDataJSON()?.action!=='preview'){await route.continue();return;}
    const response=await route.fetch();
    started();
    await responseReady;
    await route.fulfill({response});
    finished();
  });
  await recipient.getByLabel('Invitation code',{exact:true}).fill(code);
  await recipient.getByRole('button',{name:'Preview course',exact:true}).click();
  await requestStarted;
  await recipient.getByLabel('Invitation code',{exact:true}).fill(otherCode);
  release();
  await responseSent;
  await recipient.unroute('**/api/course-invites');
  await recipient.getByRole('button',{name:'Preview course',exact:true}).click();
  await recipient.getByRole('alert').getByText('This invitation is no longer available to this account.').waitFor();
  assert.equal(await add.count(),0);
  await recipient.getByLabel('Invitation code',{exact:true}).fill(code);
  await recipient.getByRole('button',{name:'Preview course',exact:true}).click();
  await add.click();
  await recipient.getByText('0 of 17 ideas recalled without hints').waitFor();
  assert.equal(await recipient.getByRole('button',{name:'Invite someone'}).count(),0);

  await owner.getByRole('button',{name:'Library',exact:true}).last().click();
  await owner.locator('[data-library-subject="spanish"]').click();
  assert.equal(await owner.locator('.course-card').count(),2);
  await owner.setViewportSize({width:320,height:650});
  await owner.locator('[data-course-resume="ll-es-a1-first-conversations"]').click();
  const welcome=owner.getByRole('heading',{name:'How to practice'});
  await welcome.waitFor();
  const assertWelcomeAction=async()=>{
    await owner.evaluate(()=>window.scrollTo(0,0));
    const action=await owner.getByRole('button',{name:'Start learning',exact:true}).boundingBox();
    const nav=await owner.getByRole('navigation',{name:'Main'}).boundingBox();
    assert(action.y>=0&&action.y+action.height<=nav.y,{action,nav});
  };
  await assertWelcomeAction();
  await owner.locator('[data-passage="welcome-example"]').click();
  assert.equal(await owner.locator('#welcome-example span:visible').innerText(),'Elige un saludo.');
  await assertWelcomeAction();
  assert.equal(app.getLibrary().lessonSessions?.length||0,0);
  await owner.getByRole('button',{name:'Start learning',exact:true}).click();
  await owner.locator('[data-read-next]').waitFor();
  await owner.locator('[data-read-next]').click();
  await owner.locator('[data-direct-choice]').first().waitFor();
  assert.equal(await owner.locator('#passage-question span:visible').getAttribute('lang'),'en');
  async function keyboardFlip(toggle,passage,first,second){
    await toggle.focus();
    await owner.keyboard.press('Enter');
    await owner.locator('#'+passage+' span[lang='+second+']').waitFor();
    assert(await toggle.evaluate(b=>b===document.activeElement));
    await owner.keyboard.press('Space');
    await owner.locator('#'+passage+' span[lang='+first+']').waitFor();
    assert(await toggle.evaluate(b=>b===document.activeElement));
  }
  await keyboardFlip(owner.locator('[data-passage="passage-question"]'),'passage-question','en','es');
  const plan=app.getLibrary().lessonSessions.at(-1).plan;
  const matchIndex=plan.findIndex(step=>step.kind==='exercise');
  assert(matchIndex>1);
  const expectCursor=cursor=>owner.waitForFunction(cursor=>
    document.querySelector('.lesson-card progress')?.value===cursor,cursor);
  for(let cursor=1;cursor<matchIndex;cursor++){
    await expectCursor(cursor);
    if(plan[cursor].kind==='choice'){
      await owner.locator('[data-direct-choice]').first().click();
      await owner.locator('.feedback-focus').waitFor();
      await owner.locator('[data-lesson-command="continue"]').click();
    }else{
      assert.equal(plan[cursor].kind,'read');
      await owner.locator('[data-read-next]').click();
    }
  }
  await expectCursor(matchIndex);
  const first=owner.locator('[data-lesson-match="0"]');
  await first.waitFor();
  await first.selectOption('0');
  const row=owner.locator('[data-passage="passage-match-1"]');
  await keyboardFlip(row,'passage-match-1','es','en');
  await row.click();
  await owner.locator('#passage-match-1 span[lang=en]').waitFor();
  assert.equal(await first.inputValue(),'0');
  assert.equal(await owner.locator('#passage-match-1 span:visible').getAttribute('lang'),'en');
  assert.equal(await owner.locator('#passage-match-2 span:visible').getAttribute('lang'),'es');
  await owner.getByRole('button',{name:'How to practice',exact:true}).click();
  await owner.getByRole('button',{name:'Return to lesson'}).click();
  assert.equal(await first.inputValue(),'0');
  assert.equal(await owner.locator('#passage-match-1 span:visible').getAttribute('lang'),'en');
  assert.equal(await owner.getByRole('link',{name:'AllStreet Labs'}).count(),0);
  assert(await owner.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await owner.screenshot({path:join(dataDir,'matching-mobile.png'),fullPage:true});
  assert.deepEqual(errors,[]);
  const report={dataDir,checks:['account and footer','independent course copy','separate subjects in browse groups','welcome and English-first choice','independent matching rows and resume'],errors};
  writeFileSync(join(dataDir,'result.json'),JSON.stringify(report,null,2)+'\n');
  console.log(JSON.stringify(report));
}finally{
  if(browser)await browser.close();
  await new Promise(resolve=>app.server.close(resolve));
}
