/* Pip's room: the live pet, today (status, rings, timeline), the week chart,
   pets + look, hat shop with try-on, and settings. Talks to the Rust brain. */
const TAURI=window.__TAURI__||null;
const invoke=(cmd,args)=>TAURI?TAURI.core.invoke(cmd,args):Promise.resolve(fake(cmd,args));
const $=id=>document.getElementById(id);
const fillIcons=root=>(root||document).querySelectorAll('[data-ic]').forEach(e=>{if(!e.firstChild)e.innerHTML=ic(e.dataset.ic)});
fillIcons();
let S=null,tab='today',weekMetric='water',tryHat=undefined,tryPet=null;

/* ---------- small helpers ---------- */
const hm=secs=>{const m=Math.round(secs/60);return m<60?m+'m':Math.floor(m/60)+'h '+(m%60)+'m'};
const hhmm=([h,m])=>String(h).padStart(2,'0')+':'+String(m).padStart(2,'0');
const parseT=v=>v.split(':').map(Number);
const clockAt=ts=>new Date(ts*1000).toLocaleTimeString([],{hour:'numeric',minute:'2-digit'});
const big=(c,f)=>{const s=mk(c.width*f,c.height*f),x=s.getContext('2d');x.imageSmoothingEnabled=false;x.drawImage(c,0,0,s.width,s.height);return s.toDataURL()};
const save=patch=>invoke('save_settings',{patch}).then(refresh).catch(e=>toast('x','Could not save: '+e));
function toast(icon,t){let el=document.querySelector('.toast');if(!el){el=document.createElement('div');el.className='toast';document.body.appendChild(el)}
  el.innerHTML=ic(icon)+'<span></span>';el.lastChild.textContent=t;el.classList.add('show');clearTimeout(el._t);el._t=setTimeout(()=>el.classList.remove('show'),2200)}
/* numbers count up to their new value */
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
function countTo(el,to,fmt){fmt=fmt||(v=>Math.round(v));const from=+(el.dataset.v||0);el.dataset.v=to;if(from===to||calm){el.textContent=fmt(to);return}
  const t0=performance.now(),d=700;(function step(t){const k=Math.min(1,(t-t0)/d),e=1-Math.pow(1-k,3);el.textContent=fmt(from+(to-from)*e);if(k<1)requestAnimationFrame(step)})(t0)}

/* ---------- tabs, with a gliding highlight ---------- */
function showTab(t){
  if(!document.querySelector(`[data-panel="${t}"]`))t='today';tab=t;
  document.querySelectorAll('[data-panel]').forEach(p=>p.hidden=p.dataset.panel!==t);
  const b=document.querySelector(`#nav button[data-tab="${t}"]`);
  document.querySelectorAll('#nav button').forEach(x=>x.classList.toggle('on',x===b));
  if(b)$('glide').style.transform=`translateY(${b.offsetTop}px)`;
  $('main').scrollTop=0;placePet();
}
$('nav').addEventListener('click',e=>{const b=e.target.closest('button');if(b){showTab(b.dataset.tab);history.replaceState(null,'','#'+b.dataset.tab)}});

