const assert = require('node:assert/strict');
const {test} = require('node:test');
const daily = require('../dist/daily-core.js');
const lessons = require('../dist/hand-lessons.js');
const library = require('../dist/library.js');

test('today reviews due cards across all sources without adding future cards', () => {
  const day = '2026-12-06';
  const card = due => ({due, level:1, reviews:1});
  const words = [{id:'w1', word:'grasp', meaning:'抓握'}, {id:'w2', word:'slip', meaning:'滑移'}];
  const custom = {id:'custom:test', word:'shear', meaning:'剪切'};
  const due = daily.collectDue({today:day, words, theme:[], course:{cards:{w1:card(day), w2:card('2026-12-07')}},
    studio:{words:[custom], progress:{'builtin:w1':card(day), 'custom:test':card('2026-12-04')}}, progress:daily.empty()});
  assert.deepEqual(due.map(item => item.word), ['shear','grasp']);
  assert.deepEqual(due[1].sources.map(item => item.kind), ['course','studio']);
  assert.deepEqual(library.selectPractice(words, {w1:card(day), w2:card('2026-12-07')}, day).map(w=>w.id), ['w1']);
});

test('the hand course has fourteen complete lessons and resume uses first incomplete day', () => {
  assert.equal(lessons.length, 14);
  const terms = lessons.flatMap(l => l.terms);
  assert.equal(new Set(terms.map(t => t.id)).size, 42);
  assert.equal(new Set(terms.map(t => t.word.toLowerCase())).size, 42);
  assert.ok(lessons.every(l => l.article.split(/\s+/).length >= 55 && l.options.length === 3 && l.answer < 3 && l.speaking && l.writing));
  const state = daily.empty();
  assert.equal(daily.nextLesson(state, lessons), 1);
  state.lessons[1] = {read:true, spoke:true, writing:'The contact was stable.', typed:lessons[0].terms.map(t=>t.id), completed:'2026-12-06'};
  assert.ok(daily.valid(state));
  assert.equal(daily.nextLesson(state, lessons), 2);
  state.lessons[1].typed.push('d02-1');
  assert.equal(daily.valid(state), false);
});
