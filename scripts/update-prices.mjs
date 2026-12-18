#!/usr/bin/env node
// Refresh complete tracked-item price data from WoW Forever EU Normal Alliance.
// Validates names against the official item index where present, then supplements
// unavailable market rows with ahprice.com floor/true-value data.
import { readFile, writeFile } from 'node:fs/promises';
const BASE='https://b-public-api-prod-production.up.railway.app/api/public/v1/forever/ah/';
const marketId='forever.normal.alliance.eu';
const config={"items":{"18356":"Garona: A Study on Stealth and Treachery","18357":"Codex of Defense","18358":"The Arcanist's Cookbook","18359":"The Light and How to Swing It","18360":"Harnessing Shadows","18361":"The Greatest Race of Hunters","18362":"Holy Bologna: What the Light Won't Tell You","18363":"Frost Shock and You","18364":"The Emerald Dream","18401":"Nostro's Compendium of Dragon Slaying","14047":"Runecloth","4338":"Mageweave Cloth","8153":"Wildvine","1520":"Troll Sweat","7068":"Elemental Fire","7077":"Heart of Fire","7078":"Essence of Fire","12803":"Living Essence","7080":"Essence of Water","7067":"Elemental Earth","7912":"Solid Stone","15408":"Heavy Scorpid Scale","8170":"Rugged Leather","4304":"Thick Leather","8167":"Turtle Scale","13926":"Golden Pearl","7971":"Black Pearl","12820":"Winterfall Firewater","14256":"Felcloth","15415":"Blue Dragonscale","19933":"Glowing Scorpid Blood","7076":"Essence of Earth","16214":"Formula: Enchant Bracer - Greater Intellect","16252":"Formula: Enchant Weapon - Crusader","16246":"Formula: Enchant Bracer - Superior Strength","13499":"Recipe: Greater Shadow Protection Potion","2775":"Silver Ore","2447":"Peacebloom","3356":"Kingsblood","8839":"Blindweed","13463":"Dreamfoil","8846":"Gromsblood","8838":"Sungrass","3357":"Liferoot","3820":"Stranglekelp","3821":"Goldthorn","8845":"Ghost Mushroom","8831":"Purple Lotus","10620":"Thorium Ore","2772":"Iron Ore","4306":"Silk Cloth","2592":"Wool Cloth","2589":"Linen Cloth","1710":"Greater Healing Potion","8154":"Scorpid Scale","15412":"Green Dragonscale","15414":"Red Dragonscale","12364":"Huge Emerald","7972":"Ichor of Undeath","20520":"Dark Rune","12809":"Guardian Stone","1529":"Jade","6037":"Truesilver Bar","12365":"Dense Stone","12363":"Arcane Crystal","13464":"Golden Sansam","13467":"Icecap","13468":"Black Lotus","871":"Flurry Axe","7069":"Elemental Air","7081":"Breath of Wind","7973":"Big-mouth Clam","8150":"Deeprock Salt","8391":"Snickerfang Jowl","8392":"Blasted Boar Lung","8393":"Scorpok Pincer","8394":"Basilisk Brain","8396":"Vulture Gizzard","12717":"Plans: Lionheart Helm","12804":"Powerful Mojo","14227":"Ironweb Spider Silk","14551":"Edgemaster's Handguards","14554":"Cloudkeeper Legplates","14555":"Alcor's Sunrazor","14557":"The Lion Horn of Stormwind","15417":"Devilsaur Leather","284871":"Recipe: Transmute Legionite"},"yields":{"vilebranch-shadowcaster":{"14047":2.4,"4338":2.2,"8153":0.9,"1520":1.2},"tyrs-hand":{"14047":7},"tainted-scar":{"14047":5,"14256":0.35,"7078":0.12},"mazthoril":{"15415":1.2,"8170":2.4},"darkwhisper":{"14047":5,"14256":0.4,"12803":0.25},"lost-rigger":{"7068":5.4,"7077":1.8,"7078":0.7},"twilight-camps":{"14047":3,"7078":0.1},"ungoro-devilsaurs":{"8170":2,"15408":0.5},"legashi-satyrs":{"14047":4,"14256":0.4,"7068":0.15},"frostsaber-rock":{"8170":3,"14047":3},"plague-lurkers":{"14047":4,"7972":1},"jaedenar":{"14047":3,"14256":0.5,"20520":0.12},"gahrron":{"14047":5,"7972":1.5},"owl-wing":{"14047":3,"8170":1},"dust-stormers":{"7067":2,"7076":0.5},"zul-mashar":{"14047":4,"7078":0.1},"felguard-sentries":{"14047":4,"7078":0.25},"felguard-sentinels":{"14047":4,"7078":0.25},"jadefire-run":{"14047":3,"14256":0.4,"12803":0.2},"corins-crossing":{"14047":6,"7972":1.2},"firetail-scorpids":{"15408":2.5,"8170":2,"19933":0.8},"surf-glider-turtles":{"8167":2.5,"8170":2,"7971":0.08,"13926":0.01},"ungoro-fire-plume":{"7068":3.6,"7077":1.2,"7078":0.25},"silithus-stonelash-scorpids":{"15408":3,"8170":2,"19933":0.7},"silithus-desert-rumblers":{"7067":3,"7912":8,"7076":0.4},"winterspring-winterfall-furbolgs":{"12820":1.5,"14047":4},"fungal-vale":{"14047":5},"scarlet-spellbinder":{"14047":4},"deadwind-warlock":{"14047":3},"blasted-lands-beasts":{"8170":3,"7068":0.5,"15408":0.5},"felwood-warpwood-cave":{"12803":7,"14047":2,"7068":0.1},"felwood-toxic-horrors":{"7080":0.18,"14047":2},"felwood-entropic-beasts":{"7068":5.4,"7077":1.8,"7078":0.6},"noxious-glade":{"14047":5}},"rawGold":{"vilebranch-shadowcaster":4,"tyrs-hand":22,"tainted-scar":16,"mazthoril":22,"darkwhisper":14,"lost-rigger":8,"twilight-camps":13,"ungoro-devilsaurs":12,"legashi-satyrs":13,"frostsaber-rock":14,"plague-lurkers":12,"jaedenar":11,"gahrron":13,"owl-wing":10,"dust-stormers":12,"zul-mashar":14,"felguard-sentries":16,"felguard-sentinels":16,"jadefire-run":11,"corins-crossing":16,"firetail-scorpids":15,"surf-glider-turtles":12,"ungoro-fire-plume":14,"silithus-stonelash-scorpids":15,"silithus-desert-rumblers":15,"winterspring-winterfall-furbolgs":12,"fungal-vale":12,"scarlet-spellbinder":4,"deadwind-warlock":8,"blasted-lands-beasts":30,"felwood-warpwood-cave":24,"felwood-toxic-horrors":20,"felwood-entropic-beasts":8,"noxious-glade":13},"rareItemIds":[871,12717,13499,14551,14554,14555,14557,16214,16246,16252,284871]};
const retry=async(url,attempts=4)=>{let last;for(let n=0;n<attempts;n++){try{const r=await fetch(url,{headers:{'User-Agent':'wow-forever-farm-price-sync/1.0'}});if(r.ok)return r.json();last=new Error(`${r.status} ${url}`);if(r.status!==429&&r.status<500)throw last;}catch(e){last=e;if(!/429|500|502|503|504/.test(String(e)))throw e;}if(n<attempts-1)await new Promise(r=>setTimeout(r,1000*(n+1)));}throw last;};
const [market,index]=await Promise.all([retry(BASE+'markets/'+marketId),retry(BASE+'items')]);
const officialNames=new Map(index.rows.map(r=>[String(r[0]),String(r[1])]));
const marketRows=new Map(market.rows.map(r=>[String(r[0]),Object.fromEntries(market.columns.map((c,i)=>[c,r[i]]))]));
const round=x=>x==null||!Number.isFinite(Number(x))?null:Math.round(Number(x)*10000)/10000;
const items={};
for(const [id,name] of Object.entries(config.items)){
 const official=officialNames.get(id);
 if(official&&official.toLowerCase()!==name.toLowerCase())throw Error(`Item index mismatch: ${name} (${id}), official name is ${official}`);
 const row=marketRows.get(id);
 if(!row){items[id]={id:Number(id),name,quantity:0,liveGold:null,minBuyoutGold:null,medianGold:null,baseline7dGold:null,median30dGold:null,pricingNote:official?'not currently listed in wow.gg market snapshot':'not in official item index or wow.gg market snapshot'};continue;}
 const min=Number(row.min_buyout)/10000,med7=Number(row.median_7d)/10000,med=Number(row.median)/10000,qty=Number(row.quantity)||0;
 const protectedPrice=(qty<3||(med7>0&&min>2.25*med7))?(med7>0?0.65*min+0.35*med7:med):min;
 items[id]={id:Number(id),name,quantity:qty,liveGold:round(protectedPrice),minBuyoutGold:round(min),medianGold:round(med),baseline7dGold:round(med7),median30dGold:round(Number(row.median_30d)/10000),pricingNote:(qty<3||(med7>0&&min>2.25*med7))?'protected blend of min buyout and 7d median':'min buyout'};
}
let ahpriceStatus='unavailable; wow.gg market data used where available';
try{
 const ids=Object.keys(config.items),responses=[];
 for(let start=0;start<ids.length;start+=50){
  const u=new URL('https://ahprice.com/api/v1/prices');u.searchParams.set('realm','eu-normal-alliance');u.searchParams.set('faction','alliance');u.searchParams.set('ids',ids.slice(start,start+50).join(','));
  responses.push(await retry(u,3));
 }
 const returned=responses.flatMap(response=>response.items||response.data||[]);let fallbackCount=0,valueCount=0;
 for(const p of returned){
  const id=String(p.item_id),it=items[id];if(!it)continue;
  const trueCopper=Number(p.true_value_copper??p.trueValueCopper),floorCopper=Number(p.latest_floor_copper),avgCopper=Number(p.market_avg_copper);
  if(trueCopper>0){it.ahpriceTrueValueGold=round(trueCopper/10000);valueCount++;}
  // ahprice supplies the actual current floor for IDs absent from the primary market snapshot.
  if(!(Number(it.minBuyoutGold)>0)&&floorCopper>0){
   it.minBuyoutGold=round(floorCopper/10000);it.liveGold=round(trueCopper>0?trueCopper/10000:floorCopper/10000);
   it.quantity=Number(p.latest_floor_qty)||0;
   if(avgCopper>0)it.medianGold=round(avgCopper/10000);
   if(trueCopper>0)it.baseline7dGold=round(trueCopper/10000);
   it.pricingNote='ahprice.com latest floor; True Value reference';fallbackCount++;
  }else if(config.rareItemIds.includes(Number(id))&&trueCopper>0){it.liveGold=round(trueCopper/10000);it.pricingNote='ahprice.com True Value reference';}
 }
 ahpriceStatus=`queried in ${responses.length} batch(es); ${valueCount} True Values; ${fallbackCount} missing-market floors supplied; response as of ${responses.map(r=>r.as_of).filter(Boolean).join(', ')||'unknown'}`;
}catch(e){ahpriceStatus=`unavailable (${String(e).slice(0,120)}); wow.gg market data used where available`;}
const snapshot={market:market.market,capturedAt:market.captured_at,generatedAt:new Date().toISOString(),source:'wow.gg live EU Normal Alliance market, supplemented by ahprice.com',units:'gold',ahpriceStatus,items,farmYields:config.yields,rawGold:config.rawGold};
const json=JSON.stringify(snapshot,null,2)+'\n';
const here=new URL('../',import.meta.url);await writeFile(new URL('prices.json',here),json);
const htmlPath=new URL('index.html',here);let html=await readFile(htmlPath,'utf8');
const pattern=/const priceData\s*=\s*\{.*?\}\s*;/s;
if(!pattern.test(html))throw Error('Could not locate embedded const priceData snapshot in index.html');
html=html.replace(pattern,`const priceData=${JSON.stringify(snapshot)};`);await writeFile(htmlPath,html);
console.log(`Updated ${Object.keys(items).length} configured IDs (${Object.values(items).filter(x=>x.minBuyoutGold>0).length} with price floors); captured ${market.captured_at}; ${ahpriceStatus}`);
