/* Pip pet window: shows what the Rust brain (src-tauri/src) decides.
   The brain sends "pet-state" (how the pet should feel + settings) and
   "celebrate" (you did something good: dance!). */
const TAURI=window.__TAURI__||null;
const invoke=(cmd,args)=>TAURI?TAURI.core.invoke(cmd,args):Promise.resolve(browserFake(cmd,args));

/* ---------- what the pet says ---------- */
const clock=()=>new Date().toLocaleTimeString([],{hour:'numeric',minute:'2-digit'});
const REASON_MOOD={happy:'happy',thirsty:'thirsty',tired:'tired',bedtime:'tired',late:'sad',doom:'sad',angry:'angry',away:'sleeping'};
const BED={
  any:[()=>`it's ${clock()}… bedtime 🌙`,()=>'screens off, sweet dreams? 💤',()=>'I\'m yawning… you too 🥱',()=>'sleep now, more fun tomorrow ✨',()=>'your eyes want the pillow 🛏️'],
  cup:[()=>`${clock()} ho gaye! so jao 🌙`,()=>'see you tomorrow morning ☕',()=>'it\'s late, go to sleep soon 😌'],
  billo:[()=>`${clock()}! billi bhi so gayi 🌙`,()=>'phone down, eyes closed 😴'],
  bee:[()=>`${clock()}… even bees sleep 🐝🌙`,()=>'hive is closed, goodnight bzz'],
  chip:[()=>`${clock()}… time for sleep mode 💤`,()=>'shutting down for the night?'],
};
const LATE=[()=>`it's ${clock()}… please sleep 🥺`,()=>'tomorrow-you will be so tired…','I can\'t sleep until you do 😔',()=>'one more video = one less hour of sleep 🥺','close the laptop with me? 🌙'].map(f=>typeof f==='function'?f:()=>f);
const DOOM_SITE={tiktok:'TikTok',instagram:'Instagram',reels:'Reels',facebook:'Facebook',reddit:'Reddit','twitter.com':'X','//x.com':'X',' / x':'X','youtube.com/shorts':'Shorts','shorts - youtube':'Shorts',snapchat:'Snapchat','threads.net':'Threads','9gag':'9GAG',pinterest:'Pinterest',likee:'Likee'};
function doomLine(){
  const site=DOOM_SITE[state.doom_site]||'scrolling';
  return pick([`${site}? I'd rather you didn't… 🥺`,`${site} again? I miss you 😔`,`let's close ${site} together?`,...C[cur].lines.sad]);
}
function reasonLine(reason){
  if(reason==='bedtime')return pick((BED[cur]||[]).concat(BED.any))();
  if(reason==='late')return pick(LATE)();
  if(reason==='doom')return doomLine();
  if(reason==='angry'){const site=DOOM_SITE[state.doom_site]||'scrolling';return pick([`${state.doom_mins||10} minutes of ${site}! that's enough 😤`,...C[cur].lines.angry])}
  if(reason==='away')return pick(C[cur].lines.sleeping);
  return pick(C[cur].lines[REASON_MOOD[reason]||'happy']);
}

/* ---------- sounds (tiny chimes made on the fly, no files) ---------- */
let AC=null;
function chime(kind){
  if(!state.settings||!state.settings.sound)return;
  try{AC=AC||new AudioContext();if(AC.state==='suspended')AC.resume();
    const notes={remind:[659,523],dance:[523,659,784,1047],tap:[880]}[kind]||[660];
    notes.forEach((f,i)=>{const o=AC.createOscillator(),gn=AC.createGain(),t=AC.currentTime+i*.13;o.type='triangle';o.frequency.value=f;
      gn.gain.setValueAtTime(0,t);gn.gain.linearRampToValueAtTime(.08,t+.02);gn.gain.exponentialRampToValueAtTime(.001,t+.35);o.connect(gn).connect(AC.destination);o.start(t);o.stop(t+.4)});
  }catch(e){}
}

