import {priceView,validAlternatives,priceContext} from './pricing.js?v=3';
import {partyConfig,fits,matchesGame} from './catalog.js?v=1';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const base=document.body.dataset.base||'';
const money=n=>n===null?'Consultar precio':n===0?'Gratis':new Intl.NumberFormat('es-ES',{style:'currency',currency:'EUR'}).format(n);
const announce=s=>{const n=$('#notice');if(n)n.textContent=s;};
const create=(name,cls,value)=>{const e=document.createElement(name);if(cls)e.className=cls;if(value!==undefined)e.textContent=value;return e;};
function getSaved(){try{const data=JSON.parse(localStorage.getItem('rj:saved:v1')||'[]');return new Set(Array.isArray(data)?data.filter(x=>typeof x==='string'):[]);}catch{return new Set();}}
let saved=getSaved();
const selected=new Set();
function refreshSaved(){for(const b of $$('[data-save]')){const on=saved.has(b.dataset.save);b.setAttribute('aria-pressed',String(on));b.replaceChildren(document.createTextNode(on?'◆ Guardado':'◇ Guardar'));}}
refreshSaved();
window.addEventListener('storage',e=>{if(e.key==='rj:saved:v1'){saved=getSaved();refreshSaved();draw();}});
for(const b of $$('[data-save]')) b.addEventListener('click',()=>{const id=b.dataset.save;if(saved.has(id))saved.delete(id);else saved.add(id);try{localStorage.setItem('rj:saved:v1',JSON.stringify([...saved]));}catch{announce('Este navegador no permite guardar entre visitas.');}refreshSaved();draw();});
for(const b of $$('[data-play]')) b.addEventListener('click',()=>{const p=b.closest('[data-video]');const id=p.dataset.video;if(!/^[A-Za-z0-9_-]{11}$/.test(id))return;const el=create('iframe');el.src='https://www.youtube-nocookie.com/embed/'+id+'?autoplay=1';el.title='Vídeo: '+p.dataset.title;el.allow='accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';el.referrerPolicy='strict-origin-when-cross-origin';el.allowFullscreen=true;p.replaceChildren(el);el.focus();});
const gameGrid=$('#game-grid');
let games=[], view='', quick='';
const filters=['search','player','mode','genre','device','store','cost'];
const params=new URLSearchParams(location.search);
const navs=['all','amigos','ofertas','guardados'];
const gameLink=g=>base+'juegos/'+g.id+'/';
function filterURL(){const p=new URLSearchParams();if(view)p.set('vista',view);if(quick)p.set('grupo',quick);for(const k of filters){const v=$('#'+k).value;if(v)p.set(k,v);}history.replaceState(null,'',location.pathname+(p.size?'?'+p:'')+location.hash);}
function draw(){
 if(!gameGrid||!games.length)return;
 const f=Object.fromEntries(filters.map(k=>[k,$('#'+k).value]));
 let count=0;
 for(const card of $$('.card[data-id]',gameGrid)){const g=games.find(x=>x.id===card.dataset.id);if(!g)continue;
 const show=matchesGame(g,f,{view,quick,saved});
 card.hidden=!show;count+=Number(show);
 }
 $('#result-count').textContent=count+' '+(count===1?'juego':'juegos');
 $('#empty').hidden=count!==0;
 $('#friends-note').hidden=view!=='amigos';
 if(view==='guardados')$('#empty-text').textContent='No hay juegos guardados que coincidan. Guarda uno con ◇ o cambia los filtros.';
 else $('#empty-text').textContent='No hay juegos con esos filtros. Prueba a quitar alguno.';
 for(const nav of $$('[data-nav]'))nav.classList.toggle('active',nav.dataset.nav===(view||'all'));
}
function partyPreview(key){const cfg=partyConfig[key];for(const b of $$('[data-party]'))b.setAttribute('aria-pressed',String(b.dataset.party===key));$('#party-note').textContent=key==='solo'?'Juegos para una persona.':'Opciones para '+cfg[0]+'; revisa el aforo de cada modo.';const list=$('#party-list');list.replaceChildren();let featured=games.filter(g=>fits(g,{quick:key}));if(key!=='solo') featured.sort((a,b)=>(a.modes.includes('Servidor compartido')-b.modes.includes('Servidor compartido'))||b.price-a.price);
 for(const g of featured.slice(0,2)){const a=create('a','party-card');a.href=gameLink(g);const img=create('img');img.src=base+'assets/'+g.img;img.alt='';const d=create('div');d.append(create('b','',g.name),create('span','',money(priceView(g).price)));a.append(img,d);list.append(a);}
 if(!featured.length)list.append(create('p','muted','Ningún juego del catálogo encaja con ese grupo.'));
}
function paintComparison(){const tray=$('#compare-tray'),names=$('#compare-names');names.replaceChildren();for(const id of selected){const g=games.find(x=>x.id===id);if(!g)continue;const img=create('img');img.src=base+'assets/'+g.img;img.alt=g.name;img.title=g.name;names.append(img);}
names.append(document.createTextNode(selected.size+' / 2 juegos'));tray.hidden=selected.size===0;$('#open-compare').disabled=selected.size!==2;for(const b of $$('[data-compare]')){const on=selected.has(b.dataset.compare);b.setAttribute('aria-pressed',on);b.textContent=on?'✓ Seleccionado':'＋ Comparar';}}
function showComparison(){if(selected.size!==2)return;const d=$('#compare-data');d.replaceChildren();for(const id of selected){const g=games.find(x=>x.id===id);const cell=create('article');const img=create('img');img.src=base+'assets/'+g.img;img.alt='';const name=create('a','',g.name);name.href=gameLink(g);const h=create('h3');h.append(name);const dl=create('dl');for(const [k,v] of [['Precio',money(priceView(g).price)],['Jugadores',g.capacity],['Modo',g.modes.join(' · ')],['Plataformas',g.systems.join(' · ')],['Tienda',g.store]])dl.append(create('dt','',k),create('dd','',v));cell.append(img,h,dl);d.append(cell);}$('#compare-dialog').showModal();}
const carousel=$('.carousel');
if(carousel){
 const slides=$$('[data-slide]',carousel),buttons=$$('[data-goto]',carousel);
 const stage=$('.hero-stage',carousel),toggle=$('[data-autoplay]',carousel);
 const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
 const duration=4000;
 let touchStart=null;
 let active=0,stopped=motion.matches,hover=false,focus=false,elapsed=0,last=null,raf=null;
 const paintToggle=()=>{
  toggle.setAttribute('aria-label',stopped?'Reanudar carrusel':'Pausar carrusel');
  toggle.firstElementChild.textContent=stopped?'▶':'❚❚';
  carousel.dataset.autoplay=stopped?'off':'on';
 };
 const transitionMs=680;
 let finishTransition=null;
 const settle=()=>{
  if(finishTransition!==null){clearTimeout(finishTransition);finishTransition=null;}
  slides.forEach((s,j)=>{s.hidden=j!==active;s.inert=j!==active;delete s.dataset.phase;});
 };
 const show=(i,manual=false)=>{
  const previous=active,next=(i+slides.length)%slides.length;
  if(next!==previous){
   if(slides[previous].contains(document.activeElement))carousel.focus({preventScroll:true});
   settle();
   active=next;
   slides[next].hidden=false;
   slides[next].inert=false;
   slides[previous].inert=true;
   if(!motion.matches){
    slides[previous].dataset.phase='leaving';
    slides[next].dataset.phase='entering';
    finishTransition=setTimeout(settle,transitionMs);
   }else settle();
  }
  buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===active)));
  elapsed=0;last=null;carousel.style.setProperty('--slide-progress','0');
  if(manual)$('#slide-status').textContent=slides[active].getAttribute('aria-label')+' · '+(active+1)+' de '+slides.length;
 };
 const tick=now=>{
  raf=null;
  if(stopped||hover||focus||document.hidden){last=null;return;}
  if(last!==null)elapsed+=now-last;
  last=now;
  if(elapsed>=duration)show(active+1);
  else carousel.style.setProperty('--slide-progress',String(elapsed/duration));
  raf=requestAnimationFrame(tick);
 };
 const sync=()=>{
  if(raf!==null)cancelAnimationFrame(raf);
  raf=null;last=null;
  if(!stopped&&!hover&&!focus&&!document.hidden)raf=requestAnimationFrame(tick);
 };
 const manually=i=>{show(i,true);sync();};
 buttons.forEach((b,i)=>b.addEventListener('click',()=>manually(i)));
 $('[data-previous]',carousel).addEventListener('click',()=>manually(active-1));
 $('[data-next]',carousel).addEventListener('click',()=>manually(active+1));
 toggle.addEventListener('click',()=>{stopped=!stopped;paintToggle();sync();});
 stage.addEventListener('touchstart',e=>{if(e.touches.length!==1)return;touchStart=[e.touches[0].clientX,e.touches[0].clientY];hover=true;sync();},{passive:true});
 stage.addEventListener('touchend',e=>{if(!touchStart)return;const [x,y]=touchStart;touchStart=null;hover=false;const t=e.changedTouches[0];if(t&&Math.abs(t.clientX-x)>45&&Math.abs(t.clientX-x)>Math.abs(t.clientY-y)*1.4)manually(active+(t.clientX<x?1:-1));else sync();},{passive:true});
 stage.addEventListener('touchcancel',()=>{touchStart=null;hover=false;sync();},{passive:true});
 stage.addEventListener('pointerenter' ,e=>{if(e.pointerType==='mouse'){hover=true;sync();}});
 stage.addEventListener('pointerleave',()=>{hover=false;sync();});
 stage.addEventListener('focusin',()=>{focus=true;sync();});
 stage.addEventListener('focusout',e=>{focus=stage.contains(e.relatedTarget);sync();});
 document.addEventListener('visibilitychange',sync);
 motion.addEventListener('change',e=>{stopped=e.matches;settle();paintToggle();sync();});
 carousel.addEventListener('keydown',e=>{if(e.altKey||e.ctrlKey||e.metaKey||!['ArrowLeft','ArrowRight'].includes(e.key))return;e.preventDefault();manually(active+(e.key==='ArrowRight'?1:-1));});
 paintToggle();sync();
}
function drawPrices(){
 for(const g of games){
  const v=priceView(g);
  for(const el of $$('[data-price="'+g.id+'"]')){
   if(el.classList.contains('cover-price')){el.textContent=money(v.price);continue;}
   el.replaceChildren(create('span','price',money(v.price)));
   if(v.sale){const before=create('span','price-before','(antes ');before.append(create('del','',money(g.regular)),document.createTextNode(')'));el.append(before);}
  }
  for(const p of $$('[data-checked="'+g.id+'"]')){
   if(!v.fresh&&!p.textContent.includes('Consulta la tienda')) p.append(document.createTextNode(' Consulta la tienda para ver el precio actual.'));
  }
  for(const node of $$('[data-historical="'+g.id+'"]'))node.hidden=!priceContext(g);
  for(const node of $$('[data-offer-end="'+g.id+'"]'))node.hidden=!v.sale;
  const current=new Set(validAlternatives(g).map(x=>x.url));
  for(const node of $$('[data-alt="'+g.id+'"]'))node.hidden=!current.has(node.dataset.altUrl);
  const a=$('.alternatives');if(a)a.hidden=!$$('[data-alt]:not([hidden])',a).length;
 }
}
 try{const response=await fetch(base+'games.json?v='+encodeURIComponent(document.body.dataset.build||''));if(!response.ok)throw Error('catalog');games=await response.json();}catch{announce('No se pudo actualizar la vista. Las fichas siguen disponibles.');}
