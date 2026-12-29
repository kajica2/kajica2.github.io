/* One bilingual page: full content remains available without JavaScript. */
(() => {
 const panels=Array.from(document.querySelectorAll('[data-panel]'));
 const links=Array.from(document.querySelectorAll('[data-language]'));
 const preferred = new URLSearchParams(location.search).get('lang');
 const initial = preferred === 'en' || location.hash.startsWith('#en') ? 'en' : 'sr';
 function choose(lang, navigate) {
   for (const panel of panels) panel.hidden=panel.dataset.panel!==lang;
   for (const link of links) {
     if (link.dataset.language===lang) link.setAttribute('aria-current','true');
     else link.removeAttribute('aria-current');
   }
   document.documentElement.lang=lang==='en'?'en':'sr-Latn';
   document.title=lang==='en'?'From Ear to Screen | Kai Djuric · Music Education':'Od sluha do ekrana | Kajica Đurić · Muzička pedagogija';
   if(navigate) {
     const url=new URL(location.href);
     url.searchParams.set('lang',lang);
     url.hash='';
     history.replaceState(null,'',url);
     window.scrollTo({top:0,behavior:'instant'});
   }
 }
 choose(initial,false);
 links.forEach(link=>link.addEventListener('click',e=>{e.preventDefault();choose(link.dataset.language,true);}));
 document.querySelectorAll('[data-print]').forEach(button=>{
   button.hidden=false;button.addEventListener('click',()=>window.print());
 });
})();
