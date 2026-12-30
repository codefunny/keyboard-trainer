const test=require('node:test');
const assert=require('node:assert/strict');
const C=require('../course');

test('90 days have complete original learning content and stage-appropriate lengths',()=>{
  const texts=new Set();
  for(let d=1;d<=90;d++){
    const l=C.lesson(d),[min,max]=[[50,100],[150,250],[200,300]][l.phase];
    assert.equal(l.day,d);assert(l.wordCount>=min&&l.wordCount<=max,`Day ${d}: ${l.wordCount}`);
    assert(l.vocabulary.length===22||l.vocabulary.length===23);assert.equal(l.grammar.length,4);assert(C.sentences(l.text).length>=5);
    for(const w of l.vocabulary){assert(w.en&&w.zh&&w.collocation&&w.example);assert(/[.!?]$/.test(w.example));}
    assert(l.text.includes(l.topic.detail));assert(l.topic.answer&&!l.topic.distractors.includes(l.topic.answer));
    if((d-1)%3===0){texts.add(l.text);assert.equal(l.text,C.lesson(d+1).text);assert.equal(l.text,C.lesson(d+2).text);}
  }
  assert.equal(texts.size,30);assert.equal(C.lesson(1).phase,0);assert.equal(C.lesson(31).phase,1);assert.equal(C.lesson(61).phase,2);
  assert.equal(C.lesson(-10).day,1);assert.equal(C.lesson(999).day,90);assert.equal(C.lesson(NaN).day,1);
});

test('time plans match 60/30 minutes and daily completion requires the selected plan',()=>{
  assert.equal(C.tasks60.reduce((n,t)=>n+t.minutes,0),60);assert.equal(C.tasks30.reduce((n,t)=>n+t.minutes,0),30);
  const s=C.emptyState();assert(!C.completed(s,1));s.days[1]={mode:30,tasks:Object.fromEntries(C.tasks30.map(t=>[t.id,true]))};assert(C.completed(s,1));
  s.days[1].mode=60;assert(!C.completed(s,1));s.days[1].tasks.grammar=true;s.days[1].tasks.review=true;assert(C.completed(s,1));
});

test('backups retain progress, drafts, review metrics and spaced-repetition dates while rejecting invalid shape',()=>{
  const raw=C.emptyState();raw.day=61;raw.days[61]={mode:30,tasks:{reading:true},draft:'Hello, friend.',grammarDraft:'I have finished.',retell:'A story.',reflection:'Good.',errorNote:'go → goes',passes:{gist:true},checks:{tense:true},quiz:2,vocabRate:'12',listenRate:'65',repeatErrors:'plural'};
  raw.vocab['1-2']={level:3,due:68,lastDay:61};raw.notes=[{en:'take care',zh:'保重'}];
  const loaded=C.validateState(JSON.parse(JSON.stringify(raw)));
  assert.equal(loaded.day,61);assert.equal(loaded.days[61].draft,raw.days[61].draft);assert.equal(loaded.days[61].listenRate,'65');assert.equal(loaded.vocab[C.legacyIds.get('1-2')].lastDay,61);assert.equal(loaded.notes[0].en,'take care');
  assert.throws(()=>C.validateState(null));assert.throws(()=>C.validateState({version:99,days:{}}));assert.throws(()=>C.validateState({version:1,days:[]}));
  const hostile=C.validateState({version:1,days:{1:{draft:7,tasks:{reading:'yes'},quiz:100}},vocab:{bad:{level:4},'0-0':{level:100,due:1000}}});
  assert.equal(hostile.days[1].draft,'');assert.equal(hostile.days[1].tasks.reading,false);assert.equal(hostile.days[1].quiz,undefined);assert.equal(hostile.vocab.bad,undefined);assert.equal(hostile.vocab[C.legacyIds.get('0-0')].level,5);
});

test('writing count and dictation normalization handle punctuation, apostrophes and empty input',()=>{
  assert.equal(C.countWords(''),0);assert.equal(C.countWords("I'm ready. A well-known book!"),5);
  assert.equal(C.normalize('Hello, WORLD!'),C.normalize('hello world'));assert.notEqual(C.normalize('I read'),C.normalize('I reads'));
  assert.deepEqual(C.sentences('Hello. Are you ready? Yes!'),['Hello.','Are you ready?','Yes!']);assert.deepEqual(C.sentences(''),[]);
});

test('2000 unique words have Chinese meanings and paired attributed sentences containing a matching word form',()=>{
  assert.equal(C.vocabulary.length,2000);assert.equal(new Set(C.vocabulary.map(w=>w.en.toLowerCase())).size,2000);
  assert.equal(new Set(C.vocabulary.map(w=>w.id)).size,2000);
  for(const w of C.vocabulary){
    assert(/[\u4e00-\u9fff]/.test(w.zh),w.en);assert(/[\u4e00-\u9fff]/.test(w.exampleZh),w.en);assert(/[.!?]$/.test(w.example),w.en);
    assert(w.forms.includes(w.exampleForm));assert(new RegExp('\\b'+w.exampleForm+'\\b','i').test(w.example),w.en);
    assert(w.credit&&w.exampleLicense);if(w.exampleLicense!=='Leaf original'){assert.match(w.credit,/#\d+ \(.+\).*#\d+ \(/);assert.match(w.sentenceUrl,/^https:\/\/tatoeba.org\/en\/sentences\/show\/\d+$/);}
  }
  assert.deepEqual([1,2,3].map(stage=>C.vocabulary.filter(w=>w.stage===stage).length),[1000,500,500]);
  const all=Array.from({length:90},(_,i)=>C.lesson(i+1).vocabulary).flat();assert.equal(all.length,2000);assert.equal(new Set(all.map(w=>w.id)).size,2000);
});

test('all 2000 review records survive export/import and legacy duplicates migrate to a single best record',()=>{
  const raw=C.emptyState();for(const w of C.vocabulary)raw.vocab[w.id]={level:2,due:35,lastDay:30};
  assert.equal(Object.keys(C.validateState(raw).vocab).length,2000);
  const old=C.emptyState();old.vocab['2-8']={level:1,due:5,lastDay:4};old.vocab['7-9']={level:3,due:12,lastDay:5};
  const migrated=C.validateState(old);assert.equal(Object.keys(migrated.vocab).length,1);assert.equal(migrated.vocab['w-enough'].level,3);
});
