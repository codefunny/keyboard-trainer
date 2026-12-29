const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const curriculum = require('../curriculum');

// A small DOM adapter exercises the app's event handlers and storage without dependencies.
// Layout and animation appearance still require a real browser check.
function app(saved = {}, reducedMotion = false) {
  const all = [], docHandlers = {};
  class Element {
    constructor() {
      all.push(this); this.dataset = {}; this.children = []; this.handlers = {}; this.attributes = {};
      this.style = { setProperty(name, value) { this[name] = value; } }; this.value = ''; this.hidden = false; this.disabled = false; this.offsetTop = 0;
      const classes = new Set();
      this.classList = { add: (...names) => names.forEach(n => classes.add(n)), remove: (...names) => names.forEach(n => classes.delete(n)), toggle(n, on) { if (on) classes.add(n); else classes.delete(n); }, contains: n => classes.has(n) };
    }
    set className(value) { this._className = value; value.split(' ').forEach(n => this.classList.add(n)); }
    get className() { return this._className; }
    append(e) { this.children.push(e); }
    replaceChildren(...elements) { this.children = elements.flatMap(e => e.fragment ? e.children : [e]); }
    addEventListener(name, fn) { this.handlers[name] = fn; }
    setAttribute(name, value) { this.attributes[name] = value; }
    focus() {}
    querySelector() { return this.children.find(e => e.classList.contains('current')) || null; }
  }
  const html = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');
  const elements = Object.fromEntries([...html.matchAll(/id="([^"]+)"/g)].map(m => [m[1], new Element()]));
  const modes = ['words', 'letters', 'code'].map(mode => Object.assign(new Element(), {dataset:{mode}}));
  const times = [30, 60, 120].map(time => Object.assign(new Element(), {dataset:{time}}));
  let now = 1000, interval = null, timeout = null;
  const document = {
    getElementById: id => { assert(elements[id], `Missing HTML element: ${id}`); return elements[id]; },
    createElement: () => new Element(), createDocumentFragment: () => Object.assign(new Element(), {fragment:true}),
    querySelectorAll: selector => selector === '[data-mode]' ? modes : selector === '[data-time]' ? times : all.filter(e => e.classList.contains(selector.slice(1))),
    addEventListener: (name, fn) => docHandlers[name] = fn
  };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../app.js'), 'utf8'), {
    KeyflowCurriculum: curriculum, document, window: { addEventListener() {}, matchMedia: () => ({matches:reducedMotion}) },
    localStorage: { getItem: key => saved[key], setItem: (key, value) => saved[key] = value },
    performance: { now: () => now }, setInterval: fn => { interval = fn; return 1; }, clearInterval: () => interval = null,
    setTimeout: fn => { timeout = fn; return 2; }, clearTimeout: () => timeout = null
  });
  return { elements, saved, times, modes,
    click: id => elements[id].handlers.click(),
    target: () => elements.typingInput.attributes['aria-label'].replace('打字练习：', ''),
    input(value) { elements.typingInput.value = value; elements.typingInput.handlers.input({target:elements.typingInput}); },
    advance(ms) { now += ms; if (interval) interval(); },
    flushEffects() { if (timeout) timeout(); },
    escape() { docHandlers.keydown({key:'Escape', preventDefault(){}}); }
  };
}
function pass(a) {
  const target = a.target(); a.input(target[0]); a.advance(10000); a.input(target);
  assert.equal(a.elements.status.textContent, '✓ 关卡通过');
}

test('all 25 lessons increase length, required pace, and accuracy; generated text and grading are valid', () => {
  assert.equal(curriculum.themes.length, 5);
  for (const theme of curriculum.themes) {
    assert.equal(theme.lessons.length, 5);
    theme.lessons.forEach((lesson, index) => {
      const target = curriculum.buildText(lesson, () => .5);
      assert(target.length >= lesson.length - 1 && target.length <= lesson.length);
      assert.equal(target.trim(), target);
      assert(/^[\x20-\x7e]+$/.test(target));
      assert(curriculum.grade(lesson, target, target, target.length, 0, 10).passed);
      assert(!curriculum.grade(lesson, target.slice(1), target, target.length, 0, 10).passed);
      assert(!curriculum.grade(lesson, target, target, target.length, 0, lesson.seconds + .1).passed);
      assert(!curriculum.grade(lesson, target, target, 100, 101 - lesson.accuracy, 10).passed);
      assert(curriculum.grade(lesson, target, target, 100, 100 - lesson.accuracy, 10).passed);
      if (index) {
        const previous = theme.lessons[index - 1];
        assert(lesson.length > previous.length); assert(lesson.accuracy > previous.accuracy);
        assert(lesson.length / lesson.seconds > previous.length / previous.seconds);
      }
    });
  }
});