/* ---------- the live pet ---------- */
const REASON={
  happy:{c:'var(--green)',pill:'All good',head:()=>'Everything’s on track',sub:(n)=>{const left=S.settings.water_min-S.mins_since_water;return `${n} is happy. ${left>0?`Next water reminder in about ${left} min.`:''}`}},
  thirsty:{c:'var(--blue)',pill:'Thirsty',head:()=>'Time for some water',sub:n=>`${S.mins_since_water} min since your last glass. ${n} is waiting with you.`},
  tired:{c:'var(--orange)',pill:'Tired eyes',head:()=>'Give your eyes a break',sub:()=>`${S.screen_mins_since_break} min of screen time. Look at something far away for 20 seconds.`},
  bedtime:{c:'var(--indigo)',pill:'Bedtime',head:()=>'Time to wind down',sub:n=>`It’s ${new Date().toLocaleTimeString([],{hour:'numeric',minute:'2-digit'})}. ${n} is yawning.`},
  late:{c:'var(--pink)',pill:'Very late',head:()=>'Please get some sleep',sub:n=>`${n} won’t sleep until you do.`},
  doom:{c:'var(--purple)',pill:'Scrolling',head:()=>'Put the scroll down?',sub:()=>`${S.doom_mins} min of scrolling. Close it and earn a star.`},
  away:{c:'var(--faint)',pill:'Napping',head:()=>'See you soon',sub:n=>`${n} naps while you’re away.`},
  snoozed:{c:'var(--faint)',pill:'Snoozed',head:()=>'Reminders are snoozed',sub:()=>`Back on at ${clockAt(S.snooze_until)}.`}
};
const MOOD_OF={happy:'happy',thirsty:'thirsty',tired:'tired',bedtime:'tired',late:'sad',doom:'sad',away:'sleeping'};
let petKey='';
function placePet(){
  const sec=document.querySelector(`[data-panel="${tab}"]`),slot=sec&&sec.querySelector('[data-slot]');
  if(!slot||!S){$('petHome').appendChild(stage);return}
  slot.appendChild(stage);petKey='';drawPet();
}
function drawPet(){
  if(!S||!stage.parentNode.matches('[data-slot]'))return;
  const st=S.settings,tall=stage.parentNode.classList.contains('tall');
  const want={id:tryPet||st.character,style:st.style,ground:st.ground,size:tall?'l':'m',hat:tryHat!==undefined?tryHat:st.hat};
  const key=JSON.stringify(want);
  if(key!==petKey){petKey=key;cur=C[want.id]?want.id:'bee';Object.assign(PET,{style:want.style,ground:want.ground,size:want.size,hat:want.hat});cancelTrick();build();rx=-12;ry=-26;applyView()}
  const m=MOOD_OF[S.reason]||'happy';if(m!==mood||!bubble.textContent)setMood(m,false,pick(C[cur].lines[m]));
}
function markTrick(){}
const TRICKS_BY={billo:TRICKS,bee:BEE_TRICKS,flower:FLOWER_TRICKS};
async function trick(id){
  const set=PET.style==='pixel'||!TRICKS_BY[cur]?GENERIC_TRICKS:TRICKS_BY[cur];if(!set[id]||!ANIM||busy)return;
  const tk=++trickTok;busy=true;clearFx();stage.className='stage3d m-trick';
  try{await set[id].run(tk)}catch(e){return}
  if(tk!==trickTok)return;resetRig();ANIM.getAnimations().forEach(a=>a.cancel());busy=false;setMood(mood,false);
}
const danceId=()=>PET.style==='pixel'||!TRICKS_BY[cur]?'dance':cur==='bee'?'waggle':cur==='billo'?'zoomies':'bloom';
stage.addEventListener('click',()=>{if(busy)return;clearTimeout(loveTimer);setMood('love',true);loveTimer=setTimeout(()=>setMood(baseMood),2400)});
setInterval(()=>{if(!busy&&S&&S.reason==='happy'&&S.settings.tricks&&!document.hidden&&tryHat===undefined&&!tryPet){const ids=Object.keys(PET.style==='pixel'||!TRICKS_BY[cur]?GENERIC_TRICKS:TRICKS_BY[cur]).filter(t=>!['water','knock'].includes(t));trick(pick(ids))}},30000);

