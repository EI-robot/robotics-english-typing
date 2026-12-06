const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
test('deployable Worker serves existing pages and protects cloud API',async()=>{
 require('node:child_process').execFileSync(process.execPath,['scripts/build-worker.cjs'],{cwd:path.join(__dirname,'..'),windowsHide:true});
 const source=fs.readFileSync(path.join(__dirname,'../dist/server/index.js'),'utf8');const {default:worker}=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
 const page=await worker.fetch(new Request('https://learn.example/studio.html'),{});assert.equal(page.status,200);assert.match(await page.text(),/cloud.js/);assert.match(page.headers.get('Content-Security-Policy'),/script-src 'self'/);
 const hero=await worker.fetch(new Request('https://learn.example/grasp-study.webp'),{});
 assert.equal(hero.status,200);assert.equal(hero.headers.get('Content-Type'),'image/webp');
 assert.deepEqual(Buffer.from(await hero.arrayBuffer()),fs.readFileSync(path.join(__dirname,'../dist/grasp-study.webp')));
 const api=await worker.fetch(new Request('https://learn.example/api/documents/studio'),{});assert.equal(api.status,401);
 assert.equal((await worker.fetch(new Request('https://learn.example/.env.local'),{})).status,404);
 assert.equal(await (await worker.fetch(new Request('https://learn.example/',{method:'HEAD'}),{})).text(),'');
});
