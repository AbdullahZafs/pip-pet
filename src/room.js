/* Pip's room: today's numbers, the week, pet + look, hat shop and settings.
   Reads from and writes to the Rust brain. */
const TAURI=window.__TAURI__||null;
const invoke=(cmd,args)=>TAURI?TAURI.core.invoke(cmd,args):Promise.resolve(fake(cmd,args));
const $=id=>document.getElementById(id);
let S=null; // the latest snapshot from the brain

/* ---------- tabs ---------- */
function showTab(t){
  if(!document.querySelector(`[data-panel="${t}"]`))t='today';
  document.querySelectorAll('[data-panel]').forEach(p=>p.hidden=p.dataset.panel!==t);
  document.querySelectorAll('#nav button').forEach(b=>b.classList.toggle('on',b.dataset.tab===t));
}
$('nav').addEventListener('click',e=>{const b=e.target.closest('button');if(b){showTab(b.dataset.tab);history.replaceState(null,'','#'+b.dataset.tab)}});

/* ---------- helpers ---------- */
const save=patch=>invoke('save_settings',{patch}).then(refresh).catch(e=>toast('😕 '+e));
function toast(t){let el=document.querySelector('.toast');if(!el){el=document.createElement('div');el.className='toast';document.body.appendChild(el)}
  el.textContent=t;el.classList.add('show');clearTimeout(el._t);el._t=setTimeout(()=>el.classList.remove('show'),2200)}
const hm=secs=>{const m=Math.round(secs/60);return m<60?m+'m':Math.floor(m/60)+'h '+(m%60)+'m'};
const hhmm=([h,m])=>String(h).padStart(2,'0')+':'+String(m).padStart(2,'0');
const parseT=v=>v.split(':').map(Number);
const days=()=>{const all=(S.history||[]).concat([S.today]);return all.slice(-7)};
const dayName=d=>{if(d===S.today.date)return 'today';const t=new Date(d+'T12:00');return t.toLocaleDateString([],{weekday:'short'})};
const big=(c,f)=>{const s=mk(c.width*f,c.height*f),x=s.getContext('2d');x.imageSmoothingEnabled=false;x.drawImage(c,0,0,s.width,s.height);return s.toDataURL()};

const REASON_TEXT={
  happy:n=>`${n} is happy. Everything's good 💗`,
  thirsty:n=>`${n} is thirsty: ${S.mins_since_water} min since your last glass. Have some water? 💧`,
  tired:n=>`${n}'s eyes are tired: ${S.screen_mins_since_break} min of screen time. Look away for 20 seconds 👀`,
  bedtime:n=>`It's past your bedtime. ${n} is yawning 🌙`,
  late:n=>`It's really late. ${n} is sad you're still up 🥺`,
  doom:n=>`${n} is sad: ${S.doom_mins} min of doomscrolling. Close it for a ⭐`,
  away:n=>`${n} is napping while you're away 💤`
};

