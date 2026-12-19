import {priceView} from './pricing.js';
export const partyConfig={solo:['Solo',1,1],'2-4':['2–4',2,4],'5-6':['5–6',5,6],'7+':['7 o más',7,Infinity]};
export const partyModes={'Cooperativo':'co-op','Competitivo':'versus','Servidor compartido':'shared'};
const normalize=s=>s.toLocaleLowerCase('es').normalize('NFD').replace(/\p{Diacritic}/gu,'');
export const partyIntervals=value=>Array.isArray(value)?(Array.isArray(value[0])?value:[value]):[];
export const allPartyIntervals=g=>Object.values(g.party??{}).flatMap(partyIntervals);
const ranges=(g,mode,view)=>Object.entries(g.party??{}).filter(([k])=>(!mode||partyModes[mode]===k)&&(view!=='amigos'||k!=='shared')).flatMap(([,v])=>partyIntervals(v));
export function fits(g,{player='',mode='',quick='',view=''}={}){
 if(mode&&!g.modes.includes(mode))return false;
 const solo=g.modes.includes('En solitario')&&(!mode||mode==='En solitario')&&view!=='amigos';
 const interval=partyConfig[quick];
 const n=player==='solo'?1:Number(player);
 const lo=Math.max(n||1,interval?.[1]??1),hi=Math.min(n||Infinity,interval?.[2]??Infinity);
 if(lo>hi)return false;
 if(solo&&lo===1)return true;
 if(mode==='En solitario')return false;
 if(ranges(g,mode,view).some(([a,b])=>Math.max(lo,a)<=Math.min(hi,b)))return true;
 return !n&&!interval&&view!=='amigos';
}
export function matchesGame(g,f,{view='',quick='',saved=new Set(),now=new Date()}={}){
 const q=normalize((f.search??'').trim());
 const fields=normalize([g.name,g.label,g.store,...g.modes,...g.genres,...g.systems,...g.devices].join(' '));
 const p=priceView(g,now);
 return (!q||q.split(/\s+/).every(word=>fields.includes(word)))
 &&fits(g,{player:f.player,mode:f.mode,quick,view})
 &&(!f.genre||g.genres.includes(f.genre))
 &&(!f.device||g.devices.includes(f.device))&&(!f.store||g.store===f.store)
 &&(!f.cost||(f.cost==='0'?p.price===0:f.cost==='sale'?p.sale:p.price>0))
 &&(view==='ofertas'?p.sale:view==='guardados'?saved.has(g.id):true);
}
export function capacityLabels(g){
 return [...(g.modes.includes('En solitario')?['1 jugador']:[]),
 ...Object.entries(partyModes).flatMap(([name,key])=>{
  const r=partyIntervals(g.party?.[key]); if(!r.length)return [];
  return [name+' · '+new Intl.ListFormat('es').format(r.map(([a,b])=>a===b?String(a):a+'–'+b))];
 })];
}
