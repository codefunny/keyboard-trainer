const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {JSDOM}=require('jsdom');
const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
function start(saved, options={}){
  const dom=new JSDOM(html,{url:'https://example.com/english-path/',runScripts:'outside-only'}),w=dom.window;
  let interval=null,now=100000,spoken=[],pending=null,cancels=0;
  w.Date.now=()=>now;
  w.setInterval=fn=>(interval=fn,1);w.clearInterval=()=>interval=null;
  w.setTimeout=()=>2;w.clearTimeout=()=>{};
  w.HTMLDialogElement.prototype.showModal=function(){this.open=true;};w.HTMLDialogElement.prototype.close=function(){this.open=false;};
  if(saved)w.localStorage.setItem('leaf-english-v1',typeof saved==='string'?saved:JSON.stringify(saved));
  if(options.speech!==false){w.SpeechSynthesisUtterance=class{constructor(text){this.text=text;}};w.speechSynthesis={getVoices:()=>[{lang:'en-US',name:'Test English'}],cancel(){cancels++;pending=null;},speak(u){spoken.push(u);pending=u;u.onstart?.();}};}
  w.eval(fs.readFileSync(path.join(__dirname,'../vocabulary.js'),'utf8'));w.eval(fs.readFileSync(path.join(__dirname,'../course.js'),'utf8'));w.eval(fs.readFileSync(path.join(__dirname,'../app.js'),'utf8'));
  const $=id=>w.document.getElementById(id),click=id=>$(id).click();
  return {dom,w,$,click,spoken,get cancels(){return cancels;},finishSpeech(){pending?.onend?.();},
    saved:()=>JSON.parse(w.localStorage.getItem('leaf-english-v1')),
    selectDay(d){$('daySelect').value=d;$('daySelect').dispatchEvent(new w.Event('change'));},
    task(id){w.document.querySelector(`[data-task="${id}"]`).click();},
    input(id,value){$(id).value=value;$(id).dispatchEvent(new w.Event('input',{bubbles:true}));},
    advance(seconds){now+=seconds*1000;interval?.();},
    close(){dom.window.close();}
  };
}

test('all 90 days and six task panels render, mode switches persist and complete only chosen tasks',()=>{
  const a=start();try{
    assert.match(a.$('dailyTitle').textContent,/Day 01/);assert.equal(a.$('daySelect').options.length,90);
    for(const day of [1,7,30,31,60,61,84,90]){a.selectDay(day);for(const task of ['vocab','grammar','reading','listening','writing','review']){a.task(task);assert(a.$('taskContent').textContent.length>100);}}
    a.selectDay(1);a.click('mode30');assert.equal(a.w.document.querySelectorAll('[data-done]').length,4);
    for(let i=0;i<4;i++)a.click('completeTask');assert(!a.$('dailyFinish').hidden);assert.match(a.$('completedDays').textContent,/1/);
    a.click('mode60');assert(a.$('dailyFinish').hidden);assert.equal(a.saved().days[1].mode,60);a.task('grammar');a.click('completeTask');a.task('review');a.click('completeTask');assert(!a.$('dailyFinish').hidden);
    a.click('nextDay');assert.match(a.$('dailyTitle').textContent,/Day 02/);
  }finally{a.close();}
});

test('drafts, reading answers, checklists and error notes survive a page reload without executing markup',()=>{
  const a=start();let saved;
  try{
    a.task('writing');a.input('writingDraft','<img src=x onerror=alert(1)> I read every day.');assert.match(a.$('wordCount').textContent,/词/);
    a.w.document.querySelector('[data-check="tense"]').click();a.task('reading');a.w.document.querySelector('[data-pass="gist"]').click();a.w.document.querySelector('[data-answer="0"]').click();assert.match(a.$('quizFeedback').textContent,/正确/);
    a.task('review');a.input('errorNote','She go → She goes');a.input('listenRate','55');assert.match(a.$('reviewAdvice').textContent,/60%/);
    a.w.document.querySelector('[data-view="notebook"]').click();assert.equal(a.$('notebookContent').querySelector('img'),null);assert.match(a.$('notebookContent').textContent,/onerror/);saved=a.saved();
  }finally{a.close();}
  const b=start(saved);try{b.task('writing');assert.match(b.$('writingDraft').value,/I read/);assert(b.w.document.querySelector('[data-check="tense"]').checked);b.task('reading');assert(b.w.document.querySelector('[data-pass="gist"]').checked);assert.match(b.$('quizFeedback').textContent,/正确/);b.task('review');assert.equal(b.$('errorNote').value,'She go → She goes');assert.equal(b.$('listenRate').value,'55');}finally{b.close();}
});

