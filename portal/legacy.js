/* Transitional entry point for cached HTML that still references root app.js. */
(() => {
  'use strict';
  const portal=!!document.getElementById('projectGrid');
  const folder=portal?'portal-assets/':'keyboard-trainer/';
  const base=new URL(folder,document.baseURI);
  const version='20261230-2';
  const style=document.createElement('link');style.rel='stylesheet';style.href=new URL('style.css?v='+version,base).href;document.head.append(style);
  function load(name,done){const script=document.createElement('script');script.src=new URL(name+'?v='+version,base).href;if(done)script.onload=done;document.body.append(script);}
  if(portal){if(typeof ProjectHub==='undefined')load('projects.js',()=>load('app.js'));else load('app.js');}
  else if(document.getElementById('typingInput')){if(typeof KeyflowCurriculum==='undefined')load('curriculum.js',()=>load('app.js'));else load('app.js');}
})();
