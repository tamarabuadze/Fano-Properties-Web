// Phone numbers on every website and landing-page form must be a real mobile number in full
// international format (+<country code><number>), so the team can call and WhatsApp every lead.
//
// One rule table and one check are used everywhere:
//   - the server routes and the inquiry action, which refuse a number that fails (checkPhone)
//   - the browser, through phoneGuardJs(): a country-code picker beside every phone field and a
//     check that stops the form being sent until the number is right
//
// Each country lists its dial code and the shape of a mobile number without the country code or
// the leading 0 (the "national number"). A number that does not fit is refused: one digit too many
// or too few, a missing country code on a foreign number, or the country code typed twice.

/** [ISO country, dial code, English name, mobile national number as a regular expression] */
export const PHONE_COUNTRIES: [string, string, string, string][] = [
  ["AE", "971", "United Arab Emirates", "5\\d{8}"],
  ["SA", "966", "Saudi Arabia", "5\\d{8}"],
  ["QA", "974", "Qatar", "[3567]\\d{7}"],
  ["KW", "965", "Kuwait", "[4569]\\d{7}"],
  ["BH", "973", "Bahrain", "[36]\\d{7}"],
  ["OM", "968", "Oman", "[79]\\d{7}"],
  ["IQ", "964", "Iraq", "7\\d{9}"],
  ["JO", "962", "Jordan", "7[789]\\d{7}"],
  ["LB", "961", "Lebanon", "3\\d{6}|7[01689]\\d{6}|81\\d{6}"],
  ["SY", "963", "Syria", "9\\d{8}"],
  ["EG", "20", "Egypt", "1[0125]\\d{8}"],
  ["PS", "970", "Palestine", "5[69]\\d{7}"],
  ["YE", "967", "Yemen", "7\\d{8}"],
  ["MA", "212", "Morocco", "[67]\\d{8}"],
  ["DZ", "213", "Algeria", "[567]\\d{8}"],
  ["TN", "216", "Tunisia", "[2459]\\d{7}"],
  ["LY", "218", "Libya", "9\\d{8}"],
  ["SD", "249", "Sudan", "[19]\\d{8}"],
  ["TR", "90", "Türkiye", "5\\d{9}"],
  ["IR", "98", "Iran", "9\\d{9}"],
  ["PK", "92", "Pakistan", "3\\d{9}"],
  ["IN", "91", "India", "[6-9]\\d{9}"],
  ["BD", "880", "Bangladesh", "1[3-9]\\d{8}"],
  ["LK", "94", "Sri Lanka", "7\\d{8}"],
  ["NP", "977", "Nepal", "9[78]\\d{8}"],
  ["AF", "93", "Afghanistan", "7\\d{8}"],
  ["PH", "63", "Philippines", "9\\d{9}"],
  ["ID", "62", "Indonesia", "8\\d{8,11}"],
  ["MY", "60", "Malaysia", "1\\d{8,9}"],
  ["SG", "65", "Singapore", "[89]\\d{7}"],
  ["CN", "86", "China", "1\\d{10}"],
  ["HK", "852", "Hong Kong", "[4-9]\\d{7}"],
  ["JP", "81", "Japan", "[789]0\\d{8}"],
  ["KR", "82", "South Korea", "1\\d{8,9}"],
  ["KZ", "7", "Kazakhstan", "7\\d{9}"],
  ["RU", "7", "Russia", "9\\d{9}"],
  ["UZ", "998", "Uzbekistan", "\\d{9}"],
  ["AZ", "994", "Azerbaijan", "[1-9]\\d{8}"],
  ["GE", "995", "Georgia", "5\\d{8}"],
  ["UA", "380", "Ukraine", "[3-9]\\d{8}"],
  ["GB", "44", "United Kingdom", "7\\d{9}"],
  ["IE", "353", "Ireland", "8[35-9]\\d{7}"],
  ["DE", "49", "Germany", "1[5-7]\\d{8,9}"],
  ["FR", "33", "France", "[67]\\d{8}"],
  ["IT", "39", "Italy", "3\\d{8,9}"],
  ["ES", "34", "Spain", "[67]\\d{8}"],
  ["PT", "351", "Portugal", "9\\d{8}"],
  ["NL", "31", "Netherlands", "6\\d{8}"],
  ["BE", "32", "Belgium", "4\\d{8}"],
  ["CH", "41", "Switzerland", "7[5-9]\\d{7}"],
  ["AT", "43", "Austria", "6\\d{8,12}"],
  ["SE", "46", "Sweden", "7\\d{8}"],
  ["NO", "47", "Norway", "[49]\\d{7}"],
  ["DK", "45", "Denmark", "[2-9]\\d{7}"],
  ["PL", "48", "Poland", "[4-8]\\d{8}"],
  ["GR", "30", "Greece", "69\\d{8}"],
  ["US", "1", "United States", "[2-9]\\d{2}[2-9]\\d{6}"],
  ["CA", "1", "Canada", "[2-9]\\d{2}[2-9]\\d{6}"],
  ["AU", "61", "Australia", "4\\d{8}"],
  ["NZ", "64", "New Zealand", "2\\d{7,9}"],
  ["BR", "55", "Brazil", "[1-9]{2}9\\d{8}"],
  ["NG", "234", "Nigeria", "[789][01]\\d{8}"],
  ["KE", "254", "Kenya", "[17]\\d{8}"],
  ["ZA", "27", "South Africa", "[6-8]\\d{8}"],
  ["ET", "251", "Ethiopia", "[79]\\d{8}"],
  ["GH", "233", "Ghana", "[25]\\d{8}"],
];