test('listening supports rates, hidden text, dictation feedback, manual shadow counts, and cancellation',()=>{
  const a=start();try{
    a.task('listening');a.click('playSentence');assert.equal(a.spoken[0].rate,.75);a.finishSpeech();assert.match(a.$('speechStatus').textContent,/播放结束/);
    a.$('speechRate').value='1';a.$('speechRate').dispatchEvent(new a.w.Event('change'));a.click('playSentence');assert.equal(a.spoken[1].rate,1);
    a.click('hideText');assert.match(a.$('taskContent').textContent,/文本已隐藏/);assert(!a.$('taskContent').textContent.includes('My name is Mia.'));
    a.input('dictation','my name is mia');a.click('checkDictation');assert.match(a.$('dictationFeedback').textContent,/一致/);
    a.input('dictation','different words');a.click('checkDictation');assert.match(a.$('dictationFeedback').textContent,/原句/);
    for(let i=0;i<4;i++)a.click('shadowDone');assert.equal(a.$('shadowCount').textContent,'跟读 3 / 3');
    a.click('nextSentence');a.click('playSentence');const n=a.cancels;a.selectDay(2);assert(a.cancels>n);
  }finally{a.close();}
  const b=start(null,{speech:false});try{b.task('listening');b.click('playSentence');assert.match(b.$('toast').textContent,/不支持朗读/);}finally{b.close();}
});

test('timers track elapsed wall time, pause, reset and stop when navigating',()=>{
  const a=start();try{assert.equal(a.$('timerDisplay').textContent,'10:00');a.click('timerToggle');a.advance(65);assert.equal(a.$('timerDisplay').textContent,'08:55');a.click('timerToggle');a.advance(120);assert.equal(a.$('timerDisplay').textContent,'08:55');a.click('timerReset');assert.equal(a.$('timerDisplay').textContent,'10:00');a.click('timerToggle');a.advance(610);assert.equal(a.$('timerDisplay').textContent,'00:00');assert.match(a.$('toast').textContent,/时间到/);assert(a.$('dailyFinish').hidden);a.click('timerToggle');a.w.document.querySelector('[data-view="roadmap"]').click();a.advance(600);assert.equal(a.$('timerDisplay').textContent,'10:00');assert.equal(a.w.document.querySelectorAll('[data-day]').length,90);}finally{a.close();}
});

test('word mastery requires a reveal and two learning days, survives reload and allows safe custom words',()=>{
  const a=start();let saved;try{
    a.click('knowWord');assert.equal(a.saved()?.vocab['w-the'],undefined);a.click('revealWord');a.click('knowWord');assert.equal(a.saved().vocab['w-the'].level,1);
    a.selectDay(1);a.click('revealWord');a.click('knowWord');assert.equal(a.saved().vocab['w-the'].level,1);
    saved=a.saved();
  }finally{a.close();}
  const b=start(saved);try{b.click('revealWord');b.click('knowWord');assert.equal(b.saved().vocab['w-the'].level,1);b.selectDay(2);b.click('openVocabBook');b.input('vocabSearch','the');const review=b.w.document.querySelector('[data-review-word="w-the"]');review.closest('details').open=true;review.click();assert.equal(b.saved().vocab['w-the'].level,2);assert.match(b.$('knownWords').textContent,/1/);
    b.input('customEn','<script>alert(1)</script>');b.input('customZh','just text');b.$('customWordForm').dispatchEvent(new b.w.Event('submit',{cancelable:true}));assert.equal(b.$('customWords').querySelector('script'),null);assert.equal(b.saved().notes.length,1);
  }finally{b.close();}
});

