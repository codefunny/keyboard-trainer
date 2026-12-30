const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {JSDOM}=require('../../english-path/node_modules/jsdom');
const P=require('../projects');
function setup(saved){const dom=new JSDOM(fs.readFileSync(path.join(__dirname,'../index.html'),'utf8'),{url:'https://example.com/keyboard-trainer/',runScripts:'outside-only'});const w=dom.window;w.setTimeout=()=>1;w.clearTimeout=()=>{};if(saved)w.localStorage.setItem('project-space-v1',JSON.stringify(saved));w.eval(fs.readFileSync(path.join(__dirname,'../projects.js'),'utf8'));w.eval(fs.readFileSync(path.join(__dirname,'../app.js'),'utf8'));return {dom,w,$:id=>w.document.getElementById(id)};}
test('project config has unique IDs, real relative destinations, useful search and no placeholder links',()=>{assert.equal(new Set(P.projects.map(p=>p.id)).size,P.projects.length);for(const p of P.projects){assert(p.name&&p.subtitle&&p.description&&p.features.length);assert(!p.href.startsWith('http')&&!p.href.includes('..'));assert(fs.existsSync(path.join(__dirname,'../../',p.href,'index.html')));}assert.equal(P.filterProjects('2000').length,1);assert.equal(P.filterProjects('','效率训练')[0].id,'keyflow');assert.equal(P.filterProjects('','all',['leaf']).length,1);assert.equal(P.filterProjects('nothing matches').length,0);});
test('portal renders both entries, searches and filters, keeps favorites and restores recently visited',()=>{const a=setup();let saved;try{assert.equal(a.w.document.querySelectorAll('.project-card').length,2);a.w.document.querySelector('[data-favorite="leaf"]').click();a.$('favoritesOnly').click();assert.equal(a.w.document.querySelectorAll('.project-card').length,1);assert.match(a.$('projectGrid').textContent,/Leaf/);a.$('search').value='not found';a.$('search').dispatchEvent(new a.w.Event('input'));assert(!a.$('emptyState').hidden);a.$('resetFilters').click();assert.equal(a.w.document.querySelectorAll('.project-card').length,2);const link=a.w.document.querySelector('[data-project="leaf"]');link.addEventListener('click',e=>e.preventDefault());link.click();saved=JSON.parse(a.w.localStorage.getItem('project-space-v1'));assert.equal(saved.lastProject,'leaf');}finally{a.dom.window.close();}const b=setup(saved);try{assert(!b.$('resume').hidden);assert.equal(b.$('resumeLink').getAttribute('href'),'english-path/');assert.equal(b.w.document.querySelector('[data-favorite="leaf"]').getAttribute('aria-pressed'),'true');}finally{b.dom.window.close();}});

test('portal isolates assets from cached keyboard files and keeps project links usable before scripts run',()=>{
  const dom=new JSDOM(fs.readFileSync(path.join(__dirname,'../index.html'),'utf8'),{url:'https://example.com/keyboard-trainer/',runScripts:'outside-only'});
  try{
    const doc=dom.window.document;
    const assets=[...doc.querySelectorAll('script[src],link[rel="stylesheet"]')].map(el=>new URL(el.getAttribute('src')||el.getAttribute('href'),doc.URL));
    assert.equal(assets.length,3);
    for(const asset of assets){assert(asset.pathname.startsWith('/keyboard-trainer/portal-assets/'));assert(asset.searchParams.has('v'));assert(fs.existsSync(path.join(__dirname,'../',path.basename(asset.pathname))));}
    const links=[...doc.querySelectorAll('#projectGrid a.project-link')].map(el=>el.getAttribute('href'));
    assert.deepEqual(links,['english-path/','keyboard-trainer/']);
    assert.equal(doc.querySelectorAll('#projectGrid .project-card').length,2);
  }finally{dom.window.close();}
});

test('legacy root script loads the matching app and stylesheet for cached portal or keyboard markup',()=>{
  for(const [id,folder,dependency] of [['projectGrid','portal-assets','projects.js'],['typingInput','keyboard-trainer','curriculum.js']]){
    const dom=new JSDOM(`<html><head></head><body><div id="${id}"></div></body></html>`,{url:'https://example.com/keyboard-trainer/',runScripts:'outside-only'});
    try{
      const w=dom.window;w.eval(fs.readFileSync(path.join(__dirname,'../legacy.js'),'utf8'));
      assert.equal(w.document.querySelector('link').href,`https://example.com/keyboard-trainer/${folder}/style.css?v=20261230-2`);
      const script=w.document.querySelector('script');assert.equal(script.src,`https://example.com/keyboard-trainer/${folder}/${dependency}?v=20261230-2`);
      script.onload();assert.equal([...w.document.scripts].at(-1).src,`https://example.com/keyboard-trainer/${folder}/app.js?v=20261230-2`);
    }finally{dom.window.close();}
  }
});
