(function(root){
 'use strict';
 const clean=v=>typeof v==='string'?v.trim():'';
 const key=w=>[w.word,w.meaning,w.domain].map(v=>clean(v).normalize('NFKC').toLowerCase().replace(/\s+/g,' ')).join('\u001f');
 const emptyStore=()=>({kind:'lexilab-studio-backup',version:1,words:[],readings:[],progress:{},drafts:{}});
 const aliases={word:['word','term','front','英文','单词','词汇'],meaning:['meaning','definition','back','释义','中文','翻译'],domain:['domain','subject','专业','领域'],ipa:['ipa','phonetic','音标'],phrase:['phrase','collocation','搭配'],sentence:['sentence','example','例句'],translation:['translation','sentence_translation','例句翻译','译文']};
 function fields(row){const result={};for(const [field,names]of Object.entries(aliases)){const name=Object.keys(row).find(k=>names.includes(k.trim().toLowerCase()));result[field]=clean(row[name]);}result.domain||='自定义';return result;}
 function table(text,sep){
  const rows=[];let row=[],field='',quoted=false,closed=false;
  for(let i=0;i<text.length;i++){
   const c=text[i];if(quoted){if(c==='"'){if(text[i+1]==='"'){field+='"';i++;}else{quoted=false;closed=true;}}else field+=c;}
   else if(c==='"'){if(field||closed)throw new Error('引号位置不正确');quoted=true;}
   else if(c===sep){row.push(field);field='';closed=false;}
   else if(c==='\n'||c==='\r'){if(c==='\r'&&text[i+1]==='\n')i++;row.push(field);if(row.some(x=>x.trim()))rows.push(row);row=[];field='';closed=false;}
   else{if(closed&&!/\s/.test(c))throw new Error('引号结束后有无效字符');if(!closed)field+=c;}
  }
  if(quoted)throw new Error('引号未闭合');row.push(field);if(row.some(x=>x.trim()))rows.push(row);return rows;
 }
 function parseImport(text,name,existing=[]){
  if(typeof text!=='string'||text.length>2000000)throw new Error('文件过大，最多 2 MB 文本');
  text=text.replace(/^\uFEFF/,'');let data;
  if(/\.json$/i.test(name)||/^[\s]*[\[{]/.test(text)){const json=JSON.parse(text);data=Array.isArray(json)?json:json.words;if(!Array.isArray(data))throw new Error('JSON 需要数组或 words 数组');}
  else{const first=text.split(/\r?\n/)[0],sep=first.includes('\t')?'\t':first.includes(',')?',':';';const rows=table(text,sep);if(rows.length<2)throw new Error('需要表头及至少一条词汇');const headers=rows.shift().map(x=>x.trim());if(new Set(headers).size!==headers.length)throw new Error('表头有重复列');data=rows.map(r=>Object.fromEntries(headers.map((h,i)=>[h,r[i]||''])));}
  if(data.length>5000)throw new Error('每次最多导入 5000 条');const seen=new Set(existing.map(key)),words=[],errors=[];let duplicates=0;
  data.forEach((row,index)=>{
   if(!row||typeof row!=='object'||Array.isArray(row)){errors.push(`第 ${index+1} 条不是词条对象`);return;}
   const w=fields(row);
   if(!w.word||!w.meaning||w.word.length>160||w.meaning.length>1000||w.domain.length>100||w.ipa.length>300||w.phrase.length>500||w.sentence.length>3000||w.translation.length>3000){errors.push(`第 ${index+1} 条：单词与释义必填，且字段长度需在限制内`);return;}
   const k=key(w);if(seen.has(k)){duplicates++;return;}seen.add(k);words.push(w);
  });return {words,errors,duplicates};
 }
 function newWord(w){return {...fields(w),id:'custom:'+globalThis.crypto.randomUUID(),source:clean(w.source)||'手动添加'};}
 function validStore(s){
  if(!s||s.kind!=='lexilab-studio-backup'||s.version!==1||!Array.isArray(s.words)||s.words.length>10000||!Array.isArray(s.readings)||s.readings.length>300||!s.progress||typeof s.progress!=='object'||Array.isArray(s.progress)||!s.drafts||typeof s.drafts!=='object'||Array.isArray(s.drafts))return false;
  if(s.selectedReading!==undefined&&(typeof s.selectedReading!=='string'||s.selectedReading.length>200))return false;
  const ids=new Set();for(const w of s.words){if(!w||typeof w.id!=='string'||!/^custom:[\w-]+$/.test(w.id)||ids.has(w.id)||!w.word||!w.meaning)return false;ids.add(w.id);for(const field of Object.keys(aliases))if(typeof w[field]!=='string'||w[field].length>3000)return false;}
  if(!s.readings.every(r=>r&&typeof r.id==='string'&&/^reading:[\w-]+$/.test(r.id)&&typeof r.title==='string'&&r.title.length<=200&&typeof r.domain==='string'&&r.domain.length<=100&&typeof r.text==='string'&&r.text.length<=20000))return false;
  if(!Object.entries(s.drafts).every(([k,v])=>k.length<200&&typeof v==='string'&&v.length<=30000))return false;
  return Object.entries(s.progress).every(([id,p])=>(ids.has(id)||/^builtin:w\d+$/.test(id))&&p&&Number.isInteger(p.level)&&p.level>=0&&p.level<=5&&Number.isInteger(p.reviews)&&p.reviews>=0&&typeof p.due==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(p.due)&&!isNaN(new Date(p.due+'T12:00:00Z'))&&new Date(p.due+'T12:00:00Z').toISOString().slice(0,10)===p.due);
 }
 function selectPractice(words,progress,today,limit=5){
  const rank=w=>!progress[w.id]?1:progress[w.id].due<=today?0:2;
  return words.filter(w=>rank(w)<2).sort((a,b)=>rank(a)-rank(b)||(progress[a.id]?.due||'').localeCompare(progress[b.id]?.due||'')).slice(0,limit);
 }
 const api={parseImport,newWord,emptyStore,validStore,key,selectPractice};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.LexiLibrary=api;
})(globalThis);
