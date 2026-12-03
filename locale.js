/* Values bilingual UI. Enabled only by a reviewed, complete locale.es.js bundle. */
(function(){
  'use strict';
  const es=window.VALUES_ES;
  if(!es || es.ready!==true || !Object.keys(es.messages || {}).length) return;

  const KEY='values.language';
  const names={en:'English',es:'Español'};
  const normalize=s=>s.trim().replace(/\s+/g,' ');
  const attributes=['aria-label','aria-description','aria-valuetext','alt','title','placeholder'];
  const originals=new WeakMap();
  let lang='en';
  try{if(localStorage.getItem(KEY)==='es')lang='es';}catch(_){}

  const switcher=document.createElement('fieldset');
  switcher.className='values-languages';
  const legend=document.createElement('legend');
  const options={};
  switcher.append(legend);
  for(const code of ['en','es']){
    const option=document.createElement('button');
    option.type='button';
    option.lang=code;
    option.textContent=code.toUpperCase();
    option.setAttribute('aria-label',names[code]);
    option.addEventListener('click',()=>setLanguage(code));
    options[code]=option;
    switcher.append(option);
  }
  document.querySelector('main').before(switcher);
  const style=document.createElement('style');
  style.textContent='.values-languages{display:flex;gap:4px;align-items:center;float:right;margin:calc(12px + env(safe-area-inset-top)) 12px 4px 4px;padding:3px;border:1px solid var(--line);border-radius:12px;background:var(--panel)}.values-languages legend{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip-path:inset(50%)}.values-languages button{padding:4px 7px;min-width:38px;min-height:36px;border:0;border-radius:8px;background:transparent;color:var(--muted);cursor:pointer}.values-languages button[aria-pressed="true"]{background:var(--panel2);color:var(--text)}';
  document.head.append(style);

  function cached(node,key,current){
    let memo=originals.get(node);
    if(!memo){memo=new Map();originals.set(node,memo);}
    let record=memo.get(key);
    if(!record||current!==record.rendered){
      record={english:current,rendered:current};
      memo.set(key,record);
    }
    return record;
  }
  function translate(base){
    if(lang==='en'||!base.trim())return base;
    const k=normalize(base);
    let v=Object.hasOwn(es.messages,k)?es.messages[k]:null;
    if(!v){
      const curve=k.match(/^(\d+(?:\.\d+)?) mm Hg · (\d+(?:\.\d+)?)% estimated saturation$/);
      const score=k.match(/^Review score: (\d+) \/ 5$/);
      if(curve) v=es.messages['{p} mm Hg · {s}% estimated saturation']?.replace('{p}',curve[1]).replace('{s}',curve[2]);
      if(score) v=es.messages['Review score: {score} / 5']?.replace('{score}',score[1]);
    }
    if(!v)return base;
    return base.match(/^\s*/)[0]+v+base.match(/\s*$/)[0];
  }
  function nodeText(node){
    const p=node.parentElement;
    if(!p||!node.data.trim()||p.closest('script,style,noscript,template,.values-languages,[translate="no"]'))return;
    const record=cached(node,'text',node.data),next=translate(record.english);
    record.rendered=next;
    if(next!==node.data)node.data=next;
  }
  function nodeAttrs(node){
    if(node.closest('.values-languages,[translate="no"]'))return;
    for(const name of attributes){
      const raw=node.getAttribute(name);
      if(!raw)continue;
      const record=cached(node,name,raw), next=translate(record.english);
      record.rendered=next;
      if(next!==raw)node.setAttribute(name,next);
    }
  }
  function scan(){
    const tw=document.createTreeWalker(document.documentElement,NodeFilter.SHOW_TEXT);
    while(tw.nextNode())nodeText(tw.currentNode);
    document.querySelectorAll(attributes.map(x=>'['+x+']').join(',')).forEach(nodeAttrs);
  }
  const accentless=text=>text.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  // English keeps the existing search. Spanish augments it with translated articles/terms.
  function includeSpanishSearch(){
    if(lang!=='es'||!location.hash.replace(/^#\/?/,'').startsWith('search'))return;
    const input=document.getElementById('query'),res=document.getElementById('results');
    const q=accentless(input.value.trim());
    if(!q)return;
    const links=new Set([...res.querySelectorAll('a')].map(a=>a.getAttribute('href')));
    for(const {href, name, content} of es.search || []){
      if(links.has(href)||!accentless(name+' '+content).includes(q))continue;
      const link=document.createElement('a');
      link.href=href;
      link.className='group-row';
      const text=document.createElement('span');
      text.className='row-text';
      const heading=document.createElement('strong');
      heading.textContent=name;
      text.append(heading);
      link.append(text);
      res.querySelector('.empty')?.remove();
      res.append(link);links.add(href);
    }
  }
  function setLanguage(code){
    lang=code;
    document.documentElement.lang=lang;
    legend.textContent=lang==='es'?'Idioma':'Language';
    for(const [k,button] of Object.entries(options))button.setAttribute('aria-pressed',String(k===lang));
    try{localStorage.setItem(KEY,lang);}catch(_){}
    if(location.hash.replace(/^#\/?/,'').startsWith('search'))search();
    includeSpanishSearch();
    scan();
  }
  const onRender=()=>{includeSpanishSearch();scan();};
  let pending=false;
  const onMutation=()=>{
    if(pending)return;
    pending=true;
    queueMicrotask(()=>{pending=false;onRender();});
  };
  new MutationObserver(onMutation).observe(document.documentElement,{
    subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:attributes
  });
  setLanguage(lang);
})();
