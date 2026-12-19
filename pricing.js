const madridDay=new Intl.DateTimeFormat('en-GB',{calendar:'gregory',numberingSystem:'latn',timeZone:'Europe/Madrid',year:'numeric',month:'2-digit',day:'2-digit'});
const madridISO=now=>{const parts=Object.fromEntries(madridDay.formatToParts(now).map(({type,value})=>[type,value]));return [parts.year,parts.month,parts.day].join('-');};
const isoDate=/^\d{4}-\d{2}-\d{2}$/;
export function isFresh(checked,now=new Date()){
 if(!isoDate.test(checked??''))return false;
 const a=Date.parse(madridISO(now)),b=Date.parse(checked);
 return b<=a&&a-b<=2*86400000;
}
export function hasEnded(end,now=new Date()){
 if(!end)return false;
 return isoDate.test(end)?madridISO(now)>end:new Date(end)<=now;
}
export function priceView(g,now=new Date()){
 const fresh=isFresh(g.priceChecked,now)&&Number.isFinite(g.price)&&g.price>=0&&!hasEnded(g.offer,now);
 return {fresh,price:fresh?g.price:null,sale:fresh&&Number.isFinite(g.regular)&&g.regular>g.price};
}
export function validAlternatives(g,now=new Date()){
 return (g.alternatives??[]).filter(o=>isFresh(o.checked,now)&&!hasEnded(o.end,now)&&Number.isFinite(o.price)&&o.price>0);
}
