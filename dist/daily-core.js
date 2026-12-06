(function (root) {
  'use strict';
  const termId = /^d(?:0[1-9]|1[0-4])-[1-3]$/;
  const object = value => value && typeof value === 'object' && !Array.isArray(value);
  const count = value => Number.isSafeInteger(value) && value >= 0;
  function date(value) {
    if (typeof value !== 'string' || !/^\d{4}-\d\d-\d\d$/.test(value)) return false;
    const parsed = new Date(value + 'T12:00:00Z');
    return !isNaN(parsed) && parsed.toISOString().slice(0, 10) === value;
  }

  const empty = () => ({version:1, lessons:{}, cards:{}, recalls:{}});
  const emptyLesson = () => ({typed:[], read:false, spoke:false, writing:''});
  const complete = lesson => lesson.typed.length === 3 && lesson.read && lesson.spoke && /[a-z]/i.test(lesson.writing);
  const nextLesson = (state, lessons) => lessons.find(lesson => !state.lessons[lesson.day]?.completed)?.day ?? null;

  function valid(state) {
    if (!object(state) || state.version !== 1 || !object(state.lessons) || !object(state.cards) || !object(state.recalls)) return false;
    if (!Object.entries(state.lessons).every(([day, lesson]) => {
      if (!/^(?:[1-9]|1[0-4])$/.test(day) || !object(lesson) || !Array.isArray(lesson.typed) ||
          new Set(lesson.typed).size !== lesson.typed.length || !lesson.typed.every(id => termId.test(id) && Number(id.slice(1,3)) === Number(day)) ||
          typeof lesson.read !== 'boolean' || typeof lesson.spoke !== 'boolean' || typeof lesson.writing !== 'string' || lesson.writing.length > 4000) return false;
      return lesson.completed === undefined || (date(lesson.completed) && complete(lesson));
    })) return false;
    if (!Object.entries(state.cards).every(([id, card]) => termId.test(id) && object(card) && date(card.due) && date(card.last) && count(card.level) && card.level <= 5 && count(card.reviews))) return false;
    const entries = Object.entries(state.recalls);
    return entries.length <= 90 && entries.every(([day, score]) => date(day) && object(score) && count(score.total) && count(score.correct) && score.correct <= score.total);
  }

  function collectDue({today, words, theme, course, studio, progress}) {
    const entries = new Map();
    function add(key, word, kind, id, card) {
      if (!card || card.due > today) return;
      if (!entries.has(key)) entries.set(key, {...word, key, due:card.due, sources:[]});
      const item = entries.get(key);
      if (card.due < item.due) item.due = card.due;
      item.sources.push({kind,id});
    }
    for (const word of words) {
      add(word.id, word, 'course', word.id, course?.cards[word.id]);
      add(word.id, word, 'studio', 'builtin:' + word.id, studio?.progress['builtin:' + word.id]);
    }
    for (const word of studio?.words ?? []) add(word.id, word, 'studio', word.id, studio.progress[word.id]);
    for (const word of theme) add(word.id, word, 'daily', word.id, progress.cards[word.id]);
    return [...entries.values()].sort((a,b) => a.due.localeCompare(b.due) || a.key.localeCompare(b.key));
  }

  function recordRecall(state, day, correct) {
    const score = state.recalls[day] ?? {total:0, correct:0};
    score.total++;
    if (correct) score.correct++;
    state.recalls[day] = score;
    const days = Object.keys(state.recalls).sort();
    for (const old of days.slice(0, Math.max(0, days.length - 90))) delete state.recalls[old];
  }

  const api = {empty, emptyLesson, complete, nextLesson, valid, collectDue, recordRecall};
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.LexiDaily = api;
})(globalThis);
