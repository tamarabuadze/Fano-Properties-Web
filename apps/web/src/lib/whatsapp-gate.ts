// Turns WhatsApp taps into leads. When someone taps any WhatsApp link on the website or the /lp
// landing pages, a small box first asks for their name and mobile:
//   Continue              checks the name and mobile, then shows four quick questions (looking to
//                         buy, invest or rent; property type; budget; when). Each is one tap and
//                         all are optional.
//   Continue to WhatsApp  the details and any answers go to /api/wa-lead (saved with the website's
//                         enquiries and copied to the team app's Lead inbox), then WhatsApp opens
//                         with the answers added to the visitor's first message
//   ✕ / Esc / outside     on the first step, closes the box and stays on the page; on the
//                         questions step, the name and mobile are already given, so the lead is
//                         sent with whatever was answered and the box closes without opening
//                         WhatsApp. Leaving the page on the questions step also sends the lead.
// There is no way past the box without a name and a valid mobile: no Skip button, and
// Ctrl/Cmd/Shift-clicks and middle-clicks on a WhatsApp link open the box too.
// After someone has left their details once, later taps in that browser session go straight to
// WhatsApp. The box is in Arabic, right to left, on Arabic pages. Answers are sent in English
// whatever the page language, so the team sees the same words on every lead.
//
// The tap itself still reaches the pages' own click handlers, so whatsapp_click keeps counting as a
// Google Ads conversion exactly as before. A sent lead is also reported as whatsapp_lead.
// Plain ES5 so it runs the same in the React site and the static /lp pages.

import { phoneGuardJs } from "./phone";

