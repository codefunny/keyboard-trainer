/* Add a project here to publish a new portal entry. Paths are relative to the portal. */
(function(root){
  const projects=[
    {id:'leaf',name:'Leaf',subtitle:'90 天英语读写计划',category:'语言学习',icon:'◒',color:'sage',href:'english-path/',tagline:'让英语，慢慢成为日常。',description:'循序渐进的阅读、跟读与写作练习。从每天的一小步，走向独立表达。',features:['90 天学习路线','2000 词双语例句','阅读 · 跟读 · 仿写'],meta:'每日 30 / 60 分钟',label:'READ · WRITE · GROW',status:'可使用'},
    {id:'keyflow',name:'KEYFLOW',subtitle:'键盘训练室',category:'效率训练',icon:'⌘',color:'sand',href:'keyboard-trainer/',tagline:'专注指尖，进入心流。',description:'从基准键到完整篇章，跟随高亮提示练习，让每次敲击变成肌肉记忆。',features:['5 大专项主题','25 个递进关卡','实时成绩与通关动画'],meta:'每次几分钟，积累好手感',label:'TYPE · FOCUS · FLOW',status:'可使用'}
  ];
  function filterProjects(query='',category='all',favorites=null){const q=query.trim().toLowerCase();return projects.filter(p=>(category==='all'||p.category===category)&&(!favorites||favorites.includes(p.id))&&(!q||`${p.name} ${p.subtitle} ${p.description} ${p.features.join(' ')}`.toLowerCase().includes(q)));}
  const api={projects,filterProjects};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.ProjectHub=api;
})(typeof globalThis!=='undefined'?globalThis:this);