export type PhoneCheck =
  | { ok: true; e164: string; country: string }
  | { ok: false; reason: "empty" | "country" | "length" };

/**
 * Checks a typed number. `iso` is the country picked beside the field, used when the number has no
 * +/00 prefix. Accepts Arabic-Indic digits, spaces, dashes, brackets, a leading 0, and the country
 * code typed without + (e.g. 971501234567 with UAE picked).
 *
 * Written without inner named functions, closures or newer syntax because the browser copy is
 * this function's own source text (see phoneGuardJs), so the site and the server can never disagree.
 */
export function checkPhoneWith(list: [string, string, string, string][], raw: string, iso: string): PhoneCheck {
  let s = String(raw || "")
    .replace(/[٠-٩]/g, function (d) { return String(d.charCodeAt(0) - 0x660); })
    .replace(/[۰-۹]/g, function (d) { return String(d.charCodeAt(0) - 0x6f0); })
    .replace(/[\s().\-‎‏‪-‮]/g, "");
  if (!s) return { ok: false, reason: "empty" };
  let intl = false;
  if (s.charAt(0) === "+") { intl = true; s = s.slice(1); }
  else if (s.slice(0, 2) === "00") { intl = true; s = s.slice(2); }
  if (!/^\d+$/.test(s)) return { ok: false, reason: "length" };
  let i: number, c: [string, string, string, string], re: string, nsn: string, row: [string, string, string, string];
  if (intl) {
    // Find the country by its dial code; +7 and +1 are shared, so try every country on that code
    for (i = 0; i < list.length; i++) {
      c = list[i] as [string, string, string, string];
      if (s.indexOf(c[1]) !== 0) continue;
      nsn = s.slice(c[1].length).replace(/^0/, "");
      // The country code typed twice (+971971501234567)
      if (!new RegExp("^(?:" + c[3] + ")$").test(nsn) && nsn.indexOf(c[1]) === 0) nsn = nsn.slice(c[1].length).replace(/^0/, "");
      if (new RegExp("^(?:" + c[3] + ")$").test(nsn)) return { ok: true, e164: "+" + c[1] + nsn, country: c[0] };
    }
    for (i = 0; i < list.length; i++) if (s.indexOf((list[i] as [string, string, string, string])[1]) === 0) return { ok: false, reason: "length" };
    // A country we have no rule for: accept a full international number of normal length
    if (s.length >= 8 && s.length <= 15 && !/^(\d)\1+$/.test(s)) return { ok: true, e164: "+" + s, country: "" };
    return { ok: false, reason: "country" };
  }
  c = list[0] as [string, string, string, string];
  for (i = 0; i < list.length; i++) if ((list[i] as [string, string, string, string])[0] === iso) { c = list[i] as [string, string, string, string]; break; }
  re = s.replace(/^0+/, "");
  if (new RegExp("^(?:" + c[3] + ")$").test(re)) return { ok: true, e164: "+" + c[1] + re, country: c[0] };
  // Country code typed without +, sometimes twice (971971501234567)
  while (re.indexOf(c[1]) === 0) {
    re = re.slice(c[1].length).replace(/^0/, "");
    if (new RegExp("^(?:" + c[3] + ")$").test(re)) return { ok: true, e164: "+" + c[1] + re, country: c[0] };
  }
  // A full number from another country typed without + (923001234567 with UAE picked)
  for (i = 0; i < list.length; i++) {
    row = list[i] as [string, string, string, string];
    if (s.indexOf(row[1]) !== 0 || s.length < 10) continue;
    nsn = s.slice(row[1].length).replace(/^0/, "");
    if (new RegExp("^(?:" + row[3] + ")$").test(nsn)) return { ok: true, e164: "+" + row[1] + nsn, country: row[0] };
  }
  return { ok: false, reason: "length" };
}

