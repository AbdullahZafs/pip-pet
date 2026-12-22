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
/* numbers: set directly (calm, professional) */
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
function countTo(el,to,fmt){fmt=fmt||(v=>Math.round(v));el.textContent=fmt(to)}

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
  doom:{c:'var(--purple)',pill:'Scrolling',head:()=>'Put the scroll down?',sub:n=>`${n} gets sad when reels are open. After ${S.settings.doom_min} minutes, it gets angry.`},
  angry:{c:'var(--red)',pill:'Too much scrolling',head:()=>'That’s enough scrolling',sub:n=>`${S.doom_mins} min of reels. ${n} is angry. Close it and it calms down.`},
  away:{c:'var(--faint)',pill:'Napping',head:()=>'See you soon',sub:n=>`${n} naps while you’re away.`},
  snoozed:{c:'var(--faint)',pill:'Snoozed',head:()=>'Reminders are snoozed',sub:()=>`Back on at ${clockAt(S.snooze_until)}.`}
};
const MOOD_OF={happy:'happy',thirsty:'thirsty',tired:'tired',bedtime:'tired',late:'sad',doom:'sad',angry:'angry',away:'sleeping'};
let petKey='';
function placePet(){
  const sec=document.querySelector(`[data-panel="${tab}"]`),slot=sec&&sec.querySelector('[data-slot]');
  if(!slot||!S){$('petHome').appendChild(stage);return}
  slot.appendChild(stage);petKey='';drawPet();
}
function drawPet(){
  if(!S||!stage.parentNode.matches('[data-slot]'))return;
  const st=S.settings,tall=stage.parentNode.classList.contains('tall');
  const scene=stage.parentNode.classList.contains('scene')&&st.style==='blocky';
  const vec=VSTYLES.includes(st.style);stage.parentNode.classList.toggle('vec',vec);
  const want={id:tryPet||st.character,style:st.style,ground:scene?'none':st.ground,size:tall&&!vec?'l':'m',hat:tryHat!==undefined?tryHat:st.hat,
    room:scene?[S.today.water,st.water_goal,S.hats.join(),timeOfDay(),S.reason==='away'||S.reason==='late'||S.reason==='bedtime'].join('|'):''};
  const key=JSON.stringify(want);
  if(key!==petKey){petKey=key;cur=C[want.id]?want.id:'bee';Object.assign(PET,{style:want.style,ground:want.ground,size:want.size,hat:want.hat});cancelTrick();build();if(scene){buildRoom();rx=-16;baseRy=-32}else{rx=-12;baseRy=-26}ry=baseRy;applyView()}
  const m=MOOD_OF[S.reason]||'happy';if(m!==mood||!bubble.textContent)setMood(m,false,pick(C[cur].lines[m]));
}
function markTrick(){}
const TRICKS_BY={billo:TRICKS,bee:BEE_TRICKS,flower:FLOWER_TRICKS,ninja:NINJA_TRICKS};
async function trick(id){
  const set=PET.style!=='blocky'||!TRICKS_BY[cur]?GENERIC_TRICKS:TRICKS_BY[cur];if(!set[id]||!ANIM||busy)return;
  const tk=++trickTok;busy=true;clearFx();stage.className='stage3d m-trick';
  try{await set[id].run(tk)}catch(e){return}
  if(tk!==trickTok)return;resetRig();ANIM.getAnimations().forEach(a=>a.cancel());busy=false;setMood(mood,false);
}
const danceId=()=>PET.style!=='blocky'||!TRICKS_BY[cur]?'dance':cur==='bee'?'waggle':cur==='billo'?'zoomies':cur==='ninja'?ninjaDance():'bloom';
stage.addEventListener('click',()=>{if(busy)return;clearTimeout(loveTimer);setMood('love',true);loveTimer=setTimeout(()=>setMood(baseMood),2400)});
setInterval(()=>{if(!busy&&S&&S.reason==='happy'&&S.settings.tricks&&!document.hidden&&tryHat===undefined&&!tryPet){const ids=Object.keys(PET.style!=='blocky'||!TRICKS_BY[cur]?GENERIC_TRICKS:TRICKS_BY[cur]).filter(t=>!['water','knock'].includes(t));trick(pick(ids))}},30000);

