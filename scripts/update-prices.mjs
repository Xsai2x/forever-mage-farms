#!/usr/bin/env node
// Refreshes prices.json from WoW Forever EU Normal Alliance market API.
// Inputs are validated by exact names against the API's official item index.
import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
const BASE='https://b-public-api-prod-production.up.railway.app/api/public/v1/forever/ah/';
const marketId='forever.normal.alliance.eu';
const config={"items":{"871":"Flurry Axe","1520":"Troll Sweat","2589":"Linen Cloth","2592":"Wool Cloth","4304":"Thick Leather","4306":"Silk Cloth","4338":"Mageweave Cloth","7067":"Elemental Earth","7068":"Elemental Fire","7069":"Elemental Air","7076":"Essence of Earth","7077":"Heart of Fire","7078":"Essence of Fire","7080":"Essence of Water","7081":"Breath of Wind","7912":"Solid Stone","7971":"Black Pearl","7973":"Big-mouth Clam","8150":"Deeprock Salt","8153":"Wildvine","8167":"Turtle Scale","8170":"Rugged Leather","12717":"Plans: Lionheart Helm","12803":"Living Essence","12804":"Powerful Mojo","12809":"Guardian Stone","12820":"Winterfall Firewater","13444":"Major Mana Potion","13499":"Recipe: Greater Shadow Protection Potion","13926":"Golden Pearl","14047":"Runecloth","14227":"Ironweb Spider Silk","14256":"Felcloth","14551":"Edgemaster's Handguards","14554":"Cloudkeeper Legplates","14555":"Alcor's Sunrazor","14557":"The Lion Horn of Stormwind","15408":"Heavy Scorpid Scale","15415":"Blue Dragonscale","15417":"Devilsaur Leather","16214":"Formula: Enchant Bracer - Greater Intellect","16246":"Formula: Enchant Bracer - Superior Strength","16252":"Formula: Enchant Weapon - Crusader","18562":"Core of Elements","19933":"Glowing Scorpid Blood","22389":"Plans: Sageblade","22390":"Plans: Persuader","248824":"Fel Hide","284871":"Recipe: Transmute Legionite"},"rareItemIds":[]};
// Always read/write the snapshot in the repository root, regardless of this script's location.
const previousPath=resolve(process.cwd(),'prices.json');
let previous={}; try { previous=JSON.parse(await readFile(previousPath,'utf8')).items||{}; } catch {}
export function mergeHistory(existing, price, date = new Date().toISOString().slice(0,10)) {
 const points=Array.isArray(existing)?existing:[];
 const normalized=points.map(x=>typeof x==='number'?{t:'',p:x}:x).filter(x=>x&&Number.isFinite(Number(x.p))&&Number(x.p)>0);
 if(Number.isFinite(Number(price))&&Number(price)>0){
  const idx=normalized.findIndex(x=>x.t===date);
  const point={t:date,p:round(Number(price))};
  if(idx>=0)normalized[idx]=point;else normalized.push(point);
 }
 return normalized.slice(-14);
}
const todayUTC=new Date().toISOString().slice(0,10);
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const get=async url=>{
 let last;
 for(let attempt=1;attempt<=6;attempt++){
  try{
   const r=await fetch(url,{headers:{'User-Agent':'wow-forever-farm-price-sync/1.0','Accept':'application/json'}});
   if(r.ok){
    try{return await r.json()}catch(e){throw new Error(`Invalid JSON from ${url}: ${e.message}`)}
   }
   const body=await r.text();
   last=new Error(`HTTP ${r.status} ${url}${body?`: ${body.slice(0,300)}`:''}`);
   if(r.status!==429&&r.status<500)throw last;
   if(attempt===6)break;
   // Respect standard Retry-After and wow.gg's retry_after JSON field; never retry earlier than requested.
   let waitMs=0;
   const retryAfter=r.headers.get('retry-after');
   if(retryAfter){
    const seconds=Number(retryAfter);
    waitMs=Number.isFinite(seconds)?seconds*1000:Math.max(0,Date.parse(retryAfter)-Date.now());
   }
   try{const payload=JSON.parse(body);if(Number.isFinite(Number(payload.retry_after)))waitMs=Math.max(waitMs,Number(payload.retry_after)*1000)}catch{}
   waitMs=Math.max(waitMs,Math.min(30000,2000*2**(attempt-1)));
   console.warn(`Request failed (${last.message}); retry ${attempt+1}/6 after ${Math.ceil(waitMs/1000)}s`);
   await sleep(waitMs);
  }catch(e){
   if(last===e)throw e;
   last=e;
   if(attempt===6)break;
   const waitMs=Math.min(30000,2000*2**(attempt-1));
   console.warn(`Request error (${e.message}); retry ${attempt+1}/6 after ${Math.ceil(waitMs/1000)}s`);
   await sleep(waitMs);
  }
 }
 throw last;
};
const market=await get(BASE+'markets/'+marketId);
const index=await get(BASE+'items');
if(!Array.isArray(index?.rows))throw new Error('Invalid item-index response: expected rows array');
if(!Array.isArray(market?.rows)||!Array.isArray(market?.columns))throw new Error('Invalid market response: expected rows and columns arrays');
const byName=new Map(index.rows.map(r=>[String(r[1]).toLowerCase(),Number(r[0])])), rows=new Map(market.rows.map(r=>[Number(r[0]),Object.fromEntries(market.columns.map((c,i)=>[c,r[i]]))]));
const items={};
for(const [idstr,name] of Object.entries(config.items)){
 const id=Number(idstr), exact=byName.get(name.toLowerCase());
 if(exact!==undefined&&exact!==id)throw Error(`Item index mismatch: ${name}: expected ${id}, got ${exact}`);
 const row=rows.get(id);
 if(!row){const old=previous[String(id)]||{};items[id]=old.id?{...old,id,name,quantity:0,pricingNote:exact===undefined?'Not present in the source item index; prior price values retained':'No listings in latest market snapshot; prior price values retained'}:{id,name,quantity:0,liveGold:null,minBuyoutGold:null,medianGold:null,baseline7dGold:null,median30dGold:null,pricingNote:exact===undefined?'Not present in source item index':'No listings in latest market snapshot'};continue;}
 const min=Number(row.min_buyout)/10000, med7=Number(row.median_7d)/10000, med=Number(row.median)/10000;
 const old=previous[String(id)]||{};
 const protectedPrice=(row.quantity<3 || (med7>0 && min>2.25*med7)) ? (med7>0 ? 0.65*min+0.35*med7 : med) : min;
 items[id]={...old,id,name,quantity:row.quantity,liveGold:Number.isFinite(protectedPrice)&&protectedPrice>0?round(protectedPrice):(old.liveGold??null),minBuyoutGold:min>0?round(min):(old.minBuyoutGold??null),medianGold:med>0?round(med):(old.medianGold??null),baseline7dGold:med7>0?round(med7):(old.baseline7dGold??null),median30dGold:Number(row.median_30d)>0?round(Number(row.median_30d)/10000):(old.median30dGold??null),pricingNote:(row.quantity<3 || (med7>0 && min>2.25*med7))?'protected blend of min buyout and 7d median':'min buyout'};
 items[id].history=mergeHistory(old.history, min>0?min:null, todayUTC);
}
// Rare recipe/formula True Value lookup is optional; default to wow.gg's 7d median.
// ahprice is queried in one batch, with a short pause before retrying a 429.
let ahpriceStatus=config.rareItemIds.length?'unavailable; wow.gg 7d median fallback':'not configured; wow.gg 7d median fallback';
for (const id of config.rareItemIds) {
 const it=items[id];
 if(it?.baseline7dGold>0){it.liveGold=it.baseline7dGold;it.pricingNote='wow.gg 7d median fallback';}
}
try {
 if(config.rareItemIds.length){
 const u=new URL('https://ahprice.com/api/v1/prices');
 u.searchParams.set('realm','eu-normal-alliance');u.searchParams.set('faction','alliance');u.searchParams.set('ids',config.rareItemIds.join(','));
 await new Promise(resolve=>setTimeout(resolve,1000));
 const r=await fetch(u);
 if(r.ok){
  const a=await r.json();
  for(const p of (a.data||[])){
   const it=items[p.item_id],value=p.true_value_copper??p.trueValueCopper;
   if(it&&Number.isFinite(Number(value))&&Number(value)>0){it.ahpriceTrueValueGold=round(Number(value)/10000);it.liveGold=it.ahpriceTrueValueGold;it.pricingNote='ahprice True Value';}
  }
  ahpriceStatus='queried; per-item values recorded when returned';
 }else ahpriceStatus=`HTTP ${r.status}; wow.gg 7d median fallback`;
 }
}catch{ahpriceStatus='unavailable; wow.gg 7d median fallback';}
const snapshot={market:market.market,capturedAt:market.captured_at,generatedAt:new Date().toISOString(),source:'wow.gg live EU Normal Alliance market',units:'gold',ahpriceStatus,items};
function round(x){return Math.round((Number(x)||0)*100)/100}
await writeFile(previousPath,JSON.stringify(snapshot,null,2)+'\n');
console.log(`Wrote prices.json: ${Object.keys(items).length} priced item IDs; captured ${market.captured_at}`);