drawPrices();
 if(gameGrid&&games.length){
 view=navs.includes(params.get('vista'))&&params.get('vista')!=='all'?params.get('vista'):'';
 quick=Object.hasOwn(partyConfig,params.get('grupo'))?params.get('grupo'):'';
 for(const key of filters){const control=$('#'+key);const val=params.get(key);if(val!==null)control.value=key==='player'&&val==='solo'?'1':val;if(control.selectedIndex===-1)control.value='';control.addEventListener(key==='search'?'input':'change',()=>{if(key==='player')quick='';draw();filterURL();});}
 for(const b of $$('[data-party]'))b.addEventListener('click',()=>partyPreview(b.dataset.party));
 $('#party-link').addEventListener('click',()=>{quick=$('[data-party][aria-pressed=true]').dataset.party;view='';for(const k of filters)$('#'+k).value='';draw();filterURL();});
 for(const a of $$('[data-nav]'))a.addEventListener('click',e=>{e.preventDefault();view=a.dataset.nav==='all'?'':a.dataset.nav;quick='';for(const k of filters)$('#'+k).value='';draw();history.replaceState(null,'',location.pathname+'#catalogo');filterURL();$('#catalogo').scrollIntoView();});
 for(const b of $$('[data-reset]'))b.addEventListener('click',()=>{view='';quick='';for(const k of filters)$('#'+k).value='';draw();filterURL();if(b.closest('#empty'))$('#search').focus();});
 for(const b of $$('[data-compare]'))b.addEventListener('click',()=>{let id=b.dataset.compare;if(selected.has(id))selected.delete(id);else if(selected.size<2)selected.add(id);else{announce('Quita uno de los dos juegos para comparar otro.');return;}paintComparison();});
 $('#clear-compare').addEventListener('click',()=>{selected.clear();paintComparison();});
 $('#open-compare').addEventListener('click',showComparison);
 const more=$('#more-filters'), compact=matchMedia('(max-width:570px)');
 const layoutFilters=()=>{more.open=!compact.matches||['mode','genre','device','store','cost'].some(k=>$('#'+k).value);};
 layoutFilters();compact.addEventListener('change',layoutFilters);
 partyPreview(quick||'5-6');draw();
 }