/* a picture of a pet in the chosen style */
function thumbURL(id,m,hat,style){style=style||S.settings.style;
  if(VSTYLES.includes(style))return vecURL(id,m,style,hat);
  return big(hat?pixelPet(id,m,hat):sprite(id,m),3)}

/* ---------- render ---------- */
function render(){
  const st=S.settings,c=C[st.character]||C.bee,t=S.today;
  $('meImg').src=thumbURL(st.character,'happy',st.hat);$('meName').textContent=c.name;
  countTo($('starCount'),S.stars);countTo($('starCount2'),S.stars);

  // header
  const hr=!TAURI&&new URLSearchParams(location.search).get('hour')?+new URLSearchParams(location.search).get('hour'):new Date().getHours();
  $('hello').textContent=hr<5?'Still up?':hr<12?'Good morning':hr<18?'Good afternoon':'Good evening';
  $('dateLine').textContent=new Date().toLocaleDateString([],{weekday:'long',day:'numeric',month:'long'});

  // hero
  const snoozed=S.snooze_until*1000>Date.now(),R=REASON[snoozed&&S.reason!=='away'?'snoozed':S.reason]||REASON.happy;
  document.querySelector('.hero').style.setProperty('--state',R.c);$('pill').style.setProperty('--state',R.c);
  $('pillText').textContent=R.pill;$('headline').textContent=R.head();$('subline').textContent=R.sub(c.name);
  $('unsnooze').hidden=!snoozed;
  const MAIN={tired:['eye','eye','Start eye break'],bedtime:['moonzzz','sleep','Snooze until morning'],late:['moonzzz','sleep','Snooze until morning']}[S.reason]||['drop','drink','Log a glass'];
  const ma=$('mainAct');if(ma.dataset.k!==MAIN[1]){ma.dataset.k=MAIN[1];ma.innerHTML=ic(MAIN[0])+'<span>'+MAIN[2]+'</span>';ma.dataset.do=MAIN[1]}
  document.querySelectorAll('.group [data-do]').forEach(b=>b.hidden=b.dataset.do===MAIN[1]);

  // rings: water, eye breaks, stretches
  const RINGS=[{k:'Water',v:t.water,g:st.water_goal,c:'var(--blue)',r:52},{k:'Eye breaks',v:t.eye_breaks,g:6,c:'var(--green)',r:38},{k:'Stretches',v:t.stretches,g:4,c:'var(--orange)',r:24}];
  const svg=$('rings');
  if(!svg.firstChild)svg.innerHTML=RINGS.map(x=>{const C2=2*Math.PI*x.r;return `<circle class="track" cx="60" cy="60" r="${x.r}" stroke="${x.c}" stroke-width="11"/><circle class="arc" cx="60" cy="60" r="${x.r}" stroke="${x.c}" stroke-width="11" stroke-dasharray="${C2}" stroke-dashoffset="${C2}"/>`}).join('');
  const fillRings=()=>svg.querySelectorAll('.arc').forEach((a,i)=>{const x=RINGS[i],C2=2*Math.PI*x.r;a.style.strokeDashoffset=C2*(1-Math.min(1,x.v/x.g))});
  if(calm)fillRings();else requestAnimationFrame(fillRings);
  const leg=$('legend');
  if(!leg.firstChild)leg.innerHTML=RINGS.map(x=>`<li style="--c:${x.c}"><i></i><b><span class="v"></span><span> / ${x.g}</span></b><small>${x.k}</small></li>`).join('');
  leg.querySelectorAll('li').forEach((li,i)=>{countTo(li.querySelector('.v'),RINGS[i].v);li.querySelector('b span:last-child').textContent=' / '+RINGS[i].g});

  // metrics
  countTo($('sScreen'),t.screen_secs,v=>hm(v));countTo($('sDoom'),t.doom_secs,v=>hm(v));
  const dm=t.doom_secs/60;$('doomBar').style.width=Math.min(100,dm/60*100)+'%';$('doomBar').parentNode.classList.toggle('over',dm>60);$('doomOf').textContent='today';
  let streak=t.water>=st.water_goal?1:0;for(const d of (S.history||[]).slice().reverse()){if(d.water>=st.water_goal)streak++;else break}
  countTo($('streak'),streak,v=>Math.round(v)+(Math.round(v)===1?' day':' days'));

  renderTimeline();renderWeek();renderPets();renderHats();renderForms();drawPet();
}

