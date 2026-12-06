// Build an ESM Worker with the existing buildless UI embedded as static responses.
const fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..'),dist=path.join(root,'dist');
const course=require('../dist/course.js');
const assets={};
const pictures={};
for(const entry of fs.readdirSync(dist,{withFileTypes:true})){
 if(!entry.isFile())continue;
 const name=entry.name;
 if(/\.(html|css|js|txt|json)$/.test(name))assets['/'+name]=fs.readFileSync(path.join(dist,name),'utf8');
 if(name.endsWith('.webp'))pictures['/'+name]=fs.readFileSync(path.join(dist,name),'base64');
}
const validators=['engine.js','library.js','daily-core.js'].map(f=>fs.readFileSync(path.join(dist,f),'utf8')).join('\n');
const api=fs.readFileSync(path.join(root,'worker/ai.mjs'),'utf8')+'\n'+fs.readFileSync(path.join(root,'worker/api.mjs'),'utf8').replace("import {createAI} from './ai.mjs';",'');
const source=`${validators}\n${api}\nconst api=createAPI({engine:globalThis.LearningEngine,library:globalThis.LexiLibrary,daily:globalThis.LexiDaily,ids:${JSON.stringify(course.items.map(i=>i.id))},dayCount:${course.days.length}});
const assets=${JSON.stringify(assets)};
const pictures=${JSON.stringify(pictures)};
export default {async fetch(request,env){
 const url=new URL(request.url);
 if(url.pathname.startsWith('/api/'))return api(request,env);
 if(!['GET','HEAD'].includes(request.method))return new Response('Method not allowed',{status:405});
 const name=url.pathname==='/'?'/index.html':url.pathname;
 if(Object.hasOwn(pictures,name)){
  const image=request.method==='HEAD'?null:Uint8Array.from(atob(pictures[name]),byte=>byte.charCodeAt(0));
  return new Response(image,{headers:{'Content-Type':'image/webp','Cache-Control':'public, max-age=86400','X-Content-Type-Options':'nosniff'}});
 }
 const body=assets[name];if(body===undefined)return new Response('Not found',{status:404});
 const type=name.endsWith('.html')?'text/html; charset=utf-8':name.endsWith('.js')?'text/javascript; charset=utf-8':name.endsWith('.css')?'text/css; charset=utf-8':'text/plain; charset=utf-8';
 return new Response(request.method==='HEAD'?null:body,{headers:{'Content-Type':type,'Cache-Control':'no-cache','X-Content-Type-Options':'nosniff','Referrer-Policy':'same-origin','Content-Security-Policy':"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' blob:; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'"}});
}};\n`;
fs.mkdirSync(path.join(dist,'server'),{recursive:true});
fs.writeFileSync(path.join(dist,'server/index.js'),source);
fs.mkdirSync(path.join(dist,'.openai'),{recursive:true});
fs.copyFileSync(path.join(root,'.openai/hosting.json'),path.join(dist,'.openai/hosting.json'));
console.log(`Worker built: ${Object.keys(assets).length+Object.keys(pictures).length} assets, ${Buffer.byteLength(source)} bytes`);
