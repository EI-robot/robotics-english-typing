(function () {
  'use strict';
  const app = document.querySelector('#daily-main');
  const engine = window.LearningEngine;
  const daily = window.LexiDaily;
  const lessons = window.HandLessons;
  const words = window.CourseData.items;
  const theme = lessons.flatMap(lesson => lesson.terms);
  const baseKeys = {course:'lexilab-engineering-english-v1', studio:'lexilab-studio-v1'};
  const ids = words.map(word => word.id);
  const safe = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const today = () => engine.dateKey();
  const read = key => { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } };
  const store = (key, value) => localStorage.setItem(key, JSON.stringify(value));
  const account = () => window.LexiCloud.user?.id;
  const scopedKey = kind => baseKeys[kind] + (account() ? ':user:' + encodeURIComponent(account()) : '');
  let key = 'lexilab-daily-v1', progress = read(key), selected = null;
  if (!daily.valid(progress)) progress = daily.empty();
  let sourceData = {}, unavailable = [], review = null, hint = false, savingReview = false, message = '', refreshId = 0;

  function save() {
    try { store(key, progress); } catch { message = '浏览器无法保存本机记录，请使用账号区的导出按钮。'; }
    cloud.changed();
  }

  function notify(text) {
    message = text;
    const box = app.querySelector('#daily-message');
    if (box) { box.textContent = text; box.hidden = !text; }
  }

  async function request(kind, body) {
    const headers = {'X-Lexilab-Account':account()};
    if (body) headers['Content-Type'] = 'application/json';
    const response = await fetch('/api/documents/' + kind, {
      method:body ? 'PUT' : 'GET', credentials:'same-origin', cache:'no-store', headers,
      body:body ? JSON.stringify(body) : undefined, signal:AbortSignal.timeout(12000)
    });
    if (!response.ok) throw Object.assign(new Error('学习记录暂时无法读写。'), {status:response.status});
    return response.json();
  }

  function validSource(kind, data) {
    return kind === 'course' ? engine.validateState(data, ids, window.CourseData.days.length) : window.LexiLibrary.validStore(data);
  }

  async function loadSource(kind) {
    const local = scopedKey(kind);
    if (account() && read(local + ':sync')?.dirty) throw new Error('请先到原页面同步本机修改。');
    const entry = account() ? await request(kind) : {data:read(local)};
    if (entry.data !== null && !validSource(kind, entry.data)) throw new Error('存档格式无法读取。');
    return entry;
  }

  async function refresh() {
    const pass = ++refreshId;
    const kinds = ['course','studio'];
    const outcomes = await Promise.allSettled(kinds.map(loadSource));
    if (pass !== refreshId) return;
    sourceData = {};
    unavailable = [];
    for (const [index, result] of outcomes.entries()) {
      const kind = kinds[index];
      if (result.status === 'fulfilled') sourceData[kind] = result.value.data;
      else unavailable.push(kind === 'course' ? '原课程' : '专业工作台');
    }
    if (!review || review.index >= review.items.length) renderReview();
  }

  function speak(text) {
    if (!('speechSynthesis' in window)) { notify('此浏览器未提供朗读功能。'); return; }
    window.speechSynthesis.cancel();
    const speech = new SpeechSynthesisUtterance(text);
    speech.lang = 'en-US';
    speech.rate = 0.88;
    speech.onerror = event => { if (!['canceled','interrupted'].includes(event.error)) notify('朗读未能完成，可以继续使用原文练习。'); };
    window.speechSynthesis.speak(speech);
  }

  function due() {
    return daily.collectDue({today:today(), words, theme, course:sourceData.course, studio:sourceData.studio, progress});
  }

  function renderReview() {
    const region = app.querySelector('#daily-review');
    if (!region) return;
    const tasks = due();
    const score = progress.recalls[today()] ?? {correct:0,total:0};
    region.innerHTML = `<h2>5 分钟 · 到期复习</h2>
      <div class="daily-summary"><strong>${tasks.length} 项到期</strong><span>今日无提示答对 ${score.correct} / ${score.total} 项</span></div>
      ${unavailable.length ? `<p class="daily-notice">${safe(unavailable.join('、'))}的复习待同步。可先完成主题课。<button id="daily-refresh" type="button">重新读取</button></p>` : ''}
      <div id="daily-review-card"></div>`;
    const card = region.querySelector('#daily-review-card');
    if (!review) {
      card.innerHTML = tasks.length ? '<p>根据中文输入英文。每组最多 5 项，答错或看提示的词明天再练。</p><button id="daily-review-start" type="button" class="primary">先复习一组</button>' : '<p>当前没有可复习的到期词，可以开始下方主题课。</p>';
      return;
    }
    const item = review.items[review.index];
    if (!item) {
      card.innerHTML = '<p>本组已完成。可以继续今天的主题课。</p><button id="daily-review-start" type="button">再复习一组</button>';
      card.querySelector('button').disabled = !tasks.length;
      return;
    }
    card.innerHTML = `<p class="daily-term">${safe(item.meaning)}</p>
      <p class="muted">第 ${review.index + 1} / ${review.items.length} 项 · ${safe(item.sources.map(source => ({course:'原课程',studio:'工作台',daily:'灵巧手课程'})[source.kind]).join('、'))}</p>
      <form id="daily-review-form" class="daily-review-form"><label for="daily-answer">回忆英文</label>
        <input id="daily-answer" autocomplete="off" spellcheck="false" maxlength="160" required>
        <div class="toolbar"><button class="primary" type="submit">检查答案</button><button id="daily-reveal" type="button">查看提示</button></div>
      </form><p id="daily-review-feedback" class="daily-feedback" role="status"></p>`;
  }

  async function gradeSource(source, result) {
    if (source.kind === 'daily') {
      const previous = progress.cards[source.id];
      if (previous?.due <= today()) progress.cards[source.id] = engine.gradeCard(previous, result, today());
      return;
    }
    for (let attempt = 0; attempt < 3; attempt++) {
      const entry = await loadSource(source.kind);
      const cards = source.kind === 'course' ? entry.data?.cards : entry.data?.progress;
      const previous = cards?.[source.id];
      if (!previous || previous.due > today()) { sourceData[source.kind] = entry.data; return; }
      cards[source.id] = engine.gradeCard(previous, result, today());
      try {
        if (account()) await request(source.kind, {data:entry.data, revision:entry.revision});
        else store(scopedKey(source.kind), entry.data);
        sourceData[source.kind] = entry.data;
        return;
      } catch (error) {
        if (error.status !== 409 || attempt === 2) throw error;
      }
    }
  }

  function render() {
    const next = daily.nextLesson(progress, lessons);
    const day = selected ?? next ?? lessons.length;
    const lesson = lessons[day - 1];
    const state = progress.lessons[day] ?? daily.emptyLesson();
    const finished = lessons.filter(item => progress.lessons[item.day]?.completed).length;
    app.innerHTML = `<header class="daily-heading">
      <div><h1>今日 25 分钟</h1><p class="daily-intro">灵巧手抓握与接触控制</p></div>
      <div class="theme-progress"><label for="theme-progress">主题课 <strong>${finished} / 14</strong></label><progress id="theme-progress" max="14" value="${finished}"></progress></div>
      </header>
      <nav class="daily-plan" aria-label="今日安排"><a href="#daily-review"><strong>到期复习</strong><span>5 分钟</span></a><a href="#daily-reading"><strong>拼写与听读</strong><span>7 分钟</span></a><a href="#daily-speaking"><strong>口语复盘</strong><span>8 分钟</span></a><a href="#daily-writing"><strong>写作总结</strong><span>5 分钟</span></a></nav>
      <p id="daily-message" class="daily-notice" role="status" ${message ? '' : 'hidden'}>${safe(message)}</p>
      <section class="panel" id="daily-review"></section>
      <section class="panel lesson-picker"><h2>灵巧手课程目录</h2><p>${next ? `下一课是第 ${next} 天，也可以回看已学的课次。` : '已完成主题课，可以回看任意课次。'}</p>
      <div class="daily-tabs" aria-label="选择课次">${lessons.map(item => `<button type="button" data-day="${item.day}" ${day === item.day ? 'aria-current="step"' : ''} aria-label="第 ${item.day} 天 ${safe(item.title)}">${item.day}${progress.lessons[item.day]?.completed ? ' ✓' : ''}</button>`).join('')}</div></section>
      <div class="daily-grid">
        <section class="panel daily-wide" id="daily-reading"><h2>第 ${day} 天 · ${safe(lesson.title)}</h2>
          <div class="lesson-material"><div class="lesson-terms"><h3>拼写目标词</h3>
          ${lesson.terms.map((term,index) => `<form class="daily-spelling" data-term="${index}"><p class="daily-term"><span lang="en">${safe(term.word)}</span> · ${safe(term.meaning)}</p><label for="daily-typing-${index}">拼写术语</label><input id="daily-typing-${index}" maxlength="100" autocomplete="off" spellcheck="false" required> <button type="submit">检查</button><p class="daily-feedback" role="status">${state.typed.includes(term.id) ? '本词已练习' : ''}</p></form>`).join('')}
          </div><div class="lesson-text">
          <div class="lesson-text-heading"><h3>短文与理解题</h3><button type="button" id="daily-listen">朗读短文</button></div>
          <p class="reading-text" lang="en">${safe(lesson.article)}</p>
          <form id="daily-quiz"><fieldset class="daily-question"><legend lang="en">${safe(lesson.question)}</legend>${lesson.options.map((option,index) => `<label lang="en"><input type="radio" name="answer" value="${index}" required> ${safe(option)}</label>`).join('')}</fieldset><button type="submit">检查理解</button><p class="daily-feedback" role="status">${state.read ? '理解题已通过' : ''}</p></form>
          </div></div>
        </section>
        <section class="panel" id="daily-speaking"><h2>8 分钟 · 口语复盘</h2><p lang="en">${safe(lesson.speaking)}</p>
          ${day > 1 ? `<p>先试着用上一课的「${safe(lessons[day-2].terms[0].meaning)}」说一个新句子，再进入对话。</p>` : '<p>先自己说 60 秒，再听或读助教的追问。</p>'}
          <div class="toolbar"><button type="button" id="daily-speak-prompt">朗读场景</button><button type="button" data-ai="dialogue">用 AI 练口语</button></div>
          <label class="daily-check"><input type="checkbox" id="daily-spoke" ${state.spoke ? 'checked' : ''}> 我已用英文复述或完成对话</label>
        </section>
        <section class="panel" id="daily-writing"><h2>5 分钟 · 写作总结</h2><label for="daily-draft">${safe(lesson.writing)} 建议写 50 词。</label>
          <textarea id="daily-draft" maxlength="4000" rows="5">${safe(state.writing)}</textarea><p id="daily-count" class="muted"></p><button type="button" data-ai="writing">用 AI 检查草稿</button>
        </section>
        <section class="panel daily-wide daily-finish-panel"><div><h2>本课进度</h2><p id="daily-checklist"></p></div><div class="toolbar"><button id="daily-finish" type="button" class="primary">完成第 ${day} 天</button>${state.completed && next ? `<button type="button" data-day="${next}">打开第 ${next} 天</button>` : ''}</div></section>
      </div>`;
    renderReview();
    updateChecklist(state);
  }

  function activeLesson() {
    const day = selected ?? daily.nextLesson(progress, lessons) ?? lessons.length;
    return [lessons[day - 1], progress.lessons[day] ??= daily.emptyLesson()];
  }

  function updateChecklist(state) {
    app.querySelector('#daily-count').textContent = `${(state.writing.match(/[A-Za-z]+(?:['’-][A-Za-z]+)*/g) ?? []).length} 个英文词`;
    app.querySelector('#daily-checklist').textContent = state.completed ? `${state.completed} 已记录完成。` :
      `拼写 ${state.typed.length}/3 · 听读 ${state.read ? '已完成' : '待完成'} · 口语 ${state.spoke ? '已完成' : '待完成'} · 写作 ${/[a-z]/i.test(state.writing) ? '已保存' : '待完成'}`;
    app.querySelector('#daily-finish').disabled = !!state.completed || !daily.complete(state);
  }

  app.addEventListener('input', event => {
    if (!['daily-spoke','daily-draft'].includes(event.target.id)) return;
    const [, state] = activeLesson();
    if (event.target.id === 'daily-spoke') state.spoke = event.target.checked;
    else state.writing = event.target.value;
    if (!daily.complete(state)) delete state.completed;
    save();
    updateChecklist(state);
  });

  app.addEventListener('submit', async event => {
    event.preventDefault();
    const form = event.target;
    if (form.id === 'daily-review-form') {
      if (savingReview || !review) return;
      const item = review.items[review.index];
      const correct = engine.matches(form.querySelector('input').value, item.word);
      const feedback = app.querySelector('#daily-review-feedback');
      if (form.dataset.finished) return;
      savingReview = true;
      const buttons = [...form.querySelectorAll('button,input')];
      buttons.forEach(button => button.disabled = true);
      try {
        for (const source of item.sources) await gradeSource(source, {correct, assisted:hint});
        daily.recordRecall(progress, today(), correct && !hint);
        save();
        form.dataset.finished = 'true';
        feedback.textContent = correct && !hint ? '无提示答对，已安排下次复习。' : `答案是 ${item.word}。已安排明天复习。`;
        const next = document.createElement('button');
        next.type = 'button';
        next.id = 'daily-review-next';
        next.textContent = '继续';
        feedback.after(next);
        next.focus();
      } catch {
        feedback.textContent = '部分记录暂时未保存。请检查云同步后用同一答案重试。';
        buttons.forEach(button => button.disabled = false);
      } finally { savingReview = false; }
      return;
    }
    const [lesson, state] = activeLesson();
    const feedback = form.querySelector('.daily-feedback');
    if (form.id === 'daily-quiz') {
      if (Number(new FormData(form).get('answer')) !== lesson.answer) { feedback.textContent = '再读一遍材料，找出支持答案的句子。'; return; }
      state.read = true;
      feedback.textContent = '答对了。试着用自己的话复述理由。';
    } else if (form.dataset.term !== undefined) {
      const term = lesson.terms[Number(form.dataset.term)];
      if (!engine.matches(form.querySelector('input').value, term.word)) { feedback.textContent = '拼写不一致，再对照一次。'; return; }
      if (!state.typed.includes(term.id)) state.typed.push(term.id);
      if (!progress.cards[term.id]) progress.cards[term.id] = engine.gradeCard(null, {correct:true, assisted:true}, today());
      feedback.textContent = '拼写正确。新词从明天开始无提示回忆。';
      speak(term.word);
      if (!review) renderReview();
    } else return;
    save();
    updateChecklist(state);
  });

  app.addEventListener('click', async event => {
    const button = event.target.closest('button');
    if (!button || savingReview) return;
    if (button.dataset.day) { selected = Number(button.dataset.day); render(); app.querySelector('#daily-reading').scrollIntoView(); return; }
    if (button.id === 'daily-refresh') {
      if (review && review.index < review.items.length) { notify('完成当前复习组后再重新读取。'); return; }
      review = null;
      await refresh();
      return;
    }
    if (button.id === 'daily-review-start') {
      review = {items:due().slice(0,5), index:0};
      hint = false;
      renderReview();
      app.querySelector('#daily-answer')?.focus();
      return;
    }
    if (button.id === 'daily-reveal') {
      hint = true;
      const item = review.items[review.index];
      const ipa = item.ipa || window.Pronunciations[item.word]?.ipa;
      app.querySelector('#daily-review-feedback').textContent = `提示：${item.word}${ipa ? ' · ' + ipa : ''}`;
      speak(item.word);
      return;
    }
    if (button.id === 'daily-review-next') { review.index++; hint = false; renderReview(); app.querySelector('#daily-answer')?.focus(); return; }
    const [lesson, state] = activeLesson();
    if (button.id === 'daily-listen') speak(lesson.article);
    if (button.id === 'daily-speak-prompt') speak(lesson.speaking);
    if (button.id === 'daily-finish' && daily.complete(state)) {
      state.completed = today();
      selected = lesson.day;
      save();
      notify(daily.nextLesson(progress, lessons) ? '本课已完成。下次打开会定位到下一课。' : '你已完成全部 14 天主题课，可以继续复习到期词。');
      render();
    }
    if (button.dataset.ai) {
      if (!account()) { notify('登录后可以使用 AI 助教。你仍可在这里独立完成口语与写作。'); return; }
      const action = button.dataset.ai;
      if (action === 'writing' && !state.writing.trim()) { notify('先写下你的英文总结，再发给助教。'); return; }
      try {
        sessionStorage.setItem('lexilab-daily-ai', JSON.stringify({owner:account(), action, text:action === 'writing' ? state.writing : lesson.speaking, at:Date.now()}));
      } catch { notify('浏览器无法暂存材料，请从专业工作台打开 AI 助教。'); return; }
      button.disabled = true;
      await cloud.sync();
      location.href = 'studio.html?from=daily';
    }
  });

  const cloud = window.LexiCloud.attach({
    kind:'daily', key, main:'#daily-main', empty:daily.empty, validate:daily.valid, getState:() => progress,
    apply(data, scope) {
      if (key !== scope) { selected = null; review = null; sourceData = {}; }
      key = scope;
      progress = data;
      if (window.LexiCloud.ready && !savingReview) render();
    },
    onReady() {
      app.setAttribute('aria-busy','false');
      render();
      refresh();
    }
  });
  window.addEventListener('pagehide', () => window.speechSynthesis?.cancel());
})();