let tlKey='',tlSeen=0;
function renderTimeline(){
  const st=S.settings,ev=S.today.events||[],now=new Date();
  if(!TAURI&&new URLSearchParams(location.search).get('hour'))now.setHours(+new URLSearchParams(location.search).get('hour'),20);
  const key=ev.length+'|'+now.getHours()+':'+Math.floor(now.getMinutes()/5)+'|'+st.wake+'|'+st.bedtime;if(key===tlKey)return;tlKey=key;
  const seen=tlSeen;tlSeen=ev.length;
  const start=new Date(now);start.setHours(st.wake[0],0,0,0); // the day starts when you wake up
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
  if($('petGrid').dataset.style!==st.style){$('petGrid').dataset.style=st.style;$('petGrid').innerHTML=ORDER.map(id=>`<button class="pet" data-pet="${id}"><img src="${thumbURL(id,'happy')}" alt=""><b>${C[id].name}</b><small>${C[id].kind}</small></button>`).join('')}
  const sk=st.character+st.style+st.hat;if($('styleGrid').dataset.k!==sk){$('styleGrid').dataset.k=sk;$('styleGrid').innerHTML=Object.keys(VSTYLE_NAME).map(k=>`<button class="stylebtn" data-style="${k}"><img src="${thumbURL(st.character,'happy',st.hat,k)}" alt=""><span>${VSTYLE_NAME[k]}</span></button>`).join('')}
  document.querySelectorAll('.stylebtn').forEach(b=>b.classList.toggle('on',b.dataset.style===st.style));
  $('groundField').hidden=VSTYLES.includes(st.style);
  document.querySelectorAll('.pet').forEach(b=>b.classList.toggle('on',b.dataset.pet===st.character));
  $('petAbout').textContent=C[tryPet||st.character].about;
  document.querySelectorAll('#sizeSeg button').forEach(b=>b.classList.toggle('on',b.dataset.size===st.size));
  if(!$('grounds').firstChild)$('grounds').innerHTML=Object.keys(GROUNDS).map(k=>{const G=GROUNDS[k],img=G.face?G.face():G.top?G.top():'';
    return `<button class="ground ${img?'':'none'}" data-ground="${k}" title="${G.name}" ${img?`style="background-image:url(${img})"`:''}>${img?'':ic('x')}</button>`}).join('');
  document.querySelectorAll('.ground').forEach(b=>b.classList.toggle('on',b.dataset.ground===st.ground));
}