export function checkPhone(raw: string, iso = "AE"): PhoneCheck {
  return checkPhoneWith(PHONE_COUNTRIES, raw, (iso || "AE").toUpperCase());
}

/** The visitor's country from Cloudflare, for numbers sent without a country code */
export function visitorCountry(req: { headers: { get(name: string): string | null } }): string {
  const c = req.headers.get("cf-ipcountry")?.toUpperCase();
  return c && c !== "XX" && PHONE_COUNTRIES.some((r) => r[0] === c) ? c : "AE";
}

export const PHONE_ERROR = {
  en: "Please enter a valid mobile number with the right country code.",
  ar: "يرجى إدخال رقم جوال صحيح مع رمز الدولة الصحيح.",
};

// In the browser: a country-code picker in front of every phone field in a form (except the
// admin pages and fields marked data-fano-phone="own"), the visitor's country picked for them, and
// a check on submit. A wrong number stops the form (nothing is sent) and shows a message under the
// field; a right one is rewritten to +<code><number> before the page's own code sends it. Typing a
// number that starts with + or 00 switches the picker to that country. window.FanoPhone.check is
// also used by the WhatsApp box (lib/whatsapp-gate.ts).
const GUARD_JS = String.raw`(function(){
if(window.FanoPhone)return;
var L=__LIST__,ERR=__ERR__,check=__CHECK__;
function isAr(){var h=document.documentElement;return (h.lang||"").toLowerCase().indexOf("ar")===0||h.dir==="rtl"}
function flag(iso){try{return iso.replace(/./g,function(ch){return String.fromCodePoint(ch.charCodeAt(0)+127397)})}catch(e){return ""}}
function cname(iso,en){try{var n=new Intl.DisplayNames([isAr()?"ar":"en"],{type:"region"}).of(iso);if(n&&n!==iso)return n}catch(e){}return en}
function known(iso){for(var i=0;i<L.length;i++)if(L[i][0]===iso)return true;return false}
var guess="AE";try{var r=((navigator.language||"").split("-")[1]||"").toUpperCase();if(known(r))guess=r}catch(e){}
var sels=[],asked=0;
function askCountry(){if(asked)return;asked=1;try{fetch("/api/wa-lead",{method:"GET"}).then(function(x){return x.json()}).then(function(j){var iso=j&&j.country;if(!iso||!known(iso))return;guess=iso;sels.forEach(function(s){if(!s.__touched)s.value=iso})}).catch(function(){})}catch(e){}}
// If the check itself ever fails, the form is let through: the server checks every number again
function api(raw,iso){try{return check(L,raw,iso||guess)}catch(e){try{console.error("FanoPhone",e)}catch(x){}return {ok:true,e164:raw,country:""}}}
window.FanoPhone={check:api,list:L,error:function(){return ERR[isAr()?"ar":"en"]}};
function setVal(inp,v){try{var d=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,"value");d.set.call(inp,v)}catch(e){inp.value=v}
 try{inp.dispatchEvent(new Event("input",{bubbles:true}));inp.dispatchEvent(new Event("change",{bubbles:true}))}catch(e){}}
function msg(inp){var p=inp.__fanoErr;if(!p){p=document.createElement("p");p.setAttribute("role","alert");p.style.cssText="margin:4px 0 0;font-size:13px;color:#B3261E;text-align:start";
 var w=inp.__fanoWrap||inp;w.parentNode.insertBefore(p,w.nextSibling);inp.__fanoErr=p}return p}
function skip(inp){return inp.__fano||inp.getAttribute("data-fano-phone")==="own"||!inp.form||/^\/admin/.test(location.pathname)}
// On the website's React pages the picker must wait until React has taken over the field
// (hydration): changing the page before that makes React throw the whole page away and draw it
// again, which shows as a flash and resets the forms. A field React has taken over carries a
// __reactFiber key; the plain HTML landing pages have no React and are enhanced at once.
var REACT=!!document.querySelector('script[src*="/_next/"]');
function owned(inp){if(!REACT)return true;var ks=Object.keys(inp);for(var i=0;i<ks.length;i++)if(ks[i].indexOf("__reactFiber")===0)return true;return false}
function later(inp,n){setTimeout(function(){if(!inp.__fano&&inp.isConnected)enhance(inp,n)},250)}
function enhance(inp,n){if(skip(inp))return;if(!owned(inp)){if((n||0)<40)later(inp,(n||0)+1);return}inp.__fano=1;
 var sel=document.createElement("select");sel.setAttribute("aria-label",isAr()?"رمز الدولة":"Country code");
 var cs=getComputedStyle(inp);
 sel.className=inp.className;sel.style.cssText="flex:0 0 auto;width:112px;min-width:0;padding-left:6px;padding-right:4px;margin:0";
 var h="";L.forEach(function(c){h+='<option value="'+c[0]+'">'+flag(c[0])+" +"+c[1]+" "+String(cname(c[0],c[2])).replace(/[<&]/g,"")+"</option>"});sel.innerHTML=h;sel.value=guess;
 var wrap=document.createElement("div");wrap.dir="ltr";wrap.style.cssText="display:flex;gap:6px;align-items:stretch;width:100%";
 inp.parentNode.insertBefore(wrap,inp);wrap.appendChild(sel);wrap.appendChild(inp);inp.style.flex="1 1 auto";inp.style.minWidth="0";
 if(cs.display==="block"||cs.width)inp.style.width="auto";
 if(inp.placeholder&&/\+\d/.test(inp.placeholder))inp.placeholder=isAr()?"رقم الجوال":"Mobile number";
 inp.__fanoWrap=wrap;inp.__fanoSel=sel;sels.push(sel);
 sel.addEventListener("change",function(){sel.__touched=1;if(inp.__fanoErr)inp.__fanoErr.textContent=""});
 inp.addEventListener("input",function(){if(inp.__fanoErr)inp.__fanoErr.textContent="";
  var v=inp.value.replace(/[\s()\-]/g,"");if(/^(\+|00)\d{4,}/.test(v)){var c=api(v,sel.value);if(c.ok&&c.country&&c.country!==sel.value){sel.value=c.country;sel.__touched=1}}});
 inp.addEventListener("blur",function(){var c=api(inp.value,sel.value);if(c.ok&&inp.value!==c.e164)setVal(inp,c.e164)});
 askCountry()}
function scan(root){var l=(root||document).querySelectorAll?(root||document).querySelectorAll('input[type="tel"]'):[];for(var i=0;i<l.length;i++)enhance(l[i])}
function onSubmit(e){var f=e.target;if(!f||!f.querySelectorAll)return;scan(f);
 var l=f.querySelectorAll('input[type="tel"]'),bad=null;
 for(var i=0;i<l.length;i++){var inp=l[i];if(!inp.__fano)continue;
  if(!inp.value.trim()&&!inp.required)continue;
  var c=api(inp.value,inp.__fanoSel&&inp.__fanoSel.value);
  if(c.ok){if(inp.value!==c.e164)setVal(inp,c.e164);if(inp.__fanoErr)inp.__fanoErr.textContent=""}
  else{msg(inp).textContent=ERR[isAr()?"ar":"en"];if(!bad)bad=inp}}
 if(bad){e.preventDefault();e.stopImmediatePropagation();try{bad.focus()}catch(x){}}}
document.addEventListener("submit",onSubmit,true);
function start(){scan(document);try{new MutationObserver(function(m){for(var i=0;i<m.length;i++)for(var j=0;j<m[i].addedNodes.length;j++){var n=m[i].addedNodes[j];if(n.nodeType===1){if(n.matches&&n.matches('input[type="tel"]'))enhance(n);else scan(n)}}}).observe(document.documentElement,{childList:true,subtree:true})}catch(e){}}
function go(){if(REACT)setTimeout(start,0);else start()}
if(REACT){if(document.readyState==="complete")go();else window.addEventListener("load",go)}
else if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",go);else go();
})();`;

/** The phone check for the browser, as plain JavaScript (included with the WhatsApp box script) */
export function phoneGuardJs(): string {
  return GUARD_JS.replace("__LIST__", JSON.stringify(PHONE_COUNTRIES))
    .replace("__ERR__", JSON.stringify(PHONE_ERROR))
    .replace("__CHECK__", () => "(" + checkPhoneWith.toString() + ")");
}