test('invalid storage falls back without a startup exception',()=>{const a=start('{broken');try{assert.match(a.$('dailyTitle').textContent,/Day 01/);assert.match(a.$('toast').textContent,/损坏/);}finally{a.close();}});

test('JSON import validates files, requires confirmation, replaces records, and supports cancellation',async()=>{
  const a=start();try{
    const incoming=a.w.EnglishCourse.emptyState();incoming.day=35;incoming.days[35]={mode:60,tasks:{reading:true},draft:'A restored draft.'};
    async function upload(contents,size=100){Object.defineProperty(a.$('import'),'files',{configurable:true,value:[{size,text:async()=>contents}]});a.$('import').dispatchEvent(new a.w.Event('change'));await new Promise(resolve=>setImmediate(resolve));}
    await upload('{broken');assert.match(a.$('toast').textContent,/无法导入/);assert(!a.$('importDialog').open);
    await upload(JSON.stringify(incoming));assert(a.$('importDialog').open);assert.match(a.$('dailyTitle').textContent,/Day 01/);a.click('cancelImport');assert(!a.$('importDialog').open);assert.match(a.$('dailyTitle').textContent,/Day 01/);
    await upload(JSON.stringify(incoming));a.click('confirmImport');assert.match(a.$('dailyTitle').textContent,/Day 35/);a.task('writing');assert.equal(a.$('writingDraft').value,'A restored draft.');assert(a.saved().days[35].tasks.reading);
    await upload('{}',21000000);assert.match(a.$('toast').textContent,/过大/);
  }finally{a.close();}
});

test('extra review is available in 30-minute mode without adding a required task',()=>{const a=start();try{a.selectDay(7);a.click('mode30');a.click('extraReview');assert.match(a.$('taskContent').textContent,/20 个词/);assert.equal(a.w.document.querySelectorAll('[data-done]').length,4);a.input('reflection','This week I learned to write.');assert.equal(a.saved().days[7].reflection,'This week I learned to write.');}finally{a.close();}});

test('full dictionary searches, paginates, filters, speaks examples and persists records beyond the old 500 limit',()=>{
  const a=start();let saved;try{
    a.click('openVocabBook');assert.match(a.$('vocabResultCount').textContent,/2000/);assert.equal(a.w.document.querySelectorAll('.dictionary-entry').length,24);
    a.click('vocabNextPage');assert.match(a.$('vocabPageLabel').textContent,/2 \/ 84/);
    a.input('vocabSearch','reservation');assert.match(a.$('vocabResults').textContent,/reservation/);assert(a.w.document.querySelectorAll('.dictionary-entry').length>=1);
    const detail=a.w.document.querySelector('[data-speak-example="w-reservation"]').closest('details');detail.open=true;a.w.document.querySelector('[data-speak-example="w-reservation"]').click();assert.match(a.spoken.at(-1).text,/reservation/);
    a.w.document.querySelector('[data-review-word="w-reservation"]').click();assert.equal(a.saved().vocab['w-reservation'].level,1);saved=a.saved();
    a.input('vocabSearch','<img src=x>');assert.equal(a.$('vocabResults').querySelector('img'),null);assert.match(a.$('vocabResults').textContent,/没有找到/);
    a.input('vocabSearch','');a.$('vocabStage').value='2';a.$('vocabStage').dispatchEvent(new a.w.Event('change'));assert.match(a.$('vocabResultCount').textContent,/找到 500/);
    a.$('vocabStatus').value='known';a.$('vocabStatus').dispatchEvent(new a.w.Event('change'));assert.match(a.$('vocabResultCount').textContent,/找到 0/);
  }finally{a.close();}
  const b=start(saved);try{assert.equal(b.saved()?.vocab['w-reservation']?.level,1);b.click('openVocabBook');b.$('vocabStatus').value='learning';b.$('vocabStatus').dispatchEvent(new b.w.Event('change'));assert.match(b.$('vocabResults').textContent,/reservation/);}finally{b.close();}
});