/* ---------- render ---------- */
function render(){
  const st=S.settings,c=C[st.character]||C.bee,t=S.today;
  $('meImg').src=big(pixelPet(st.character,'happy',st.hat),3);$('meName').textContent=c.name;$('meKind').textContent=c.kind;
  $('starCount').textContent=S.stars;

  // today
  const hr=new Date().getHours();
  $('hello').textContent=(hr<12?'Good morning':hr<18?'Good afternoon':'Good evening')+' 👋';
  const now=$('nowLine');now.textContent=(REASON_TEXT[S.reason]||REASON_TEXT.happy)(c.name);now.classList.toggle('warn',S.reason!=='happy'&&S.reason!=='away');
  const sn=$('snoozed'),snoozed=S.snooze_until*1000>Date.now();sn.hidden=!snoozed;
  if(snoozed)sn.innerHTML=`<span>💤 Reminders snoozed until <b>${new Date(S.snooze_until*1000).toLocaleTimeString([],{hour:'numeric',minute:'2-digit'})}</b></span><button class="btn" data-snooze="0">Turn back on</button>`;
  $('waterNum').textContent=`${t.water} / ${st.water_goal}`;
  const n=Math.max(st.water_goal,t.water);
  $('glasses').innerHTML=Array.from({length:n},(_,i)=>`<div class="glass ${i<t.water?'full':''} ${i>=st.water_goal?'extra':''}"><i></i></div>`).join('');
  $('waterAgo').textContent=S.mins_since_water<1?'just now':`last glass ${S.mins_since_water<60?S.mins_since_water+' min':Math.floor(S.mins_since_water/60)+'h '+(S.mins_since_water%60)+'m'} ago`;
  $('sEye').textContent=t.eye_breaks;$('sStretch').textContent=t.stretches;$('sScreen').textContent=hm(t.screen_secs);$('sDoom').textContent=hm(t.doom_secs);
  let streak=t.water>=st.water_goal?1:0;const hist=(S.history||[]).slice().reverse();
  for(const d of hist){if(d.water>=st.water_goal)streak++;else break}
  $('streak').textContent=streak+(streak===1?' day':' days')+(streak>=3?' 🔥':'');

  // week
  const D=days(),bars=(el,val,col,fmt)=>{const vs=D.map(val),mx=Math.max(1,...vs);
    $(el).innerHTML=D.map((d,i)=>`<div class="bar ${d.date===t.date?'today':''}" style="--c:${col}"><b>${fmt?fmt(vs[i]):vs[i]}</b><i style="height:${Math.round(vs[i]/mx*90)}px"></i><small>${dayName(d.date)}</small></div>`).join('')};
  bars('wkWater',d=>d.water,'var(--blue)');bars('wkScreen',d=>+(d.screen_secs/3600).toFixed(1),'var(--purple)');
  bars('wkDoom',d=>Math.round(d.doom_secs/60),'var(--pink)');bars('wkStars',d=>d.stars,'var(--yellow)');

  // pets
  $('petGrid').innerHTML=ORDER.map(id=>`<button class="pet ${id===st.character?'on':''}" data-pet="${id}"><img src="${big(sprite(id,'happy'),3)}" alt=""><b>${C[id].name}</b><small>${C[id].kind}</small></button>`).join('');
  document.querySelectorAll('#styleSeg button').forEach(b=>b.classList.toggle('on',b.dataset.style===st.style));
  document.querySelectorAll('#sizeSeg button').forEach(b=>b.classList.toggle('on',b.dataset.size===st.size));
  $('grounds').innerHTML=Object.keys(GROUNDS).map(k=>{const G=GROUNDS[k],img=G.face?G.face():G.top?G.top():'';
    return `<button class="ground ${k===st.ground?'on':''}" data-ground="${k}">${img?`<img src="${img}" alt="">`:'<img alt="" style="background:repeating-conic-gradient(#fff 0 25%,#f3eef5 0 50%) 0 0/12px 12px">'}${G.name}</button>`}).join('');

  // hats
  const prices=Object.fromEntries(S.hat_prices);
  $('hatGrid').innerHTML=`<div class="hat ${!st.hat?'wearing':''}"><div class="pic"><img src="${big(sprite(st.character,'happy'),3)}" width="60" alt=""></div><b>No hat</b><button class="btn" data-wear="" ${!st.hat?'disabled':''}>${!st.hat?'Wearing':'Take hat off'}</button></div>`+
    HAT_ORDER.map(h=>{const own=S.hats.includes(h),wear=st.hat===h,p=prices[h]||0,img=hatURL(h,8);
      const btn=wear?`<button class="btn" data-wear="">Take off</button>`:own?`<button class="btn primary" data-wear="${h}">Wear it</button>`:
        S.stars>=p?`<button class="btn primary" data-buy="${h}">Buy for ${p} ⭐</button>`:`<button class="btn" disabled>need ${p-S.stars} more ⭐</button>`;
      return `<div class="hat ${wear?'wearing':''}"><div class="pic"><img src="${img}" alt=""></div><b>${HAT_INFO[h].name}</b>${own?'<div class="small">yours ✓</div>':`<div class="price">${p} ⭐</div>`}${btn}</div>`}).join('');

  // reminders
  fill('fWater',[20,30,45,60,75,90,120],st.water_min,v=>`${v} minutes`);
  fill('fGoal',[4,5,6,7,8,9,10,11,12],st.water_goal,v=>`${v} glasses`);
  fill('fEye',[15,20,25,30,45,60],st.eye_min,v=>`${v} min of screen time`);
  $('fBedOn').checked=!!st.bedtime;$('fBed').value=hhmm(st.bedtime||[23,30]);$('fBed').disabled=!st.bedtime;$('fWake').value=hhmm(st.wake);
  $('fSound').checked=st.sound;$('fTricks').checked=st.tricks;$('fAuto').checked=st.autostart;

  // doom
  $('fDoomOn').checked=st.doom_on;fill('fDoomMin',[5,10,15,20,30,45,60],st.doom_min,v=>`${v} minutes`);
  $('sites').innerHTML=st.doom_sites.map((s,i)=>`<button class="chip" data-site="${i}" title="remove">${s.trim()}<x>×</x></button>`).join('');
  $('macNote').hidden=!/Mac/.test(navigator.platform);
}
function fill(id,opts,val,label){const el=$(id);if(!opts.includes(val))opts=opts.concat(val).sort((a,b)=>a-b);
  el.innerHTML=opts.map(v=>`<option value="${v}" ${v===val?'selected':''}>${label(v)}</option>`).join('')}