const GATE_JS = String.raw`(function(){
if(window.__fanoWaGate)return;window.__fanoWaGate=1;
var DONE="fano-wa-lead",WA=/^https:\/\/(wa\.me|api\.whatsapp\.com|(www\.)?whatsapp\.com)\//i;
var T={
 en:{t:"Before we open WhatsApp",s:"Leave your name and mobile so an advisor can follow up, even if the chat drops.",n:"Your name",p:"Mobile number",cc:"Country code",next:"Continue",go:"Continue to WhatsApp",en:"Please enter your name.",ep:"Please enter a valid mobile number with the right country code.",x:"Close",
  qt:"A few quick questions",qs:"Optional. Tap what fits so your advisor can send the right options.",mine:"My interest: "},
 ar:{t:"قبل فتح واتساب",s:"اترك اسمك ورقم جوالك ليتابع معك أحد مستشارينا، حتى لو انقطعت المحادثة.",n:"الاسم",p:"رقم الجوال",cc:"رمز الدولة",next:"متابعة",go:"المتابعة إلى واتساب",en:"يرجى كتابة اسمك.",ep:"يرجى إدخال رقم جوال صحيح مع رمز الدولة الصحيح.",x:"إغلاق",
  qt:"أسئلة سريعة",qs:"اختياري. اختر ما يناسبك ليرسل لك مستشارك الخيارات المناسبة.",mine:"اهتمامي: "}};
// Each question: the key sent to /api/wa-lead, its label, and its choices as [value sent, English, Arabic]
var Q=[
 {k:"look",en:"Looking to",ar:"الغرض",o:[["Buy","Buy","شراء"],["Invest","Invest","استثمار"],["Rent","Rent","إيجار"]]},
 {k:"type",en:"Property",ar:"نوع العقار",o:[["Office","Office","مكتب"],["Apartment","Apartment","شقة"],["Shop","Shop","محل"],["Other","Other","أخرى"]]},
 {k:"budget",en:"Budget",ar:"الميزانية",o:[["Under AED 1M","Under AED 1M","أقل من 1 مليون درهم"],["AED 1M-2M","AED 1M–2M","من 1 إلى 2 مليون درهم"],["AED 2M-5M","AED 2M–5M","من 2 إلى 5 ملايين درهم"],["AED 5M+","AED 5M+","أكثر من 5 ملايين درهم"]],
  rent:[["Under AED 100K a year","Under AED 100K a year","أقل من 100 ألف درهم سنوياً"],["AED 100K-250K a year","AED 100K–250K a year","من 100 إلى 250 ألف درهم سنوياً"],["AED 250K+ a year","AED 250K+ a year","أكثر من 250 ألف درهم سنوياً"]]},
 {k:"when",en:"When",ar:"متى",o:[["Now","Now","الآن"],["Within 3 months","Within 3 months","خلال 3 أشهر"],["Later","Later","لاحقاً"]]}];
function store(k,v){try{if(v===undefined)return sessionStorage.getItem(k);sessionStorage.setItem(k,v)}catch(e){}}
function isAr(){var h=document.documentElement;return (h.lang||"").toLowerCase().indexOf("ar")===0||h.dir==="rtl"}
function latin(s){return String(s).replace(/[٠-٩]/g,function(d){return String(d.charCodeAt(0)-0x660)}).replace(/[۰-۹]/g,function(d){return String(d.charCodeAt(0)-0x6F0)})}
// Country codes offered next to the mobile field: [ISO, dial code, English name]. Names show in the
// page language where the browser knows them. The visitor's country is pre-selected (from the
// server, else the browser language), UAE otherwise.
var CC=[["AE","971","United Arab Emirates"],["SA","966","Saudi Arabia"],["QA","974","Qatar"],["KW","965","Kuwait"],["BH","973","Bahrain"],["OM","968","Oman"],["IQ","964","Iraq"],["JO","962","Jordan"],["LB","961","Lebanon"],["SY","963","Syria"],["EG","20","Egypt"],["PS","970","Palestine"],["YE","967","Yemen"],["MA","212","Morocco"],["DZ","213","Algeria"],["TN","216","Tunisia"],["LY","218","Libya"],["SD","249","Sudan"],["TR","90","Türkiye"],["IR","98","Iran"],["PK","92","Pakistan"],["IN","91","India"],["BD","880","Bangladesh"],["LK","94","Sri Lanka"],["NP","977","Nepal"],["AF","93","Afghanistan"],["PH","63","Philippines"],["ID","62","Indonesia"],["MY","60","Malaysia"],["SG","65","Singapore"],["CN","86","China"],["HK","852","Hong Kong"],["JP","81","Japan"],["KR","82","South Korea"],["KZ","7","Kazakhstan"],["UZ","998","Uzbekistan"],["AZ","994","Azerbaijan"],["GE","995","Georgia"],["RU","7","Russia"],["UA","380","Ukraine"],["GB","44","United Kingdom"],["IE","353","Ireland"],["DE","49","Germany"],["FR","33","France"],["IT","39","Italy"],["ES","34","Spain"],["PT","351","Portugal"],["NL","31","Netherlands"],["BE","32","Belgium"],["CH","41","Switzerland"],["AT","43","Austria"],["SE","46","Sweden"],["NO","47","Norway"],["DK","45","Denmark"],["PL","48","Poland"],["GR","30","Greece"],["US","1","United States"],["CA","1","Canada"],["AU","61","Australia"],["NZ","64","New Zealand"],["BR","55","Brazil"],["NG","234","Nigeria"],["KE","254","Kenya"],["ZA","27","South Africa"],["ET","251","Ethiopia"],["GH","233","Ghana"]];
function flag(iso){return iso.replace(/./g,function(c){return String.fromCodePoint(c.charCodeAt(0)+127397)})}
function cname(iso,en){try{var n=new Intl.DisplayNames([isAr()?"ar":"en"],{type:"region"}).of(iso);if(n&&n!==iso)return n}catch(e){}return en}
function ccIndex(iso){for(var i=0;i<CC.length;i++)if(CC[i][0]===iso)return i;return -1}
function guessCountry(){var r="";try{r=((navigator.language||"").split("-")[1]||"").toUpperCase()}catch(e){}return ccIndex(r)>=0?r:"AE"}
// Full international number from the typed digits and the chosen country: "+9647814024153"
function fullPhone(raw,dial){var p=latin(raw).replace(/[^\d+]/g,"");
 if(p.indexOf("00")===0)p="+"+p.slice(2);
 if(p.charAt(0)==="+")return "+"+p.slice(1).replace(/\D/g,"");
 return "+"+dial+p.replace(/^0+/,"")}
function track(name){var p={page_path:location.pathname};try{if(window.gtag)window.gtag("event",name,p);else if(window.dataLayer)window.dataLayer.push({event:name,page_path:p.page_path})}catch(e){}}
function attribution(){var a={},q,k,keys=["c","gclid","gbraid","wbraid","utm_source","utm_medium","utm_campaign"];
 try{var s=JSON.parse(store("fano-attribution")||"{}");for(k in s)if(typeof s[k]==="string")a[k]=s[k]}catch(e){}
 try{q=new URLSearchParams(location.search);keys.forEach(function(k){var v=q.get(k);if(v&&!a[k])a[k]=v})}catch(e){}
 var out={};keys.concat(["ref"]).forEach(function(k){if(a[k])out[k]=String(a[k]).slice(0,k==="ref"?300:200)});
 if(!out.ref){try{if(document.referrer&&new URL(document.referrer).origin!==location.origin)out.ref=document.referrer.slice(0,300)}catch(e){}}
 return out}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
var box=null,link=null,opened=0,who=null,ans={},sent=0;
// The visitor's answers in the page language, added to the WhatsApp message they are about to send
function withAnswers(h){var L=T[isAr()?"ar":"en"],ar=isAr(),parts=[];
 Q.forEach(function(q){var v=ans[q.k];if(!v)return;(q.k==="budget"&&ans.look==="Rent"?q.rent:q.o).forEach(function(o){if(o[0]===v)parts.push(ar?o[2]:o[1])})});
 if(!parts.length)return h;
 try{var u=new URL(h),t=u.searchParams.get("text")||"";u.searchParams.delete("text");var qs=u.search;
  return u.origin+u.pathname+(qs?qs+"&":"?")+"text="+encodeURIComponent((t?t+"\n\n":"")+L.mine+parts.join(" · "))+u.hash}catch(e){return h}}
// Sends the lead once, with whatever has been answered so far
function send(){if(sent||!who)return;sent=1;
 var body=attribution(),k;for(k in who)body[k]=who[k];body.ms=Date.now()-opened;
 Q.forEach(function(q){if(ans[q.k])body[q.k]=ans[q.k]});
 try{fetch("/api/wa-lead",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body),keepalive:true}).catch(function(){})}catch(x){}
 store(DONE,"1");track("whatsapp_lead")}
function onHide(){if(document.visibilityState==="hidden")send()}
function openWa(){var h=link&&link.href;close();if(!h||!WA.test(h))return;h=withAnswers(h);
 if((link.getAttribute("target")||"")==="_blank"){var w=window.open(h,"_blank");if(w){try{w.opener=null}catch(e){}}else location.href=h}
 else location.href=h}
function close(){if(who)send();if(box&&box.parentNode)box.parentNode.removeChild(box);box=null;
 document.removeEventListener("keydown",onKey,true);window.removeEventListener("pagehide",send);document.removeEventListener("visibilitychange",onHide)}
function onKey(e){if(e.key==="Escape"){e.preventDefault();close()}}
var BTN="display:block;width:100%;height:48px;border:0;border-radius:24px;background:#1F8A5B;color:#fff;font:inherit;font-size:16px;font-weight:600;cursor:pointer";
var CHIP="display:inline-block;margin:0 0 6px;margin-inline-end:6px;padding:8px 13px;border:1px solid #D9CFC0;border-radius:18px;background:#fff;color:#2B2520;font:inherit;font-size:14px;line-height:1.2;cursor:pointer";
function chip(on){return CHIP+(on?";background:#2B2520;border-color:#2B2520;color:#FBF8F3":"")}
function questions(){var L=T[isAr()?"ar":"en"],ar=isAr(),f=box.querySelector("form"),html="";
 Q.forEach(function(q){var list=q.k==="budget"&&ans.look==="Rent"?q.rent:q.o;
  html+='<div role="group" aria-label="'+esc(ar?q.ar:q.en)+'" style="margin:0 0 8px"><p style="margin:0 0 6px;font-size:13px;font-weight:600;color:#6B5E52">'+esc(ar?q.ar:q.en)+'</p>';
  list.forEach(function(o){var on=ans[q.k]===o[0];html+='<button type="button" data-q="'+q.k+'" data-v="'+esc(o[0])+'" aria-pressed="'+on+'" style="'+chip(on)+'">'+esc(ar?o[2]:o[1])+'</button>'});
  html+='</div>'});
 f.querySelector("[data-qs]").innerHTML=html}
function step2(){var L=T[isAr()?"ar":"en"],f=box.querySelector("form");
 f.querySelector("[data-one]").style.display="none";
 var two=f.querySelector("[data-two]");two.style.display="block";
 f.querySelector("#fano-wa-t").textContent=L.qt;f.querySelector("[data-sub]").textContent=L.qs;
 questions();f.querySelector("button[type=submit]").textContent=L.go;
 window.addEventListener("pagehide",send);document.addEventListener("visibilitychange",onHide);
 setTimeout(function(){try{f.querySelector("[data-q]").focus({preventScroll:true})}catch(e){}},30)}
function ccOptions(){var g=guessCountry(),h="";CC.forEach(function(c){h+='<option value="'+c[0]+'"'+(c[0]===g?" selected":"")+'>'+flag(c[0])+' +'+c[1]+' '+esc(cname(c[0],c[2]))+'</option>'});return h}
var ccTouched=false;
function preselectCountry(sel){try{fetch("/api/wa-lead",{method:"GET"}).then(function(r){return r.json()}).then(function(j){var iso=j&&j.country;if(!ccTouched&&iso&&ccIndex(iso)>=0&&sel&&sel.value!==iso)sel.value=iso}).catch(function(){})}catch(e){}}
function show(a){link=a;opened=Date.now();who=null;ans={};sent=0;var L=T[isAr()?"ar":"en"];
 box=document.createElement("div");box.setAttribute("role","dialog");box.setAttribute("aria-modal","true");box.setAttribute("aria-labelledby","fano-wa-t");box.dir=isAr()?"rtl":"ltr";
 box.style.cssText="position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(24,19,15,.55);font-family:inherit;";
 box.innerHTML='<form novalidate style="position:relative;width:100%;max-width:380px;max-height:calc(100vh - 32px);overflow-y:auto;box-sizing:border-box;background:#FBF8F3;color:#2B2520;border-radius:18px;padding:24px 22px 18px;box-shadow:0 24px 60px rgba(0,0,0,.35);text-align:start;line-height:1.45">'
 +'<button type="button" data-x aria-label="'+L.x+'" style="position:absolute;top:10px;inset-inline-end:10px;width:36px;height:36px;border:0;background:transparent;color:#6B5E52;font-size:22px;line-height:1;cursor:pointer">&times;</button>'
 +'<h2 id="fano-wa-t" style="margin:0 0 6px;padding-inline-end:28px;font-size:19px;font-weight:600;color:#2B2520">'+L.t+'</h2>'
 +'<p data-sub style="margin:0 0 16px;font-size:14px;color:#6B5E52">'+L.s+'</p>'
 +'<div data-one>'
 +'<input name="name" autocomplete="name" maxlength="80" placeholder="'+L.n+'" aria-label="'+L.n+'" style="display:block;width:100%;box-sizing:border-box;height:46px;margin:0 0 10px;padding:0 12px;border:1px solid #D9CFC0;border-radius:10px;background:#fff;color:#2B2520;font:inherit;font-size:16px">'
 +'<div dir="ltr" style="display:flex;gap:6px;margin:0 0 6px">'
 +'<select name="cc" aria-label="'+L.cc+'" style="flex:0 0 auto;width:118px;height:46px;box-sizing:border-box;padding:0 6px;border:1px solid #D9CFC0;border-radius:10px;background:#fff;color:#2B2520;font:inherit;font-size:15px">'+ccOptions()+'</select>'
 +'<input name="phone" type="tel" data-fano-phone="own" inputmode="tel" autocomplete="tel-national" maxlength="20" dir="ltr" placeholder="'+L.p+'" aria-label="'+L.p+'" style="flex:1 1 auto;min-width:0;height:46px;box-sizing:border-box;padding:0 12px;border:1px solid #D9CFC0;border-radius:10px;background:#fff;color:#2B2520;font:inherit;font-size:16px">'
 +'</div>'
 +'<input name="website" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px;width:1px;height:1px;opacity:0">'
 +'<p data-err role="alert" style="min-height:18px;margin:0 0 8px;font-size:13px;color:#B3261E"></p>'
 +'</div>'
 +'<div data-two style="display:none;margin:0 0 10px"><div data-qs></div></div>'
 +'<button type="submit" style="'+BTN+'">'+L.next+'</button>'
 +'</form>';
 document.body.appendChild(box);document.addEventListener("keydown",onKey,true);
 var f=box.querySelector("form"),err=box.querySelector("[data-err]"),fn=f.querySelector("[name=name]"),fp=f.querySelector("[name=phone]"),fw=f.querySelector("[name=website]"),fc=f.querySelector("[name=cc]");
 ccTouched=false;fc.addEventListener("change",function(){ccTouched=true});preselectCountry(fc);
 box.addEventListener("click",function(e){if(e.target===box||e.target.closest("[data-x]")){close();return}
  var c=e.target.closest("[data-q]");if(!c)return;var k=c.getAttribute("data-q"),v=c.getAttribute("data-v"),was=ans.look;
  if(ans[k]===v)delete ans[k];else ans[k]=v;
  // A rent budget and a purchase budget are different scales, so switching between them clears it
  if(k==="look"&&(was==="Rent")!==(ans.look==="Rent"))delete ans.budget;
  questions();try{box.querySelector('[data-q="'+k+'"][data-v="'+(ans[k]||v).replace(/"/g,"")+'"]').focus({preventScroll:true})}catch(x){}});
 f.addEventListener("input",function(){err.textContent=""});
 f.addEventListener("submit",function(e){e.preventDefault();
  if(who){openWa();return}
  var name=fn.value.trim(),iso=fc.value,dial=(CC[ccIndex(iso)]||CC[0])[1],phone=fullPhone(fp.value.trim(),dial),d=phone.replace(/\D/g,""),local=latin(fp.value).replace(/\D/g,"");
  if(name.length<2){err.textContent=L.en;fn.focus();return}
  // The same check as every other form (lib/phone.ts): a mobile number that fits the country
  var chk=window.FanoPhone&&window.FanoPhone.check(fp.value,iso);
  if(chk){if(!chk.ok){err.textContent=L.ep;fp.focus();return}phone=chk.e164;if(chk.country&&ccIndex(chk.country)>=0)iso=chk.country}
  else if(local.length<5||d.length<8||d.length>15||/^(\d)\1+$/.test(local)){err.textContent=L.ep;fp.focus();return}
  who={name:name.slice(0,80),phone:phone.slice(0,20),cc:iso,website:fw.value,page:(location.pathname+location.search).slice(0,300),title:(document.title||"").slice(0,160)};
  step2()});
 setTimeout(function(){try{fn.focus({preventScroll:true})}catch(e){}},30)}
function gate(e){
 if(e.defaultPrevented||e.button>1)return;
 var a=e.target&&e.target.closest&&e.target.closest("a");if(!a||(box&&box.contains(a)))return;
 if(!WA.test(a.href||"")&&!a.hasAttribute("data-wa"))return;
 if(store(DONE)==="1")return;
 e.preventDefault();if(!box)show(a)}
document.addEventListener("click",gate,true);
document.addEventListener("auxclick",gate,true);
})();`;

/** The script itself, for an inline <script> in the React pages. The phone check for every form
 * on the page (lib/phone.ts) comes with it, so each page that has the box also gets that check. */
export function whatsAppGateJs(): string {
  return phoneGuardJs() + "\n" + GATE_JS;
}

/** The script as a tag, for the static /lp pages */
export function whatsAppGateTag(): string {
  return `<script>${whatsAppGateJs()}</script>\n`;
}
