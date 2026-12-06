(function(){
 'use strict';
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const copy=v=>JSON.parse(JSON.stringify(v));
 const Cloud=window.LexiCloud={ready:false,attach};
 function attach(config){
  let user=null,profile=null,key=config.key,revision=0,dirty=false,inFlight=false,applying=false,conflict=false,sequence=0,timer,identityLost=false;
  const panel=document.createElement('section');panel.id='cloud-panel';panel.className='cloud-panel';
  const main=document.querySelector(config.main);main.before(panel);main.inert=true;
  panel.innerHTML='<p id="cloud-status" role="status">正在连接学习账号…</p><div id="cloud-account"></div><div id="cloud-conflict" hidden></div>';
  const status=text=>panel.querySelector('#cloud-status').textContent=text;
  const read=k=>{try{return JSON.parse(localStorage.getItem(k));}catch{return null;}};
  function metadata(){try{localStorage.setItem(key+':sync',JSON.stringify({revision,dirty}));}catch{status('浏览器无法保存缓存，请导出备份后继续。');}}
  function apply(data){applying=true;try{config.apply(copy(data),key);try{localStorage.setItem(key,JSON.stringify(data));}catch{status('本机缓存不可写，请及时导出备份。');}}finally{applying=false;}}
  function download(data,name){const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
  async function request(path,options={}){
   const response=await fetch('/api/'+path,{...options,cache:'no-store',credentials:'same-origin',signal:AbortSignal.timeout(12000),headers:{...(options.body?{'Content-Type':'application/json'}:{}),...(user?{'X-Lexilab-Account':user.id}:{}),...options.headers}});
   if(response.status===401){identityLost=!!user;throw Object.assign(new Error('sign_in_required'),{status:401});}
   let data;try{data=await response.json();}catch{throw new Error('cloud_unavailable');}
   if(!response.ok)throw Object.assign(new Error(data.error||'cloud_unavailable'),{status:response.status});return data;
  }
  function accountUI(){
   const host=panel.querySelector('#cloud-account');
   panel.dataset.mode=user?'account':'guest';
   if(!user){host.innerHTML=`<a id="cloud-signin" class="primary" target="_top" href="/signin-with-chatgpt?return_to=${encodeURIComponent(location.pathname)}">ChatGPT 注册 / 登录</a>`;return;}
   host.innerHTML=`<details ${profile?'':'open'}><summary>${esc(profile?.displayName||user.email)} · ${esc(profile?.domain||'设置你的专业')}</summary><p>使用 ChatGPT 登录，首次保存资料即可建立个人学习档案。词库、阅读和草稿仅对你的账号开放。</p><form id="cloud-profile" class="cloud-fields"><label>显示名称<input id="cloud-name" maxlength="80" required value="${esc(profile?.displayName||'')}"></label><label>专业领域<input id="cloud-domain" list="cloud-domains" maxlength="100" required value="${esc(profile?.domain||'')}"><datalist id="cloud-domains">${['机器人与控制','软件工程','机械工程','医疗健康','金融商务','法律','学术研究'].map(d=>`<option value="${d}">`).join('')}</datalist></label><label>每日学习<select id="cloud-minutes">${[20,25,30].map(n=>`<option value="${n}" ${n===(profile?.minutes||25)?'selected':''}>${n} 分钟</option>`).join('')}</select></label><button type="submit">保存学习资料</button></form><p class="muted">专业字段用于个人分类；各专业内容由内置资料或你导入的词库提供。</p></details><div class="cloud-actions"><button id="cloud-sync">立即同步</button><button id="cloud-guest">导入本机访客记录</button><button id="cloud-export">导出当前记录</button><a id="cloud-signout" target="_top" href="/signout-with-chatgpt?return_to=${encodeURIComponent(location.pathname)}">退出登录</a></div>`;
   host.querySelector('#cloud-profile').onsubmit=async event=>{
    event.preventDefault();const button=event.submitter;button.disabled=true;
    try{const result=await request('profile',{method:'PUT',body:JSON.stringify({displayName:host.querySelector('#cloud-name').value,domain:host.querySelector('#cloud-domain').value,minutes:Number(host.querySelector('#cloud-minutes').value)})});profile=result.profile;accountUI();status('学习资料已保存。');}catch{status('资料未保存，请检查连接或重新登录。');button.disabled=false;}
   };
   host.querySelector('#cloud-sync').onclick=()=>sync();
   host.querySelector('#cloud-export').onclick=()=>download(config.getState(),'lexilab-'+config.kind+'-backup.json');
   host.querySelector('#cloud-guest').onclick=async()=>{
    const guest=read(config.key);if(!config.validate(guest)){status('没有可导入的有效访客记录。');return;}
    if(!confirm('导入会替换当前账号在本页面的学习记录。请先导出当前记录。访客原始记录会保留。继续？'))return;
    try{const remote=await request('documents/'+config.kind);revision=remote.revision;apply(guest);dirty=true;sequence++;conflict=false;panel.querySelector('#cloud-conflict').hidden=true;metadata();await sync();}catch{status('尚未导入，请检查连接后重试。');}
   };
   host.querySelector('#cloud-signout').onclick=async event=>{
    event.preventDefault();clearTimeout(timer);await sync();
    if(dirty&&!confirm('还有未同步内容，已保留本机缓存。建议先导出备份，仍然退出？'))return;
    window.top.location.href=event.currentTarget?.href||'/signout-with-chatgpt?return_to='+encodeURIComponent(location.pathname);
   };
  }
  function showConflict(){
   conflict=true;status('发现另一个设备的修改。当前内容已留在本机，请选择要继续使用的版本。');
   const host=panel.querySelector('#cloud-conflict');host.hidden=false;host.innerHTML='<p>可以先下载两份记录，再决定保留哪一份。本功能不自动合并文章或草稿。</p><button id="cloud-both">下载两个版本</button><button id="cloud-use-remote">使用云端版本</button><button id="cloud-use-local">保留本机版本并上传</button>';
   host.querySelector('#cloud-both').onclick=async()=>{try{const remote=await request('documents/'+config.kind);download({kind:config.kind,local:config.getState(),cloud:remote.data},'lexilab-conflict-copies.json');}catch{status('下载云端记录失败，本机内容仍保留。');}};
   host.querySelector('#cloud-use-remote').onclick=async()=>{try{const remote=await request('documents/'+config.kind);if(remote.data&&!config.validate(remote.data))throw new Error();download(config.getState(),'lexilab-before-cloud-restore.json');revision=remote.revision;dirty=false;conflict=false;host.hidden=true;apply(remote.data||config.empty());metadata();status('已同步：正在使用云端版本。');}catch{status('云端读取失败，本机内容仍保留。');}};
   host.querySelector('#cloud-use-local').onclick=async()=>{try{const remote=await request('documents/'+config.kind);download({local:config.getState(),cloud:remote.data},'lexilab-before-overwrite.json');revision=remote.revision;dirty=true;sequence++;conflict=false;host.hidden=true;metadata();await sync();}catch{status('上传尚未完成，本机内容仍保留。');}};
  }
  async function sync(){
   clearTimeout(timer);if(!user||identityLost){if(identityLost)status('登录状态已失效；本机记录保留，请重新登录。');return;}
   if(inFlight||conflict)return;
   inFlight=true;
   try{
    if(!dirty){const remote=await request('documents/'+config.kind);if(dirty){if(remote.revision!==revision)showConflict();else timer=setTimeout(sync,800);return;}if(remote.revision!==revision){if(remote.data&&!config.validate(remote.data))throw new Error();revision=remote.revision;apply(remote.data||config.empty());metadata();}status('已同步 · 学习记录仅属于当前账号。');return;}
    const data=copy(config.getState()),sent=sequence;
    status('正在同步…');
    const result=await request('documents/'+config.kind,{method:'PUT',body:JSON.stringify({revision,data})});revision=result.revision;
    dirty=sequence!==sent;metadata();status(dirty?'本机已保存，等待同步…':'已同步 · '+new Date(result.updatedAt).toLocaleTimeString());
    if(dirty)timer=setTimeout(sync,800);
   }catch(error){
    if(error.status===409&&error.message==='revision_conflict')showConflict();
    else if(error.message==='account_changed'){identityLost=true;status('账号已发生变化。本机修改未上传，请刷新后重新选择账号。');}
    else if(error.status===413)status('记录超过云端单份 1.8 MB 限制，已留在本机，请导出并整理词库。');
    else status(error.status===401?'登录已失效，本机内容保留；请重新登录。':'本机已保存，云端未同步。连接恢复后点击立即同步。');
   }finally{inFlight=false;}
  }
  function changed(){
   if(applying||!Cloud.ready||!user)return;
   dirty=true;sequence++;metadata();if(!conflict){status('本机已保存，等待同步…');clearTimeout(timer);timer=setTimeout(sync,800);}
  }
  async function init(){
   try{
    if(location.protocol==='file:'){status('本地文件模式：请打开在线页面使用账号和云同步。');accountUI();return;}
    const me=await request('me');user=me.user;profile=me.profile;Cloud.user=user;Cloud.profile=profile;key=config.key+':user:'+encodeURIComponent(user.id);
    const cached=read(key),meta=read(key+':sync');revision=Number.isSafeInteger(meta?.revision)&&meta.revision>=0?meta.revision:0;dirty=!!meta?.dirty;
    apply(config.validate(cached)?cached:config.empty());accountUI();
    const remote=await request('documents/'+config.kind);
    if(remote.data&&!config.validate(remote.data))throw new Error('invalid_cloud_document');
    if(dirty&&remote.revision!==revision){showConflict();return;}
    if(!dirty){revision=remote.revision;apply(remote.data||config.empty());metadata();}
    status(dirty?'本机修改等待上传。':'已同步 · 当前账号的学习记录已恢复。');
   }catch(error){
    if(!user){accountUI();status(error.status===401?'访客进度保存在本机。':'登录连接暂不可用，当前以访客模式学习。');}
    else status('云端暂不可用，当前账号的本机缓存仍可继续学习。');
   }finally{Cloud.ready=true;main.inert=false;config.onReady?.();if(dirty&&!conflict&&!identityLost)sync();}
  }
  window.addEventListener('online',()=>sync());
  window.addEventListener('pagehide',()=>{if(dirty&&!conflict)sync();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&dirty&&!conflict)sync();});
  init();return {changed,sync};
 }
})();
