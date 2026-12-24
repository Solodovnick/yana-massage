'use strict';
const orders=(()=>{
  const key='yana.orders.v1', cards=new Map();
  let db, busy=false, undo, lastNumber='', loaded=null;
  const code=c=>c.variantKey||c.ref ? c.gif.split('/').pop().replace(/\.gif$/,'') : c.id;
  const valid=n=>typeof n==='string' && /^[1-9]\d{7}$/.test(n);
  const empty=()=>({ids:[]});
  function init(){
    const areas=new Map(catalogue.items.map(c=>[code(c),c.detail]));
    const index=(c,section)=>{
      if(c.kind)return;
      const id=code(c),detail=areas.get(id)||c.area;
      cards.set(id,{...c,id,subtitle:[section,detail].filter(Boolean).join(' · ')});
    };
    for(const l of model.lessons)for(const c of l.exercises||l.cards)index(c,'Яна · '+(l.short||'Урок '+l.id));
    for(const c of catalogue.items)if(c.part||c.author)index(c,c.author||'Саша');
    for(const g of model.reference)for(const c of g.chapters)index(c,g.title);
    try{db=JSON.parse(localStorage.getItem(key))}catch{}
    db||={cart:empty(),history:[]};
  }
  function save(changes){
    const next={...db,...changes};
    try{localStorage.setItem(key,JSON.stringify(next));db=next;return true}
    catch{alert('Не удалось сохранить заказ на устройстве. Проверьте свободное место и повторите.');return false}
  }
  function cartLabel(){return 'Корзина · '+db.cart.ids.length}
  function nav(active){
    const row=node('nav','','order-nav');row.setAttribute('aria-label','Заказы');
    for(const [hash,name] of [['#cart',cartLabel()],['#orders','Заказы']]){
      const a=link(hash,name);
      if(active===hash)a.setAttribute('aria-current','page');
      row.append(a);
    }
    return row;
  }
  function addButton(c){
    const id=code(c);
    if(!cards.has(id))return null;
    const add=button('','mark mini add-order',()=>{
      if(busy||db.cart.request_id)return;
      const ids=db.cart.ids;
      if(save({cart:{ids:ids.includes(id)?ids.filter(i=>i!==id):[...ids,id]}})){
        undo=null;refresh();
      }
    });
    function refresh(){
      const present=db.cart.ids.includes(id);
      add.textContent=present?'✓ В корзине':'В корзину';
      add.setAttribute('aria-pressed',String(present));
      add.setAttribute('aria-label',present?'Убрать из корзины':'В корзину');
      add.disabled=busy||!!db.cart.request_id;
      for(const a of head.querySelectorAll('a[href="#cart"]'))a.textContent=cartLabel();
    }
    if(!head.querySelector('.order-nav'))head.append(nav());
    refresh();return add;
  }
  const status=(count,total)=>count===total?'Заказ выполнен':'Выполнено '+count+' из '+total;
  const privacy='Передайте номер только своему массажисту. Любой, кто знает номер, может открыть заказ и менять отметки.';
  function message(){
    const e=node('p','','order-msg');e.setAttribute('role','status');return e;
  }
  function summary(id,i){
    const c=cards.get(id),item=node('div','','order-line');
    const photo=node('img');photo.alt='';photo.loading='lazy';photo.src=c.poster;
    const text=node('div','','move-label');
    text.append(node('strong',(i+1)+'. '+c.title),node('small',c.subtitle));
    item.append(photo,text);return item;
  }
  function telegramHint(ids){
    if(ids.some(id=>cards.get(id)?.author==='Li'))
      main.append(node('p','В заказе есть движения Li. Мастеру нужно открыть номер в Telegram-боте «Массаж Яны».','cue'));
  }
  function basket(type){
    const repeat=type==='copy', draft=db[type],ids=draft?.ids||[];
    primaryNav('#cart');
    const title=node('div','','summary');
    title.append(node('h1',repeat?'Повтор заказа':'Корзина'));main.append(title);
    if(repeat)main.append(node('p','Это копия. Основная корзина сохранена отдельно.','meta'),link('#cart','‹ К корзине','back'));
    if(!repeat&&db.copy?.ids.length)main.append(link('#copy','Продолжить повтор заказа ›','practice-link'));
    if(undo?.type===type&&!ids.length){
      const row=node('div','','summary');
      row.append(node('span','Корзина очищена'),button('Отменить','action mini',()=>{
        if(save({[type]:undo.draft})){undo=null;render()}
      }));main.append(row);
    }
    if(!ids.length){
      main.append(node('p',repeat?'В копии нет упражнений.':'Откройте упражнение и нажмите «В корзину».','empty'),link('#zones','Выбрать по зонам','mark wide'));
      return;
    }
    const locked=busy||!!draft.request_id;
    if(!locked&&!repeat)title.append(button('Очистить корзину','action mini',()=>{
      if(save({cart:empty()})){undo={type,draft};render()}
    }));
    main.append(node('p','Упражнений · '+ids.length,'eyebrow'));
    telegramHint(ids);
    if(!busy&&draft.request_id){
      main.append(node('p','Номер ещё не получен. Повторите запрос, чтобы проверить этот заказ без дублирования.','cue'),
        button('Изменить состав','back',()=>{
          if(confirm('Если сервер уже принял заказ, его номер не попадёт в историю телефона. Чтобы получить номер, сначала повторите запрос. Продолжить редактирование?')&&save({[type]:{ids}}))render();
        }));
    }
    const msg=message();
    const send=button(busy?'Отправляем…':draft.request_id?'Повторить запрос':'Заказать','mark wide',()=>submit(type));
    send.disabled=busy;
    dock.hidden=false;dock.append(msg,send);
    ids.forEach((id,i)=>{
      const row=summary(id,i);
      if(!locked){
        const remove=button('×','action remove',()=>{
          if(busy)return;
          if(save({[type]:{ids:ids.filter(x=>x!==id)}}))render();
        });
        remove.setAttribute('aria-label','Убрать из корзины. '+cards.get(id).title);row.append(remove);
      }
      main.append(row);
    });
    main.append(node('p',privacy,'source'));
  }
  async function submit(type){
    const draft=db[type];
    if(busy||!draft?.ids.length)return;
    const request_id=draft.request_id||Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('');
    const payload={request_id,ids:draft.ids};
    if(!save({[type]:payload}))return;
    busy=true;undo=null;render();
    let failure='';
    try{
      const {order_id}=await orderRequest('create',payload);
      if(!valid(order_id))throw Error('response');
      const entry={order_id,ids:draft.ids,count:0,created:Date.now()};
      if(!save({[type]:type==='cart'?empty():null,history:[entry,...db.history.filter(x=>x.order_id!==order_id)]}))return;
      if(location.hash==='#'+type)history.replaceState(null,'','#receipt/'+order_id);
    }catch(e){failure=orderProblem(e)}
    finally{
      busy=false;render();
      if(failure&&location.hash==='#'+type)dock.querySelector('.order-msg').textContent=failure;
    }
  }
  function receipt(e){
    primaryNav('#orders');
    main.append(node('p','Номер заказа','eyebrow'),node('h1',e.order_id,'ticket'),node('p',privacy,'cue'),
      link('#orders','Мои заказы','mark wide'),node('h2','Упражнения · '+e.ids.length));
    telegramHint(e.ids);
    e.ids.forEach((id,i)=>main.append(summary(id,i)));
  }
  function orderPage(){
    primaryNav('#orders');
    main.append(node('h1','Заказы'),node('p','Принять заказ по номеру','eyebrow'));
    const form=node('form','','lookup'),input=node('input','','search'),msg=message();
    input.inputMode='numeric';input.autocomplete='off';input.placeholder='8 цифр';
    input.setAttribute('aria-label','Номер заказа');input.value=lastNumber;
    const open=node('button','Открыть','mark');open.type='submit';form.append(input,open);
    form.onsubmit=async ev=>{
      ev.preventDefault();
      if(open.disabled)return;
      const n=input.value.replace(/\s/g,'');
      if(!valid(n)){msg.textContent='Попробуйте другой номер';return}
      input.blur();open.disabled=input.disabled=true;msg.textContent='Ищем заказ…';
      try{
        const result=await lookup(n);
        if(!form.isConnected)return;
        lastNumber=n;loaded=result;location.hash='#work/'+n;
      }catch(e){msg.textContent=problem(e)}
      finally{open.disabled=input.disabled=false}
    };
    main.append(form,msg);
    const title=node('div','','summary');title.append(node('h2','Мои заказы'));
    const note=message(),list=node('div');main.append(title,note,list);
    if(!db.history.length){list.append(node('p','Здесь появятся номера ваших заказов.','empty'));return}
    const refresh=button('Обновить','action mini',sync);
    title.append(refresh);
    let shown=25;
    function draw(){
      list.replaceChildren();
      for(const e of db.history.slice(0,shown)){
        const box=node('section','','panel history-row'),row=node('div','','summary');
        row.append(link('#receipt/'+e.order_id,'№ '+e.order_id+' ›','reference-title'),node('small',new Date(e.created).toLocaleDateString('ru-RU'),'meta'));
        const details=node('details');
        details.append(node('summary','Состав · '+e.ids.length));
        details.ontoggle=()=>{
          if(details.open&&!details.querySelector('.order-line'))e.ids.forEach((id,i)=>details.append(summary(id,i)));
        };
        const repeat=button('Повторить заказ','action mini',()=>{
          if(db.copy?.request_id||busy){location.hash='#copy';return}
          if(db.copy?.ids.length&&!confirm('Заменить текущую копию заказа? Основная корзина сохранится.'))return;
          if(save({copy:{ids:[...e.ids]}}))location.hash='#copy';
        });
        repeat.disabled=busy;
        box.append(row,node('p',status(e.count,e.ids.length),'order-state'),details,repeat);list.append(box);
      }
      if(shown<db.history.length)list.append(button('Показать ещё','back',()=>{shown+=25;draw();sync()}));
    }
    async function sync(){
      if(refresh.disabled)return;
      refresh.disabled=true;note.textContent='Обновляем статусы…';
      try{
        const counts={};
        for(let i=0;i<Math.min(shown,db.history.length);i+=25){
          const numbers=db.history.slice(i,i+25).map(e=>e.order_id);
          Object.assign(counts,await orderRequest('status',{numbers}));
          if(!list.isConnected)return;
        }
        const history=db.history.map(e=>Number.isInteger(counts[e.order_id])?{...e,count:counts[e.order_id]}:e);
        save({history});note.textContent='';draw();
      }catch(e){note.textContent=orderProblem(e)+' Сохранённые статусы могут устареть.'}
      finally{refresh.disabled=false}
    }
    draw();sync();
  }
  function problem(e){
    return e.status===404?'Попробуйте другой номер':e.unknown?'Обновите приложение, чтобы увидеть все упражнения заказа.':orderProblem(e);
  }
  async function lookup(order_id){
    const data=await orderRequest('lookup',{order_id});
    if(data.order_id!==order_id||!data.ids?.length||!Array.isArray(data.completed))throw Error('response');
    if(data.ids.some(id=>!cards.has(id)))throw {unknown:true};
    return data;
  }
  async function work(n){
    const top=node('div','','subhead'),msg=message(),total=node('p','','order-state'),list=node('div');
    top.append(link('#orders','‹ Заказы','back'),node('strong','№ '+n),button('Обновить','action mini',render));
    head.append(top,total,msg);main.append(list);
    let data;
    try{
      total.textContent='Загружаем заказ…';
      data=loaded?.order_id===n?loaded:await lookup(n);
      loaded=null;if(!list.isConnected)return;
    }catch(e){total.textContent='';msg.textContent=problem(e);return}
    const checks=[];
    function paint(){
      total.textContent=status(data.completed.length,data.ids.length);
      checks.forEach((b,i)=>{
        const checked=data.completed.includes(data.ids[i]);
        b.setAttribute('aria-pressed',String(checked));
        b.textContent=checked?'✓ Выполнено · Снять отметку':'Движение выполнено';
      });
    }
    let expanded;
    data.ids.forEach((id,i)=>{
      const c=cards.get(id),box=node('section','','panel work-card'),line=summary(id,i);
      const toggle=button('Показать GIF','action mini',()=>{
        if(expanded===box){collapse();return}
        collapse();show();
        box.scrollIntoView({block:'start'});
      });
      const slot=node('div');
      function collapse(){
        if(!expanded)return;
        expanded.querySelector('.animation').replaceChildren();
        const b=expanded.querySelector('.show-gif');b.textContent='Показать GIF';b.setAttribute('aria-expanded','false');
        expanded=null;
      }
      function show(){
        expanded=box;slot.append(motionPanel(c,false));toggle.textContent='Скрыть GIF';toggle.setAttribute('aria-expanded','true');
      }
      toggle.classList.add('show-gif');toggle.setAttribute('aria-expanded','false');slot.className='animation';
      const check=button('','mark wide',async()=>{
        if(check.disabled)return;
        const completed=!data.completed.includes(id);
        msg.textContent='Сохраняем…';checks.forEach(b=>b.disabled=true);top.lastChild.disabled=true;
        try{
          const reply=await orderRequest('update',{order_id:n,movement_id:id,completed});
          data.completed=reply.completed;paint();msg.textContent='';
        }catch(e){msg.textContent=problem(e)+' Обновите заказ для сверки.'}
        finally{checks.forEach(b=>b.disabled=false);top.lastChild.disabled=false}
      });
      checks.push(check);box.append(line,toggle,slot,check);list.append(box);
      if(i===0)show();
    });
    paint();
  }
  function route(){
    const [page,n]=location.hash.slice(1).split('/');
    if(page==='cart'||page==='copy')basket(page);
    else if(page==='orders')orderPage();
    else if(page==='receipt'){
      const e=db.history.find(x=>x.order_id===n);
      if(e)receipt(e);else orderPage();
    }else if(page==='work'&&valid(n))work(n);
    else return false;
    return true;
  }
  return {init,nav,addButton,route};
})();
