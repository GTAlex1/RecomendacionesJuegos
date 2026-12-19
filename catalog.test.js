import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync as read, writeFileSync as write, mkdtempSync, copyFileSync, rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
import {fits,matchesGame,capacityLabels} from './catalog.js';
import {priceContext,validAlternatives} from './pricing.js';
const data=JSON.parse(read(new URL('./games.json',import.meta.url)));
const game=id=>data.find(g=>g.id===id);
const testPrice=(g,price,regular,low)=>({...g,price,regular,priceChecked:'2026-12-19',offer:'2027-01-04T19:00:00+01:00',
 historical:{low,url:'https://example.com/history',store:'Steam',region:'EUR',checked:'2026-12-19'}});
const titan=testPrice(game('titanfall-2'),4.49,29.99,2.99);
const snow=game('snow-shoveling-simulator');
const edith={...testPrice(game('what-remains-of-edith-finch'),4.62,18.49,4.62),
 alternatives:[{store:'Otra',price:3.49,url:'https://example.com/deal',checked:'2026-12-19',verifiedTotal:false}]};
const now=new Date('2026-12-19T20:00:00+01:00');
test('un jugador, también en enlaces antiguos',()=>{
 assert(fits(edith,{player:'1'}));
 assert(fits(edith,{player:'solo'}));
 assert(!fits(edith,{player:'2'}));
 assert(!fits(titan,{player:'1',mode:'Cooperativo'}));
});
test('el aforo se calcula en el modo elegido',()=>{
 assert(fits(titan,{player:'4',mode:'Cooperativo'}));
 assert(!fits(titan,{player:'5',mode:'Cooperativo'}));
 assert(!fits(titan,{player:'4',mode:'Competitivo'}));
 assert(!fits(edith,{player:'1',quick:'2-4'}));
});
test('servidor compartido no es cooperativo',()=>{
 assert(fits(snow,{player:'4',mode:'Servidor compartido'}));
 assert(!fits(snow,{player:'4',mode:'Cooperativo'}));
 assert(!fits(snow,{player:'4',view:'amigos'}));
 assert(capacityLabels(snow).some(s=>s.startsWith('Servidor compartido · ')));
});
test('género, tiendas, precio y guardados se pueden combinar',()=>{
 assert(matchesGame(titan,{genre:'Historia',store:'Steam',cost:'sale'},{now}));
 assert(!matchesGame(titan,{genre:'Incremental',cost:'sale'},{now}));
 assert(!matchesGame(titan,{cost:'sale'},{now:new Date('2027-01-05T00:00:00+01:00')}));
 assert(matchesGame(titan,{},{view:'guardados',saved:new Set([titan.id]),now}));
 assert(!matchesGame(titan,{},{view:'guardados',now}));
});
test('mínimos con ámbito visible; claves sin total no se convierten en verificadas',()=>{
 assert.match(priceContext(titan,now).label,/Por encima/);
 assert.equal(priceContext(titan,now).scope,'Referencia en euros');
 assert.match(priceContext(edith,now).label,/Iguala/);
 assert.equal(priceContext({...titan,historical:{...titan.historical,store:'Otra'}},now),null);
 assert.equal(priceContext(titan,new Date('2026-12-23T09:00:00Z')),null);
 assert.equal(validAlternatives(edith,now)[0].verifiedTotal,false);
});
test('el build agrega un día sin perder otros ni duplicar al repetir',()=>{
 const path=mkdtempSync(join(tmpdir(),'rj-test-'));
 try{
 for(const f of ['build.mjs','games.json','styles.css','app.js','pricing.js','catalog.js','package.json'])copyFileSync(new URL('./'+f,import.meta.url),join(path,f));
 const entry={date:'2026-12-20',games:data.slice(0,3).map(g=>g.id)};
 const ids=['titanfall-2','snow-shoveling-simulator','goose-goose-duck'];
 write(join(path,'days.json'),JSON.stringify([{date:'2026-12-19',games:ids},{date:'2026-12-18',games:ids}]));
 write(join(path,'today.json'),JSON.stringify(entry));
 for(let i=0;i<2;i++)execFileSync(process.execPath,['build.mjs'],{cwd:path});
 const days=JSON.parse(read(join(path,'days.json')));
 assert.deepEqual(days.map(d=>d.date),['2026-12-20','2026-12-19','2026-12-18']);
 assert.match(read(join(path,'archivo/2026-12-19/index.html'),'utf8'),/Snow Shoveling Simulator/);
 assert.match(read(join(path,'index.html'),'utf8'),/Ver ficha/);
 }finally{rmSync(path,{recursive:true,force:true});}
});
test('AION 2 ofrece tamaños exactos distintos sin rellenar el hueco',()=>{
 const aion=game('aion-2');
 assert(fits(aion,{player:'5',mode:'Cooperativo'}));
 assert(fits(aion,{player:'10',mode:'Cooperativo'}));
 assert(!fits(aion,{player:'8',mode:'Cooperativo'}));
 assert(capacityLabels(aion).includes('Cooperativo · 5 y 10'));
});