/* ---------- render ---------- */
function render(){
  const st=S.settings,c=C[st.character]||C.bee,t=S.today;
  $('meImg').src=big(pixelPet(st.character,'happy',st.hat),2);$('meName').textContent=c.name;
  countTo($('starCount'),S.stars);countTo($('starCount2'),S.stars);

  // header
  const hr=new Date().getHours();
  $('hello').textContent=hr<5?'Still up?':hr<12?'Good morning':hr<18?'Good afternoon':'Good evening';
  $('dateLine').textContent=new Date().toLocaleDateString([],{weekday:'long',day:'numeric',month:'long'});

  // hero
  const snoozed=S.snooze_until*1000>Date.now(),R=REASON[snoozed&&S.reason!=='away'?'snoozed':S.reason]||REASON.happy;
  document.querySelector('.hero').style.setProperty('--state',R.c);$('pill').style.setProperty('--state',R.c);
  $('pillText').textContent=R.pill;$('headline').textContent=R.head();$('subline').textContent=R.sub(c.name);
  $('unsnooze').hidden=!snoozed;

  // rings: water, eye breaks, stretches
  const RINGS=[{k:'Water',v:t.water,g:st.water_goal,c:'var(--blue)',r:52},{k:'Eye breaks',v:t.eye_breaks,g:6,c:'var(--green)',r:38},{k:'Stretches',v:t.stretches,g:4,c:'var(--orange)',r:24}];
  const svg=$('rings');
  if(!svg.firstChild)svg.innerHTML=RINGS.map(x=>{const C2=2*Math.PI*x.r;return `<circle class="track" cx="60" cy="60" r="${x.r}" stroke="${x.c}" stroke-width="11"/><circle class="arc" cx="60" cy="60" r="${x.r}" stroke="${x.c}" stroke-width="11" stroke-dasharray="${C2}" stroke-dashoffset="${C2}"/>`}).join('');
  requestAnimationFrame(()=>svg.querySelectorAll('.arc').forEach((a,i)=>{const x=RINGS[i],C2=2*Math.PI*x.r;a.style.strokeDashoffset=C2*(1-Math.min(1,x.v/x.g))}));
  const leg=$('legend');
  if(!leg.firstChild)leg.innerHTML=RINGS.map(x=>`<li style="--c:${x.c}"><i></i><b><span class="v"></span><span> / ${x.g}</span></b><small>${x.k}</small></li>`).join('');
  leg.querySelectorAll('li').forEach((li,i)=>{countTo(li.querySelector('.v'),RINGS[i].v);li.querySelector('b span:last-child').textContent=' / '+RINGS[i].g});

  // metrics
  countTo($('sScreen'),t.screen_secs,v=>hm(v));countTo($('sDoom'),t.doom_secs,v=>hm(v));
  const dm=t.doom_secs/60;$('doomBar').style.width=Math.min(100,dm/60*100)+'%';$('doomBar').parentNode.classList.toggle('over',dm>60);$('doomOf').textContent='· of 1 hour';
  let streak=t.water>=st.water_goal?1:0;for(const d of (S.history||[]).slice().reverse()){if(d.water>=st.water_goal)streak++;else break}
  countTo($('streak'),streak,v=>Math.round(v)+(Math.round(v)===1?' day':' days'));

  renderTimeline();renderWeek();renderPets();renderHats();renderForms();drawPet();
}

let tlKey='',tlSeen=0;
function renderTimeline(){
  const st=S.settings,ev=S.today.events||[],now=new Date();
  const key=ev.length+'|'+now.getHours()+':'+Math.floor(now.getMinutes()/5)+'|'+st.wake+'|'+st.bedtime;if(key===tlKey)return;tlKey=key;
  const seen=tlSeen;tlSeen=ev.length;
  const start=new Date(now);start.setHours(Math.min(st.wake[0],now.getHours()),0,0,0);
  const endH=st.bedtime?(st.bedtime[0]<6?24:Math.max(st.bedtime[0]+1,now.getHours()+1)):24;
  const end=new Date(now);if(endH>=24)end.setHours(23,59,0,0);else end.setHours(endH,0,0,0);
  const span=end-start,x=ts=>Math.max(0,Math.min(100,(ts*1000-start)/span*100));
  const K={water:['drop','var(--blue)','Glass of water'],eye:['eye','var(--green)','Eye break'],stretch:['stretch','var(--orange)','Stretch'],escape:['phoneoff','var(--purple)','Closed a doomscroll app']};
  const labels=[];for(let h=start.getHours();h<=end.getHours();h+=3)labels.push(h);
  $('timeline').innerHTML=`<div class="axis"></div><div class="past" style="width:${x(now/1000)}%"></div>`+
    labels.map(h=>{const d=new Date(now);d.setHours(h,0,0,0);return `<span class="tl" style="left:${x(d/1000)}%">${d.toLocaleTimeString([],{hour:'numeric'})}</span>`}).join('')+
    `<div class="now" style="left:${x(now/1000)}%" title="now"></div>`+
    ev.map(([ts,k],i)=>{const q=K[k]||K.water;return `<span class="ev${i<seen?' still':''}" style="left:${x(ts)}%;--c:${q[1]};--i:${i-seen}" title="${q[2]} · ${clockAt(ts)}">${ic(q[0])}</span>`}).join('')+
    (ev.length?'':'<div class="empty">Your good habits show up here as you go.</div>');
  $('evCount').textContent=ev.length?`${ev.length} good habit${ev.length===1?'':'s'} so far`:'';
}

