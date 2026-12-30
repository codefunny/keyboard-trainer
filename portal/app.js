(() => {
  'use strict';
  const {projects,filterProjects}=ProjectHub,$=id=>document.getElementById(id),key='project-space-v1';
  let favorites=[],lastProject=null,category='all',onlyFavorites=false,query='',noticeTimer;
  try{const stored=JSON.parse(localStorage.getItem(key)||'{}');favorites=Array.isArray(stored.favorites)?stored.favorites.filter(id=>projects.some(p=>p.id===id)):[];lastProject=projects.find(p=>p.id===stored.lastProject)||null;}catch(_){$('storageNote').textContent='本地记录暂不可用，项目仍可直接访问。';}
  const escape=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function save(){try{localStorage.setItem(key,JSON.stringify({favorites,lastProject:lastProject?.id||null}));}catch(_){$('storageNote').textContent='浏览器未允许保存收藏，刷新后可能不会保留。';}}
  function notice(message){$('notice').textContent=message;$('notice').hidden=false;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>$('notice').hidden=true,2200);}
  function render(){
    const matches=filterProjects(query,category,onlyFavorites?favorites:null);
    $('projectCount').textContent=`${String(matches.length).padStart(2,'0')} 个可用项目`;$('emptyState').hidden=matches.length>0;
    $('projectGrid').innerHTML=matches.map(p=>`<article class="project-card ${escape(p.color)}"><div class="project-cover"><span class="cover-icon">${escape(p.icon)}</span><div class="cover-text"><span>${escape(p.label)}</span><p>${escape(p.tagline)}</p></div><span class="cover-circle" aria-hidden="true"></span><span class="cover-small">A SMALL STEP, EVERY DAY.</span></div><div class="project-body"><div class="card-title"><h3>${escape(p.name)}</h3><span><i></i>${escape(p.status)}</span><button data-favorite="${p.id}" class="favorite-button" aria-label="${favorites.includes(p.id)?'取消收藏':'收藏'} ${escape(p.name)}" aria-pressed="${favorites.includes(p.id)}">${favorites.includes(p.id)?'★':'☆'}</button></div><p class="card-subtitle">${escape(p.subtitle)}</p><p class="card-description">${escape(p.description)}</p><div class="tags">${p.features.map(t=>`<span>${escape(t)}</span>`).join('')}</div><div class="card-bottom"><span>${escape(p.meta)}</span><a class="project-link" data-project="${p.id}" href="${escape(p.href)}">开始使用 <span>↗</span></a></div></div></article>`).join('');
    document.querySelectorAll('[data-favorite]').forEach(b=>b.addEventListener('click',()=>{const id=b.dataset.favorite;favorites=favorites.includes(id)?favorites.filter(x=>x!==id):[...favorites,id];save();render();notice(favorites.includes(id)?'已加入收藏。':'已取消收藏。');}));
    document.querySelectorAll('[data-project]').forEach(a=>a.addEventListener('click',()=>{lastProject=projects.find(p=>p.id===a.dataset.project);save();}));
    document.querySelectorAll('[data-category]').forEach(b=>{b.classList.toggle('active',b.dataset.category===category&&!onlyFavorites);b.setAttribute('aria-pressed',b.dataset.category===category&&!onlyFavorites);});$('favoritesOnly').classList.toggle('active',onlyFavorites);$('favoritesOnly').setAttribute('aria-pressed',onlyFavorites);
  }
  if(lastProject){$('resume').hidden=false;$('resumeName').textContent=lastProject.name+' · '+lastProject.subtitle;$('resumeLink').href=lastProject.href;}
  $('filters').innerHTML=`<button data-category="all" class="active" aria-pressed="true">全部项目 <span>${String(projects.length).padStart(2,'0')}</span></button>${[...new Set(projects.map(p=>p.category))].map(name=>`<button data-category="${escape(name)}" aria-pressed="false">${escape(name)}</button>`).join('')}<button id="favoritesOnly" aria-pressed="false">☆ 我的收藏</button>`;
  document.querySelectorAll('[data-category]').forEach(b=>b.addEventListener('click',()=>{category=b.dataset.category;onlyFavorites=false;render();}));
  $('favoritesOnly').addEventListener('click',()=>{onlyFavorites=!onlyFavorites;category='all';render();});$('search').addEventListener('input',e=>{query=e.target.value;render();});$('resetFilters').addEventListener('click',()=>{query='';category='all';onlyFavorites=false;$('search').value='';render();});render();
})();