let hatKey='';
function renderHats(){
  const st=S.settings,prices=Object.fromEntries(S.hat_prices);
  const key=[S.stars,S.hats,st.hat,st.character,st.style].join('|');if(key===hatKey)return;hatKey=key;
  $('hatGrid').innerHTML=[null].concat(HAT_ORDER).map(h=>{
    if(!h)return `<div class="hat ${!st.hat?'wearing':''}" data-try=""><div class="pic">${ic('x')}</div><b>No hat</b><span class="price">just ${C[st.character].name}</span>${st.hat?'<button class="btn" data-wear="">Remove</button>':'<button class="btn" disabled>Wearing</button>'}</div>`;
    const own=S.hats.includes(h),wear=st.hat===h,p=prices[h]||0;
    const btn=wear?`<button class="btn" disabled>Wearing</button>`:own?`<button class="btn primary" data-wear="${h}">Wear</button>`:
      S.stars>=p?`<button class="btn primary" data-buy="${h}">Buy</button>`:`<button class="btn" disabled>${p-S.stars} more</button>`;
    return `<div class="hat ${wear?'wearing':''}" data-try="${h}"><div class="pic"><img src="${VSTYLES.includes(st.style)?vecHatURL(h,st.style):hatURL(h,7)}" alt=""></div><b>${HAT_INFO[h].name}</b>${own?`<span class="owned">${ic('check')}Yours</span>`:`<span class="price">${ic('star')}${p}</span>`}${btn}</div>`}).join('');
}
$('hatGrid').addEventListener('click',e=>{if(e.target.closest('button'))return;const h=e.target.closest('.hat');if(!h)return;const v=h.dataset.try||null;
  tryHat=tryHat===v?undefined:v;document.querySelectorAll('.hat').forEach(x=>x.classList.toggle('trying',tryHat!==undefined&&(x.dataset.try||null)===tryHat));
  $('tryLine').textContent=tryHat===undefined?'Click a hat to try it on.':tryHat?`Trying on the ${HAT_INFO[tryHat].name.toLowerCase()}.`:'Without a hat.';drawPet()});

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
  $('fDoomOn').checked=st.doom_on;fill('fDoomMin',[5,10,15,20,30,45,60],st.doom_min,v=>`${v} minutes`);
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
  if(d.do==='sleep')invoke('snooze',{minutes:1440}).then(()=>{toast('moonzzz','Goodnight. Reminders are off until morning');refresh()});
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
      settings:{character:q.get('pet')||'bee',style:q.get('style')||'blocky',ground:'grass',size:'m',hat:'party',water_min:60,water_goal:8,eye_min:20,bedtime:[23,30],wake:[7,0],doom_on:true,doom_min:10,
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

/* ---------- the 3D room (Today) ---------- */
function timeOfDay(){const h=new Date().getHours();return h>=7&&h<17?'day':h>=17&&h<20?'evening':'night'}
const ROOM_SKY={day:['#7cc8ff','#b6e2ff'],evening:['#ff9f6e','#ffd28a'],night:['#1b2350','#2c3672']};
function buildRoom(){
  const t=S.today,st=S.settings,tod=timeOfDay(),R=g(view,'','room');
  stage.parentNode.dataset.time=tod;document.querySelector('.hero').dataset.time=tod;
  const W=['#f1eee9','#e9e5de'];
  // floor: wooden planks
  const planks=tex(44,44,(x,w,h)=>{for(let y=0;y<h;y++){const row=Math.floor(y/4),c=row%2?['#d9a066','#cf9358']:['#e3ad72','#d89d60'];
    for(let i=0;i<w;i++){px(x,i,y,rnd(i,y,7)<.22?c[1]:c[0]);if(y%4===0||(i+row*13)%22===0)px(x,i,y,'#bd8449')}}});
  box(R,[0,-.75,0],[22,1.5,22],['#c98c52','#b97f46'],{top:planks});
  // two walls with a baseboard
  const wall=tex(22,16,(x,w,h)=>{noise(x,w,h,W[0],W[1],5,.15);for(let i=0;i<w;i++){px(x,i,h-1,'#ddd6cb')}});
  box(R,[0,8,-11.5],[22,16,1],W,{front:wall});
  box(R,[-11.5,8,0],[1,16,22],W,{right:wall});
  // window: the sky follows the real time of day
  const [s1,s2]=ROOM_SKY[tod];
  const sky=tex(16,12,(x,w,h)=>{for(let y=0;y<h;y++)for(let i=0;i<w;i++)px(x,i,y,y<h/2?(rnd(i,y,3)<.2?s2:s1):(rnd(i,y,4)<.3?s1:s2));
    if(tod==='night'){[[3,2],[11,3],[7,5],[13,8],[2,7]].forEach(([a,b])=>px(x,a,b,'#fff7c2'));px(x,12,1,'#fffbe0');px(x,13,1,'#fffbe0');px(x,12,2,'#fffbe0')}
    else if(tod==='day'){[[2,8],[3,8],[4,8],[3,7],[10,4],[11,4],[12,4],[11,3]].forEach(([a,b])=>px(x,a,b,'#ffffff'))}
    else{px(x,4,8,'#ffe066');px(x,5,8,'#ffe066');px(x,4,9,'#ffd23f');px(x,5,9,'#ffd23f')}});
  const F=['#ffffff','#f1f1f6'];
  box(R,[3,10,-10.95],[8,6,.1],[s1,s2],{front:sky});
  box(R,[3,13.25,-10.75],[8.8,.5,.6],F);box(R,[3,6.75,-10.75],[8.8,.5,.6],F);
  box(R,[-1.15,10,-10.75],[.5,6,.6],F);box(R,[7.15,10,-10.75],[.5,6,.6],F);
  box(R,[3,10,-10.8],[.3,6,.3],F);box(R,[3,10,-10.8],[8,.3,.3],F);
  box(R,[3,6.3,-10.4],[9.4,.4,1.4],F);
  if(tod==='night'){const gl=document.createElement('div');gl.className='lampglow';const S2=12*U;gl.style.cssText+=`width:${S2}px;height:${S2}px;transform:translate3d(${-9*U-S2/2}px,${-10*U-S2/2}px,${-6*U}px)`;R.appendChild(gl)}
  // bed (back left)
  box(R,[-7,.6,-6],[7.4,1.2,10.4],['#c98c52','#b97f46']);
  box(R,[-7,1.7,-6],[7,1,10],['#ffffff','#f2f2f6']);
  box(R,[-7,2.3,-3.6],[7.2,.35,5.4],['#9fb4cf','#93a9c6'],{top:tex(8,6,(x)=>noise(x,8,6,'#9fb4cf','#93a9c6',9,.25))});
  box(R,[-7,2.6,-9.4],[5,1,2.2],['#ffffff','#f4f4f8']);
  box(R,[-10.6,3.5,-6],[.8,5,10.4],['#c98c52','#b97f46']);
  // rug under the pet
  box(R,[1.5,.06,2.5],[11,.12,9],['#e2dcd2','#d9d2c6'],{top:tex(11,9,(x,w,h)=>noise(x,w,h,'#e2dcd2','#d9d2c6',4,.2))});
  // a glass that fills with today's water
  const lvl=Math.min(1,t.water/Math.max(1,st.water_goal)),wh=Math.max(.15,3.4*lvl);
  box(R,[8,.1+wh/2,6],[2,wh,2],['rgba(64,160,255,.9)','rgba(48,140,240,.9)']);
  box(R,[8,2,6],[2.5,4,2.5],['rgba(220,240,255,.28)','rgba(200,230,255,.38)']);
  // plant (back right)
  box(R,[8.5,1.25,-8.5],[3,2.5,3],['#e08a5f','#d27a4f']);
  [[0,4.2,0,1.2,3.4,1.2],[-1,3.6,.3,1.8,1,1],[1,4.6,-.2,1.8,1,1],[0,6.2,0,1.6,1.2,1.6],[-.8,5.4,.6,1.2,.9,.9]].forEach(([a,b,c,w,h,d])=>box(R,[8.5+a,b,-8.5+c],[w,h,d],['#5cbf60','#4caf50']));
  // shelf on the back wall with the hats you own
  box(R,[-4,12,-10.3],[9,.5,1.8],['#c98c52','#b97f46']);
  S.hats.slice(0,4).forEach((h,i)=>{const hg=g(R,`translate3d(${(-7.4+i*2.3)*U}px,${-12.25*U}px,${-10.3*U}px) scale3d(.32,.32,.32)`);if(HAT_INFO[h])HAT_INFO[h].b(hg,8)});
  // naps in bed when you're away or it's bedtime
  if(['away','late','bedtime'].includes(S.reason)){const bed=g(view,`translate3d(${-7*U}px,${-2.25*U}px,${-5.2*U}px) rotateY(20deg) scale3d(.56,.56,.56)`);bed.appendChild(ANIM)}
  else{const spot=g(view,`translate3d(${1.5*U}px,0px,${2.5*U}px) scale3d(.72,.72,.72)`);spot.appendChild(ANIM)}  // keep the pet in front of the room
}

/* drag to turn the room */
let baseRy=-26,roomDrag=null,dragMoved=false;
stage.addEventListener('pointerdown',e=>{if(!stage.parentNode.classList.contains('scene'))return;roomDrag={x:e.clientX,y:e.clientY,ry:baseRy,rx};dragMoved=false;stage.setPointerCapture(e.pointerId)});
stage.addEventListener('pointermove',e=>{if(!roomDrag)return;const dx=e.clientX-roomDrag.x,dy=e.clientY-roomDrag.y;if(Math.abs(dx)+Math.abs(dy)>4)dragMoved=true;
  baseRy=Math.max(-75,Math.min(15,roomDrag.ry+dx*.4));rx=Math.max(-38,Math.min(-4,roomDrag.rx-dy*.25));ry=baseRy;applyView()});
stage.addEventListener('pointerup',()=>{roomDrag=null});
stage.addEventListener('click',e=>{if(dragMoved){e.stopImmediatePropagation();dragMoved=false}},true);

