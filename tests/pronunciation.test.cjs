const {test}=require('node:test');
const assert=require('node:assert/strict');
const course=require('../dist/course.js');
let pronunciations;
try{pronunciations=require('../dist/pronunciations.js');}catch(error){if(error.code!=='MODULE_NOT_FOUND')throw error;}
test('all 500 targets have offline US IPA and an identified transcription source',()=>{
  assert.ok(pronunciations,'Pronunciation data is not implemented yet');
  for(const item of course.items){
    const p=pronunciations[item.word];
    assert.ok(p,`Missing pronunciation: ${item.word}`);
    assert.match(p.ipa,/^\/[^/]+\/$/);
    assert.ok(/[^a-zA-Z\s/.-]/.test(p.ipa),`Not an IPA transcription: ${item.word}`);
    assert.ok(['dictionary','composed','reviewed'].includes(p.source));
    assert.ok(p.spoken?.trim());
  }
});
test('a known word keeps dictionary stress and compound terms identify their composed origin',()=>{
  assert.ok(pronunciations);
  assert.match(pronunciations.identify.ipa,/ˈ/);
  assert.equal(pronunciations['model predictive control'].source,'composed');
  assert.match(pronunciations['model predictive control'].ipa,/kənˈtɹoʊl/);
});
test('pronunciation preferences are optional for old backups and validated when present',()=>{
  const engine=require('../dist/engine.js'),state=engine.newState();
  assert.equal(engine.validateState(state,[],140),true);
  state.settings.autoPronounce='yes';
  assert.equal(engine.validateState(state,[],140),false);
  state.settings.autoPronounce=true;state.settings.speechRate=2;
  assert.equal(engine.validateState(state,[],140),false);
  state.settings.speechRate=.7;state.settings.voiceURI='us';
  assert.equal(engine.validateState(state,[],140),true);
});
