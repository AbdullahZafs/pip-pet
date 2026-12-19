/* Pip app: talks to the Rust brain (src-tauri/src/main.rs).
   The brain watches the clock and whether you're using the computer, and
   sends "pet-state" (how the pet should feel) and "celebrate" (you did
   something good: dance!). This file only shows it. */
const TAURI=window.__TAURI__||null;
const invoke=(cmd,args)=>TAURI?TAURI.core.invoke(cmd,args):Promise.resolve(browserFake(cmd,args));

/* ---------- what the pet says for each reminder ---------- */
const clock=()=>new Date().toLocaleTimeString([],{hour:'numeric',minute:'2-digit'});
const REASON_MOOD={happy:'happy',thirsty:'thirsty',tired:'tired',bedtime:'tired',away:'sleeping'};
const BED={
  any:[()=>`it's ${clock()}… bedtime 🌙`,()=>'screens off, sweet dreams? 💤',()=>'I\'m yawning… you too 🥱',()=>'sleep now, more fun tomorrow ✨',()=>'your eyes want the pillow 🛏️'],
  cup:[()=>`${clock()} ho gaye! so jao 🌙`,()=>'kal subah phir milenge ☕',()=>'late ho gaya, jldi so jao 😌'],
  billo:[()=>`${clock()}! billi bhi so gayi 🌙`,()=>'phone neeche, aankhen band 😴'],
  bee:[()=>`${clock()}… even bees sleep 🐝🌙`,()=>'hive is closed, goodnight bzz'],
};
function reasonLine(reason){
  if(reason==='bedtime')return pick((BED[cur]||[]).concat(BED.any))();
  if(reason==='away')return pick(C[cur].lines.sleeping);
  return pick(C[cur].lines[REASON_MOOD[reason]||'happy']);
}

/* ---------- dances ---------- */
const DANCE={bee:'waggle',billo:'zoomies',flower:{water:'water',eye:'bloom',stretch:'bloom'}};
const refsReady=()=>cur==='billo'?!!RIG:cur==='bee'?!!BEE:cur==='flower'?!!FL:false;
async function runTrick(id){
  const set=TRICKS_BY[cur];if(!set||!set[id]||!refsReady())return;
  cancelTrick();const tk=++trickTok;busy=true;curTrick=id;
  clearTimeout(loveTimer);clearFx();stage.className='stage3d m-trick';
  try{await set[id].run(tk)}catch(e){if(e!=='cancel')console.error(e);return false}
  if(tk!==trickTok)return false;
  resetRig();busy=false;curTrick=null;return true;
}
const TRICKS_BY={billo:TRICKS,bee:BEE_TRICKS,flower:FLOWER_TRICKS};
function markTrick(){}

let state={reason:'happy',character:'bee',water:0,eye_breaks:0,stretches:0};
function cheerLine(kind,s){
  if(kind==='water')return `💧 ${s.water} glass${s.water===1?'':'es'} today! ${pick(['so proud of you','hydrated hero','glug glug yay','you\'re glowing'])}`;
  if(kind==='eye')return `👀 eye break done! (${s.eye_breaks} today) ${pick(['eyes say thank you','20-20-20 champ','fresh eyes ✨'])}`;
  if(kind==='stretch')return `🙆 nice stretch! (${s.stretches} today)`;
  if(kind==='welcome')return pick(['welcome back! 👋','you\'re back! I missed you','hi again! 💗']);
  return pick(C[cur].lines.party);
}
let celebrating=false;
async function celebrate(kind,s){
  if(s)state=s;
  celebrating=true;
  if(kind==='welcome'){setMood('love',true,cheerLine(kind,state));await sleep(3500)}
  else{
    const d=DANCE[cur],trick=d&&(typeof d==='string'?d:d[kind]);
    if(trick&&await runTrick(trick)!==false){setMood('party',true,cheerLine(kind,state));await sleep(3500)}
    else{setMood('party',true,cheerLine(kind,state));await sleep(5200)}
  }
  celebrating=false;showState(true);
}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));