function renderWeek(){
  const D=(S.history||[]).concat([S.today]).slice(-7),M={
    water:{v:d=>d.water,f:v=>Math.round(v)+'',u:'glasses',c:'var(--blue)'},
    screen:{v:d=>d.screen_secs/3600,f:v=>v.toFixed(1)+'h',u:'hours',c:'var(--indigo)'},
    doom:{v:d=>d.doom_secs/60,f:v=>Math.round(v)+'m',u:'minutes',c:'var(--purple)'},
    stars:{v:d=>d.stars,f:v=>Math.round(v)+'',u:'stars',c:'var(--orange)'}}[weekMetric];
  document.querySelectorAll('#weekSeg button').forEach(b=>b.classList.toggle('on',b.dataset.m===weekMetric));
  const vs=D.map(M.v),mx=Math.max(1e-6,...vs)*1.15,avg=vs.reduce((a,b)=>a+b,0)/vs.length,best=Math.max(...vs),bi=vs.indexOf(best);
  const W=640,H=220,bw=W/7,y=v=>H-24-(v/mx)*(H-44);
  $('chart').innerHTML=vs.map((v,i)=>{const yy=y(v),isT=i===vs.length-1;return `<rect x="${i*bw+bw*.24}" y="${yy}" width="${bw*.52}" height="${Math.max(3,H-24-yy)}" rx="7" fill="${M.c}" opacity="${isT?1:.42}"><title>${M.f(v)}</title></rect>`+
    `<text x="${i*bw+bw/2}" y="${yy-7}" text-anchor="middle">${M.f(v)}</text>`}).join('')+`<line class="avg" x1="0" x2="${W}" y1="${y(avg)}" y2="${y(avg)}"/>`;
  $('xlabels').innerHTML=D.map(d=>`<span class="${d.date===S.today.date?'today':''}">${d.date===S.today.date?'Today':new Date(d.date+'T12:00').toLocaleDateString([],{weekday:'short'})}</span>`).join('');
  const dayN=d=>d.date===S.today.date?'today':new Date(d.date+'T12:00').toLocaleDateString([],{weekday:'long'});
  $('weekSum').innerHTML=`<div><small>Daily average</small><b>${M.f(avg)}</b></div><div><small>${weekMetric==='doom'||weekMetric==='screen'?'Highest':'Best'} day</small><b>${M.f(best)}</b><small>${dayN(D[bi])}</small></div><div><small>Today</small><b>${M.f(vs[vs.length-1])}</b></div>`;
}
$('weekSeg').addEventListener('click',e=>{const b=e.target.closest('button');if(b){weekMetric=b.dataset.m;renderWeek()}});

function renderPets(){
  const st=S.settings;
  if(!$('petGrid').firstChild)$('petGrid').innerHTML=ORDER.map(id=>`<button class="pet" data-pet="${id}"><img src="${big(sprite(id,'happy'),3)}" alt=""><b>${C[id].name}</b><small>${C[id].kind}</small></button>`).join('');
  document.querySelectorAll('.pet').forEach(b=>b.classList.toggle('on',b.dataset.pet===st.character));
  $('petAbout').textContent=C[tryPet||st.character].about;
  document.querySelectorAll('#styleSeg button').forEach(b=>b.classList.toggle('on',b.dataset.style===st.style));
  document.querySelectorAll('#sizeSeg button').forEach(b=>b.classList.toggle('on',b.dataset.size===st.size));
  if(!$('grounds').firstChild)$('grounds').innerHTML=Object.keys(GROUNDS).map(k=>{const G=GROUNDS[k],img=G.face?G.face():G.top?G.top():'';
    return `<button class="ground ${img?'':'none'}" data-ground="${k}" title="${G.name}" ${img?`style="background-image:url(${img})"`:''}>${img?'':ic('x')}</button>`}).join('');
  document.querySelectorAll('.ground').forEach(b=>b.classList.toggle('on',b.dataset.ground===st.ground));
}
$('petGrid').addEventListener('mouseover',e=>{const b=e.target.closest('.pet');if(b&&tryPet!==b.dataset.pet){tryPet=b.dataset.pet;$('petAbout').textContent=C[tryPet].about;drawPet()}});
$('petGrid').addEventListener('mouseleave',()=>{tryPet=null;renderPets();drawPet()});