/* ---------- actions ---------- */
document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.do==='drink')invoke('drank_water').then(()=>{toast('💧 nice! +1 ⭐');refresh()});
  if(d.do==='break')invoke('took_break').then(()=>{toast('🙆 +1 ⭐');refresh()});
  if(d.do==='eye'){invoke('start_eye_break');toast('👀 look at the pet, it will count to 20')}
  if(d.snooze!==undefined)invoke('snooze',{minutes:+d.snooze}).then(refresh);
  if(d.pet)save({character:d.pet});
  if(d.style)save({style:d.style});
  if(d.size)save({size:d.size});
  if(d.ground)save({ground:d.ground});
  if(d.buy)invoke('buy_hat',{id:d.buy}).then(()=>{toast('🎩 '+HAT_INFO[d.buy].name+'! now wearing it');refresh()}).catch(err=>toast('😕 '+err));
  if(d.wear!==undefined)save({hat:d.wear||null});
  if(d.site!==undefined){const list=S.settings.doom_sites.filter((_,i)=>i!==+d.site);save({doom_sites:list})}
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
  if(!S.settings.doom_sites.includes(v))save({doom_sites:S.settings.doom_sites.concat(v)});$('siteIn').value=''};
$('resetSites').onclick=()=>invoke('reset_sites').then(refresh);

/* ---------- start ---------- */
async function refresh(){S=await invoke('get_state');render()}
showTab(location.hash.slice(1)||'today');
refresh();
setInterval(refresh,5000);
if(TAURI){TAURI.event.listen('pet-state',e=>{S=e.payload;render()});TAURI.event.listen('room-tab',e=>showTab(e.payload))}

/* opened as a plain web page: made-up numbers so the design can be worked on */
function fake(cmd,args){
  if(!window._F){const days=['2026-12-13','2026-12-14','2026-12-15','2026-12-16','2026-12-17','2026-12-18'];
    window._F={reason:'thirsty',doom_site:null,mins_since_water:72,screen_mins_since_break:12,doom_mins:0,snooze_until:0,stars:11,hats:['party','beanie'],
      hat_prices:[['party',3],['beanie',5],['flowers',8],['cap',10],['chef',12],['crown',15],['headphones',18],['wizard',20]],
      settings:{character:'bee',style:'blocky',ground:'grass',size:'m',hat:'party',water_min:60,water_goal:8,eye_min:20,bedtime:[23,30],wake:[7,0],doom_on:true,doom_min:15,
        doom_sites:['tiktok','instagram','facebook','reddit','twitter.com','//x.com',' / x','youtube.com/shorts','snapchat'],sound:true,autostart:true,tricks:true},
      today:{date:'2026-12-19',water:5,eye_breaks:4,stretches:2,escapes:1,stars:8,doom_secs:1260,screen_secs:21000},
      history:days.map((d,i)=>({date:d,water:[8,6,9,8,8,7][i],eye_breaks:[5,3,6,4,7,5][i],stretches:2,escapes:1,stars:[9,6,12,9,11,8][i],doom_secs:[2400,4200,900,1800,600,1500][i],screen_secs:[26000,30000,22000,25000,28000,24000][i]}))}}
  const F=window._F;
  if(cmd==='get_state')return JSON.parse(JSON.stringify(F));
  if(cmd==='save_settings')Object.assign(F.settings,args.patch);
  if(cmd==='drank_water'){F.today.water++;F.stars++}
  if(cmd==='buy_hat'){F.hats.push(args.id);F.settings.hat=args.id}
}
