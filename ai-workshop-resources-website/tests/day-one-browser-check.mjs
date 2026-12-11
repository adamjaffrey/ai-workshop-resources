import assert from 'node:assert/strict';
import {once} from 'node:events';
import {chromium,webkit} from 'playwright';
import {createPhonePreview} from '../scripts/phone-preview.mjs';
const {server,password}=createPhonePreview({autoLogin:true});
server.listen(0,'127.0.0.1');await once(server,'listening');
const origin='http://127.0.0.1:'+server.address().port;
try {
 for(const engine of [chromium,webkit]){
  const browser=await engine.launch({headless:true,...(engine===chromium?{channel:'chrome'}:{})});
  try{
   for(const width of [390,1440]){
    const page=await browser.newPage({viewport:{width,height:900}}),errors=[];
    page.on('pageerror',error=>errors.push(error.message));
    await page.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>{window.copied=text;}}}));
    console.log(engine.name(),width,'open');
    await page.goto(origin+'/ai-workshop-resources');
    await page.waitForFunction(()=>!document.documentElement.hasAttribute('data-workshop-preparing'));
    assert.equal(await page.locator('h1').innerText(),'AI Workshop Resources');
    assert.equal(await page.locator('a.page-title-link').getAttribute('href'),'/ai-workshop-resources');
    assert.equal(await page.locator('.step-row').count(),3);
    assert.equal(await page.locator('.step-row').nth(2).locator('h3').innerText(),'System Brick Builder');
    assert.equal(await page.locator('.step-row').nth(2).locator('.slug').innerText(),'$system-brick-builder');
    const dayOneSetup = new Map();
    async function copySetup(id) {
     await page.locator('[data-copy="'+id+'"]').evaluate(button=>button.click());
     const text=await page.locator('#'+id).textContent();
     assert.equal(await page.evaluate(()=>window.copied),text);
     return text;
    }
    async function checkRows() {
     for(const [i,row] of (await page.locator('.step-row').all()).entries()){
      await row.locator('.step-title').scrollIntoViewIfNeeded();
      await page.waitForFunction(i=>document.querySelectorAll('.step-row')[i].classList.contains('is-revealed'),i);
      const [marker,card]=await row.evaluate(el=>[el.querySelector('.step-marker'),el.querySelector('article')].map(child=>({x:child.offsetLeft,y:child.offsetTop,offset:getComputedStyle(child).getPropertyValue('--reveal-offset').trim()})));
      assert.equal(card.offset,i%2?'64px':'-64px');
      assert.equal(marker.offset,card.offset);
      if(width>660)assert.equal(card.x<marker.x,i%2===1);
      else assert.ok(card.y>marker.y);
     }
    }
    await checkRows();
    for(const agent of ['codex','claude-code']){
     const choice=page.locator('[data-agent="'+agent+'"]');
     if(await choice.getAttribute('aria-pressed')!=='true')await choice.click();
     await page.waitForFunction(agent=>document.querySelector('[data-agent="'+agent+'"]').getAttribute('aria-pressed')==='true',agent);
     dayOneSetup.set(agent,[await copySetup('nodejs-setup'),await copySetup('python-setup')]);
     assert.deepEqual(await page.locator('.slug').allTextContents(),['nodejs-setup','python-setup',(agent==='codex'?'$':'/')+'system-brick-builder']);
     const brick=page.locator('.step-row').nth(2);
     assert.equal(await brick.locator('.code-label').textContent(),'Install with '+(agent==='codex'?'Codex':'Claude Code'));
     assert.equal(await brick.locator('[data-copy]').getAttribute('aria-label'),'Copy System Brick Builder Installation Prompt');
     const prompt=await copySetup('system-brick-builder');
     assert.ok(prompt.includes('--skill system-brick-builder --agent '+agent+' --global --yes'));
     assert.ok(prompt.includes('✅ **DONE:** System Brick Builder is installed.'));
     assert.ok(prompt.includes(agent==='codex'?'a dollar sign (`$`)':'a forward slash (`/`)'));
    }
    await page.locator('[data-anchor="step-3-system-brick-builder"]').click();
    assert.match(await page.evaluate(()=>window.copied),/\/ai-workshop-resources(?:\?[^#]*)?#step-3-system-brick-builder$/);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    await page.screenshot({path:'/tmp/day-one-'+engine.name()+'-'+width+'.png',fullPage:true});
    await page.goto(origin+'/ai-workshop-resources-v1');
    assert.equal(await page.locator('.step-row').count(),4);
    assert.equal(await page.locator('.step-purpose').nth(3).innerText(),'Install the Skill');
    await checkRows();
    for(const agent of ['codex','claude-code']){
     const choice=page.locator('[data-agent="'+agent+'"]');
     if(await choice.getAttribute('aria-pressed')!=='true')await choice.click();
     await page.waitForFunction(agent=>document.querySelector('[data-agent="'+agent+'"]').getAttribute('aria-pressed')==='true',agent);
     const setup=[await copySetup('nodejs-setup'),await copySetup('python-setup')];
     assert.deepEqual(setup,dayOneSetup.get(agent));
     const next = step => '➡️ **NEXT:** Return to the workshop page and proceed to Step ' + step + '.';
     assert.ok(setup[0].includes(next(2)));
     assert.ok(setup[1].includes(next(3)));
     for(const skill of ['system-blueprint-creator','system-build-assistant']){
      const prompt=await copySetup(skill);
      const codex=agent==='codex';
      assert.ok(prompt.includes('--agent '+agent+' --global --yes'));
      assert.ok(prompt.includes('Start a **new chat thread** in '+(codex?'Codex':'Claude Code')+'.'));
      assert.ok(prompt.includes((codex?'a dollar sign (`$`)':'a forward slash (`/`)')+' immediately followed by `'+skill+'`'));
      assert.doesNotMatch(prompt,codex?/Claude Code|claude-code|forward slash/:/Codex|--agent codex|dollar sign/);
      const success=prompt.split('### Success')[1];
      assert.ok(success.includes('➡️ **NEXT:** Follow the steps below to use the skill.\n\n## How to Use the Skill'));
      assert.doesNotMatch(success,/Return to the workshop page/);
     }
     assert.match(setup[0],/node --version/);
     assert.match(setup[1],/temporary virtual environment/);
     assert.match(setup[1],/You can use Python for the workshop and future projects/);
     const prefix=agent==='codex'?'$':'/';
     const expected=['nodejs-setup','python-setup',prefix+'system-blueprint-creator',prefix+'system-build-assistant'];
     await page.waitForFunction(expected=>JSON.stringify([...document.querySelectorAll('.slug')].map(el=>el.textContent))===JSON.stringify(expected),expected);
     assert.deepEqual(await page.locator('.slug').allTextContents(),expected);
     await page.reload();
     await page.waitForFunction(()=>!document.documentElement.hasAttribute('data-workshop-preparing'));
     assert.deepEqual(await page.locator('.slug').allTextContents(),expected);
     assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    }
    await page.goto(origin+'/ai-workshop-resources?login=false&theme=dark#step-3');
    await page.locator('#workshop-password').fill(password);
    await page.locator('#access-form button[type="submit"]').click();
    await page.waitForURL('**/ai-workshop-resources?theme=dark#step-3-system-brick-builder');
    assert.match(await page.locator('#system-brick-builder').textContent(),/--skill system-brick-builder --agent/);
    await page.goto(origin+'/ai-workshop-resources#step-4');
    await page.waitForTimeout(200);
    assert.deepEqual(errors,[]);
    await page.close();
   }
  }finally{await browser.close();}
 }
 console.log('Day 1: Chromium/WebKit, 390/1440px, both agents, exact prompt/copy, original page, login return, anchors and overflow passed.');
}finally{server.closeAllConnections();await new Promise(resolve=>server.close(resolve));}
