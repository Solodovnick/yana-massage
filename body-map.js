'use strict';
// Shared by the offline WebView and Telegram. All geometry uses the design's 760 × 960 figure.
const bodyMap=(()=>{
let labels,areas;
const front=[
['Грудино-ключично-сосцевидная', 'M209 145 Q214 162 218 175 Q210 190 194 199 Q200 182 209 145Z','M210 155 L201 188'],
['Дельтовидная', 'M245 200 Q282 195 289 262 Q271 259 262 239 Q254 219 245 200Z','M255 207 Q274 218 282 250 M263 208 Q280 220 285 246'],
['Большая грудная','M196 208 Q225 199 246 210 Q254 221 261 241 C248 258 214 277 196 265 Q193 237 196 208Z','M201 217 Q224 211 251 227 M200 232 Q229 238 253 231 M201 251 Q218 260 253 236'],
['Двуглавая мышца плеча','M266 256 Q277 267 287 269 C295 291 302 325 294 344 Q280 335 273 300Z','M274 270 Q290 308 291 333 M282 280 Q293 312 294 325'],
['Сгибатели предплечья','M291 357 C306 343 311 373 312 392 L324 453 L311 457 Q305 425 294 398 Q284 368 291 357Z','M294 364 Q293 377 313 436 M300 364 Q305 388 316 435 M306 376 L319 440'],
['Передняя зубчатая','M231 271 Q246 266 257 255 L248 304 L232 316Z','M232 282 L251 271 M233 294 L248 283 M233 306 L246 296'],
['Прямая мышца живота','M195 279 Q207 277 223 275 C229 316 217 362 217 391 Q214 430 195 461Z','M196 310 Q207 315 224 307 M196 341 Q208 346 221 338 M196 373 Q205 378 218 370'],
['Наружная косая мышца живота','M231 324 L246 312 Q232 374 241 416 Q229 424 215 435 Q224 398 225 368Z','M231 344 L239 335 M226 373 L237 364 M222 405 L235 391'],
['Приводящие мышцы бедра','M198 490 Q214 472 224 464 Q210 517 202 584 Q200 550 193 534Z','M201 496 Q203 525 203 540'],
['Четырёхглавая мышца бедра','M240 446 C273 511 242 626 240 693 Q233 680 226 687 Q215 693 209 706 C196 672 205 570 222 508Z','M239 468 C225 511 214 588 218 640 Q224 666 231 656 C243 593 245 516 239 468 M212 592 Q215 625 210 669 Q211 687 216 692 M248 513 Q256 582 233 674 M222 648 L224 681'],
['Портняжная','M239 427 Q232 445 218 483 Q208 516 202 567 L199 530 Q201 490 214 459Z',''],
['Передняя большеберцовая и малоберцовые','M228 740 Q246 749 245 780 Q242 822 228 872 L220 878 Q215 812 221 771Z','M235 752 Q228 810 227 855 M240 763 Q238 797 231 825'],
['Икроножная · медиальный край','M213 748 Q204 782 214 824 Q212 783 217 761Z',''],
['Коленная чашечка · ориентир','M212 712 Q217 697 232 705 Q241 714 231 730 Q222 741 212 712Z','','bone'],
['Лобное брюшко','M193 41 Q215 41 221 63 L218 72 Q206 67 193 69Z','M198 49 Q206 49 213 54'],
['Жевательная','M210 100 L222 96 L217 119 L206 128Z',''],
['Кисть · возвышение большого пальца','M309 470 Q307 481 315 491 Q321 479 316 468Z','', 'small'],
['Стопа · тыльная поверхность','M215 890 Q215 903 207 914 L247 914 Q238 906 234 890Z','M224 893 L220 909 M229 893 L233 909','small']
];
const back=[
['Трапециевидная','M574 153 Q583 153 590 149 C592 178 603 188 625 195 L644 199 Q630 202 606 216 Q592 225 592 253 C591 282 581 309 574 326Z','M581 160 Q583 189 617 201 M578 185 L605 207 M579 216 L601 212 M579 243 L592 221 M579 283 L589 253'],
['Дельтовидная','M630 208 Q660 189 669 263 C653 259 649 240 637 223Z','M638 209 Q658 218 665 252 M644 208 Q659 216 664 237'],
['Подостная и круглые мышцы','M599 239 Q611 221 625 216 L641 254 Q626 268 597 289Z','M603 246 L633 239 M604 261 L634 246 M602 276 L636 251'],
['Широчайшая мышца спины','M639 266 C635 299 625 323 621 350 Q603 360 577 392 L577 339 Q586 305 605 293Z','M632 282 Q598 312 585 341 M632 294 Q609 320 583 358 M626 319 Q603 342 587 365'],
['Наружная косая мышца живота · сбоку','M620 359 Q616 379 620 403 Q604 398 594 402 L594 389Z','M611 380 L603 393'],
['Трёхглавая мышца плеча','M646 256 Q655 269 669 271 Q680 316 676 346 Q664 345 657 319Z','M653 270 Q670 314 670 339 M664 279 Q673 302 674 324'],
['Разгибатели предплечья','M668 358 Q684 348 689 371 Q696 414 703 455 L692 455 Q689 427 676 402 Q665 371 668 358Z','M674 364 Q686 404 695 437 M681 364 Q689 396 699 442'],
['Поясничная область · разгибатели спины под фасцией','M575 403 L588 392 L588 408 Q600 403 611 409 Q586 414 575 443Z','M580 406 L580 425 M584 402 L585 415','bone'],
['Средняя ягодичная · открытая часть','M593 416 Q604 402 623 413 Q632 432 633 455 C623 438 615 427 593 416Z','M606 414 L626 436 M616 413 L628 433'],
['Большая ягодичная','M576 454 Q582 433 590 422 C624 433 642 462 633 510 L627 544 Q615 525 596 523 C577 520 571 497 576 454Z','M589 435 Q609 441 629 471 M582 447 Q613 465 629 490 M579 466 Q610 488 627 511 M580 484 Q597 505 617 516 M590 509 L605 516'],
['Двуглавая мышца бедра · снаружи','M589 530 Q605 530 620 543 Q634 574 625 638 L619 703 Q608 665 603 638 C598 602 600 560 589 530Z','M602 543 Q611 594 618 669 M611 551 Q621 606 619 644'],
['Полусухожильная и полуперепончатая · изнутри','M578 526 Q597 554 595 601 Q596 661 589 700 Q581 651 578 590Z','M584 554 Q593 610 589 666 M583 591 L586 636'],
['Икроножная · латеральная головка','M609 728 Q630 741 621 790 Q617 809 608 821 Q600 796 602 771Z','M613 743 Q620 775 610 806'],
['Икроножная · медиальная головка','M594 725 C579 745 586 810 597 834 Q601 792 597 756Z','M592 747 Q586 780 595 808'],
['Пяточное сухожилие · ориентир','M599 841 L606 829 L609 887 Q602 895 598 887Z','','bone'],
['Затылочное брюшко','M577 105 Q592 96 602 99 Q599 121 581 129Z','M588 106 L585 121'],
['Кисть · тыльная поверхность','M692 470 L706 469 Q712 478 710 492 L689 489Z','','small'],
['Стопа · пятка','M596 898 Q602 891 614 894 Q622 901 621 909 Q610 915 597 910Z','','small']
];
const paper='#faf7f1',ink='#362630',plum='#633951',tint='#f1e7eb',muted='#6d6268',line='#e4dad6',red='#b13040',white='#ffffff';
const $=q=>document.querySelector(q),esc=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const rect=(x,y,w,h,r=0,c='none',extra='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" ${extra}/>`;
const text=(x,y,s,size=16,c=ink,weight=400,anchor='start',serif=false)=>`<text x="${x}" y="${y}" text-anchor="${anchor}" font-family="${serif?'Georgia, PT Serif, serif':'Arial, sans-serif'}" font-size="${size}" font-weight="${weight}" fill="${c}">${esc(s)}</text>`;
const path=(d,c=plum,w=1.8,f='none',extra='')=>`<path d="${d}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" fill="${f}" ${extra}/>`;
const group=(x,y,s,k=1)=>`<g transform="translate(${x} ${y}) scale(${k})">${s}</g>`;
const act=(to,title,s,shape='')=>`<g role="button" aria-label="${esc(title)}" tabindex="0" data-do="${to}"><title>${esc(title)}</title>${s}${shape}</g>`;
const hit=(x,y,w,h,r=8)=>rect(x,y,w,h,r,'transparent','class="hit"');
const chevron=(x,y)=>group(x,y,path('M0 0 L5 5 L0 10',plum,1.6));
const mirror=(s,x)=>{let i=0;return s.replace(/\d+/g,n=>i++%2?n:2*x-Number(n))};
const sym=(s,x)=>s+' '+mirror(s,x);
const outline='M190 29 C220 29 234 49 229 84 Q238 81 233 100 Q231 111 226 109 Q220 137 212 144 C211 173 221 182 245 190 C275 197 285 206 291 254 L305 332 C311 350 318 372 320 391 L331 460 Q342 483 340 522 L337 531 L332 529 L330 534 L325 532 L321 530 L317 528 L315 495 Q305 509 299 493 L303 478 L308 458 C297 415 268 379 280 351 Q263 310 261 279 C241 332 238 384 249 418 C270 479 249 605 244 689 Q238 712 244 742 Q258 791 237 862 L237 887 Q262 919 254 927 Q245 933 209 930 Q193 930 205 912 L214 886 Q216 868 201 807 Q197 773 203 738 L202 711 Q192 637 194 558 L190 532';
function body(rear,highlight=[]){
 const x=rear?570:190;
 let out=rear?outline.replace(/\d+ \d+/g,m=>{let [a,b]=m.split(' ').map(Number);return (a+380)+' '+b}):outline;
 let s=path(sym(out,x),'#ab9291',1.65,'#f3e5d8');
 s+=path(sym('M'+(x+2)+' 149 Q'+(x+15)+' 149 '+(x+22)+' 144',x),'#ab9291',1.4);
 s+=path(sym(rear?'M710 485 L712 527 M704 493 L707 530 M700 496 L701 526':'M330 485 L332 527 M324 493 L327 530 M320 496 L321 526 M218 919 L217 927 M226 919 L226 928 M234 919 L236 928 M242 919 L245 927',x),'#af9089',1.25);
 const list=rear?back:front;
 for(const [i,[name,d,lines,kind]] of list.entries()){
 const b=kind==='bone',sm=kind==='small';
 s+='<g aria-label="'+esc(name)+'">'+path(sym(d,x),b?'#ac8988':'#d93d43',b?1.35:sm?2.3:3,highlight.includes(i)?'#e88881':b?'#f0e3d8':sm?'#ecd4ca':i%3===0?'#e7c5ba':'#eed2c6')+(lines?path(sym(lines,x),'#a77e7d',1.05):'')+'</g>';
 }
 return s
}
const figures=[body(false),body(true)];
function region(to,title,d,selected=false){return act(to,title,path(d,'none',0,red,'class="anatomy" fill-opacity="'+(selected?.08:0)+'"'))}
function onBody(rear){
 const c=rear?570:190;
 const pair=(z,d)=>region(z,labels[z],sym(d,c));
 const side=(z,d)=>pair(z,rear?d.replace(/\d+ \d+/g,m=>{let [x,y]=m.split(' ').map(Number);return (x+380)+' '+y}):d);
 return side(rear?'neck':'face','M190 16 L238 16 L238 133 L215 145 L190 145Z')+
 side('neck','M190 145 L215 145 L255 184 L258 188 L242 201 L190 201Z')+
 side('arms','M242 201 L258 188 L300 213 L357 542 L297 547 L258 341 L257 254Z')+
 (rear?pair('back','M570 201 L622 201 L637 254 L654 340 L628 408 L570 415Z'):pair('chest','M190 201 L242 201 L257 254 L255 312 L225 277 L190 277Z')+pair('belly','M190 277 L225 277 L255 312 L248 415 L190 462Z'))+
 side('legs',rear?'M190 415 L248 408 L278 495 L263 946 L190 946Z':'M190 462 L248 415 L278 495 L263 946 L190 946Z');
}


// For each view use the same coordinate system as the full figure.
// Pin, source coordinate, clickable outline, optional mirrored centre.
const views={
 back:[[1,570,304,1.14,[
 [5,608,202,'M570 165L665 191L646 223L570 220Z',570],
 [4,612,251,'M570 220L646 223L638 285L570 305Z',570],
 [3,613,327,'M638 285L633 396L600 371L591 300Z',570],
 [2,570,385,'M545 335L595 335L629 397L611 415L530 415L511 397Z'],
 [0,570,286,'M551 244L589 244L590 335L550 335Z']
 ]]],
 legs:[[0,190,667,.58,[
 [5,155,446,'M120 405L260 405L260 479L120 479Z'],
 [2,227,584,'M118 479L262 479L248 870L130 870Z'],
 [0,156,902,'M127 870L252 870L259 941L121 941Z']
 ]],[1,570,667,.58,[
 [4,605,477,'M497 407L644 407L637 528L502 528Z'],
 [3,538,606,'M502 528L637 528L628 716L512 716Z'],
 [1,604,782,'M512 716L628 716L624 872L516 872Z'],
 [0,539,903,'M516 872L624 872L636 941L504 941Z']
 ]]],
 neck:[[0,190,146,1.26,[[2,210,166,'M189 139L221 134L236 187L190 203Z',190],[3,136,198,'M231 177L273 200L249 225L196 202Z',190]]],
 [1,570,146,1.26,[[5,570,60,'M523 18L617 18L617 92L523 92Z'],[4,570,111,'M523 92L617 92L597 143L543 143Z'],[1,570,159,'M543 143L597 143L605 182L535 182Z'],[0,570,211,'M535 182L605 182L640 227L570 264L500 227Z']]]],
 chest:[[0,190,249,1.68,[
 [0,157,200,'M190 186L249 186L254 207L190 207Z',190],
 [1,220,217,'M190 207L254 207L263 230L190 230Z',190],
 [2,154,247,'M190 230L263 230L231 274L190 274Z',190],
 [3,244,281,'M231 274L263 230L252 322L226 305Z',190]
 ]]],
 belly:[[0,190,359,1.73,[[0,190,352,'M120 266L261 266L245 427L190 462L134 427Z']]]],
 arms:[[0,292,359,.84,[
 [5,246,202,'M215 179L275 179L259 228L219 217Z'],
 [4,282,286,'M259 228L275 179L311 335L267 352L258 256Z'],
 [3,300,386,'M267 352L311 335L335 438L296 438Z'],
 [2,317,456,'M296 438L335 438L338 467L299 467Z'],
 [1,321,482,'M299 467L338 467L343 495L292 495Z'],
 [0,325,517,'M292 495L343 495L350 545L312 545Z']
 ]],[1,672,359,.84,[
 [5,625,201,'M594 180L650 180L639 229L593 217Z'],
 [4,665,287,'M639 229L650 180L693 346L649 353Z'],
 [3,683,389,'M649 353L693 346L714 445L676 445Z'],
 [2,699,454,'M676 445L714 445L720 469L683 469Z'],
 [1,705,482,'M683 469L720 469L725 496L673 496Z'],
 [0,705,519,'M673 496L725 496L730 545L692 545Z']
 ]]],
 face:[[0,190,100,2.01,[
 [5,190,53,'M142 24L238 24L229 75L151 75Z'],
 [4,190,86,'M158 75L222 75L203 98L176 98Z'],
 [3,232,95,'M226 76L245 76L239 113L224 114Z',190],
 [2,214,119,'M222 79L226 114L204 144L200 121L202 98Z',190],
 [1,184,111,'M175 98L205 98L200 123L179 123Z'],
 [0,190,147,'M179 123L201 123L216 164L164 164Z']
 ]]]
};
const broad={back:[0,1],arms:[6],belly:[1],face:[6]};
const titles={back:['Вид сзади'],legs:['Спереди','Сзади'],neck:['Спереди','Сзади'],chest:['Вид спереди'],belly:['Вид спереди'],arms:['Спереди','Сзади'],face:['Вид спереди']};
const noPin=(z,i)=>(broad[z]||[]).includes(i);
function pin(x,y,n,active,small=false){
 const r=small?12:14;
 return group(x,y,`<circle class="map-pin" r="${r}" fill="${active?red:small?tint:plum}" stroke="${small?'none':white}" stroke-width="2"/>`+
 text(0,4.6,n,13,small&&!active?plum:white,600,'middle'))}
function submap(z,sel){
 const vs=views[z],width=vs.length===2?180:368,height=320;
 let html='';
 vs.forEach(([rear,x,y,k,pins],index)=>{
 const X=22+index*(width+8),Y=105,cx=X+width/2,cy=Y+height/2;
 const clip='view-'+z+'-'+index;
 const accent={back:[[0,2,3,7],[],[7],[3,4],[2],[0]],legs:rear?[[17],[12,13,14],[],[10,11],[8,9],[]]:[[17],[],[8,9,10,11,12,13],[],[],[]],neck:rear?[[0],[0],[],[0],[15],[]]:[[],[],[0],[],[],[]],arms:[[],[16],[],[rear?6:4],[rear?5:3],[1],[1,rear?5:3,rear?6:4,16]],face:[[],[],[15],[],[],[14],[]],chest:[[],[],[2],[5]],belly:[[6,7],[]]};
 let shape=sel>=0?body(rear,accent[z][sel]||[]):figures[rear],dots='';
 if(z==='face')shape+=path('M165 84Q174 87 180 84 M200 84Q207 87 215 84 M189 88L186 99Q190 102 194 99 M181 114Q190 118 199 114','#ac8988',1.1);
 for(const [i,px,py,d,axis] of pins){
  const to=z+'/'+i,label=areas[z][i],active=i===sel;
  shape+=region(to,label,axis?sym(d,axis):d,active);
  const a=cx+k*(px-x),b=cy+k*(py-y);
  if(noPin(z,i))continue;
  const hand=z==='arms'&&i<3;
  const u=hand?a+(i===1?-40:21):a,v=hand?b+(i===2?-12:i===0?2:0):b;
  dots+=act(to,label,(hand?path('M'+a+' '+b+'L'+u+' '+v,plum,1.3):'')+pin(u,v,i+1,active),hit(u-18,v-18,36,36,18));
 }
 html+='<defs><clipPath id="'+clip+'">'+rect(X,Y,width,height,20,white)+'</clipPath></defs><g clip-path="url(#'+clip+')">'+rect(X,Y,width,height,20,'#f5ede6')+group(cx-k*x,cy-k*y,shape,k)+dots+'</g>';
 html+=text(cx,448,titles[z][index],14,muted,500,'middle');
 });
 return html
}

function icon(name,size=18){
 const img=node('img');img.src='map/'+name+'.svg';img.width=img.height=size;img.alt='';return img
}
function backTo(href){
 const a=link(href,'Карта','map-back');a.setAttribute('aria-label','Вернуться к карте');a.prepend(icon('Left',16));return a
}
function diagram(view,markup,description){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 svg.setAttribute('viewBox',view);svg.setAttribute('aria-label',description);
 svg.innerHTML=markup;
 function pick(e){
  const area=e.target.closest('[data-do]');
  if(area)location.hash='#map/'+area.dataset.do;
 }
 svg.onclick=pick;
 svg.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();pick(e)}};
 return svg
}
function top(title,to){
 const row=node('div','','map-top');
 const h=node('h1',title);
 if(to)row.append(backTo(to));
 row.append(h);return row;
}
function home(){
 const header=top('Массаж Яны');
 const list=link('#map/list','Списком','map-back');list.prepend(icon('List'));
 header.append(list);
 const input=node('input','','search');input.type='search';input.placeholder='Движение, зона или имя';
 input.setAttribute('aria-label',input.placeholder);
 const search=node('div','','map-search');search.append(icon('Search',19),input);
 const found=node('div','','map-results'),body=node('div','','map-body');
 const labelsRow=node('div','','map-views');labelsRow.append(node('span','Спереди'),node('span','Сзади'));
 body.append(node('p','Выберите зону массажа'),diagram('0 0 760 960',figures.join('')+onBody(false)+onBody(true),'Спереди и сзади'),labelsRow);
 const tabs=node('nav','','map-tabs');
 for(const [hash,title,glyph] of [['map','Карта','User'],['lesson/1','Уроки','BookOpen'],['reference','Анатомия','Activity'],['cart','Корзина','ShoppingCart'],['orders','Заказы','Clipboard']]){
  const a=link('#'+hash,title);a.prepend(icon(glyph,22));tabs.append(a)
 }
 main.append(header,search,body,found,tabs);
 found.hidden=true;
 input.oninput=()=>{
  const q=input.value.trim();found.hidden=!q;body.hidden=!!q;found.replaceChildren();
  if(!q)return;
  const norm=t=>t.toLowerCase().replace(/ё/g,'е');
  const words=norm(q).split(/\s+/);
  for(const [key,names] of Object.entries(areas))names.forEach((name,i)=>{
    if(words.every(w=>norm(labels[key]+' '+name).includes(w)))found.append(link('#map/'+key+'/'+i,labels[key]+' · '+name))
  });
  const a=link('#zones','Искать «'+q+'» в упражнениях');
  a.onclick=()=>exerciseList.setQuery(q);found.prepend(a)
 };
 input.onkeydown=e=>{if(e.key==='Enter'&&input.value.trim()){e.preventDefault();found.firstElementChild?.click()}}
}
function allZones(){
 main.append(top('Все зоны','#map'),node('p','Выберите область тела'));
 for(const [key,name] of Object.entries(labels)){
  const a=link('#map/'+key,'','map-choice'),box=node('span');
  box.append(node('strong',name),node('small',areas[key].slice(0,2).join(' · ')));
  a.append(box,icon('Right',16));main.append(a)
 }
 const all=link('#zones','Все упражнения','map-go');all.append(icon('Go'));main.append(all)
}
function showZone(z,sel){
 const name=labels[z],active=areas[z][sel],returnTo='#map/'+z;
 main.append(top(name,'#map'),node('p','Выберите подзону'),diagram('0 105 412 351',submap(z,sel),name));
 const menu=node('nav','','map-menu');
 areas[z].forEach((a,i)=>{
   const row=link(returnTo+'/'+i,'','map-choice'),marker=node('span','','map-number');
   if(noPin(z,i))marker.append(icon('List',16));else marker.textContent=i+1;
   row.append(marker,node('span',a));
   if(noPin(z,i)&&(z==='face'||z==='belly'))row.append(node('small','Этап занятия'));
   row.append(icon('Right',16));menu.append(row)
 });
 const all=link('#zones/'+z,'Все упражнения','map-go');all.append(icon('Go'));main.append(menu,all);
 if(!active)return;
 const shade=node('div','','map-shade'),card=node('section','','map-popup');
 card.setAttribute('role','dialog');card.setAttribute('aria-modal','true');card.setAttribute('aria-label',active);
 const stage=(z==='face'||z==='belly')&&noPin(z,sel);
 const title=top(active,returnTo);
 const go=link('#zones/'+z+'/'+sel,stage?'Открыть этап':'Открыть упражнения','map-go');go.append(icon('Go'));
 card.append(node('span',name+(stage?' · Этап занятия':'')),title,go);shade.append(card);
 for(const child of main.children)child.inert=true;
 main.append(shade);
 const close=title.querySelector('a');
 function dismiss(){if(history.state?.mapParent===returnTo)history.back();else location.replace(returnTo)}
 close.onclick=e=>{e.preventDefault();dismiss()};
 shade.onclick=e=>{if(e.target===shade)dismiss()};
 shade.onkeydown=e=>{if(e.key==='Escape')dismiss()};
 close.focus({preventScroll:true})
}
let last='';
function route(){
 const [page,z,raw]=location.hash.slice(1).split('/');
 document.body.classList.toggle('map-open',page==='map');
 head.hidden=page==='map';
 const previous=last;last=location.hash;
 if(page!=='map')return false;
 ({labels,areas}=catalogue);
 if(previous?.startsWith('#map')===false||!z)exerciseList.setQuery('');
 if(z==='list')allZones();
 else if(Object.prototype.hasOwnProperty.call(areas,z)){
  const sel=areas[z].findIndex((a,i)=>String(i)===raw);
  if(sel>=0&&previous==='#map/'+z)history.replaceState({...history.state,mapParent:previous},'',location.href);
  showZone(z,sel)
 }else home();
 return true
}
return {route,backTo}
})();

