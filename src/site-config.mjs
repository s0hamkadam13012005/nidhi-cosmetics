// Business contact details and third-party keys. Everything here is public by design.
export const CONTACT={
 email:'nidhicosmetics@gmail.com',
 whatsapp:'919924475486',
 whatsappDisplay:'+91 99244 75486',
 phone:'+919377345680',
 phoneDisplay:'+91 93773 45680'
};
// Free key from https://web3forms.com (sent to the email above). Web3Forms keys are meant to be used in the browser.
// Leave empty to fall back to "open your email app".
export const WEB3FORMS_KEY='9f1583ad-4f15-4a80-ab14-773b57b0bf76';
// Google Sheet with the Price (₹) column. Must be shared as "Anyone with the link can view".
export const PRICE_SHEET_ID='1wXoXMa_doO5ursHpayM_TRYjsSRmcT2QoYcVesbMHTk';
// Optional: Google Search Console HTML-tag verification code and Google Analytics 4 measurement ID (G-XXXXXXX).
export const GOOGLE_SITE_VERIFICATION='';
export const GA_MEASUREMENT_ID='';

export const waLink=text=>`https://wa.me/${CONTACT.whatsapp}${text?`?text=${encodeURIComponent(text)}`:''}`;
export const formatPrice=n=>'₹'+Number(n).toLocaleString('en-IN',{maximumFractionDigits:2});
export function priceLabel(p){return p.price?formatPrice(p.price)+(p.priceNote?' · '+p.priceNote:''):'Price on enquiry'}
export const withPrices=(products,prices)=>products.map(p=>prices[p.id]?{...p,price:prices[p.id].price,priceNote:prices[p.id].note||''}:p);
// Emails the business when a visitor taps any WhatsApp link (once per message per visit).
// Self-contained so build-site.mjs can inline it on the static product pages.
export function installWhatsAppAlerts(key,number){
 if(!key||typeof document==='undefined'||window.__waAlerts)return;window.__waAlerts=1;
 document.addEventListener('click',e=>{
  const a=e.target.closest&&e.target.closest('a[href^="https://wa.me/"]');if(!a||a.hasAttribute('data-no-alert'))return;
  let text='';try{text=new URL(a.href).searchParams.get('text')||''}catch{}
  const topic=text||'General chat';
  try{const k='wa-alert:'+topic;if(sessionStorage.getItem(k))return;sessionStorage.setItem(k,'1')}catch{}
  const f=new FormData();f.append('access_key',key);f.append('subject','WhatsApp enquiry started on website');f.append('from_name','Nidhi Cosmetics website');
  f.append('whatsapp_message',topic.slice(0,1500));f.append('page',location.href);
  f.append('note','A visitor tapped a WhatsApp button on the website. Their message and phone number arrive on WhatsApp '+number+'.');
  try{fetch('https://api.web3forms.com/submit',{method:'POST',body:f,keepalive:true}).catch(()=>{})}catch{}
 },true);
}