function renderHats(){
  const st=S.settings,prices=Object.fromEntries(S.hat_prices);
  $('hatGrid').innerHTML=[null].concat(HAT_ORDER).map(h=>{
    if(!h)return `<div class="hat ${!st.hat?'wearing':''}" data-try=""><div class="pic">${ic('x')}</div><b>No hat</b><span class="price">just ${C[st.character].name}</span>${st.hat?'<button class="btn" data-wear="">Remove</button>':'<button class="btn" disabled>Wearing</button>'}</div>`;
    const own=S.hats.includes(h),wear=st.hat===h,p=prices[h]||0;
    const btn=wear?`<button class="btn" disabled>Wearing</button>`:own?`<button class="btn primary" data-wear="${h}">Wear</button>`:
      S.stars>=p?`<button class="btn primary" data-buy="${h}">Buy</button>`:`<button class="btn" disabled>${p-S.stars} more</button>`;
    return `<div class="hat ${wear?'wearing':''}" data-try="${h}"><div class="pic"><img src="${hatURL(h,7)}" alt=""></div><b>${HAT_INFO[h].name}</b>${own?`<span class="owned">${ic('check')}Yours</span>`:`<span class="price">${ic('star')}${p}</span>`}${btn}</div>`}).join('');
}
$('hatGrid').addEventListener('mouseover',e=>{const h=e.target.closest('.hat');if(!h)return;const v=h.dataset.try||null;if(tryHat!==v){tryHat=v;$('tryLine').textContent=v?`Trying on the ${HAT_INFO[v].name.toLowerCase()}.`:'No hat.';drawPet()}});
$('hatGrid').addEventListener('mouseleave',()=>{tryHat=undefined;$('tryLine').textContent='Hover a hat to try it on.';drawPet()});

function fill(id,opts,val,label){const el=$(id);if(!opts.includes(val))opts=opts.concat(val).sort((a,b)=>a-b);
  el.innerHTML=opts.map(v=>`<option value="${v}" ${v===val?'selected':''}>${label(v)}</option>`).join('')}
function renderForms(){
  const st=S.settings,t=S.today;
  countTo($('dToday'),t.doom_secs,v=>hm(v));$('dEsc').textContent=t.escapes?`You closed a doomscroll app ${t.escapes} time${t.escapes===1?'':'s'} today. Nice.`:'Close one after the pet gets sad to earn a star.';
  $('dBar').style.width=Math.min(100,t.doom_secs/36)+'%';$('dTick').hidden=true;
  if(document.activeElement&&document.activeElement.matches('input,select'))return; // don't fight the user
  fill('fWater',[20,30,45,60,75,90,120],st.water_min,v=>`${v} minutes`);
  fill('fGoal',[4,5,6,7,8,9,10,11,12],st.water_goal,v=>`${v} glasses`);
  fill('fEye',[15,20,25,30,45,60],st.eye_min,v=>`${v} min of screen time`);
  $('fBedOn').checked=!!st.bedtime;$('fBed').value=hhmm(st.bedtime||[23,30]);$('fBed').disabled=!st.bedtime;$('fWake').value=hhmm(st.wake);
  $('fSound').checked=st.sound;$('fTricks').checked=st.tricks;$('fAuto').checked=st.autostart;
  $('fDoomOn').checked=st.doom_on;fill('fDoomMin',[5,10,15,20,30,45,60],st.doom_min,v=>`${v} minutes in a row`);
  $('sites').innerHTML=st.doom_sites.map((s,i)=>`<button class="chip" data-site="${i}" title="Remove">${s.trim().replace(/</g,'&lt;')}${ic('x')}</button>`).join('');
  $('macNote').hidden=!/Mac/.test(navigator.platform);
}

/* ---------- actions ---------- */
document.addEventListener('click',e=>{
  const sm=$('snoozeMenu');if(!e.target.closest('.pop'))sm.hidden=true;
  const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(b.id==='snoozeBtn'){sm.hidden=!sm.hidden;return}
  if(d.do==='drink')invoke('drank_water').then(()=>{toast('drop','Glass logged. +1 star');refresh()});
  if(d.do==='break')invoke('took_break').then(()=>{toast('stretch','Nice stretch. +1 star');refresh()});
  if(d.do==='eye'){invoke('start_eye_break');toast('eye','Look far away. Your pet is counting to 20')}
  if(d.snooze!==undefined){sm.hidden=true;invoke('snooze',{minutes:+d.snooze}).then(()=>{toast('moon',+d.snooze?'Reminders snoozed':'Reminders are back on');refresh()})}
  if(d.pet){tryPet=null;save({character:d.pet})}
  if(d.style)save({style:d.style});
  if(d.size)save({size:d.size});
  if(d.ground)save({ground:d.ground});
  if(d.buy)invoke('buy_hat',{id:d.buy}).then(()=>{toast('crown',HAT_INFO[d.buy].name+' is yours');tryHat=undefined;refresh().then(()=>trick(danceId()))}).catch(err=>toast('x',''+err));
  if(d.wear!==undefined){tryHat=undefined;save({hat:d.wear||null})}
  if(d.site!==undefined)save({doom_sites:S.settings.doom_sites.filter((_,i)=>i!==+d.site)});
});
$('fWater').onchange=e=>save({water_min:+e.target.value});
$('fGoal').onchange=e=>save({water_goal:+e.target.value});
$('fEye').onchange=e=>save({eye_min:+e.target.value});
$('fBedOn').onchange=e=>save({bedtime:e.target.checked?parseT($('fBed').value||'23:30'):null});
$('fBed').onchange=e=>{if(e.target.value)save({bedtime:parseT(e.target.value)})};
$('fWake').onchange=e=>{if(e.target.value)save({wake:parseT(e.target.value)})};
$('fSound').onchange=e=>save({sound:e.target.checked});
$('fTricks').onchange=e=>save({tricks:e.target.checked});
$('fAuto').onchange=e=>save({autostart:e.target.checked});
$('fDoomOn').onchange=e=>save({doom_on:e.target.checked});
$('fDoomMin').onchange=e=>save({doom_min:+e.target.value});
$('addSite').onsubmit=e=>{e.preventDefault();const v=$('siteIn').value.trim().toLowerCase();if(!v)return;
  if(!S.settings.doom_sites.includes(v))save({doom_sites:S.settings.doom_sites.concat(v)});$('siteIn').value='';$('siteIn').blur()};