test('all themes unlock sequentially, award stars, animate, and persist across reload', () => {
  const a = app(); assert.equal(a.elements.themes.children.length, 5);
  assert(a.elements.levels.children[1].disabled);
  a.elements.levels.children[1].handlers.click(); assert.equal(a.elements.lessonTitle.textContent, '双手就位');
  for (let theme = 0; theme < 5; theme++) {
    for (let level = 0; level < 5; level++) {
      assert(!a.elements.levels.children[level].disabled); pass(a);
      assert.equal(a.elements.celebration.children.length, 64);
      assert.equal(a.elements.resultStars.textContent, '★★★');
      assert.equal(a.elements.progressBar.style.width, '100%');
      if (level < 4) assert(!a.elements.levels.children[level + 1].disabled);
      if (level === 4) assert.equal(a.elements.resultEyebrow.textContent, 'THEME MASTERED');
      if (theme < 4 || level < 4) a.click('nextLevel');
    }
  }
  assert.equal(a.elements.overallProgress.textContent, '25 / 25 关已完成');
  a.flushEffects(); assert.equal(a.elements.celebration.children.length, 0);
  const reloaded = app(a.saved); assert.equal(reloaded.elements.overallProgress.textContent, '25 / 25 关已完成');
  assert(reloaded.elements.levels.children.every(el => !el.disabled));
});

test('timeout and low accuracy do not unlock levels; restart clears effects and state', () => {
  const a = app(); a.input(a.target()[0]); a.advance(61000);
  assert.equal(a.elements.status.textContent, '↻ 再试一次'); assert(a.elements.nextLevel.hidden);
  assert(a.elements.levels.children[1].disabled); assert.equal(a.elements.celebration.children.length, 0);
  a.click('again'); const target = a.target(); a.input('x'.repeat(target.length)); a.advance(1000); a.input(''); a.input(target);
  assert.equal(a.elements.status.textContent, '↻ 再试一次'); assert.match(a.elements.resultFeedback.textContent, /准确率/);
  assert(a.elements.levels.children[1].disabled);
  a.escape(); pass(a); a.escape(); assert.equal(a.elements.celebration.children.length, 0); assert(a.elements.result.hidden);
});

test('free mode retains time choices without changing course progress, and switching clears timer', () => {
  const a = app(); a.click('freeMode'); assert(!a.elements.freeToolbar.hidden); assert(a.elements.lessonBrief.hidden);
  a.times[1].handlers.click(); assert.match(a.elements.time.innerHTML, /^60</);
  a.input(a.target().slice(0, 10)); a.advance(61000);
  assert.equal(a.elements.status.textContent, '✓ 训练完成'); assert(a.elements.nextLevel.hidden);
  assert.equal(a.elements.overallProgress.textContent, '0 / 25 关已完成');
  a.click('challengeMode'); assert(!a.elements.lessonBrief.hidden); assert(a.elements.freeToolbar.hidden);
  a.input(a.target()[0]); a.click('freeMode'); a.advance(120000); assert(a.elements.result.hidden);
});

test('corrupt storage is recoverable, highest stars survive replay, reduced motion omits particles', () => {
  const a = app({'keyflow-progress-v1':'{broken'}, true); pass(a);
  assert.equal(a.elements.celebration.children.length, 0);
  a.click('again'); const target = a.target(); a.input('x'); a.input(''); a.input(target[0]); a.advance(55000); a.input(target);
  assert.equal(a.elements.status.textContent, '✓ 关卡通过');
  assert.equal(JSON.parse(a.saved['keyflow-progress-v1']).home[0].stars, 3);
  const b = app({'keyflow-progress-v1':'{"home":[{"stars":99}]}' });
  assert(b.elements.levels.children[1].disabled);
});
