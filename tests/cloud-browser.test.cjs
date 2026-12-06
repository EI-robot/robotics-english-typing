const {test,before,after}=require('node:test');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {DatabaseSync}=require('node:sqlite');
const {chromium}=require('playwright');
const engine=require('../dist/engine.js'),library=require('../dist/library.js'),course=require('../dist/course.js');
let server,browser,sql,origin,providerCalls=0;
before(async()=>{
 const file=path.join(__dirname,'../worker/api.mjs');assert.ok(fs.existsSync(file));const {createAPI}=await import(require('node:url').pathToFileURL(file));sql=new DatabaseSync(':memory:');sql.exec(fs.readFileSync(path.join(__dirname,'../drizzle/0000_cloud.sql'),'utf8'));
 const DB={prepare(query){let params=[];return {bind(...v){params=v;return this;},async first(){return sql.prepare(query).get(...params)||null;},async run(){return {meta:{changes:Number(sql.prepare(query).run(...params).changes)}};}};}};
 sql.exec(fs.readFileSync(path.join(__dirname,'../drizzle/0001_ai.sql'),'utf8'));
 const {createAI}=await import(require('node:url').pathToFileURL(path.join(__dirname,'../worker/ai.mjs')));
 const objects=new Map(),BUCKET={async put(k,body,meta){objects.set(k,{body,httpMetadata:meta.httpMetadata});},async get(k){return objects.get(k)||null;}};
 const ai=createAI({fetcher:async url=>{providerCalls++;if(url.includes('images/generations'))return Response.json({images:[{url:'https://s3.siliconflow.cn/test.png'}]});if(url.startsWith('https://s3.'))return new Response(Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=','base64'),{headers:{'Content-Type':'image/png'}});return Response.json({choices:[{message:{content:'Use tracks with a singular subject. <img src=x onerror=alert(1)>'}}]});}});
 const api=createAPI({engine,library,ids:course.items.map(i=>i.id),dayCount:course.days.length,ai});
 // Test-only identity boundary: cookie simulates two independent Sites-authenticated browsers.
 server=http.createServer(async(req,res)=>{
  if(req.url.startsWith('/api/')){const user=req.headers.cookie?.match(/test_user=([\w-]+)/)?.[1];const headers=new Headers(req.headers);if(user){headers.set('oai-authenticated-user-id',user);headers.set('oai-authenticated-user-email',user+'@example.test');}
   const chunks=[];for await(const chunk of req)chunks.push(chunk);const result=await api(new Request(origin+req.url,{method:req.method,headers,...(chunks.length?{body:Buffer.concat(chunks)}:{})}),{DB,BUCKET,SILICONFLOW_API_KEY:'test-provider-key'});res.writeHead(result.status,Object.fromEntries(result.headers));res.end(Buffer.from(await result.arrayBuffer()));return;}
  const name=req.url.split('?')[0]==='/'?'index.html':req.url.split('?')[0].slice(1);if(!/^[\w.-]+$/.test(name)){res.writeHead(404).end();return;}
  try{res.setHeader('Content-Type',name.endsWith('.js')?'text/javascript':name.endsWith('.css')?'text/css':'text/html');res.end(fs.readFileSync(path.join(__dirname,'../dist',name)));}catch{res.writeHead(404).end();}
 });await new Promise(r=>server.listen(0,'127.0.0.1',r));origin='http://127.0.0.1:'+server.address().port;
 browser=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
});
after(async()=>{await browser?.close();await new Promise(r=>server?server.close(r):r());sql?.close();});
async function pageFor(user){const context=await browser.newContext();if(user)await context.addCookies([{name:'test_user',value:user,url:origin}]);const page=await context.newPage();await page.goto(origin+'/studio.html');return {context,page};}
async function ready(page){await page.waitForFunction(()=>window.LexiCloud?.ready===true);}
test('AI provides private feedback and image cards while guests cannot spend calls',async()=>{
 const guest=await pageFor();await ready(guest.page);assert.equal(await guest.page.locator('[data-tab="ai"]').count(),1,'AI navigation must exist');await guest.page.locator('[data-tab="ai"]').click();const beforeCalls=providerCalls;await guest.page.locator('#ai-text').fill('Help me practise an interview.');await guest.page.locator('#ai-send').click();assert.equal(providerCalls,beforeCalls);await guest.context.close();
 const {page,context}=await pageFor('ai-learner');const errors=[];page.on('pageerror',e=>errors.push(e.message));await ready(page);await page.locator('[data-tab="writing"]').click();await page.locator('#draft').fill('The controller track a trajectory.');await page.locator('[data-action="ai-writing"]').click();assert.equal(await page.locator('#ai-action').inputValue(),'writing');assert.equal(await page.locator('#ai-text').inputValue(),'The controller track a trajectory.');await page.locator('#ai-send').click();await page.waitForFunction(()=>document.querySelector('#ai-output').textContent.includes('Use tracks'));assert.equal(await page.locator('#ai-output img').count(),0);
 await page.locator('#ai-action').selectOption('image');await page.locator('#ai-word').fill('grasp');await page.locator('#ai-meaning').fill('抓握');await page.locator('#ai-send').click();await page.locator('#ai-card-gallery img').waitFor();await page.waitForFunction(()=>document.querySelector('#cloud-status').textContent.includes('已同步'));
 const next=await pageFor('ai-learner');await ready(next.page);await next.page.locator('[data-tab="ai"]').click();assert.equal(await next.page.locator('#ai-card-gallery img').count(),1);assert.ok(await next.page.locator('#ai-card-gallery').textContent().then(x=>x.includes('grasp')));
 await page.setViewportSize({width:390,height:844});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await page.screenshot({path:path.join(__dirname,'../test-results/ai-mobile.png'),fullPage:true});assert.deepEqual(errors,[]);await Promise.all([context.close(),next.context.close()]);
});
test('guest can browse; registration and writing sync restore on a second device',async()=>{
 const guest=await pageFor();await ready(guest.page);assert.match(await guest.page.locator('#cloud-panel').textContent(),/注册.*登录/);assert.ok((await guest.page.locator('#cloud-signin').getAttribute('href')).startsWith('/signin-with-chatgpt?return_to='));await guest.context.close();
 const first=await pageFor('learner-a');await ready(first.page);await first.page.locator('#cloud-name').fill('学习者 A');await first.page.locator('#cloud-domain').fill('医疗健康');await first.page.getByRole('button',{name:'保存学习资料',exact:true}).click();
 await first.page.locator('[data-tab="writing"]').click();await first.page.locator('#draft').fill('Independent measurements support a useful comparison.');await first.page.waitForFunction(()=>document.querySelector('#cloud-status').textContent.includes('已同步'));
 const second=await pageFor('learner-a');await ready(second.page);await second.page.locator('[data-tab="writing"]').click();assert.equal(await second.page.locator('#draft').inputValue(),'Independent measurements support a useful comparison.');assert.match(await second.page.locator('#cloud-panel').textContent(),/医疗健康/);
 const bob=await pageFor('learner-b');await ready(bob.page);await bob.page.locator('[data-tab="writing"]').click();assert.equal(await bob.page.locator('#draft').inputValue(),'');
 await Promise.all([first.context.close(),second.context.close(),bob.context.close()]);
});
test('simultaneous devices require conflict resolution',async()=>{
 const a=await pageFor('learner-conflict');await ready(a.page);await a.page.locator('[data-tab="writing"]').click();await a.page.locator('#draft').fill('Version one from device A.');await a.page.waitForFunction(()=>document.querySelector('#cloud-status').textContent.includes('已同步'));
 const b=await pageFor('learner-conflict');await ready(b.page);await b.page.locator('[data-tab="writing"]').click();
 await a.page.locator('#draft').fill('Version two from device A.');await a.page.waitForFunction(()=>document.querySelector('#cloud-status').textContent.includes('已同步'));
 await b.page.locator('#draft').fill('Competing version from device B.');await b.page.locator('#cloud-conflict').waitFor({state:'visible'});assert.equal(await b.page.locator('#draft').inputValue(),'Competing version from device B.');
 await b.page.getByRole('button',{name:'使用云端版本',exact:true}).click();await b.page.waitForFunction(()=>document.querySelector('#draft').value==='Version two from device A.');assert.equal(await b.page.locator('#draft').inputValue(),'Version two from device A.');
 await Promise.all([a.context.close(),b.context.close()]);
});
test('guest records require explicit migration and stay separate after account switching',async()=>{
 const {page,context}=await pageFor();await ready(page);await page.locator('[data-tab="writing"]').click();await page.locator('#draft').fill('Guest notes need an explicit import.');
 await context.addCookies([{name:'test_user',value:'learner-migration',url:origin}]);await page.reload();await ready(page);await page.locator('[data-tab="writing"]').click();assert.equal(await page.locator('#draft').inputValue(),'');
 page.once('dialog',d=>d.accept());await page.getByRole('button',{name:'导入本机访客记录',exact:true}).click();await page.waitForFunction(()=>document.querySelector('#cloud-status').textContent.includes('已同步'));assert.equal(await page.locator('#draft').inputValue(),'Guest notes need an explicit import.');
 await context.addCookies([{name:'test_user',value:'learner-switch',url:origin}]);await page.reload();await ready(page);await page.locator('[data-tab="writing"]').click();assert.equal(await page.locator('#draft').inputValue(),'');assert.ok(await page.evaluate(()=>localStorage.getItem('lexilab-studio-v1').includes('Guest notes')));await context.close();
});
test('original course settings and partial typing restore on another device',async()=>{
 const first=await pageFor('learner-course');await first.page.goto(origin);await ready(first.page);await first.page.locator('#duration').selectOption('30');await first.page.locator('[data-action="start"]').first().click();await first.page.locator('#typing').fill('cla');await first.page.waitForFunction(()=>document.querySelector('#cloud-status').textContent.includes('已同步'));
 const next=await pageFor('learner-course');await next.page.goto(origin);await ready(next.page);assert.equal(await next.page.locator('#duration').inputValue(),'30');await next.page.locator('[data-action="start"]').first().click();assert.equal(await next.page.locator('#typing').inputValue(),'cla');
 await next.page.setViewportSize({width:390,height:844});assert.ok(await next.page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await next.page.screenshot({path:path.join(__dirname,'../test-results/cloud-account-mobile.png'),fullPage:true});await Promise.all([first.context.close(),next.context.close()]);
});
test('offline edits remain cached and synchronize after connectivity returns',async()=>{
 const {page,context}=await pageFor('learner-offline');await ready(page);await page.locator('[data-tab="writing"]').click();await context.setOffline(true);await page.locator('#draft').fill('Offline content remains available.');await page.waitForTimeout(1600);assert.match(await page.locator('#cloud-status').textContent(),/本机|离线|未同步/);await context.setOffline(false);await page.getByRole('button',{name:'立即同步',exact:true}).click();await page.waitForFunction(()=>document.querySelector('#cloud-status').textContent.includes('已同步'));await context.close();
 const next=await pageFor('learner-offline');await ready(next.page);await next.page.locator('[data-tab="writing"]').click();assert.equal(await next.page.locator('#draft').inputValue(),'Offline content remains available.');await next.context.close();
});