$('resetSites').onclick=()=>invoke('reset_sites').then(refresh);

/* ---------- start ---------- */
async function refresh(){S=await invoke('get_state');render()}
refresh().then(()=>showTab(location.hash.slice(1)||'today'));
setInterval(refresh,5000);
addEventListener('resize',()=>{const b=document.querySelector('#nav button.on');if(b)$('glide').style.transform=`translateY(${b.offsetTop}px)`});
if(TAURI){
  TAURI.event.listen('pet-state',e=>{S=e.payload;render()});
  TAURI.event.listen('room-tab',e=>showTab(e.payload));
  TAURI.event.listen('celebrate',e=>{S=e.payload.state;render();if(e.payload.kind!=='welcome')trick(danceId())});
}

/* opened as a plain web page: made-up numbers so the design can be worked on */
function fake(cmd,args){
  if(!window._F){const days=['2026-12-13','2026-12-14','2026-12-15','2026-12-16','2026-12-17','2026-12-18'];
    const q=new URLSearchParams(location.search);
    window._F={reason:q.get('reason')||'thirsty',doom_site:null,mins_since_water:72,screen_mins_since_break:12,doom_mins:16,snooze_until:0,stars:11,hats:['party','beanie'],
      hat_prices:[['party',3],['beanie',5],['flowers',8],['cap',10],['chef',12],['crown',15],['headphones',18],['wizard',20]],
      settings:{character:q.get('pet')||'bee',style:'blocky',ground:'grass',size:'m',hat:'party',water_min:60,water_goal:8,eye_min:20,bedtime:[23,30],wake:[7,0],doom_on:true,doom_min:15,
        doom_sites:['tiktok','instagram','facebook','reddit','twitter.com','//x.com',' / x','youtube.com/shorts','snapchat'],sound:true,autostart:true,tricks:true},
      today:{date:new Date().toISOString().slice(0,10),water:5,eye_breaks:4,stretches:2,escapes:1,stars:8,doom_secs:1260,screen_secs:21000,
        events:[['08:40','water'],['10:05','eye'],['10:50','water'],['12:30','stretch'],['13:10','water'],['14:45','eye'],['15:20','escape'],['16:00','water'],['17:35','eye'],['18:10','stretch'],['18:30','water'],['19:05','eye']].map(([t,k])=>{const d=new Date();const[h,m]=t.split(':');d.setHours(+h,+m,0,0);return [Math.floor(d/1000),k]})},
      history:days.map((d,i)=>({date:d,water:[8,6,9,8,8,7][i],eye_breaks:[5,3,6,4,7,5][i],stretches:2,escapes:1,stars:[9,6,12,9,11,8][i],doom_secs:[2400,4200,900,1800,600,1500][i],screen_secs:[26000,30000,22000,25000,28000,24000][i],events:[]}))}}
  const F=window._F;
  if(cmd==='get_state')return JSON.parse(JSON.stringify(F));
  if(cmd==='save_settings')Object.assign(F.settings,args.patch);
  if(cmd==='drank_water'){F.today.water++;F.stars++;F.today.events.push([Math.floor(Date.now()/1000),'water'])}
  if(cmd==='buy_hat'){F.hats.push(args.id);F.settings.hat=args.id}
}
