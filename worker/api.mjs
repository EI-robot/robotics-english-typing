import {createAI} from './ai.mjs';
// Identity headers are supplied by Sites dispatch, never by browser form values.
// Do not expose this Worker directly behind a proxy that forwards untrusted identity headers.
const MAX_BYTES = 1800000;
const json = (data, status = 200) => Response.json(data, {
 status, headers: {'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Vary':'Cookie'}
});
async function readJSON(request) {
 if (!request.headers.get('content-type')?.toLowerCase().startsWith('application/json')) throw {status:415};
 const reader=request.body?.getReader();if(!reader)throw {status:400};
 const parts=[];let size=0;
 for(;;){const {value,done}=await reader.read();if(done)break;size+=value.length;if(size>MAX_BYTES){await reader.cancel();throw {status:413};}parts.push(value);}
 const bytes=new Uint8Array(size);let offset=0;for(const part of parts){bytes.set(part,offset);offset+=part.length;}
 try{return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));}catch{throw {status:400};}
}
export function createAPI({engine,library,daily,ids,dayCount,ai=createAI()}) {
 return async function api(request,env) {
  const url=new URL(request.url),path=url.pathname;
  const id=request.headers.get('oai-authenticated-user-id'),email=request.headers.get('oai-authenticated-user-email');
  if(!id||!email)return json({error:'sign_in_required'},401);
  const expected=request.headers.get('x-lexilab-account');
  if(expected&&expected!==id)return json({error:'account_changed'},409);
  if(!env.DB)return json({error:'cloud_unavailable'},503);
  if(!['GET','PUT','POST'].includes(request.method))return json({error:'method_not_allowed'},405);
  if(['PUT','POST'].includes(request.method)&&(request.headers.get('origin')!==url.origin||request.headers.get('sec-fetch-site')==='cross-site'))return json({error:'foreign_origin'},403);
  if(path.startsWith('/api/ai/'))return ai(request,env,id);
  if(request.method==='POST')return json({error:'method_not_allowed'},405);
  try{
   if(path==='/api/me'&&request.method==='GET'){
    const profile=await env.DB.prepare('SELECT display_name AS displayName, domain, minutes FROM learner_profiles WHERE user_id = ?').bind(id).first();
    return json({user:{id,email},profile});
   }
   if(path==='/api/profile'&&request.method==='PUT'){
    const body=await readJSON(request);
    if(!body||typeof body.displayName!=='string'||!body.displayName.trim()||body.displayName.length>80||typeof body.domain!=='string'||!body.domain.trim()||body.domain.length>100||![20,25,30].includes(body.minutes))return json({error:'invalid_profile'},400);
    const profile={displayName:body.displayName.trim(),domain:body.domain.trim(),minutes:body.minutes};
    await env.DB.prepare('INSERT INTO learner_profiles (user_id, display_name, domain, minutes, updated_at) VALUES (?, ?, ?, ?, ?) ON CONFLICT(user_id) DO UPDATE SET display_name=excluded.display_name, domain=excluded.domain, minutes=excluded.minutes, updated_at=excluded.updated_at').bind(id,profile.displayName,profile.domain,profile.minutes,new Date().toISOString()).run();
    return json({profile});
   }
   const kind=path.match(/^\/api\/documents\/(course|studio|daily)$/)?.[1];
   if(!kind||(kind==='daily'&&!daily))return json({error:'not_found'},404);
   if(request.method==='GET'){
    const row=await env.DB.prepare('SELECT payload, revision, updated_at AS updatedAt FROM learning_documents WHERE user_id = ? AND kind = ?').bind(id,kind).first();
    return json(row?{data:JSON.parse(row.payload),revision:row.revision,updatedAt:row.updatedAt}:{data:null,revision:0,updatedAt:null});
   }
   const body=await readJSON(request);
   if(!body||!Number.isSafeInteger(body.revision)||body.revision<0)return json({error:'invalid_revision'},400);
   const valid=kind==='daily'?daily.valid(body.data):kind==='studio'?library.validStore(body.data):engine.validateState(body.data,ids,dayCount);
   if(!valid)return json({error:'invalid_document'},400);
   const payload=JSON.stringify(body.data),now=new Date().toISOString();
   const result=body.revision===0
    ?await env.DB.prepare('INSERT INTO learning_documents (user_id, kind, payload, revision, updated_at) VALUES (?, ?, ?, 1, ?) ON CONFLICT(user_id, kind) DO NOTHING').bind(id,kind,payload,now).run()
    :await env.DB.prepare('UPDATE learning_documents SET payload = ?, revision = revision + 1, updated_at = ? WHERE user_id = ? AND kind = ? AND revision = ?').bind(payload,now,id,kind,body.revision).run();
   if(!result.meta.changes)return json({error:'revision_conflict'},409);
   return json({revision:body.revision+1,updatedAt:now});
  }catch(error){return json({error:error.status===413?'document_too_large':error.status?'invalid_request':'cloud_unavailable'},error.status||503);}
 };
}
