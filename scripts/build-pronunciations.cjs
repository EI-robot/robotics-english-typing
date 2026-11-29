// Generate a small offline subset; never derive IPA from browser speech output.
const fs=require('node:fs');
const path=require('node:path');
const course=require('../dist/course.js');
const overrides=require('../data/pronunciation-overrides.json');
const revision='972cd67dd5f96bc5660e28070cde26e3928abcd7';
async function main(){
  let text;
  if(process.argv[2])text=fs.readFileSync(process.argv[2],'utf8');
  else{const response=await fetch(`https://raw.githubusercontent.com/open-dict-data/ipa-dict/${revision}/data/en_US.txt`);if(!response.ok)throw new Error(`Dictionary download failed: HTTP ${response.status}`);text=await response.text();}
  const dict=new Map(text.split(/\r?\n/).map(line=>line.split('\t')));
  const clean=ipa=>ipa.replaceAll('/','').replaceAll('ɫ','l').trim();
  function lookup(word){
    const key=word.toLowerCase();
    if(overrides[key])return {ipa:overrides[key],source:'reviewed'};
    const found=dict.get(key);
    if(found)return {ipa:clean(found.split(', ')[0]),source:'dictionary'};
    return null;
  }
  const result={};
  for(const item of course.items){
    let value=lookup(item.word);
    if(!value){
      const pieces=item.word.toLowerCase().split(/[\s-]+/).map(word=>{const p=lookup(word);if(!p)throw new Error(`Missing pronunciation: ${word}`);return p.ipa;});
      value={ipa:pieces.join(' '),source:'composed'};
    }
    result[item.word]={ipa:`/${value.ipa}/`,source:value.source,spoken:item.word};
  }
  const output=`/* IPA subset: open-dict-data/ipa-dict ${revision}; see THIRD_PARTY_NOTICES.md. */\n(function(root){const data=${JSON.stringify(result,null,2)};if(typeof module!=='undefined'&&module.exports)module.exports=data;else root.Pronunciations=data;})(typeof globalThis!=='undefined'?globalThis:this);\n`;
  fs.writeFileSync(path.join(__dirname,'../dist/pronunciations.js'),output);
  console.log(`Generated ${Object.keys(result).length} offline pronunciations`);
}
main().catch(error=>{console.error(error.message);process.exitCode=1;});
