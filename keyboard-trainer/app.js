(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const words = 'the time to find your own way is now keep your mind open and let each small step take you closer to a better day light flows through the green leaves while we learn to move with calm and focus make space for new ideas build something good one word at a time work play read write think dream create simple things bring joy into our world every moment has a rhythm follow it with care'.split(' ');
  const groups = ['asdf jkl;', 'fj dk sl a;', 'qwer uiop', 'zxcv bnm', 'asdf gh jkl;', 'quick brown fox', '12345 67890', '() [] {} <>', 'const x = 42;', 'foo_bar + baz', 'a@b.com #1', '100% & 20!'];
  const { themes, buildText, grade } = KeyflowCurriculum;
  let training = 'challenge', themeId = 'home', levelIndex = 0, freeDuration = 30;
  let progress = {};
  try {
    const saved = JSON.parse(localStorage.getItem('keyflow-progress-v1') || '{}');
    for (const theme of themes) {
      progress[theme.id] = theme.lessons.map((_, i) => {
        const record = saved?.[theme.id]?.[i];
        return record && Number.isInteger(record.stars) && record.stars >= 1 && record.stars <= 3 ? { stars: record.stars } : null;
      });
    }
  } catch (_) {}
  const currentTheme = () => themes.find(t => t.id === themeId);
  const currentLesson = () => currentTheme().lessons[levelIndex];
  const isUnlocked = (theme, index) => index === 0 || theme.lessons.slice(0, index).every((_, i) => progress[theme.id]?.[i]?.stars);
  function saveProgress(stars) {
    if (!progress[themeId]) progress[themeId] = [];
    progress[themeId][levelIndex] = { stars: Math.max(stars, progress[themeId][levelIndex]?.stars || 0) };
    try { localStorage.setItem('keyflow-progress-v1', JSON.stringify(progress)); } catch (_) {}
  }
  function renderJourney() {
    $('themes').replaceChildren(); $('levels').replaceChildren();
    let total = 0;
    themes.forEach(theme => {
      const count = theme.lessons.filter((_, i) => progress[theme.id]?.[i]?.stars).length; total += count;
      const button = document.createElement('button'); button.className = 'theme-card' + (theme.id === themeId ? ' selected' : '');
      button.style.setProperty('--theme-color', theme.color); button.setAttribute('aria-pressed', theme.id === themeId);
      button.innerHTML = `<span class="theme-icon">${theme.icon === '</>' ? '&lt;/&gt;' : theme.icon}</span><strong>${theme.name}</strong><span>${theme.caption}</span><span class="theme-count">${count} / 5 已通关 <b>${count === 5 ? '✓' : '↗'}</b></span><span class="theme-track"><span style="width:${count * 20}%"></span></span>`;
      button.addEventListener('click', () => {
        themeId = theme.id;
        const next = theme.lessons.findIndex((_, i) => !progress[themeId]?.[i]?.stars);
        levelIndex = next < 0 ? 4 : next; setTraining('challenge', false);
      });
      $('themes').append(button);
    });
    $('overallProgress').textContent = `${total} / 25 关已完成`;
    $('themeTitle').textContent = currentTheme().name + ' · 训练路线';
    currentTheme().lessons.forEach((lesson, index) => {
      const record = progress[themeId]?.[index], unlocked = isUnlocked(currentTheme(), index);
      const button = document.createElement('button'); button.disabled = !unlocked;
      button.className = 'level-card' + (index === levelIndex ? ' selected' : '') + (record ? ' completed' : '');
      button.setAttribute('aria-pressed', index === levelIndex);
      button.innerHTML = `<span class="level-number">${!unlocked ? '⌑' : record ? '✓' : String(index + 1).padStart(2, '0')}</span><strong>${lesson.name}</strong><span>约 ${lesson.length} 字符 · ${lesson.accuracy}% 准确率</span><span class="level-rating">${record ? '★'.repeat(record.stars) + '☆'.repeat(3 - record.stars) : unlocked ? '待挑战' : '通过上一关解锁'}</span>`;
      button.addEventListener('click', () => { if (!isUnlocked(currentTheme(), index)) return; levelIndex = index; setTraining('challenge', false); });
      $('levels').append(button);
    });
  }
  function setTraining(value, focus = true) {
    training = value;
    $('freeToolbar').hidden = value !== 'free'; $('lessonBrief').hidden = value !== 'challenge'; $('challengeRules').hidden = value !== 'challenge';
    ['challenge', 'free'].forEach(type => { $(type + 'Mode').classList.toggle('active', value === type); $(type + 'Mode').setAttribute('aria-pressed', value === type); });
    renderJourney(); reset(focus);
  }
  let celebrationTimeout;
  function celebrate() {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    $('celebration').replaceChildren();
    if (reduced) return;
    const colors = ['#a6c884', '#e6bb69', '#b9a2d7', '#7db7ac', '#e8a995'];
    for (let i = 0; i < 64; i++) {
      const piece = document.createElement('span'); piece.className = 'confetti';
      piece.style.setProperty('--x', `${Math.random() * 100}vw`);
      piece.style.setProperty('--drift', `${Math.random() * 240 - 120}px`);
      piece.style.setProperty('--spin', `${Math.random() * 1080 - 540}deg`);
      piece.style.setProperty('--delay', `${Math.random() * .65}s`);
      piece.style.setProperty('--color', colors[i % colors.length]);
      $('celebration').append(piece);
    }
    clearTimeout(celebrationTimeout); celebrationTimeout = setTimeout(() => $('celebration').replaceChildren(), 3800);
  }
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
    document.querySelectorAll('.key').forEach(el => el.classList.toggle('target', !finished && (el.dataset.key === key || ((shifted[next] || /[A-Z]/.test(next || '')) && el.dataset.key === 'Shift'))));
  }
  function renderText() {
    // Keep a short window around the caret so long sessions remain responsive.
    const start = typed.length <= 90 ? 0 : Math.max(0, target.lastIndexOf(' ', typed.length - 90) + 1);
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
    const accuracy = attempts ? Math.floor((attempts - errors) / attempts * 1000) / 10 : 100;
    $('wpm').innerHTML = `${wpm}<small>WPM</small>`;
    $('accuracy').innerHTML = `${accuracy}<small>%</small>`;
    $('correct').innerHTML = `${correct}<small>CHAR</small>`;
    $('time').innerHTML = `${Math.max(0, Math.ceil(duration - seconds))}<small>SEC</small>`;
    $('progressBar').style.width = `${training === 'challenge' ? typed.length / target.length * 100 : seconds / duration * 100}%`;
    if (training === 'challenge' && !finished) $('hint').textContent = `${typed.length} / ${target.length} 字符 · 支持退格修正`;
    return {wpm, accuracy};
  }
  function finish() {
    if (finished) return;
    finished = true; clearInterval(timer); timer = null;
    const {wpm, accuracy} = metrics();
    if (wpm > best) { best = wpm; try { localStorage.setItem('keyflow-best', String(best)); } catch (_) {} renderBest(); }
    const challenge = training === 'challenge';
    const outcome = challenge ? grade(currentLesson(), typed, target, attempts, errors, elapsed()) : null;
    const passed = outcome?.passed;
    if (passed) { saveProgress(outcome.stars); renderJourney(); }
    const completeTheme = passed && currentTheme().lessons.every((_, i) => progress[themeId]?.[i]?.stars);
    $('status').textContent = challenge ? passed ? '✓ 关卡通过' : '↻ 再试一次' : '✓ 训练完成';
    $('hint').textContent = '按 Esc 重练，或选择下方操作';
    $('result').classList.remove('success', 'retry');
    $('result').classList.add(passed || !challenge ? 'success' : 'retry');
    $('resultMedal').textContent = completeTheme ? '♛' : passed ? '✦' : challenge ? '↻' : '✓';
    $('resultEyebrow').textContent = completeTheme ? 'THEME MASTERED' : passed ? 'LEVEL COMPLETE' : challenge ? 'KEEP PRACTICING' : 'SESSION COMPLETE';
    $('resultTitle').textContent = completeTheme ? `${currentTheme().name}，全关制霸！` : passed ? '漂亮！又向前了一步。' : challenge ? '再练一次，你会更稳。' : '又一次，超越自己。';
    $('resultStars').textContent = passed ? '★'.repeat(outcome.stars) + '☆'.repeat(3 - outcome.stars) : '';
    $('resultText').textContent = `${elapsed().toFixed(1)} 秒 · ${wpm} WPM · 准确率 ${accuracy}% · ${correct} 个正确字符`;
    $('resultFeedback').textContent = !challenge ? '每一次专注练习，都在积累进步。' : passed ? completeTheme ? '整个主题已完成！可以尝试新的主题，或重练争取三星。' : '下一关已解锁，带着节奏继续前进吧。' : typed !== target ? '请在时限内完整、正确地输入全部文本，错误可用退格修正。' : `准确率需要达到 ${currentLesson().accuracy}%，放慢一点，优先保证准确。`;
    $('nextLevel').hidden = !passed;
    $('nextLevel').textContent = levelIndex < 4 ? '挑战下一关 ↗' : '探索下一主题 ↗';
    $('result').hidden = false; $('typingInput').disabled = true; highlight();
    $('result').focus({preventScroll:true});
    if (passed || !challenge) celebrate();
  }
  function reset(focus = true) {
    clearInterval(timer); timer = null; clearTimeout(celebrationTimeout); $('celebration').replaceChildren();
    started = 0; finished = false; typed = ''; errors = 0; attempts = 0; correct = 0;
    if (training === 'challenge') {
      const lesson = currentLesson(); duration = lesson.seconds; target = buildText(lesson);
      $('lessonNumber').textContent = `LEVEL ${String(levelIndex + 1).padStart(2, '0')} / 05`;
      $('lessonTitle').textContent = lesson.name; $('lessonTip').textContent = lesson.tip;
      $('lessonGoals').innerHTML = `<span>目标字符 <b>${target.length}</b></span><span>时间上限 <b>${duration}s</b></span><span>准确率 <b>≥ ${lesson.accuracy}%</b></span>`;
      $('sessionLabel').textContent = currentTheme().name + ' / ' + lesson.name;
    } else { duration = freeDuration; target = makeText(); $('sessionLabel').textContent = '跟随自己的节奏，自由练习'; }
    $('typingInput').disabled = false; $('typingInput').value = '';
    // Match the accessible label to the current exercise for screen-reader users.
    $('typingInput').setAttribute('aria-label', `打字练习：${target.slice(0, training === 'challenge' ? target.length : 300)}`);
    $('result').hidden = true; $('status').innerHTML = '<i></i> 准备就绪'; $('hint').textContent = '点击此处，或直接开始输入';
    metrics(); renderText(); if (focus) $('typingInput').focus({preventScroll:true});
  }
  $('typingInput').addEventListener('input', e => {
    if (finished || e.isComposing) return;
    if (started && elapsed() >= duration) { finish(); return; }
    const value = e.target.value.slice(0, target.length);
    e.target.value = value;
    if (!started && value.length) {
      started = performance.now(); $('status').innerHTML = '<i></i> 专注练习中'; $('hint').textContent = '空格分词 · 支持退格修正';
      timer = setInterval(() => { metrics(); if (elapsed() >= duration) finish(); }, 100);
    }
    let shared = 0; while (shared < typed.length && shared < value.length && typed[shared] === value[shared]) shared++;
    for (let i = shared; i < value.length; i++) { attempts++; if (value[i] !== target[i]) errors++; }
    typed = value; correct = [...typed].reduce((sum, char, i) => sum + (char === target[i] ? 1 : 0), 0);
    if (training === 'free' && target.length - typed.length < 350) target += ' ' + makeText();
    renderText(); metrics();
    if (training === 'challenge' && typed === target) finish();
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
    freeDuration = Number(button.dataset.time); document.querySelectorAll('[data-time]').forEach(el => { el.classList.toggle('active', el === button); el.setAttribute('aria-pressed', el === button); }); reset();
  }));
  $('challengeMode').addEventListener('click', () => setTraining('challenge'));
  $('freeMode').addEventListener('click', () => setTraining('free'));
  $('nextLevel').addEventListener('click', () => {
    if (levelIndex < 4) levelIndex++;
    else { themeId = themes[(themes.findIndex(t => t.id === themeId) + 1) % themes.length].id; const next = currentTheme().lessons.findIndex((_, i) => !progress[themeId]?.[i]?.stars); levelIndex = next < 0 ? 0 : next; }
    setTraining('challenge');
  });
  renderBest(); setTraining('challenge', false);
})();
