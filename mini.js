'use strict';
const head=document.querySelector('#head'),main=document.querySelector('#main'),dock=document.querySelector('#dock');
const tg=window.Telegram?.WebApp, index=new Map(),positions=new Map(),searches=new Map();
let model,catalogue,previous='';
const code=c=>c.variantKey||c.ref?c.gif.split('/').pop().replace(/\.gif$/,''):c.id;
function node(tag,text='',cls=''){
 const e=document.createElement(tag);e.className=cls;e.textContent=text;return e;
}
function link(hash,text,cls=''){const e=node('a',text,cls);e.href=hash;return e}
function button(text,cls,act){const e=node('button',text,cls);e.type='button';e.onclick=act;return e}
function primaryNav(active){
 const bar=node('nav','','primary-nav');
 for(const [hash,title] of [['#lesson/1','Уроки'],['#zones','По зонам'],['#reference','Анатомия']]){
  const a=link(hash,title);if(active===hash)a.setAttribute('aria-current','page');bar.append(a);
 }
 head.append(bar,orders.nav(active));
}
function motionPanel(c,shopping=true){
 const fig=node('figure','','motion-panel'),img=node('img'),cap=node('figcaption');
 let play=!matchMedia('(prefers-reduced-motion: reduce)').matches;
 const toggle=button('','action mini',()=>{play=!play;draw()});
 function draw(){
  img.alt=c.title;img.src=play?c.gif:c.poster;
  toggle.textContent=play?'Остановить повтор':'Запустить повтор';
 }
 img.onerror=()=>{if(play){play=false;draw();toggle.textContent='Загрузить ещё раз'}};
 const add=shopping&&orders.addButton(c);
 cap.append(toggle,add||node('span','GIF'));fig.append(img,cap);draw();return fig;
}
function segment(options,active){
 const row=node('nav','','segment');let current;
 for(const [url,name] of options){
  const a=link(url,name,'action mini');if(url===active){a.setAttribute('aria-current','page');current=a}
  row.append(a);
 }
 head.append(row);
 if(current)row.scrollLeft=current.offsetLeft-row.clientWidth/2+current.clientWidth/2;
}
function showList(page,id,sub){
 const hash=location.hash;
 let rows,title;
 if(page==='zones'){
  primaryNav('#zones');
  const z=Object.hasOwn(catalogue.labels,id)?id:'back';
  title=catalogue.labels[z];
  segment(Object.entries(catalogue.labels).map(([k,v])=>['#zones/'+k,v]),'#zones/'+z);
  const names=catalogue.areas[z];
  const base='#zones/'+z;
  segment([[base,'Все'],...names.map((a,i)=>[base+'/'+i,a])],sub===undefined?base:hash);
  rows=catalogue.items.filter(c=>c.zone===z&&(!names[sub]||c.area===names[sub])).map(c=>({...index.get(code(c)),subtitle:c.detail}));
 }else if(page==='reference'){
  primaryNav('#reference');title='Анатомия';rows=model.reference.flatMap(g=>g.chapters);
 }else{
  primaryNav('#lesson/1');
  const l=model.lessons.find(l=>l.id===+id)||model.lessons[0];
  segment(model.lessons.map(l=>['#lesson/'+l.id,l.short]),page==='practice'?'':'#lesson/'+l.id);
  if(page==='practice'){
   title='Практика с Сашей';rows=catalogue.items.filter(c=>c.part);
   main.append(link('#lesson/1','‹ К урокам','back'));
  }else{
   title=l.short;rows=l.cards;
   if(l.id===1)main.append(node('p','Массаж Яны','topname'),link('#practice','Практика с Сашей · 60 GIF  ›','practice-link'));
  }
 }
 const input=node('input','','search'),list=node('div'),count=node('p','','meta');
 input.type='search';input.placeholder='Найти движение или область';input.value=searches.get(hash)||'';
 input.setAttribute('aria-label',input.placeholder);
 main.append(node('h1',title),input,count,list);
 function draw(){
  list.replaceChildren();searches.set(hash,input.value);
  const norm=s=>s.toLowerCase().replace(/ё/g,'е').trim();
  const matches=rows.filter(c=>norm(c.title+' '+c.subtitle).includes(norm(input.value)));
  count.textContent='Показов · '+matches.length+' из '+rows.length;
  for(const c of matches){
   const wrap=node('div','','catalog-row'),a=link('#move/'+code(c)+'/'+hash.slice(1),'','move-row');
   const img=node('img');img.loading='lazy';img.src=c.poster;img.alt='';
   const info=node('span','','move-label');
   info.append(node('strong',c.title),node('small',c.kind||c.subtitle));
   a.append(img,info);wrap.append(a);
   const add=orders.addButton(c);
   if(add){
    const refresh=()=>{add.textContent=add.getAttribute('aria-pressed')==='true'?'✓':'+'};
    refresh();add.addEventListener('click',refresh);wrap.append(add);
   }else wrap.append(node('span','›','arrow'));
   list.append(wrap);
  }
  if(!matches.length)list.append(node('p','Попробуйте другое слово','empty'));
 }
 input.oninput=draw;draw();window.scrollTo(0,positions.get(hash)||0);
}
function render(){
 if(previous)positions.set(previous,window.scrollY);
 previous=location.hash;
 head.replaceChildren();main.replaceChildren();dock.replaceChildren();dock.hidden=true;window.scrollTo(0,0);
 if(tg?.isVersionAtLeast('6.1'))location.hash==='#lesson/1'?tg.BackButton.hide():tg.BackButton.show();
 if(orders.route())return;
 const [page,id,...source]=location.hash.slice(1).split('/');
 if(page==='move'&&index.has(id)){
  const c=index.get(id),url=source.join('/');
  head.append(link(/^((lesson|zones|practice|reference)(\/[^#]*)?)$/.test(url)?'#'+url:'#lesson/1','‹ К списку','back'),orders.nav());
  main.append(node('p',c.subtitle,'eyebrow'),node('h1',c.title),motionPanel(c));
  if(c.kind)main.append(node('p',c.kind+' · Только для изучения','notice'));
 }else showList(page,id,source[0]);
}
async function start(){
 const launch=new URLSearchParams(location.search).get('open');
 const landing=launch==='orders'?'#orders':launch==='cart'?'#cart':'#lesson/1';
 if(!/^#(lesson|zones|practice|reference|move|cart|orders|receipt|copy|work)(\/|$)/.test(location.hash))
  history.replaceState(null,'',landing);
 history.scrollRestoration='manual';
 if(tg?.initData){tg.ready();tg.expand()}
 let depth=0;
 if(tg?.isVersionAtLeast('6.1'))tg.BackButton.onClick(()=>{if(depth>0)history.back();else location.hash='#lesson/1'});
 model=await fetch('catalog.json').then(r=>r.json());catalogue=model.catalogue;
 const zones=new Map(catalogue.items.map(c=>[code(c),c.detail]));
 const register=(c,title)=>{
  c.subtitle=[title,zones.get(code(c))||c.area].filter(Boolean).join(' · ');
  index.set(code(c),c);
 };
 for(const l of model.lessons)for(const c of l.cards)register(c,l.short);
 for(const c of catalogue.items)if(c.part)register(c,'Практика с Сашей');
 for(const g of model.reference)for(const c of g.chapters)register(c,g.title);
 orders.init();
 history.replaceState({depth:0},'',location.href);
 window.addEventListener('hashchange',()=>{
   depth=history.state?.depth??depth+1;history.replaceState({depth},'',location.href);render();
 });
 render();
}
start().catch(()=>main.replaceChildren(node('h1','Не удалось открыть упражнения'),button('Повторить','mark',()=>location.reload())));
