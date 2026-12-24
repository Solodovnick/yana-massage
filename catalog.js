'use strict';
// Both clients keep the original lesson and order models. Only the list is shared.
const exerciseList=(()=>{
  let query='';
  const normalize=s=>s.toLowerCase().replace(/ё/g,'е').trim();
  function filters(label,cls,entries,selected){
    const row=node('nav','','strip '+cls);
    row.setAttribute('aria-label',label);
    for(const [url,name] of entries){
      const a=link(url,name);
      if(url===selected)a.setAttribute('aria-current','page');
      row.append(a);
    }
    dock.append(row);
    const active=row.querySelector('[aria-current]');
    if(active)row.scrollLeft=active.offsetLeft-(row.clientWidth-active.offsetWidth)/2;
  }
  function show({getCard,code,done,restore}){
    primaryNav('#zones');
    const {labels,areas,items}=catalogue;
    const hasLi=items.some(c=>c.author==='Li');
    const [,key,sub]=location.hash.split('/');
    const zone=Object.keys(labels).find(z=>z===key);
    const base=zone?'#zones/'+zone:'#zones';
    const area=zone&&areas[zone].find((_,i)=>String(i)===sub);
    dock.hidden=false;
    if(zone)filters('Подзоны','subzones',[[base,'Все'],...areas[zone].map((a,i)=>[base+'/'+i,a])],area?base+'/'+sub:base);
    filters('Зоны','zones',[['#zones','Все зоны'],...Object.entries(labels).map(([z,n])=>['#zones/'+z,n])],base);
    const input=node('input','','search'),count=node('p','','meta'),list=node('div','','unified');
    input.type='search';input.value=query;input.placeholder='Движение, зона или имя';
    input.setAttribute('aria-label','Поиск по движению, зоне или имени');
    count.setAttribute('role','status');
    const title=node('div','','map-title');
    title.append(bodyMap.backTo(zone?'#map/'+zone:'#map'),node('h1',area||labels[zone]||(hasLi?'Все упражнения':'Яна и Саша')));
    main.append(title,input,count,list);
    const groups=[];
    function group(title,rows){
      if(!rows.length)return;
      groups.push({title,rows:rows.map(entry=>{
        const c=getCard(entry),name=entry.author||(entry.ref?'Анатомия · Татьяна Август':entry.part?'Саша':'Яна');
        const detail=entry.detail||c.area;
        const text=[name,detail,c.kind?'Только для изучения':''].filter(Boolean).join(' · ');
        return {entry,c,text,author:normalize(name),search:normalize([title,c.title,text,c.kind].join(' '))};
      })});
    }
    for(const [z,label] of Object.entries(labels)){
      if(zone&&z!==zone)continue;
      for(const a of areas[z]){
        if(area&&area!==a)continue;
        group(label+' · '+a,items.filter(c=>c.zone===z&&c.area===a));
      }
    }
    if(!zone){
      const mapped=new Set(items.map(c=>c.id));
      group('Общие шаги',model.lessons.flatMap(l=>l.exercises||l.cards).filter(c=>!mapped.has(c.id)));
    }
    function draw(){
      const words=normalize(query).split(/\s+/);
      function matches(row,word){
        if(hasLi&&(word==='li'||word==='ли'))return row.author==='li';
        if(word==='яна'||word==='саша')return row.author===word;
        return row.search.includes(word);
      }
      list.replaceChildren();
      let total=0,refs=0,marked=0;
      for(const group of groups){
        const rows=group.rows.filter(r=>words.every(w=>matches(r,w)));
        if(!rows.length)continue;
        const section=node('section','','zone-group'),heading=node('h2',group.title);
        heading.append(node('span',String(rows.length)));section.append(heading);
        for(const {entry,c,text} of rows){
          if(entry.ref)refs++;else total++;
          const wrap=node('div','','catalog-row');
          const a=link('#move/'+code(entry)+'/'+location.hash.slice(1),'','move-row');
          const img=node('img');img.alt='';img.loading='lazy';img.src=c.poster;
          const label=node('span','','move-label');
          const checked=done&&done[entry.id];
          if(checked)marked++;
          label.append(node('strong',c.title),node('small',text+(checked?' · ✓ Отмечено':''),entry.part?'local':''));
          a.append(img,label);wrap.append(a);
          const add=orders.addButton(c);
          if(add){
            const refresh=()=>{add.textContent=add.getAttribute('aria-pressed')==='true'?'✓':'+'};
            refresh();add.addEventListener('click',refresh);wrap.append(add);
          }else wrap.append(node('span','›','arrow'));
          section.append(wrap);
        }
        list.append(section);
      }
      count.textContent=[(hasLi?'Упражнения':'Яна и Саша')+' · '+total,refs?'Анатомия · '+refs:'',marked?'Отмечено · '+marked:''].filter(Boolean).join('   /   ');
      if(!total&&!refs)list.append(node('p','Ничего не найдено. Измените запрос или выберите «Все зоны».','empty'));
    }
    input.oninput=()=>{query=input.value;draw();restore(location.hash+'|'+query);window.scrollTo(0,0)};
    draw();restore(location.hash+'|'+query);
  }
  return {show,setQuery(value){query=value}};
})();
