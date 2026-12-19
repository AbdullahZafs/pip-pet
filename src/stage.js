/* The stage: builds the chosen pet in 3D, sets its mood and floats little icons.
   Adapted from Pip-Characters.html for a small see-through window. */
const stage=document.getElementById('stage'),view=document.getElementById('view'),bubble=document.getElementById('bubble');
let cur='bee',mood='happy',baseMood='happy',rx=-14,ry=-24,loveTimer=null,fxTimer=null;

function applyView(){view.style.transform=`rotateX(${rx}deg) rotateY(${ry}deg)`}
function build(){
  U=9;view.innerHTML='';seedN=1;RIG=null;BEE=null;FL=null;
  platform(view);const anim=g(view,'','anim');BUILD[cur](anim,mood);applyView();
}
const pick=a=>a[Math.floor(Math.random()*a.length)];

/* line: what the bubble says (a random line for that mood if left out) */
function setMood(m,temp,line){
  if(busy)cancelTrick();
  mood=m;if(!temp)baseMood=m;
  stage.className='stage3d m-'+m;
  if(faceEl)faceEl.style.backgroundImage=`url(${faceURL(cur,m)})`;
  showBubble(line||pick(C[cur].lines[m]));
  startFx();
}

let bubbleTimer=null;
/* keep: leave the bubble up (reminders). Otherwise it fades after a few seconds. */
function showBubble(text,keep){
  clearTimeout(bubbleTimer);bubble.textContent=text;bubble.classList.remove('hide');
  if(!keep&&mood==='happy')bubbleTimer=setTimeout(()=>bubble.classList.add('hide'),6000);
}

function fx(m,opt){opt=opt||{};const i=iconURL(m,4),e=document.createElement('img');e.src=i.url;e.className=opt.stick?'stick':'fx';
  e.style.width=i.w+'px';e.style.height=i.h+'px';const W=stage.clientWidth,H=stage.clientHeight;
  e.style.left=(opt.x!=null?opt.x:W/2+(Math.random()*110-55))+'px';e.style.top=(opt.y!=null?opt.y:H*.38+Math.random()*30)+'px';
  e.dataset.fx=1;stage.appendChild(e);if(!opt.stick)setTimeout(()=>e.remove(),2300);return e}
function clearFx(){stage.querySelectorAll('[data-fx]').forEach(e=>e.remove());clearInterval(fxTimer)}
function startFx(){
  clearFx();const W=stage.clientWidth,H=stage.clientHeight;
  if(mood==='sad'){fx('sad',{stick:true,x:W/2-10,y:H*.3});
    fxTimer=setInterval(()=>{const r=document.createElement('div');r.className='rain';r.dataset.fx=1;r.style.left=(W/2-6+Math.random()*18)+'px';r.style.top=(H*.3+18)+'px';stage.appendChild(r);setTimeout(()=>r.remove(),950)},260);return}
  if(mood==='tired'){fx('tired',{stick:true,x:W/2+48,y:H*.34});return}
  const every={love:500,party:300,sleeping:1400,thirsty:1800,happy:5000}[mood];
  const go=()=>{if(mood==='party'){fx('party');fx('love')}else fx(mood==='happy'?'happy':mood,mood==='sleeping'?{x:W/2+34+Math.random()*24}:null)};
  go();fxTimer=setInterval(go,every);
}