/* ---------- tricks + dances ---------- */
const TRICKS_BY={billo:TRICKS,bee:BEE_TRICKS,flower:FLOWER_TRICKS,ninja:NINJA_TRICKS};
const trickSet=()=>PET.style!=='blocky'?GENERIC_TRICKS:(TRICKS_BY[cur]||GENERIC_TRICKS);
const refsReady=()=>!!ANIM&&(PET.style!=='blocky'||!TRICKS_BY[cur]||(cur==='billo'?!!RIG:cur==='bee'?!!BEE:cur==='ninja'?!!NJ:!!FL));
function markTrick(){}
async function runTrick(id){
  const set=trickSet();if(!set[id]||!refsReady())return false;
  cancelTrick();const tk=++trickTok;busy=true;curTrick=id;
  clearTimeout(loveTimer);clearFx();stage.className='stage3d m-trick';
  try{await set[id].run(tk)}catch(e){if(e!=='cancel')console.error(e);return false}
  if(tk!==trickTok)return false;
  resetRig();if(ANIM)ANIM.getAnimations().forEach(a=>a.cancel());busy=false;curTrick=null;return true;
}
function danceFor(kind){
  if(PET.style!=='blocky')return 'dance';
  if(cur==='bee')return 'waggle';
  if(cur==='billo')return kind==='escape'?'knock':'zoomies';
  if(cur==='ninja')return ninjaDance(kind);
  if(cur==='flower')return kind==='water'?'water':'bloom';
  return 'dance';
}

let state={reason:'happy',settings:{character:'bee',style:'blocky',ground:'lilac',size:'m',hat:null,sound:true,tricks:true,water_goal:8,doom_min:15},today:{water:0,eye_breaks:0,stretches:0,escapes:0,stars:0},stars:0,hats:[]};
function cheerLine(kind,s){
  const t=s.today,goal=s.settings.water_goal;
  if(kind==='water')return t.water>=goal&&t.water-1<goal?`💧 ${t.water}/${goal}! goal done today 🏆`:`💧 ${t.water}/${goal} today! ${pick(['so proud of you','hydrated hero','glug glug yay','you\'re glowing'])} ⭐`;
  if(kind==='eye')return `👀 eye break done! ${pick(['eyes say thank you','20-20-20 champ','fresh eyes ✨'])} ⭐`;
  if(kind==='stretch')return `🙆 nice stretch! ${pick(['so bendy','feel better?','your back says thank you'])} ⭐`;
  if(kind==='escape')return pick(['you closed it!! 🎉 I\'m so proud ⭐','phew, I\'m calm again 😌 ⭐','that\'s my human! 📵 ⭐']);
  if(kind==='welcome')return pick(['welcome back! 👋','you\'re back! I missed you','hi again! 💗']);
  return pick(C[cur].lines.party);
}
let celebrating=false;
async function celebrate(kind,s){
  if(s)applyState(s,true);
  if(eyeTimer)stopEyeBreak(true);
  celebrating=true;
  if(kind==='welcome'){setMood('love',true,cheerLine(kind,state));await sleep(3500)}
  else{
    chime('dance');
    const ok=await runTrick(danceFor(kind));
    setMood('party',true,cheerLine(kind,state));await sleep(ok?3800:5600);
  }
  celebrating=false;showState(true);
}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));

/* ---------- show the brain's state ---------- */
let shownReason=null,lookKey='';
function applyState(s,quiet){
  const was=state;state=s;const st=s.settings;
  const key=[st.character,st.style,st.ground,st.size,st.hat].join('|');
  if(key!==lookKey){lookKey=key;cur=C[st.character]?st.character:'bee';Object.assign(PET,{style:st.style,ground:st.ground,size:st.size,hat:st.hat});
    cancelTrick();build();if(!quiet)showState(true);return}
  if(!quiet)showState();
}
function showState(force){
  if(celebrating||eyeTimer)return;
  const m=REASON_MOOD[state.reason]||'happy',changed=state.reason!==shownReason;
  if(force||changed){
    const before=shownReason;shownReason=state.reason;
    setMood(m,false,reasonLine(state.reason));
    stickyBubble=!['happy','away'].includes(state.reason);
    if(stickyBubble)showBubble(bubble.textContent,true);
    if(changed&&before&&stickyBubble){chime('remind');nudge()}
    if(changed&&state.reason==='angry'&&cur==='billo'&&PET.style==='blocky')setTimeout(()=>{if(state.reason==='angry'&&!busy)runTrick('knock').then(()=>showState(true))},1200);
  }
}
function nudge(){stage.classList.add('nudge');setTimeout(()=>stage.classList.remove('nudge'),950)}

/* every couple of minutes, an open reminder gets a new line and a hop */
setInterval(()=>{
  if(celebrating||busy||eyeTimer||!stickyBubble)return;
  showBubble(reasonLine(state.reason),true);nudge();
},150000);

/* when all is well, do a little trick now and then */
let lastAuto=Date.now();
setInterval(()=>{
  if(!state.settings.tricks||celebrating||busy||drag||eyeTimer||state.reason!=='happy'||mood!=='happy'||Date.now()-lastAuto<50000)return;
  const ids=Object.keys(trickSet()).filter(t=>!['water','knock'].includes(t));if(!ids.length)return;
  lastAuto=Date.now();runTrick(pick(ids)).then(ok=>{if(ok)showState(true)});
},1000);

