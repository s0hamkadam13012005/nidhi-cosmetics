// Downloads the Price (₹) column from the Google Sheet into src/data/prices.json.
// If the sheet can't be read, the last saved prices are kept so the build never breaks.
import fs from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {PRICE_SHEET_ID} from '../src/site-config.mjs';
const out='src/data/prices.json';
const products=JSON.parse(await fs.readFile('src/data/products.json','utf8'));
const ids=new Set(products.map(p=>p.id));
function parseCsv(text){const rows=[];let row=[],cell='',q=false;for(let i=0;i<text.length;i++){const c=text[i];if(q){if(c==='"'){if(text[i+1]==='"'){cell+='"';i++}else q=false}else cell+=c}else if(c==='"')q=true;else if(c===','){row.push(cell);cell=''}else if(c==='\n'||c==='\r'){if(c==='\r'&&text[i+1]==='\n')i++;row.push(cell);rows.push(row);row=[];cell=''}else cell+=c}if(cell||row.length){row.push(cell);rows.push(row)}return rows}
export function readPrices(csv){
 const rows=parseCsv(csv);const head=rows[0]?.map(h=>h.toLowerCase())||[];
 const idCol=head.findIndex(h=>h.includes('product id')),priceCol=head.findIndex(h=>h.startsWith('price')),noteCol=head.findIndex(h=>h.startsWith('notes'));
 if(idCol<0||priceCol<0)throw new Error('Sheet is missing the "Product ID" or "Price" column');
 const prices={},problems=[];
 for(const r of rows.slice(1)){const id=(r[idCol]||'').trim();if(!id)continue;if(!ids.has(id)){problems.push(`unknown product id "${id}"`);continue}
  const raw=(r[priceCol]||'').trim();if(!raw)continue;const n=Number(raw.replace(/[₹,\s]|rs\.?|inr/gi,''));
  if(!Number.isFinite(n)||n<=0||n>10000000){problems.push(`${id}: price "${raw}" is not a number`);continue}
  const note=(noteCol>=0?r[noteCol]||'':'').trim().slice(0,60);prices[id]=note?{price:n,note}:{price:n}}
 return {prices,problems};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const url=`https://docs.google.com/spreadsheets/d/${PRICE_SHEET_ID}/gviz/tq?tqx=out:csv&sheet=Products`;
 try{
  const res=await fetch(url,{signal:AbortSignal.timeout(15000)});const text=await res.text();
  if(!res.ok||/^\s*</.test(text))throw new Error(`sheet not readable (HTTP ${res.status}). Share it as "Anyone with the link can view".`);
  const {prices,problems}=readPrices(text);
  problems.forEach(p=>console.warn('Price sheet:',p));
  await fs.writeFile(out,JSON.stringify(prices,null,1)+'\n');
  console.log(`Prices: ${Object.keys(prices).length} of ${products.length} products priced.`);
 }catch(e){console.warn(`Prices: kept saved prices; ${e.message}`)}
}
