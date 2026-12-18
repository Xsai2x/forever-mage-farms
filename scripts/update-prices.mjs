#!/usr/bin/env node
// Refreshes prices.json from WoW Forever EU Normal Alliance market API.
// Inputs are validated by exact names against the API's official item index.
import { writeFile } from 'node:fs/promises';
const BASE='https://b-public-api-prod-production.up.railway.app/api/public/v1/forever/ah/';
const marketId='forever.normal.alliance.eu';
const config={"items":{"18356":"Garona: A Study on Stealth and Treachery","18357":"Codex of Defense","18358":"The Arcanist's Cookbook","18359":"The Light and How to Swing It","18360":"Harnessing Shadows","18361":"The Greatest Race of Hunters","18362":"Holy Bologna: What the Light Won't Tell You","18363":"Frost Shock and You","18364":"The Emerald Dream","18401":"Nostro's Compendium of Dragon Slaying","14047":"Runecloth","4338":"Mageweave Cloth","8153":"Wildvine","1520":"Troll Sweat","7068":"Elemental Fire","7077":"Heart of Fire","7078":"Essence of Fire","12803":"Living Essence","7080":"Essence of Water","7067":"Elemental Earth","7912":"Solid Stone","15408":"Heavy Scorpid Scale","8170":"Rugged Leather","4304":"Thick Leather","8167":"Turtle Scale","13926":"Golden Pearl","7971":"Black Pearl","12820":"Winterfall Firewater","14256":"Felcloth","15415":"Blue Dragonscale","19933":"Glowing Scorpid Blood","7076":"Essence of Earth","16214":"Formula: Enchant Bracer - Greater Intellect","16252":"Formula: Enchant Weapon - Crusader","16246":"Formula: Enchant Bracer - Superior Strength","13499":"Recipe: Greater Shadow Protection Potion","2775":"Silver Ore","2447":"Peacebloom","3356":"Kingsblood","8839":"Blindweed","13463":"Dreamfoil","8846":"Gromsblood","8838":"Sungrass","3357":"Liferoot","3820":"Stranglekelp","3821":"Goldthorn","8845":"Ghost Mushroom","8831":"Purple Lotus","10620":"Thorium Ore","2772":"Iron Ore","4306":"Silk Cloth","2592":"Wool Cloth","2589":"Linen Cloth","1710":"Greater Healing Potion","8154":"Scorpid Scale","15412":"Green Dragonscale","15414":"Red Dragonscale","12364":"Huge Emerald","7972":"Ichor of Undeath","20520":"Dark Rune","12809":"Guardian Stone","1529":"Jade","6037":"Truesilver Bar","12365":"Dense Stone","12363":"Arcane Crystal","13464":"Golden Sansam","13467":"Icecap","13468":"Black Lotus"},"yields":{"vilebranch-shadowcaster":{"14047":2.4,"4338":2.2,"8153":0.9,"1520":1.2},"tyrs-hand":{"14047":7},"tainted-scar":{"14047":5,"14256":0.35,"7078":0.12},"mazthoril":{"15415":1.2,"8170":2.4},"darkwhisper":{"14047":5,"14256":0.4,"12803":0.25},"lost-rigger":{"7068":5.4,"7077":1.8,"7078":0.7},"twilight-camps":{"14047":3,"7078":0.1},"ungoro-devilsaurs":{"8170":2,"15408":0.5},"legashi-satyrs":{"14047":4,"14256":0.4,"7068":0.15},"frostsaber-rock":{"8170":3,"14047":3},"plague-lurkers":{"14047":4,"7972":1},"jaedenar":{"14047":3,"14256":0.5,"20520":0.12},"gahrron":{"14047":5,"7972":1.5},"owl-wing":{"14047":3,"8170":1},"dust-stormers":{"7067":2,"7076":0.5},"zul-mashar":{"14047":4,"7078":0.1},"felguard-sentries":{"14047":4,"7078":0.25},"felguard-sentinels":{"14047":4,"7078":0.25},"jadefire-run":{"14047":3,"14256":0.4,"12803":0.2},"corins-crossing":{"14047":6,"7972":1.2},"firetail-scorpids":{"15408":2.5,"8170":2,"19933":0.8},"surf-glider-turtles":{"8167":2.5,"8170":2,"7971":0.08,"13926":0.01},"ungoro-fire-plume":{"7068":3.6,"7077":1.2,"7078":0.25},"silithus-stonelash-scorpids":{"15408":3,"8170":2,"19933":0.7},"silithus-desert-rumblers":{"7067":3,"7912":8,"7076":0.4},"winterspring-winterfall-furbolgs":{"12820":1.5,"14047":4},"fungal-vale":{"14047":5},"scarlet-spellbinder":{"14047":4},"deadwind-warlock":{"14047":3},"blasted-lands-beasts":{"8170":3,"7068":0.5,"15408":0.5},"felwood-warpwood-cave":{"12803":7,"14047":2,"7068":0.1},"felwood-toxic-horrors":{"7080":0.18,"14047":2},"felwood-entropic-beasts":{"7068":5.4,"7077":1.8,"7078":0.6},"noxious-glade":{"14047":5}},"rawGold":{"vilebranch-shadowcaster":4,"tyrs-hand":22,"tainted-scar":16,"mazthoril":22,"darkwhisper":14,"lost-rigger":8,"twilight-camps":13,"ungoro-devilsaurs":12,"legashi-satyrs":13,"frostsaber-rock":14,"plague-lurkers":12,"jaedenar":11,"gahrron":13,"owl-wing":10,"dust-stormers":12,"zul-mashar":14,"felguard-sentries":16,"felguard-sentinels":16,"jadefire-run":11,"corins-crossing":16,"firetail-scorpids":15,"surf-glider-turtles":12,"ungoro-fire-plume":14,"silithus-stonelash-scorpids":15,"silithus-desert-rumblers":15,"winterspring-winterfall-furbolgs":12,"fungal-vale":12,"scarlet-spellbinder":4,"deadwind-warlock":8,"blasted-lands-beasts":30,"felwood-warpwood-cave":24,"felwood-toxic-horrors":20,"felwood-entropic-beasts":8,"noxious-glade":13},"rareItemIds":[16214,16252,16246,13499]};
const get=async url=>{let last;for(let n=0;n<4;n++){try{const r=await fetch(url,{headers:{'User-Agent':'wow-forever-farm-price-sync/1.0'}});if(r.ok)return r.json();last=new Error(`${r.status} ${url}`);if(r.status!==429&&r.status<500)throw last;}catch(e){last=e;if(!String(e).includes('429')&&!String(e).includes('500')&&!String(e).includes('502')&&!String(e).includes('503')&&!String(e).includes('504'))throw e;}if(n<3)await new Promise(r=>setTimeout(r,2000*(n+1)));}throw last};
const [market,index]=await Promise.all([get(BASE+'markets/'+marketId),get(BASE+'items')]);
const byName=new Map(index.rows.map(r=>[String(r[1]).toLowerCase(),Number(r[0])])), rows=new Map(market.rows.map(r=>[Number(r[0]),Object.fromEntries(market.columns.map((c,i)=>[c,r[i]]))]));
const items={};
for(const [idstr,name] of Object.entries(config.items)){
 const id=Number(idstr), exact=byName.get(name.toLowerCase()); if(exact!==id) throw Error(`Item index mismatch: ${name}: expected ${id}, got ${exact}`);
 const row=rows.get(id); if(!row)continue;
 const min=row.min_buyout/10000, med7=row.median_7d/10000, med=row.median/10000;
 const protectedPrice=(row.quantity<3 || (med7>0 && min>2.25*med7)) ? (med7>0 ? 0.65*min+0.35*med7 : med) : min;
 items[id]={id,name,quantity:row.quantity,liveGold:round(protectedPrice),minBuyoutGold:round(min),medianGold:round(med),baseline7dGold:round(med7),median30dGold:round(row.median_30d/10000),pricingNote:(row.quantity<3 || (med7>0 && min>2.25*med7))?'protected blend of min buyout and 7d median':'min buyout'};
}
// Rare recipe/formula True Value lookup is optional; default to wow.gg's 7d median.
// ahprice is queried in one batch, with a short pause before retrying a 429.
let ahpriceStatus='unavailable; wow.gg 7d median fallback';
for (const id of config.rareItemIds) {
 const it=items[id];
 if(it?.baseline7dGold>0){it.liveGold=it.baseline7dGold;it.pricingNote='wow.gg 7d median fallback';}
}
try {
 const u=new URL('https://ahprice.com/api/v1/prices');
 u.searchParams.set('realm','eu-normal-alliance');u.searchParams.set('faction','alliance');u.searchParams.set('ids',config.rareItemIds.join(','));
 let r;
 for(let attempt=0;attempt<3;attempt++){
  r=await fetch(u);
  if(r.status!==429||attempt===2)break;
  await new Promise(resolve=>setTimeout(resolve,450));
 }
 if(r.ok){
  const a=await r.json();
  for(const p of (a.data||[])){
   const it=items[p.item_id],value=p.true_value_copper??p.trueValueCopper;
   if(it&&Number.isFinite(Number(value))&&Number(value)>0){it.ahpriceTrueValueGold=round(Number(value)/10000);it.liveGold=it.ahpriceTrueValueGold;it.pricingNote='ahprice True Value';}
  }
  ahpriceStatus='queried; per-item values recorded when returned';
 }else ahpriceStatus=`HTTP ${r.status}; wow.gg 7d median fallback`;
}catch{ahpriceStatus='unavailable; wow.gg 7d median fallback';}
const snapshot={market:market.market,capturedAt:market.captured_at,generatedAt:new Date().toISOString(),source:'wow.gg live EU Normal Alliance market',units:'gold',ahpriceStatus,items,farmYields:config.yields,rawGold:config.rawGold};
function round(x){return Math.round((Number(x)||0)*100)/100}
await writeFile(new URL('../prices.json',import.meta.url),JSON.stringify(snapshot,null,2)+'\n');
console.log(`Wrote prices.json: ${Object.keys(items).length} priced item IDs; captured ${market.captured_at}`);