/* ---------- guided eye break: 20 seconds, look far away ---------- */
const ring=document.getElementById('eyering'),ringNum=document.getElementById('eyenum'),ringArc=document.getElementById('eyearc');
let eyeTimer=null;
function startEyeBreak(){
  if(eyeTimer){stopEyeBreak(false);showState(true);return}
  cancelTrick();clearTimeout(loveTimer);let left=20;ring.hidden=false;
  setMood('sleeping',true,'look at something far away 👀 I\'ll count');stickyBubble=true;
  const tickR=()=>{ringNum.textContent=left;ringArc.style.strokeDashoffset=String(113*(left/20))};tickR();
  eyeTimer=setInterval(()=>{left--;tickR();
    if(left===10)showBubble(pick(['halfway! keep looking far 🌳','10 more… blink slowly 😌','you\'re doing great']),true);
    if(left<=0){stopEyeBreak(true);invoke('eye_break_done')}},1000);
}
function stopEyeBreak(){clearInterval(eyeTimer);eyeTimer=null;ring.hidden=true}

/* ---------- mouse: drag moves the window, click pets ---------- */
let drag=null;
stage.addEventListener('pointerdown',e=>{if(e.button!==0)return;drag={x:e.screenX,y:e.screenY,moved:false}});
stage.addEventListener('pointermove',e=>{
  if(!drag||drag.moved||!(e.buttons&1))return;
  if(Math.abs(e.screenX-drag.x)+Math.abs(e.screenY-drag.y)>4){drag.moved=true;
    if(TAURI)TAURI.window.getCurrentWindow().startDragging().catch(()=>{});}
});
addEventListener('pointerup',e=>{
  if(drag&&!drag.moved&&!busy&&!celebrating&&!e.target.closest('.bar')){
    if(eyeTimer){drag=null;return}
    if(state.reason==='tired'){drag=null;startEyeBreak();return}
    clearTimeout(loveTimer);chime('tap');setMood('love',true);
    loveTimer=setTimeout(()=>showState(true),2600)}
  drag=null;
});
addEventListener('contextmenu',e=>{e.preventDefault();invoke('open_menu')});
document.getElementById('bar').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  const act=b.dataset.act;
  if(act==='drink')invoke('drank_water');
  if(act==='eye')startEyeBreak();
  if(act==='break')invoke('took_break');
  if(act==='room')invoke('open_room',{tab:null});
  if(act==='menu')invoke('open_menu');
});

/* ---------- start ---------- */
(async function start(){
  const s=await invoke('get_state');applyState(s,true);showState(true);
  if(!TAURI){const q=new URLSearchParams(location.search);if(q.get('nobubble'))bubble.style.display='none';if(q.get('still'))state.settings.tricks=false;if(q.get('mood'))setTimeout(()=>{celebrating=true;setMood(q.get('mood'),true)},300);if(q.get('trick'))setTimeout(()=>runTrick(q.get('trick')),400);if(q.get('do')==='drink')setTimeout(()=>invoke('drank_water'),400);if(q.get('do')==='eye')setTimeout(startEyeBreak,400);return}
  const {listen}=TAURI.event;
  listen('pet-state',e=>applyState(e.payload));
  listen('celebrate',e=>celebrate(e.payload.kind,e.payload.state));
  listen('start-eye-break',()=>{if(!eyeTimer)startEyeBreak()});
})();

/* Opened as a plain web page (no Rust brain): pretend, so the art can be worked on in Chrome.
   Try: index.html?pet=billo&reason=thirsty&style=pixel&ground=grass&hat=crown&do=drink */
function browserFake(cmd){
  const q=new URLSearchParams(location.search);
  if(cmd==='get_state')return {...state,reason:q.get('reason')||'happy',doom_site:'tiktok',doom_mins:16,
    settings:{...state.settings,character:q.get('pet')||'bee',style:q.get('style')||'blocky',ground:q.get('ground')||'lilac',size:q.get('size')||'m',hat:q.get('hat')||null}};
  const t=state.today;
  if(cmd==='drank_water'){t.water++;celebrate('water',state)}
  if(cmd==='took_break'){t.stretches++;celebrate('stretch',state)}
  if(cmd==='eye_break_done'){t.eye_breaks++;celebrate('eye',state)}
  if(cmd==='open_menu'){const ids=ORDER,i=ids.indexOf(cur);applyState({...state,settings:{...state.settings,character:ids[(i+1)%ids.length]}})}
}
