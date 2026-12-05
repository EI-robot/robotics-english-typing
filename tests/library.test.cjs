const {test}=require('node:test');const assert=require('node:assert/strict');
let lib;try{lib=require('../dist/library.js');}catch(e){if(e.code!=='MODULE_NOT_FOUND')throw e;}
test('CSV import handles BOM, escaped quotes, embedded commas and newlines',()=>{
 assert.ok(lib,'Library module missing');
 const r=lib.parseImport('\ufeffword,meaning,sentence\r\n"torque","转矩","Use torque, not force."\r\n"quote","引文","He said ""hello"".\nThen left."','terms.csv',[]);
 assert.equal(r.words.length,2);assert.equal(r.words[1].sentence,'He said "hello".\nThen left.');assert.equal(r.errors.length,0);
});
test('TSV and JSON map bilingual fields without inventing examples',()=>{
 assert.ok(lib);assert.equal(lib.parseImport('英文\t释义\t专业\nlatency\t延迟\t计算机','a.tsv',[]).words[0].domain,'计算机');
 const r=lib.parseImport('[{"word":"grasp","meaning":"抓持"}]','a.json',[]);assert.equal(r.words[0].sentence,'');
});
test('duplicate preview preserves homonyms in different domains and rejects empty rows',()=>{
 assert.ok(lib);const existing=[{word:'State',meaning:'状态',domain:'控制'}];
 const r=lib.parseImport('word,meaning,domain\n state ,状态,控制\nstate,州,地理\nbad,,控制','x.csv',existing);
 assert.equal(r.duplicates,1);assert.equal(r.words.length,1);assert.equal(r.errors.length,1);
});
test('malformed quoting and excessive input are reported before persistence',()=>{
 assert.ok(lib);assert.throws(()=>lib.parseImport('word,meaning\n"open,未闭合','a.csv',[]),/引号/);
 assert.throws(()=>lib.parseImport('x'.repeat(2000001),'a.csv',[]),/过大/);
});
test('workspace backups preserve custom identifiers and reject invalid progress',()=>{
 assert.ok(lib);const s=lib.emptyStore();s.words=[lib.newWord({word:'torque',meaning:'转矩',domain:'机械'})];
 const id=s.words[0].id;s.progress[id]={level:1,due:'2026-12-06',reviews:1,last:'2026-12-05'};
 assert.equal(lib.validStore(JSON.parse(JSON.stringify(s))),true);
 s.progress[id].due='tomorrow';assert.equal(lib.validStore(s),false);
});
test('practice prioritizes overdue reviews before new words and caps the session',()=>{
 assert.ok(lib);assert.equal(typeof lib.selectPractice,'function');
 const progress={due:{due:'2026-12-04'},future:{due:'2026-12-10'}};
 assert.deepEqual(lib.selectPractice([{id:'new'},{id:'future'},{id:'due'}],progress,'2026-12-05',2).map(w=>w.id),['due','new']);
});
