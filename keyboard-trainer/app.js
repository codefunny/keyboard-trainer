(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const words = 'the time to find your own way is now keep your mind open and let each small step take you closer to a better day light flows through the green leaves while we learn to move with calm and focus make space for new ideas build something good one word at a time work play read write think dream create simple things bring joy into our world every moment has a rhythm follow it with care'.split(' ');
  const groups = ['asdf jkl;', 'fj dk sl a;', 'qwer uiop', 'zxcv bnm', 'asdf gh jkl;', 'quick brown fox', '12345 67890', '() [] {} <>', 'const x = 42;', 'foo_bar + baz', 'a@b.com #1', '100% & 20!'];
  let mode = 'words', duration = 30, started = 0, timer = null, finished = false, target = '', typed = '', errors = 0, attempts = 0, correct = 0;
  let best = 0;
  try { best = Number(localStorage.getItem('keyflow-best')) || 0; } catch (_) {}
  function renderBest() { $('best').innerHTML = `${best || '—'} <small>WPM</small>`; }
  function makeText() {
    const source = mode === 'words' ? words : mode === 'letters' ? groups.slice(0, 5) : groups.slice(6);
    return Array.from({length:160}, () => source[Math.floor(Math.random() * source.length)]).join(' ');
  }
  const rows = [
    ['`','1','2','3','4','5','6','7','8','9','0','-','=','Backspace'],
    ['Tab','q','w','e','r','t','y','u','i','o','p','[',']','\\'],
    ['CapsLock','a','s','d','f','g','h','j','k','l',';','\'','Enter'],
    ['Shift','z','x','c','v','b','n','m',',','.','/','Shift'],
    ['Control','Alt','Meta',' ','Meta','Alt','Control']
  ];
  const labels = {Backspace:'⌫',Tab:'tab',CapsLock:'caps',Enter:'enter',Shift:'shift',Control:'ctrl',Alt:'alt',Meta:'⌘',' ':'space'};
  rows.forEach((row, ri) => {
    const el = document.createElement('div'); el.className = 'keyboard-row';
    row.forEach((key, ki) => {
      const k = document.createElement('div'); k.className = 'key'; k.dataset.key = key;
      k.textContent = labels[key] || key;
      if (ki >= row.length / 2) k.classList.add('right');
      if (key.length > 1) k.classList.add(['Shift','CapsLock','Backspace'].includes(key) ? 'extra-wide' : 'wide');
      if (key === ' ') k.classList.add('space');
      if (key === 'f' || key === 'j') k.classList.add('marker');
      el.append(k);
    });
    $('keyboard').append(el);
  });
  const shifted = {'!':'1','@':'2','#':'3','$':'4','%':'5','^':'6','&':'7','*':'8','(':'9',')':'0','_':'-','+':'=','{':'[','}':']','|':'\\',':':';','"':"'",'<':',','>':'.','?':'/','~':'`'};
  function highlight() {
    const next = target[typed.length];
    const key = shifted[next] || next?.toLowerCase();
    document.querySelectorAll('.key').forEach(el => el.classList.toggle('target', !finished && (el.dataset.key === key || (shifted[next] && el.dataset.key === 'Shift'))));
  }
  function renderText() {
    // Keep a short window around the caret so long sessions remain responsive.
    const start = Math.max(0, target.lastIndexOf(' ', Math.max(0, typed.length - 90)) + 1);
    const frag = document.createDocumentFragment();
    for (let i = start; i < Math.min(target.length, typed.length + 300); i++) {
      const span = document.createElement('span'); span.className = 'char';
      span.textContent = target[i];
      if (i < typed.length) span.classList.add(typed[i] === target[i] ? 'correct' : 'incorrect');
      if (i === typed.length) span.classList.add('current');
      frag.append(span);
    }
    $('passage').replaceChildren(frag);
    const caret = $('passage').querySelector('.current');
    $('passage').style.transform = `translateY(-${caret ? Math.max(0, caret.offsetTop - 43) : 0}px)`;
    highlight();
  }
  function elapsed() { return started ? Math.min(duration, (performance.now() - started) / 1000) : 0; }
  function metrics() {
    const seconds = elapsed();
    const wpm = seconds > 0 ? Math.round(correct / 5 / (seconds / 60)) : 0;
    const accuracy = attempts ? Math.round((attempts - errors) / attempts * 100) : 100;
    $('wpm').innerHTML = `${wpm}<small>WPM</small>`;
    $('accuracy').innerHTML = `${accuracy}<small>%</small>`;
    $('correct').innerHTML = `${correct}<small>CHAR</small>`;
    $('time').innerHTML = `${Math.max(0, Math.ceil(duration - seconds))}<small>SEC</small>`;
    $('progressBar').style.width = `${seconds / duration * 100}%`;
    return {wpm, accuracy};
  }
  function finish() {
    finished = true; clearInterval(timer); timer = null;
    const {wpm, accuracy} = metrics();
    if (wpm > best) { best = wpm; try { localStorage.setItem('keyflow-best', String(best)); } catch (_) {} renderBest(); }
    $('status').textContent = '✓ 训练完成'; $('hint').textContent = '练习已完成，按 Esc 再来一轮';
    $('resultText').textContent = `${duration} 秒的专注 · ${wpm} WPM · 准确率 ${accuracy}% · ${correct} 个正确字符`;
    $('result').hidden = false; $('typingInput').disabled = true; highlight();
  }
  function reset(focus = true) {
    clearInterval(timer); timer = null; started = 0; finished = false; typed = ''; errors = 0; attempts = 0; correct = 0;
    target = makeText(); $('typingInput').disabled = false; $('typingInput').value = '';
    $('result').hidden = true; $('status').innerHTML = '<i></i> 准备就绪'; $('hint').textContent = '点击此处，或直接开始输入';
    metrics(); renderText(); if (focus) $('typingInput').focus({preventScroll:true});
  }
  $('typingInput').addEventListener('input', e => {
    if (finished || e.isComposing) return;
    if (started && elapsed() >= duration) { finish(); return; }
    const value = e.target.value.slice(0, target.length);
    if (!started && value.length) {
      started = performance.now(); $('status').innerHTML = '<i></i> 专注练习中'; $('hint').textContent = '空格分词 · 支持退格修正';
      timer = setInterval(() => { metrics(); if (elapsed() >= duration) finish(); }, 100);
    }
    let shared = 0; while (shared < typed.length && shared < value.length && typed[shared] === value[shared]) shared++;
    for (let i = shared; i < value.length; i++) { attempts++; if (value[i] !== target[i]) errors++; }
    typed = value; correct = [...typed].reduce((sum, char, i) => sum + (char === target[i] ? 1 : 0), 0);
    if (target.length - typed.length < 350) target += ' ' + makeText();
    renderText(); metrics();
  });
  // Pasting would bypass the exercise and distort the recorded result.
  $('typingInput').addEventListener('paste', e => e.preventDefault());
  $('typingInput').addEventListener('drop', e => e.preventDefault());
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') { e.preventDefault(); reset(); return; }
    document.querySelectorAll('.key').forEach(el => { if (el.dataset.key === e.key || el.dataset.key === shifted[e.key]) el.classList.add('pressed'); });
    if (!finished && e.target !== $('typingInput') && !['BUTTON','A','INPUT','SELECT','TEXTAREA'].includes(e.target.tagName) && !e.metaKey && !e.ctrlKey && (e.key.length === 1 || e.key === 'Backspace')) $('typingInput').focus({preventScroll:true});
  });
  document.addEventListener('keyup', () => document.querySelectorAll('.pressed').forEach(el => el.classList.remove('pressed')));
  window.addEventListener('blur', () => document.querySelectorAll('.pressed').forEach(el => el.classList.remove('pressed')));
  $('practice').addEventListener('click', e => { if (!finished && !e.target.closest('button')) $('typingInput').focus({preventScroll:true}); });
  $('restart').addEventListener('click', () => reset()); $('again').addEventListener('click', () => reset());
  document.querySelectorAll('[data-mode]').forEach(button => button.addEventListener('click', () => {
    mode = button.dataset.mode; document.querySelectorAll('[data-mode]').forEach(el => { el.classList.toggle('active', el === button); el.setAttribute('aria-pressed', el === button); }); reset();
  }));
  document.querySelectorAll('[data-time]').forEach(button => button.addEventListener('click', () => {
    duration = Number(button.dataset.time); document.querySelectorAll('[data-time]').forEach(el => { el.classList.toggle('active', el === button); el.setAttribute('aria-pressed', el === button); }); reset();
  }));
  renderBest(); reset(false);
})();
