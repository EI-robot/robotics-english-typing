(function(){
 'use strict';
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const errors={sign_in_required:'请先使用 ChatGPT 登录，再使用 AI 助教。',account_changed:'账号已改变，请刷新页面后重试。',ai_not_configured:'站点暂未配置模型服务。',daily_limit_or_pending:'今日调用额度已用完，或请求仍在处理中。请稍后查看。',request_pending:'同一请求仍在处理，请稍后点击重试，不会重复扣用量。',previous_request_failed:'上一次请求未成功。修改输入后可发起新请求。',provider_balance:'模型账户余额不足，请联系站点维护者。',provider_auth:'模型服务认证失败，请联系站点维护者。',provider_busy:'模型服务繁忙，请稍后重试。',invalid_input:'请检查输入长度、专业、单词和释义。',image_storage_unavailable:'图像存储暂不可用。',input_too_long:'输入过长，请缩短内容后重试。'};
 window.LexiAI={mount};
 function mount(host,options){
  const read=(key,fallback)=>{try{const value=JSON.parse(options.read(key)||'null');return value??fallback;}catch{return fallback;}};
  const saved=read('ai:input',{}),launch=options.launch||{};
  let action=launch.action||saved.action||'dialogue',messages=launch.freshDialogue?[]:read('ai:dialogue',[]),cards=read('ai:cards',[]),busy=false,requestKey='',requestId='',recognizer=null;
  if(!Array.isArray(messages))messages=[];messages=messages.filter(m=>m&&['user','assistant'].includes(m.role)&&typeof m.content==='string').slice(-12);
  if(!Array.isArray(cards))cards=[];
  host.innerHTML=`<h1>Lexi · 专业英语助教</h1><p class="muted">围绕你的专业练表达、读材料、改写作，也把词义变成图像卡牌。AI 建议需要自行核对，不能代替专业判断。</p><div class="assistant-layout"><section class="panel assistant-input" aria-label="向助教发送练习"><div id="ai-status" role="status">正在检查 AI 服务…</div><p class="muted">仅在你点击发送后，将所填专业、材料和近期对话交给硅基流动处理。录音不上传本站；语音输入由浏览器服务提供。请求尝试计入每日额度，按 UTC 日期重置。</p><form id="ai-form" class="fields"><label>学习任务<select id="ai-action"><option value="dialogue">AI 情景对话</option><option value="reading">阅读讲解与理解题</option><option value="writing">写作反馈与改写</option><option value="explain">术语与用法解释</option><option value="image">图像学习卡牌</option></select></label><label>专业领域<input id="ai-domain" maxlength="100" value="${esc(launch.domain||saved.domain||window.LexiCloud?.profile?.domain||options.domain||'机器人与控制')}"></label><div id="ai-image-fields" class="wide fields" hidden><label>英文单词或术语<input id="ai-word" maxlength="100" value="${esc(launch.word||saved.word||'')}"></label><label>这次要记的中文含义<input id="ai-meaning" maxlength="300" value="${esc(launch.meaning||saved.meaning||'')}"></label></div><label id="ai-text-label" class="wide"><span id="ai-instruction"></span><textarea id="ai-text" maxlength="8000" rows="6">${esc(launch.text??saved.text??'')}</textarea></label><div class="toolbar wide"><button id="ai-send" class="primary" type="submit">发送给助教</button><button id="ai-mic" type="button">语音输入</button><button id="ai-clear" type="button">清空对话上下文</button></div></form></section><section class="panel assistant-feedback" aria-labelledby="ai-result-title"><h2 id="ai-result-title">学习反馈</h2><div id="ai-output" class="ai-output" aria-live="polite"></div><div class="toolbar"><button id="ai-speak">朗读英文回复</button><button id="ai-export">导出学习反馈</button></div><div id="ai-dialogue" class="ai-dialogue"></div></section></div><section class="panel"><h2>我的图像卡牌</h2><p class="muted">插画帮助联想词义；单词、音标和释义由网页显示。图像不代表精确的工程结构。</p><div id="ai-card-gallery" class="ai-card-gallery"></div></section>`;
  const $=s=>host.querySelector(s),status=text=>{if(host.isConnected)$('#ai-status').textContent=text;};
  $('#ai-action').value=action;
  $('#ai-output').textContent=launch.freshDialogue?'可修改练习场景，点击发送后开始对话。':options.read('ai:result')||'选择一个任务，开始本次学习。';
  function persistInput(){options.write('ai:input',JSON.stringify({action,domain:$('#ai-domain').value,text:$('#ai-text').value,word:$('#ai-word').value,meaning:$('#ai-meaning').value}));}
  function mode(){action=$('#ai-action').value;$('#ai-image-fields').hidden=action!=='image';$('#ai-text-label').hidden=action==='image';$('#ai-mic').hidden=action!=='dialogue';$('#ai-clear').hidden=action!=='dialogue';$('#ai-text').maxLength=action==='dialogue'?1200:8000;$('#ai-instruction').textContent=({dialogue:'用英文发消息，或用中文描述想练习的专业场景。',reading:'粘贴想读懂的英文材料（最多 8000 字符）。',writing:'粘贴需要反馈的英文草稿（最多 8000 字符）。',explain:'输入想理解的术语、搭配或英文问题。',image:''})[action];$('#ai-send').textContent=action==='image'?'生成图像卡牌':'发送给助教';}
  function renderDialogue(){$('#ai-dialogue').innerHTML=messages.map(m=>`<div class="ai-turn ${m.role}"><strong>${m.role==='user'?'你':'Lexi'}</strong><p>${esc(m.content)}</p></div>`).join('');}
  function renderCards(){$('#ai-card-gallery').innerHTML=cards.slice(-20).reverse().filter(c=>c&&/^[\da-f-]{36}$/i.test(c.imageId)).map(c=>`<article class="ai-image-card"><img src="/api/ai/images/${esc(c.imageId)}" alt="${esc(c.word)} 的 AI 词义插画" loading="lazy"><strong lang="en">${esc(c.word)}</strong><span>${esc(options.ipa(c.word)||'音标待补充')}</span><p>${esc(c.meaning)}</p><small>${esc(c.domain)} · AI 生成</small><a href="/api/ai/images/${esc(c.imageId)}" download="lexilab-card-image">下载插画</a></article>`).join('')||'<p class="muted">生成后保存在你的账号中，跨设备可查看。</p>';}
  async function call(path,body){
   const user=window.LexiCloud?.user;const response=await fetch('/api/ai/'+path,{method:body?'POST':'GET',credentials:'same-origin',cache:'no-store',headers:{...(body?{'Content-Type':'application/json'}:{}),...(user?{'X-Lexilab-Account':user.id}:{})},...(body?{body:JSON.stringify(body)}:{}),signal:AbortSignal.timeout(110000)});
   const data=await response.json();if(!response.ok||response.status===202)throw new Error(data.error||'provider_unavailable');return data;
  }
  async function refresh(){try{const data=await call('status');if(!host.isConnected)return;status(data.configured?`硅基流动已连接 · 今日文本 ${data.usage.text.used}/${data.usage.text.limit} 次，图像 ${data.usage.image.used}/${data.usage.image.limit} 次`:'模型服务尚未配置。');}catch(error){status(errors[error.message]||'无法连接 AI 服务，请稍后重试。');}}
  $('#ai-form').oninput=persistInput;$('#ai-action').onchange=()=>{mode();persistInput();};
  $('#ai-form').onsubmit=async event=>{
   event.preventDefault();if(busy)return;
   if(!window.LexiCloud?.user){status(errors.sign_in_required);return;}
   const body={action,domain:$('#ai-domain').value.trim(),text:$('#ai-text').value.trim(),...(action==='dialogue'?{history:messages.map(m=>({role:m.role,content:m.content.slice(0,1600)}))}:{}),...(action==='image'?{word:$('#ai-word').value.trim(),meaning:$('#ai-meaning').value.trim()}: {})};
   if((action==='image'&&(!body.word||!body.meaning))||(action!=='image'&&!body.text)){status('请先填写本次学习内容。');return;}
   const signature=JSON.stringify(body);if(signature!==requestKey){requestKey=signature;requestId=crypto.randomUUID();}
   busy=true;$('#ai-send').disabled=true;$('#ai-action').disabled=true;status(action==='image'?'正在生成并保存卡牌插画…':'助教正在准备回复…');
   try{
    const result=await call('task',{...body,requestId});if(!host.isConnected)return;
    if(action==='image'){cards.push(result);cards=cards.slice(-20);options.write('ai:cards',JSON.stringify(cards));renderCards();$('#ai-output').textContent=`图像卡牌已保存：${result.word} · ${result.meaning}`;}
    else{
     $('#ai-output').textContent=result.text;options.write('ai:result',result.text);
     if(action==='dialogue'){messages.push({role:'user',content:body.text.slice(0,1600)},{role:'assistant',content:result.text.slice(0,1600)});messages=messages.slice(-12);options.write('ai:dialogue',JSON.stringify(messages));renderDialogue();$('#ai-text').value='';persistInput();}
    }
    requestKey='';requestId='';await refresh();
   }catch(error){status(errors[error.message]||'本次请求未确认完成，请稍后重试。相同内容的重试不会重复调用模型。');}
   finally{busy=false;if(host.isConnected){$('#ai-send').disabled=false;$('#ai-action').disabled=false;}}
  };
  $('#ai-clear').onclick=()=>{messages=[];options.write('ai:dialogue','[]');renderDialogue();status('对话上下文已清空，已保存的阅读和写作不受影响。');};
  $('#ai-speak').onclick=()=>{const parts=$('#ai-output').textContent.match(/[A-Za-z][A-Za-z0-9\s'’.,:;!?()/-]+/g);if(parts?.length)options.speak(parts.join(' ').slice(0,2500));else status('当前回复没有可朗读的英文，请先生成英文内容。');};
  $('#ai-export').onclick=()=>options.download('lexilab-ai-feedback.txt',$('#ai-output').textContent,'text/plain;charset=utf-8');
  const Speech=window.SpeechRecognition||window.webkitSpeechRecognition;$('#ai-mic').disabled=!Speech;$('#ai-mic').title=Speech?'先识别为文字，审阅后再发送':'当前浏览器不支持语音输入，可继续打字对话';
  $('#ai-mic').onclick=()=>{try{recognizer=new Speech();recognizer.lang='en-US';recognizer.interimResults=false;recognizer.onresult=event=>{if(host.isConnected){$('#ai-text').value=event.results[0][0].transcript.slice(0,1200);persistInput();status('语音已转成文字，请审阅后点击发送。');}};recognizer.onerror=()=>status('语音输入未完成，请检查浏览器权限，或改用打字。');recognizer.start();status('请用英文说话。结束后可审阅文字，不会自动发送给模型。');}catch{status('语音输入未能开始，请改用打字。');}};
  options.onCleanup?.(()=>recognizer?.abort());mode();renderDialogue();renderCards();refresh();
 }
})();
