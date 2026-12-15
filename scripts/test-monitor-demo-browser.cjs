// Optional headless browser regression: install Playwright + Chromium, then
// run node scripts/test-monitor-demo-browser.cjs (CHROMIUM_PATH overrides bundled Chromium).
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const http = require('node:http');
const path = require('node:path');
const {chromium} = require('playwright');

async function run(docRoot = path.resolve(__dirname, '../docs'), overrides = {}, releaseTag = '') {
  const versionedDemoAssets = ['assets/balmy-demo-model.js','assets/balmy.js','assets/balmy.css'];
  const types = {'.css':'text/css','.html':'text/html','.js':'application/javascript','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml'};
  const server = http.createServer(async (req,res)=>{
    const url = new URL(req.url,'http://127.0.0.1');
    const pathname = url.pathname;
    const relative = pathname.slice(1)+(pathname.endsWith('/')?'index.html':'');
    // An unversioned request can pick up an earlier deployment from a warm cache.
    if (versionedDemoAssets.includes(relative) && !url.searchParams.get('v')) {
      if (relative.endsWith('.js')) res.writeHead(200,{'content-type':'application/javascript'}).end('throw Error("Old unversioned demo JS from cache")');
      else res.writeHead(410).end();
      return;
    }
    const file = path.resolve(docRoot,relative);
    if (!file.startsWith(docRoot+path.sep)) {res.writeHead(404).end();return;}
    try {const payload = overrides[relative] ?? await fs.readFile(file);res.writeHead(200,{'content-type':types[path.extname(file)]||'application/octet-stream'}).end(payload);}
    catch {res.writeHead(404).end();}
  });
  await new Promise((resolve,reject)=>server.listen(0,'127.0.0.1',resolve).once('error',reject));
  let browser;
  try {
    browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH || undefined});
    for (const c of [
      {locale:'en',theme:'dark', viewport:{width:1366,height:900}},
      {locale:'en',theme:'light',viewport:{width:390,height:844}},
      {locale:'ru',theme:'dark',viewport:{width:390,height:844}},
      {locale:'ru',theme:'light',viewport:{width:1366,height:900}},
    ]) {
      const {locale,theme,viewport}=c;
      const page = await browser.newPage({viewport,colorScheme:theme,locale:locale==='ru'?'ru-RU':'en-US',reducedMotion:'reduce'});
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      await page.addInitScript(theme=>localStorage.setItem('balmy-site-preferences-v1',JSON.stringify({theme,appTheme:'system',autoAccent:false,motion:false})),theme);
      await page.goto('http://127.0.0.1:'+server.address().port+'/'+(locale==='ru'?'ru/':''));
      const assetVersions=await page.locator('script[src], link[rel="stylesheet"]').evaluateAll((nodes,assets)=>nodes.map(node=>new URL(node.src||node.href)).filter(url=>assets.includes(url.pathname.slice(1))).map(url=>url.searchParams.get('v')),versionedDemoAssets);
      assert.equal(assetVersions.length,versionedDemoAssets.length);
      assert.ok(assetVersions.every(Boolean),'Demo assets must bypass old unversioned browser caches');
      assert.equal(new Set(assetVersions).size,1,'HTML should select one revision for all three demo assets');
      if(releaseTag) {
        assert.ok(assetVersions.every(value=>value.endsWith('-release-'+releaseTag)),'Generated HTML versions demo assets for the current release');
        const downloads=page.locator('#downloadDialog');
        await page.locator('[data-download]').first().click();
        const packageUrl=(id)=>downloads.locator('#'+id).evaluate(el=>el.closest('a').getAttribute('href'));
        const baseUrl='https://github.com/shicatamo/Balmy/releases/download/'+releaseTag+'/';
        assert.equal(await packageUrl('setupName'),baseUrl+'Balmy-Setup-x64.exe');
        assert.equal(await packageUrl('portableName'),baseUrl+'Balmy-Portable-x64.zip');
        await downloads.locator('[data-arch="arm64"]').click();
        assert.equal(await packageUrl('setupName'),baseUrl+'Balmy-Setup-arm64.exe');
        assert.equal(await packageUrl('portableName'),baseUrl+'Balmy-Portable-arm64.zip');
        await downloads.locator('[data-close]').click();
        await downloads.waitFor({state:'hidden'});
      }
      const copy=locale==='ru'?'3 виртуальных монитора':'3 virtual displays';
      const note=page.locator('.previewnote .aboutbtn');
      assert.ok(await note.isVisible());
      assert.ok((await note.textContent()).includes(copy));
      const opener=page.locator('#demoPreview');
      if(await opener.isVisible())await opener.click();
      const names=locale==='ru'?{one:'Дисплей 1',two:'Дисплей 2',all:'Выбрать все мониторы',base:'Обычный',mixed:'Разные значения',global:'Общая для всех мониторов'}:{one:'Display 1',two:'Display 2',all:'Select all displays',base:'Neutral',mixed:'Mixed values',global:'Global across all displays'};
      const pick=name=>page.locator('#monitorMap').getByRole('button',{name,exact:true});
      const slider=(key,where='app')=>page.locator('input[data-where="'+where+'"][data-param="'+key+'"]');
      const set=(key,v,where='app')=>slider(key,where).fill(String(v));
      const val=(key,where='app')=>slider(key,where).inputValue();
      assert.equal(await page.locator('#app').getAttribute('data-material'),theme);
      assert.equal(await page.locator('#apptitle').textContent(),names.base);
      assert.equal(await page.locator('#app > .appfooter').count(),1,'Footer is part of the demo window, not a sibling overlay');
      assert.equal(await page.locator('#app > .appmain > #profilepage > #mainrows').count(),1);
      assert.equal(await page.locator('#app > .appmain > #profilepage #rgbrows').count(),1);
      assert.equal(await page.locator('#app > .appmain > #settingspage').count(),1);
      const checkLayout=async (expanded)=>{
        const measured=await page.locator('#app').evaluate((app,expanded)=>{
          const pick=(el)=>{const r=el.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom};};
          const children=[expanded?'#monitorMap':'#displayMode','.sliderrow','.appfooter'].map(selector=>pick(app.querySelector(selector)));
          return {app:pick(app),children,docWidth:document.documentElement.scrollWidth,windowWidth:innerWidth,appWidth:app.clientWidth,appScroll:app.scrollWidth};
        },expanded);
        for(const child of measured.children) {
          assert.ok(child.left>=measured.app.left-2&&child.right<=measured.app.right+2,'Display control, slider and footer stay within horizontally');
          if(viewport.width>=1051)assert.ok(child.top>=measured.app.top-2&&child.bottom<=measured.app.bottom+2,'Display control, slider and footer stay within the desktop window');
        }
        if(viewport.width<581) {
          assert.ok(measured.docWidth<=measured.windowWidth+2,'No horizontal overflow on the mobile page');
          assert.ok(measured.appScroll<=measured.appWidth+2,'No horizontal overflow in the mobile demo window');
        }
      };
      await checkLayout(false);
      assert.deepEqual(await page.locator('#depth option:not([disabled])').evaluateAll(options=>options.map(o=>o.value)),['8','7','6','5','4','3','2']);
      assert.equal(await val('gamma'),'0');
      assert.equal(await slider('gamma').evaluate(el=>el.style.getPropertyValue('--fill')),'50%');
      assert.ok((await page.locator('#mainrows').textContent()).includes(names.global));
      const mode=page.locator('#displayMode'), topology=page.locator('#topologySurface'), selectAllIcon=page.locator('#selectAllDisplays');
      assert.equal(await mode.getAttribute('aria-controls'),'topologySurface');
      assert.equal(await mode.getAttribute('aria-expanded'),'false');
      assert.ok(await mode.isVisible());
      assert.equal(await topology.isVisible(),false,'Start with a compact display row');
      assert.equal(await selectAllIcon.isVisible(),false);
      const compactHeight=await page.locator('.displayrow').evaluate(el=>el.getBoundingClientRect().height);
      await mode.press('Enter');
      assert.equal(await mode.getAttribute('aria-expanded'),'true');
      assert.ok(await topology.isVisible());
      assert.ok(await selectAllIcon.isVisible());
      await checkLayout(true);
      assert.ok(await page.locator('.displayrow').evaluate(el=>el.getBoundingClientRect().height)>compactHeight+50);
      assert.equal(await pick(names.one).getAttribute('aria-pressed'),'true');
      await set('gamma',60);await set('temp',35);await set('r',-10);await page.locator('#depth').selectOption('4');
      await pick(names.two).click();
      assert.equal(await val('gamma'),'0');assert.equal(await val('temp'),'0');assert.equal(await val('r'),'0');
      assert.equal(await page.locator('#depth').inputValue(),'8');
      await set('gamma',-60);await set('sat',-25);await set('b',18);
      await pick(names.one).click();
      assert.equal(await val('gamma'),'60');assert.equal(await val('temp'),'35');assert.equal(await val('r'),'-10');
      assert.equal(await val('b'),'0');assert.equal(await val('sat'),'-25');assert.equal(await page.locator('#depth').inputValue(),'4');
      const t=await page.locator('#monitorMap [data-tile]').evaluateAll(nodes=>Object.fromEntries(nodes.map(el=>{
        const box=el.getBoundingClientRect();return [Number(el.dataset.tile),{x:box.x,y:box.y,w:box.width,h:box.height}];
      })));
      assert.ok(t[1].x<t[0].x&&t[0].x<t[2].x,'Small, primary and medium displays follow their spatial order');
      assert.ok(t[0].y<t[2].y&&t[2].y<t[1].y,'Different resolution displays preserve their vertical offsets');
      assert.ok(t[1].w<t[2].w&&t[2].w<t[0].w&&t[1].h<t[2].h&&t[2].h<t[0].h);
      assert.ok(t[1].w>=48&&t[1].h>=30,'Smallest topology tile remains usable');
      const selectAll=page.getByRole('button',{name:names.all,exact:true});
      await selectAll.click();
      assert.equal(await page.locator('#monitorMap .topology-pick[aria-pressed=true]').count(),3);
      assert.equal(await slider('gamma').getAttribute('aria-valuetext'),names.mixed);
      assert.equal(await page.locator('#depth').inputValue(),'');
      await set('temp',44);
      await pick(names.two).click();
      assert.equal(await val('temp'),'44');
      const toggleThird=page.locator('#monitorMap [data-toggle-monitor="2"]');
      await toggleThird.click();
      assert.equal(await toggleThird.getAttribute('aria-pressed'),'true');
      // Collapsing changes the active target, without trashing the expanded selection.
      await mode.click();
      assert.equal(await mode.getAttribute('aria-expanded'),'false');
      assert.equal(await topology.isVisible(),false);
      assert.equal(await selectAllIcon.isVisible(),false);
      assert.equal(await page.locator('#depth').inputValue(),'4');
      assert.equal(await val('gamma'),'60','Compact mode only reads the primary display');
      await set('gamma',32);
      assert.equal(await val('sat'),'-25','Saturation stays shared in compact mode');
      await page.locator('[data-view="compare"]').click();
      assert.equal(await val('gamma','demo'),'32','Compact mode compares the primary display');
      await set('gamma',37,'demo');
      assert.equal(await val('gamma','demo'),'37','Editing the compact comparison targets the primary display');
      assert.equal(await page.locator('#compareview select').count(),0);
      await page.locator('[data-view="app"]').click();
      assert.equal(await val('gamma'),'37');
      await mode.click();
      assert.equal(await mode.getAttribute('aria-expanded'),'true');
      assert.equal(await toggleThird.getAttribute('aria-pressed'),'true','Expanded group selection survives');
      assert.equal(await pick(names.two).getAttribute('aria-pressed'),'true');
      assert.equal(await pick(names.one).getAttribute('aria-pressed'),'false');
      await page.locator('[data-view="compare"]').click();
      assert.equal(await page.locator('#compareview select').count(),0,'Comparison has no separate monitor picker');
      assert.equal(await val('gamma','demo'),'-60','Group preview retains the last individually selected display');
      await page.waitForFunction(()=>document.querySelector('#precisionRed').getAttribute('type')==='identity');
      assert.equal(await page.locator('#satMatrix').getAttribute('values'),'0.75');
      await page.locator('[data-view="app"]').click();
      await pick(names.one).click();
      await pick(names.two).click({modifiers:['Control']});
      assert.equal(await page.locator('#monitorMap .topology-pick[aria-pressed=true]').count(),2);
      await page.locator('[data-view="compare"]').click();
      assert.equal(await val('gamma','demo'),'37','Primary-only edits survive returning to multi-display mode');assert.equal(await val('sat','demo'),'-25');
      await page.waitForFunction(()=>document.querySelector('#precisionRed').getAttribute('type')==='discrete');
      assert.equal(new Set((await page.locator('#precisionRed').getAttribute('tableValues')).split(' ')).size,16);
      await page.locator('[data-view="app"]').click();
      const shortcuts=page.locator('.profilekey');
      await shortcuts.first().click();
      const key='Control+Shift+F9';
      await page.locator('#shortcutCapture').press(key);
      await page.locator('#shortcutSave').click();
      await page.locator('#hotkeysDialog').waitFor({state:'hidden'});
      await shortcuts.nth(1).click();
      await page.locator('#shortcutCapture').press(key);
      assert.ok((await page.locator('#shortcutMessage').textContent()).includes(names.base));
      assert.ok(await page.locator('#shortcutSave').isDisabled());
      assert.deepEqual(errors,[]);
      await page.reload();
      if(await opener.isVisible())await opener.click();
      assert.equal(await mode.getAttribute('aria-expanded'),'false','Compact is the default even after visiting expanded mode');
      assert.equal(await topology.isVisible(),false);
      assert.deepEqual(errors,[]);
      console.log(locale, theme, viewport.width+'px: compact/multi/preview regression passed');
      await page.close();
    }
  } finally {if(browser)await browser.close();await new Promise(resolve=>server.close(resolve));}
}
if(require.main===module){
  const [site,releaseJson]=process.argv.slice(2);
  const tag=releaseJson?JSON.parse(require('node:fs').readFileSync(releaseJson,'utf8')).tag_name:'';
  run(site?path.resolve(site):undefined,{},tag).catch(error=>{console.error(error);process.exitCode=1;});
}
module.exports=run;
