const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {DatabaseSync}=require('node:sqlite');
const engine=require('../dist/engine.js'),library=require('../dist/library.js'),course=require('../dist/course.js');
async function setup(){
 const file=path.join(__dirname,'../worker/api.mjs');assert.ok(fs.existsSync(file),'Cloud API must exist');
 const {createAPI}=await import(require('node:url').pathToFileURL(file));const sql=new DatabaseSync(':memory:');sql.exec(fs.readFileSync(path.join(__dirname,'../drizzle/0000_cloud.sql'),'utf8'));
 const DB={prepare(query){let params=[];return {bind(...values){params=values;return this;},async first(){return sql.prepare(query).get(...params)||null;},async run(){const r=sql.prepare(query).run(...params);return {meta:{changes:Number(r.changes)}};}};}};
 const api=createAPI({engine,library,ids:course.items.map(i=>i.id),dayCount:course.days.length});
 const request=(url,user,method='GET',body,origin='https://learn.example')=>api(new Request('https://learn.example/api/'+url,{method,headers:{...(user?{'oai-authenticated-user-id':user,'oai-authenticated-user-email':user+'@example.test'}:{}),...(body?{'Content-Type':'application/json',Origin:origin}:{} )},...(body?{body:JSON.stringify(body)}:{})}),{DB});
 return {request,sql};
}
test('anonymous visitors cannot read or write private cloud records',async()=>{
 const {request}=await setup();assert.equal((await request('me')).status,401);assert.equal((await request('documents/course',null,'PUT',{revision:0,data:engine.newState()})).status,401);
});
test('first registration stores a professional profile and keeps users separate',async()=>{
 const {request}=await setup();let r=await request('profile','alice','PUT',{displayName:'Alice',domain:'医疗健康',minutes:20});assert.equal(r.status,200);
 assert.equal((await (await request('me','alice')).json()).profile.domain,'医疗健康');assert.equal((await (await request('me','bob')).json()).profile,null);
 const data=engine.newState();data.notes['1']='Private engineering notes';assert.equal((await request('documents/course','alice','PUT',{revision:0,data,userId:'bob'})).status,200);
 assert.equal((await (await request('documents/course','bob')).json()).revision,0);assert.equal((await (await request('documents/course','alice')).json()).data.notes['1'],'Private engineering notes');
});
test('stale or simultaneous revisions cannot overwrite a newer document',async()=>{
 const {request}=await setup(),data=library.emptyStore();let r=await request('documents/studio','alice','PUT',{revision:0,data});assert.equal((await r.json()).revision,1);
 const responses=await Promise.all([request('documents/studio','alice','PUT',{revision:1,data}),request('documents/studio','alice','PUT',{revision:1,data})]);assert.deepEqual(responses.map(r=>r.status).sort(),[200,409]);
 assert.equal((await request('documents/studio','alice','PUT',{revision:0,data})).status,409);assert.equal((await (await request('documents/studio','alice')).json()).revision,2);
});
test('invalid documents and foreign origins are rejected',async()=>{
 const {request}=await setup();assert.equal((await request('documents/course','alice','PUT',{revision:0,data:{}})).status,400);
 assert.equal((await request('documents/unknown','alice')).status,404);assert.equal((await request('profile','alice','PUT',{displayName:'A',domain:'软件',minutes:2})).status,400);
 assert.equal((await request('documents/course','alice','PUT',{revision:0,data:engine.newState()},'https://evil.example')).status,403);
 assert.match((await request('documents/course','alice')).headers.get('Cache-Control'),/no-store/);
});
test('oversize UTF-8 requests cannot replace an existing document',async()=>{
 const {request}=await setup(),data=engine.newState();assert.equal((await request('documents/course','size-user','PUT',{revision:0,data})).status,200);
 data.notes['1']='文'.repeat(600000);assert.equal((await request('documents/course','size-user','PUT',{revision:1,data})).status,413);
 assert.deepEqual((await (await request('documents/course','size-user')).json()).data.notes,{});
});
test('an account switch cannot upload the previous account document',async()=>{
 const {createAPI}=await import(require('node:url').pathToFileURL(path.join(__dirname,'../worker/api.mjs')));
 const api=createAPI({engine,library,ids:[],dayCount:140});
 const response=await api(new Request('https://learn.example/api/documents/course',{headers:{'oai-authenticated-user-id':'bob','oai-authenticated-user-email':'bob@example.test','x-lexilab-account':'alice'}}),{DB:{}});
 assert.equal(response.status,409);assert.equal((await response.json()).error,'account_changed');
});
