const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {DatabaseSync}=require('node:sqlite');
const engine=require('../dist/engine.js'),library=require('../dist/library.js'),course=require('../dist/course.js');
async function setup(fetcher){
 const file=path.join(__dirname,'../worker/ai.mjs');assert.ok(fs.existsSync(file),'AI backend must exist');
 const {createAI}=await import(require('node:url').pathToFileURL(file));const {createAPI}=await import(require('node:url').pathToFileURL(path.join(__dirname,'../worker/api.mjs')));
 const sql=new DatabaseSync(':memory:');for(const migration of ['0000_cloud.sql','0001_ai.sql'])sql.exec(fs.readFileSync(path.join(__dirname,'../drizzle',migration),'utf8'));
 const DB={prepare(query){let params=[];return{bind(...v){params=v;return this;},async first(){return sql.prepare(query).get(...params)||null;},async run(){return{meta:{changes:Number(sql.prepare(query).run(...params).changes)}};}};}};
 const objects=new Map(),BUCKET={async put(k,v,meta){objects.set(k,{body:v,httpMetadata:meta.httpMetadata});},async get(k){return objects.get(k)||null;}};
 const env={DB,BUCKET,SILICONFLOW_API_KEY:'test-secret-value',AI_TEXT_MODEL:'Qwen/Qwen3-8B',AI_IMAGE_MODEL:'Kwai-Kolors/Kolors'};
 const api=createAPI({engine,library,ids:course.items.map(i=>i.id),dayCount:140,ai:createAI({fetcher})});
 const request=(body,user='alice',url='/api/ai/task',method='POST')=>api(new Request('https://learn.example'+url,{method,headers:{...(user?{'oai-authenticated-user-id':user,'oai-authenticated-user-email':user+'@test.local'}:{}),Origin:'https://learn.example','Content-Type':'application/json'},...(method==='POST'?{body:JSON.stringify(body)}:{})}),env);
 return{request,env,sql,objects};
}
const task={requestId:'ce9e564b-ae5b-4b7c-b87b-e9c3953f8625',action:'writing',domain:'机器人',text:'The controller track a trajectory.'};
test('AI requires sign-in and sends bounded tutoring requests without disclosing credentials',async()=>{
 let calls=0;const {request}=await setup(async(url,options)=>{calls++;assert.equal(url,'https://api.siliconflow.cn/v1/chat/completions');const body=JSON.parse(options.body);assert.equal(body.enable_thinking,false);assert.ok(body.max_tokens<=1000);assert.match(body.messages[0].content,/English tutor/);return Response.json({choices:[{message:{content:'Use “tracks” with a singular subject.'}}]});});
 assert.equal((await request(task,null)).status,401);const response=await request(task);assert.equal(response.status,200);const body=await response.json();assert.match(body.text,/tracks/);assert.ok(!JSON.stringify(body).includes('test-secret-value'));assert.equal(calls,1);
 assert.equal((await request(task)).status,200);assert.equal(calls,1,'Same request ID must not spend twice');
 assert.equal((await request({...task,text:'Different input'})).status,409);
});
test('daily quota reservation is atomic and invalid prompts never call the provider',async()=>{
 let calls=0;const {request,env}=await setup(async()=>{calls++;return Response.json({choices:[{message:{content:'Useful answer.'}}]});});env.AI_TEXT_DAILY_LIMIT='1';
 assert.equal((await request({...task,action:'unknown'})).status,400);assert.equal((await request({...task,text:'x'.repeat(9000)})).status,400);
 const results=await Promise.all([request(task),request({...task,requestId:'4ee34c09-38d4-4646-a0a2-62c3c0223a62'})]);assert.deepEqual(results.map(r=>r.status).sort(),[200,429]);assert.equal(calls,1);
});
test('generated illustrations are stored privately and cannot be read by another account',async()=>{
 const {request,objects}=await setup(async(url)=>url.includes('images/generations')?Response.json({images:[{url:'https://s3.siliconflow.cn/example.png'}]}):new Response(new Uint8Array([137,80,78,71,13,10,26,10]),{headers:{'Content-Type':'image/png'}}));
 const response=await request({...task,action:'image',word:'grasp',meaning:'抓握'});assert.equal(response.status,200);const data=await response.json();assert.ok(data.imageId);assert.equal(objects.size,1);
 assert.equal((await request(null,'alice','/api/ai/images/'+data.imageId,'GET')).status,200);assert.equal((await request(null,'bob','/api/ai/images/'+data.imageId,'GET')).status,404);
});
test('provider failures are sanitized and untrusted image URLs are rejected',async()=>{
 const {request}=await setup(async()=>new Response('test-secret-value',{status:401}));const response=await request(task);assert.equal(response.status,502);assert.ok(!(await response.text()).includes('test-secret-value'));
 const second=await setup(async()=>Response.json({images:[{url:'http://127.0.0.1/private'}]}));assert.equal((await second.request({...task,action:'image',word:'grasp',meaning:'抓握'})).status,502);
});
test('valid PNG illustrations with generic object-storage content type are accepted',async()=>{
 const {request}=await setup(async(url)=>url.includes('images/generations')?Response.json({images:[{url:'https://s3.siliconflow.cn/example.png'}]}):new Response(new Uint8Array([137,80,78,71,13,10,26,10]),{headers:{'Content-Type':'application/octet-stream'}}));
 assert.equal((await request({...task,action:'image',word:'grasp',meaning:'抓握'})).status,200);
});