/* ---------- show the brain's state ---------- */
function showState(force){
  if(celebrating)return;
  const m=REASON_MOOD[state.reason]||'happy';
  if(force||m!==baseMood||state.reason!==shownReason){
    shownReason=state.reason;setMood(m,false,reasonLine(state.reason));
    if(state.reason!=='happy'&&state.reason!=='away')showBubble(bubble.textContent,true);
  }
}
let shownReason=null;
function switchCharacter(id){
  if(!C[id]||id===cur)return;cancelTrick();cur=id;build();showState(true);
}

/* every couple of minutes, a reminder that hasn't been done gets a new line and a hop */
setInterval(()=>{
  if(celebrating||busy||state.reason==='happy'||state.reason==='away')return;
  showBubble(reasonLine(state.reason),true);
  stage.classList.add('nudge');setTimeout(()=>stage.classList.remove('nudge'),950);
},150000);

/* when all is well, do a little trick now and then */
let lastAuto=Date.now();
setInterval(()=>{
  if(celebrating||busy||drag||state.reason!=='happy'||mood!=='happy'||Date.now()-lastAuto<45000)return;
  const ids=Object.keys(TRICKS_BY[cur]||{}).filter(t=>t!=='water');if(!ids.length)return;
  lastAuto=Date.now();runTrick(pick(ids)).then(ok=>{if(ok)showState(true)});
},1000);

/* ---------- mouse: drag moves the window, click pets ---------- */
let drag=null;
stage.addEventListener('pointerdown',e=>{if(e.button!==0)return;drag={x:e.screenX,y:e.screenY,moved:false}});
stage.addEventListener('pointermove',e=>{
  if(!drag||drag.moved||!(e.buttons&1))return;
  if(Math.abs(e.screenX-drag.x)+Math.abs(e.screenY-drag.y)>4){drag.moved=true;
    if(TAURI)TAURI.window.getCurrentWindow().startDragging().catch(()=>{});}
});
addEventListener('pointerup',()=>{
  if(drag&&!drag.moved&&!busy&&!celebrating){clearTimeout(loveTimer);setMood('love',true);
    loveTimer=setTimeout(()=>showState(true),2600)}
  drag=null;
});
addEventListener('contextmenu',e=>{e.preventDefault();invoke('open_menu')});
document.getElementById('bar').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  const act=b.dataset.act;
  if(act==='drink')invoke('drank_water');
  if(act==='break')invoke('took_break');
  if(act==='menu')invoke('open_menu');
});

/* ---------- start ---------- */
(async function start(){
  const s=await invoke('get_state');state=s;cur=C[s.character]?s.character:'bee';
  build();showState(true);
  if(!TAURI){const d=new URLSearchParams(location.search).get('do');if(d==='drink')setTimeout(()=>invoke('drank_water'),400);return}
  const {listen}=TAURI.event;
  listen('pet-state',e=>{const was=state.character;state=e.payload;
    if(state.character!==was)switchCharacter(state.character);else showState()});
  listen('celebrate',e=>celebrate(e.payload.kind,e.payload.state));
})();

/* Opened as a plain web page (no Rust brain): pretend, so the art can be worked on in Chrome.
   Add ?pet=billo&reason=thirsty to the address to try things. */
function browserFake(cmd){
  const q=new URLSearchParams(location.search);
  if(cmd==='get_state')return {...state,character:q.get('pet')||'bee',reason:q.get('reason')||'happy'};
  if(cmd==='drank_water'){state.water++;celebrate('water',state)}
  if(cmd==='took_break'){state.stretches++;celebrate('stretch',state)}
  if(cmd==='open_menu'){const ids=Object.keys(C),i=ids.indexOf(cur);state.character=ids[(i+1)%ids.length];switchCharacter(state.character)}
}
