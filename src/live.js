/* ---------- V5 live data: Meta Creator Discovery (inlined into public/index.html by scripts/build.mjs) ---------- */
IC.heart='<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" fill="currentColor" stroke="none"/>';
const LIVE={on:false,configured:false,page:null,pages:[],res:null,key:"",busy:0,err:null};
window.LIVEPIC=window.LIVEPIC||{};
/* avatar for creators with no usable photo (Meta's test accounts have none) */
const lvAvatar=u=>{const ch=(u||"?").replace(/[^a-z0-9]/gi,"").charAt(0).toUpperCase()||"?",hues=[262,214,330,190,24,150],h=hues[[...(u||"")].reduce((a,c)=>a+c.charCodeAt(0),0)%hues.length];
 return"data:image/svg+xml;utf8,"+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(${h},55%,92%)"/><stop offset="1" stop-color="hsl(${h},45%,80%)"/></linearGradient></defs><rect width="400" height="500" fill="url(#g)"/><text x="200" y="250" dy=".35em" text-anchor="middle" font-family="Geist,Helvetica,Arial,sans-serif" font-size="150" font-weight="500" fill="hsl(${h},35%,38%)">${ch}</text></svg>`)};
addEventListener("error",e=>{const t=e.target;if(t&&t.tagName==="IMG"&&!t.dataset.fb){t.dataset.fb=1;const k=Object.keys(LIVEPIC).find(x=>LIVEPIC[x]===t.getAttribute("src"));if(k){LIVEPIC[k]=lvAvatar(C[k]&&C[k].h)}t.src=lvAvatar(k?C[k]&&C[k].h:"")}},true);
const LV_INTEREST={"Beauty":["BEAUTY"],"Fashion":["FASHION"],"Food & Drink":["FOOD_AND_DRINK"],"Health & Fitness":["FITNESS_AND_WORKOUTS"],"Travel":["TRAVEL_AND_LEISURE_ACTIVITIES"],"Weddings":["HOLIDAYS_AND_CELEBRATIONS"],"Tech & Gadgets":["SCIENCE_AND_TECH"],"Finance & Business":["BUSINESS_FINANCE_AND_ECONOMICS"],"Education":["EDUCATION_AND_LEARNING"],"Entertainment":["TV_AND_MOVIES","MUSIC_AND_AUDIO","PERFORMING_ARTS"],"Arts & Creativity":["VISUAL_ARTS_ARCHITECTURE_AND_CRAFTS"],"Automotive":["VEHICLES_AND_TRANSPORTATION"],"Sports":["SPORTS"],"Pets":["ANIMALS_AND_PETS"],"Lifestyle":["HOME_AND_GARDEN"],"Parenting & Family":["HOME_AND_GARDEN"]};
const LV_LANG={English:"en",Hindi:"hi",Bengali:"bn",Marathi:"mr",Telugu:"te",Tamil:"ta",Gujarati:"gu",Kannada:"kn",Malayalam:"ml",Odia:"or",Punjabi:"pa",Assamese:"as",Urdu:"ur",Nepali:"ne",Arabic:"ar",French:"fr",Spanish:"es"};
const LV_STATE={Mumbai:"IN-MH",Pune:"IN-MH",Nagpur:"IN-MH",Nashik:"IN-MH",Delhi:"IN-DL",Bengaluru:"IN-KA",Mysuru:"IN-KA",Mangaluru:"IN-KA",Hyderabad:"IN-TG",Chennai:"IN-TN",Coimbatore:"IN-TN",Madurai:"IN-TN",Kolkata:"IN-WB",Siliguri:"IN-WB",Ahmedabad:"IN-GJ",Surat:"IN-GJ",Vadodara:"IN-GJ",Jaipur:"IN-RJ",Udaipur:"IN-RJ",Jodhpur:"IN-RJ",Lucknow:"IN-UP",Noida:"IN-UP",Varanasi:"IN-UP",Agra:"IN-UP",Chandigarh:"IN-CH",Kochi:"IN-KL",Thiruvananthapuram:"IN-KL",Goa:"IN-GA",Gurugram:"IN-HR",Indore:"IN-MP",Bhopal:"IN-MP",Guwahati:"IN-AS",Bhubaneswar:"IN-OR",Dehradun:"IN-UT",Rishikesh:"IN-UT",Amritsar:"IN-PB",Ludhiana:"IN-PB",Patna:"IN-BR",Ranchi:"IN-JH",Raipur:"IN-CT",Visakhapatnam:"IN-AP",Shillong:"IN-ML"};
const LV_SIZE={Nano:[0,10000],Micro:[10000,100000],"Mid-tier":[100000,1000000],Macro:[250000,1000000],Mega:[1000000,null]};
const LV_COMP=["Lakmé","Maybelline","MAC","Nykaa Cosmetics","Swiss Beauty","Lakme","L'Oréal","Faces Canada","Insight Cosmetics","Renee"];
const LV_STOP=new Set("a an and the for with who in of on to my our me i we want need find show get creators creator influencers influencer people who do does that their them like under over above below than more less from india indian based".split(" "));
const lvKey=u=>"ig_"+u;

/* sx.f plus what the sentence asks for -> Meta's filters */
function lvParams(f,q){const I=parseQ(q),p={countries:"IN"},cats=new Set([...f.cats,...I.cats]),locs=new Set([...f.locs,...I.locs]),langs=new Set([...f.langs,...I.langs]),size=new Set([...f.size,...I.size]),ages=new Set([...f.ages,...I.ages]);
 const ints=new Set();cats.forEach(c=>(LV_INTEREST[c.split("›")[0]]||[]).forEach(x=>ints.add(x)));if(ints.size)p.interests=[...ints].slice(0,5).join(",");
 const st=[...new Set([...locs].map(c=>LV_STATE[c]).filter(Boolean))];if(st.length)p.states=st.join(",");
 const lg=[...langs].map(l=>LV_LANG[l]).filter(Boolean);if(lg.length)p.languages=lg.join(",");
 if(size.size){const r=[...size].map(s=>LV_SIZE[s]).filter(Boolean);if(r.length){p.min_followers=Math.min(...r.map(x=>x[0]));const mx=r.map(x=>x[1]);if(!mx.includes(null))p.max_followers=Math.max(...mx)}}
 const g=f.gender||I.gender;if(/^wom|^fem/i.test(g))p.gender="female";else if(/^men|^male/i.test(g))p.gender="male";
 const ag=f.aGender||I.aGender;if(/wom|fem/i.test(ag))p.audience_gender="female";else if(/men|male/i.test(ag))p.audience_gender="male";
 const a=[...ages].find(x=>/18|25|35|45/.test(x));if(a)p.audience_age=a.replace(/[–-]/,"_to_");
 const sim=f.similar||I.similar;if(sim&&C[sim])p.similar=C[sim].h;
 const hd=(q||"").trim().match(/^@[\w.]{1,30}$/);if(hd&&!p.similar){p.query=hd[0];p.limit=48;return p}
 if(!p.similar){const known=[...locs,...langs].map(x=>x.toLowerCase());const words=(q||"").toLowerCase().replace(/[^\p{L}\p{N}@._ ]/gu," ").split(/\s+/).filter(w=>w.length>2&&!LV_STOP.has(w)&&!known.includes(w)&&!/^\d/.test(w)&&!/^(nano|micro|macro|mega|mid|tier|women|men|female|male|audience|hindi|english)$/.test(w));
  if(words.length&&!ints.size)p.query=words.slice(0,3).join(" ");}
 if(!p.query&&!p.similar)p.rec="most_relevant_for_me";
 p.limit=48;return p}

async function lvFetch(url,opt){const r=await fetch(url,{credentials:"same-origin",...opt});const j=await r.json().catch(()=>({}));if(!r.ok){const e=new Error(j.message||"Request failed");e.code=j.error;e.status=r.status;throw e}return j}

/* one Meta creator -> the shape the prototype's cards, profile and compare read */
function lvAdopt(m,i){const k=lvKey(m.username),old=C[k]||{};LIVEPIC[k]=m.pic||LIVEPIC[k]||lvAvatar(m.username);
 let er=m.interaction;if(er!=null){er=er<=1?er*100:er;er=Math.round(er*10)/10}
 const v=m.medianViews||old.v||null,costN=v?Math.max(1000,Math.round(v*.85/500)*500):null;
 const why=[];if((m.badges||[]).includes("Partnership ads"))why.push("Has run partnership ads before");if((m.badges||[]).includes("Branded content"))why.push("Experienced with branded content");if((m.badges||[]).includes("Strong hooks"))why.push("Viewers watch past the first 3 seconds");if((m.badges||[]).includes("Engaging reels"))why.push("Reels get more likes, comments and shares per view than similar creators");if((m.badges||[]).includes("Responsive"))why.push("Usually replies within 48 hours");if(!why.length)why.push(m.source==="business_discovery"?(m.avgEngagement!=null?`Averages ${fmt(m.avgEngagement)} likes and comments per post`:"Public Instagram professional account"):"Recommended by Meta for your brand's partnership ads");if(m.source==="business_discovery"){if(m.medianViews)why.push(`Recent Reels get about ${fmt(m.medianViews)} views each`);if(m.perWeek)why.push(`Posts about ${m.perWeek} times a week`);else if(m.posts)why.push(`${fmt(m.posts)} posts on Instagram`)}
 const partners=m.partners&&m.partners.length?m.partners:(old.brands||[]);const comp=partners.find(b=>LV_COMP.some(x=>b.toLowerCase().includes(x.toLowerCase())));
 const c=Object.assign(old,{live:true,name:m.name||(old.live&&old.name)||m.username,h:m.username,city:m.country==="IN"?"India":(m.country||""),source:m.source||"creator_marketplace",cat:m.category||"Creator",
  cx:["Live›"+(m.category||"Creator")],tn:[],fm:[],ql:"",langs:[],gender:m.gender==="female"?"Women":m.gender==="male"?"Men":"",ages:[],acities:[],women:null,
  f:m.followers??old.f??0,v,er:er??old.er??null,fit:m.source==="business_discovery"?0:(old.fit||Math.max(70,96-i)),why,brands:partners,comp:comp?[comp,null]:null,costN,cost:costN?inrS(costN):"—",
  cpv:v&&costN?costN/v:null,reach:v?v*.7:null,cpr:v&&costN?costN/(v*.7):null,meta:m,badges:m.badges||[],email:m.email,verified:m.verified,pop:0});
 C[k]=c;return k}

function lvProfile(k){const c=C[k],m=c.meta||{},A=m.audience||{};
 const cities=(A.cities||[]).slice(0,4).map(r=>[r.key.split(",")[0],r.pct]);
 const ord=["13-17","18-24","25-34","35-44","45-54","55-64","65+"],ageRows=(A.ages||[]).map(r=>[r.key.replace("-","–"),r.pct]).sort((a,b)=>ord.indexOf(a[0].replace("–","-"))-ord.indexOf(b[0].replace("–","-"))).slice(0,5);
 const fem=(A.genders||[]).find(r=>/^f/i.test(r.key));
 const withViews=(m.media||[]).filter(x=>x.views>0),pool=withViews.length?withViews:(m.media||[]).filter(x=>x.thumb);
 const reels=pool.slice(0,3).map(x=>({t:(x.caption||"").split("\n")[0].slice(0,42)||"Post",v:x.views>0?x.views:x.likes,like:!(x.views>0),thumb:x.thumb,url:x.permalink}));
 const watch=[];if(c.comp)watch.push(`Worked with ${c.comp[0]} in the last 12 months`);if(c.er!=null&&c.er<4.5)watch.push(`${(m.source==="business_discovery"?"Engagement":"Interaction")} rate is below 4.5%`);if(!c.email)watch.push("No public contact email");if(!m.medianViews)watch.push("No recent Reel views to estimate cost from");if(m.lastDays!=null&&m.lastDays>21)watch.push(`Last posted ${m.lastDays} days ago`);if(!watch.length)watch.push("Rates are estimated from views until she shares her rate card");
 const bd=m.source==="business_discovery";
 return{c,live:true,reelsLabel:withViews.length?"Recent Reels":"Recent posts",erLabel:bd?"Engagement rate":null,brandLabel:bd?"brands in #ad / #collab posts":null,
  stat4:bd?[m.perWeek!=null?m.perWeek+"×":"–","Posts a week",m.lastDays!=null?(m.lastDays===0?"Posted today":`Last post ${m.lastDays}d ago`):"No recent posts"]:null,bio:m.bio||"",hook:m.hook!=null?Math.round((m.hook<=1?m.hook*100:m.hook)):null,cats:[c.cat],main:c.cat,tier:tierOf(c),real:null,post:0,last:0,cities,ageRows,women:fem?fem.pct:null,costN:c.costN||0,brands:c.brands,collabs:c.brands.length,watch,reels,langs:[],matched:[c.cat,c.city].filter(Boolean)}}

/* wrap the prototype's functions: sample data stays the fallback whenever no brand is connected */
const _lvResults=results;
results=function(f,sort="best",q=""){if(!LIVE.on)return _lvResults(f,sort,q);
 const I=parseQ(q),tags=intentTags(I),R=LIVE.res&&LIVE.key===lvSig(f,q)?LIVE.res:{list:[]},list=R.list.slice(),sc={},why={};
 list.forEach((k,i)=>{sc[k]=C[k].fit;why[k]=C[k].why[0]||C[k].cat});
 if(sort==="views")list.sort((a,b)=>(C[b].v||0)-(C[a].v||0));else if(sort==="er")list.sort((a,b)=>(C[b].er||0)-(C[a].er||0));else if(sort==="cpv")list.sort((a,b)=>(C[a].cpv||1e9)-(C[b].cpv||1e9));
 return{list,sc,why,kw:false,kwMiss:false,tags}};
const _lvCount=countOf;
countOf=function(f,q=""){if(!LIVE.on)return _lvCount(f,q);return LIVE.res&&LIVE.key===lvSig(f,q)?LIVE.res.list.length:0};
const lvSig=(f,q)=>JSON.stringify(lvParams(f,q));
const _lvApply=sxApply;
sxApply=function(o={}){if(!LIVE.on)return _lvApply(o);const sig=lvSig(sx.f,sx.q);
 if(LIVE.key!==sig){const run=++LIVE.busy;sxSetBusy(true);sxEl("sxSum").classList.add("dim");
  lvFetch("/api/creators/search?"+new URLSearchParams(lvParams(sx.f,sx.q))).then(j=>{if(run!==LIVE.busy)return;LIVE.err=null;LIVE.key=sig;LIVE.res={list:j.data.map(lvAdopt),after:j.after,sent:j.sent,pending:!!j.pending,message:j.message,source:j.source}})
   .catch(e=>{if(run!==LIVE.busy)return;LIVE.err=e;LIVE.key=sig;LIVE.res={list:[]};if(e.status===401){lvSet(null)}})
   .finally(()=>{if(run!==LIVE.busy)return;sxSetBusy(false);_lvApply({...o,first:true});lvNote()});return}
 _lvApply(o);lvNote()};
const lvTidy=()=>$$("#sxGrid .cbot .loc").forEach(x=>{if(!x.textContent.trim())x.remove()});
function lvNote(){if(!LIVE.on||sx.mode!=="results")return;lvTidy();const kw=sxEl("sxKw"),n=LIVE.res?LIVE.res.list.length:0;kw.hidden=false;
 if(LIVE.res&&LIVE.res.pending&&!LIVE.err){kw.innerHTML=`${ic("info",14)}<span>Waiting on Meta's App Review for creator search. Handle lookups show real data now.</span>`;
  sxEl("sxGrid").className="";sxEl("sxGrid").innerHTML=`<div class="sxnone lvpend"><span class="orbw lg" aria-hidden="true"><span class="orb"></span></span><h3>Real creator search is waiting on Meta</h3><p>${esc(LIVE.res.message)}</p>
   <form class="lvlook" id="lvLook"><span>@</span><input id="lvLookIn" placeholder="creator handle" autocomplete="off" aria-label="Creator handle"><button class="btn pri sm">Look up</button></form></div>`;
  const mn=sxEl("sxMoreN");if(mn)mn.textContent="";$("#lvLook").onsubmit=e=>{e.preventDefault();const v=$("#lvLookIn").value.trim().replace(/^@/,"");if(v)goSearch("@"+v)};return}
 const foot=document.querySelector("#vSearch > .note");if(foot)foot.textContent=`Live data from Meta for @${LIVE.page.ig.username}. Costs are estimates until creators share rate cards.`;
 if(LIVE.res&&LIVE.res.source==="business_discovery"&&!LIVE.err){$$("#sxGrid .ccard .fp, #sxGrid .tr .fb").forEach(x=>x.remove());const mn2=sxEl("sxMoreN");if(mn2)mn2.textContent="";const mw=sxEl("sxMoreW");if(mw)mw.hidden=true;kw.innerHTML=n?`${ic("check",14)}<span>Real public data from Instagram for @${esc(C[LIVE.res.list[0]].h)}. Audience details unlock with App Review.</span>`:`${ic("info",14)}<span>No Business or Creator account with that handle.</span>`;
  if(!n){const hd=(sx.q||"").trim();sxEl("sxGrid").className="";sxEl("sxGrid").innerHTML=`<div class="sxnone lvpend"><h3>No creator account called ${esc(hd)}</h3><p>Only Instagram Business and Creator accounts can be looked up. Check the spelling, or try another handle.</p>
   <form class="lvlook" id="lvLook"><span>@</span><input id="lvLookIn" placeholder="creator handle" autocomplete="off" aria-label="Creator handle"><button class="btn pri sm">Look up</button></form></div>`;$("#lvLook").onsubmit=e=>{e.preventDefault();const v=$("#lvLookIn").value.trim().replace(/^@/,"");if(v)goSearch("@"+v)}}return}
 kw.innerHTML=LIVE.err?`${ic("info",14)}<span>${esc(LIVE.err.message)}</span>`:(LIVE.res&&LIVE.res.list.some(k=>/^mocked_/.test(C[k].h))?`${ic("info",14)}<span>These are Meta's test creators. Real creators appear once App Review grants Advanced Access for creator discovery.</span>`:`${ic("check",14)}<span>Live from Meta's creator marketplace for @${esc(LIVE.page.ig.username)}. Tone, format, quality and CPV filters don't apply to live results yet.</span>`);
 const mn=sxEl("sxMoreN");if(mn&&!LIVE.err)mn.textContent=n?`${n} live creators`:"";
 if(LIVE.err&&!n){sxEl("sxGrid").className="";sxEl("sxGrid").innerHTML=`<div class="sxnone"><h3>${LIVE.err.code==="not_eligible"?"Live search isn't available for this account yet":"Couldn't load live creators"}</h3><p>${esc(LIVE.err.message)}</p><div class="sxfix"><button class="chip" id="lvRetry">${ic("replay",13)}Try again</button></div></div>`;$("#lvRetry").onclick=()=>{LIVE.key="";sxApply()}}}

const _lvProf=prof;prof=function(k){return C[k]&&C[k].live?lvProfile(k):_lvProf(k)};
async function lvDetail(k){const c=C[k];if(!c||!c.live||c.detailed)return;try{const m=await lvFetch("/api/creators/profile?username="+encodeURIComponent(c.h));c.detailed=true;lvAdopt({...m},Math.max(0,96-c.fit))}catch(e){toast(e.message,"info")}}
const _lvOpen=openCreator;openCreator=async function(k,list){if(C[k]&&C[k].live&&!C[k].detailed){toast("Loading live profile…","eye");await lvDetail(k)}_lvOpen(k,list)};
const _lvCpRender=cpRender;cpRender=function(first){_lvCpRender(first);const k=cpList[cpI];
 if(C[k]&&C[k].source==="business_discovery"){$$("#cpBody .cpph .fp").forEach(x=>x.remove());const mh=$("#cpBody .cpmh");if(mh)mh.innerHTML=`<span class="cpai"><span class="orbw" aria-hidden="true"><span class="orb"></span></span></span><span>Brand fit scoring unlocks with App Review. Showing real public Instagram data.</span>`}
 if(C[k]&&C[k].live){const b=$("#cpBody [data-a=ig]");if(b)b.onclick=()=>window.open("https://www.instagram.com/"+C[k].h+"/","_blank","noopener");
  $$("#cpBody .cpr").forEach((el,i)=>{const r=prof(k).reels[i];if(r&&r.url){el.style.cursor="pointer";el.onclick=()=>window.open(r.url,"_blank","noopener")}})}
 const n=cpList.indexOf(k);if(C[cpList[n+1]]&&C[cpList[n+1]].live)lvDetail(cpList[n+1])};
const _lvOpenCmp=openCmp;openCmp=async function(list){const ks=list||cmp;const need=ks.filter(k=>C[k]&&C[k].live&&!C[k].detailed);if(need.length){toast("Loading live data for compare…","eye");await Promise.all(need.map(lvDetail))}_lvOpenCmp(list)};
const _lvGo=goSearch;goSearch=function(q,preset,keepF){if(LIVE.on){const qq=(q||"").trim();if(!preset&&!keepF&&isSugg(qq))preset=qFilters(qq);return goSearch0(q,preset,keepF)}return _lvGo(q,preset,keepF)};

/* connect / disconnect */
function lvSet(me){LIVE.configured=!!(me&&me.configured);LIVE.on=!!(me&&me.connected);LIVE.page=me&&me.page;LIVE.pages=(me&&me.pages)||[];LIVE.key="";LIVE.res=null;lvBadge();
 if(LIVE.on){$("#bName").textContent=LIVE.page.ig.name||("@"+LIVE.page.ig.username)}}
function lvBadge(){let b=$("#lvB");if(!b){b=document.createElement("button");b.id="lvB";$("#notB").before(b)}
 if(LIVE.on){b.className="lvb on";b.innerHTML=`<i></i>Live · @${esc(LIVE.page.ig.username)}`;b.title="Live creator data from Meta";b.onclick=e=>{e.stopPropagation();lvMenu(b)}}
 else if(LIVE.configured){b.className="btn pri sm lvb";b.innerHTML=`${ic("send",14)}Connect Instagram`;b.title="Use live creator data from Meta";b.onclick=()=>{location.href="/api/auth/login"}}
 else{b.className="lvb off";b.innerHTML="Sample data";b.title="Add META_APP_ID, META_APP_SECRET and SESSION_SECRET in Vercel to turn on live data";b.onclick=()=>toast("Live data turns on once the Meta app keys are added in Vercel","info")}}
function lvMenu(btn){sxOpen(btn,`<h3>Live data <span class="mut">from Meta</span></h3><div class="pkl">${LIVE.pages.map(p=>`<button class="pko" data-pg="${p.index}" aria-pressed="${p.ig.username===LIVE.page.ig.username}"><span><b>@${esc(p.ig.username)}</b><small>${esc(p.name)}</small></span></button>`).join("")}
 <button class="pko row new" id="lvRe">${ic("replay",15)}Reconnect Instagram</button><button class="pko row" id="lvOut">${ic("x",15)}Disconnect, use sample data</button></div>`,300);
 sxp.querySelectorAll("[data-pg]").forEach(x=>x.onclick=async()=>{sxClose();lvSet(await lvFetch("/api/me",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action:"select",index:+x.dataset.pg})}));lvRefresh()});
 $("#lvRe").onclick=()=>{location.href="/api/auth/login"};
 $("#lvOut").onclick=async()=>{sxClose();lvSet(await lvFetch("/api/me",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action:"logout"})}));lvRefresh();toast("Disconnected. Showing sample data","x")}}
function lvRefresh(){cmp=cmp.filter(k=>!C[k]||!C[k].live||LIVE.on);cmpSync&&cmpSync();if(view==="search"&&sx.mode==="results")sxApply({first:true})}
(async()=>{const u=new URL(location.href),st=u.searchParams.get("connect");
 try{lvSet(await lvFetch("/api/me"))}catch{lvSet(null)}
 if(st){const why={no_instagram:"No Instagram professional account is linked to your Facebook Pages",state:"The login link expired. Please try again"}[u.searchParams.get("reason")]||u.searchParams.get("reason")||"";
  if(st==="ok"){closeIntro&&closeIntro();toast(`Connected @${LIVE.page?LIVE.page.ig.username:""}. Search now shows live creators`,"check")}else toast(st==="cancelled"?"Instagram connection cancelled":"Couldn't connect Instagram"+(why?": "+why:""),"info");
  history.replaceState(null,"",u.pathname)}})();
