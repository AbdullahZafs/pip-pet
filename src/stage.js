/* The stage: builds the chosen pet (blocky 3D or flat pixel), sets its mood
   and floats little icons. Adapted from Pip-Characters.html. */
const stage=document.getElementById('stage'),view=document.getElementById('view'),bubble=document.getElementById('bubble');
let cur='bee',mood='happy',baseMood='happy',rx=-14,ry=-24,loveTimer=null,fxTimer=null;
/* look settings, filled in from the Rust brain */
const PET={style:'blocky',ground:'lilac',size:'m',hat:null};
let pixImg=null,vecEl=null;

function applyView(){view.style.transform=PET.style!=='blocky'?'none':`rotateX(${rx}deg) rotateY(${ry}deg)`}
/* where the pet's head is, so the pet window can keep the bubble right above it (pet.css) */
function placeBubble(){
  let top=Infinity;ANIM.querySelectorAll('.face,.vecpet svg>g').forEach(e=>{const r=e.getBoundingClientRect();if(r.height)top=Math.min(top,r.top)});
  if(pixImg){const c=pixelPet(cur,'happy',PET.hat),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data,r=pixImg.getBoundingClientRect();
    let i=3;while(i<d.length&&!d[i])i+=4;top=r.top+Math.floor(i/4/c.width)*r.height/c.height} // first drawn row
  const s=stage.getBoundingClientRect();if(top===Infinity||!s.height)return;
  stage.style.setProperty('--bub',Math.round(Math.min(s.height-56,s.bottom-top+20))+'px');
}
function build(){buildPet();placeBubble()}
function buildPet(){
  U={s:7,m:9,l:12}[PET.size]||9;view.innerHTML='';seedN=1;RIG=null;BEE=null;FL=null;ANIM=null;pixImg=null;vecEl=null;faceEl=null;
  document.body.dataset.style=PET.style;
  if(PET.style==='pixel'){buildPixel();applyView();return}
  if(VSTYLES.includes(PET.style)){buildVector();applyView();return}
  ground(view,PET.ground);ANIM=g(view,'','anim');BUILD[cur](ANIM,mood);addHat(PET.hat);applyView();
}

/* flat pixel pet: one crisp sprite, moved by the same mood animations */
function buildPixel(){
  const k=Math.round(U*.95),W=24*k,H=26*k;
  if(PET.ground!=='none'){const G=GROUNDS[PET.ground]||GROUNDS.lilac,gd=document.createElement('div');gd.className='pixground';
    const gw=Math.round(W*.86),gh=Math.round(k*2.4);gd.style.cssText=`width:${gw}px;height:${gh}px;left:${-gw/2}px;top:${-gh*.35}px`;
    gd.style.background=`linear-gradient(${groundTopColor(PET.ground)} 0 ${Math.round(gh*.45)}px, ${G.side[0]} 0)`;gd.style.boxShadow=`0 ${k}px 0 ${G.side[1]}`;view.appendChild(gd)}
  ANIM=g(view,'','anim');
  pixImg=document.createElement('img');pixImg.className='pixpet';pixImg.style.cssText=`width:${W}px;height:${H}px;left:${-W/2}px;top:${-H+k}px`;
  ANIM.appendChild(pixImg);drawPixel();
}
/* smooth styles (soft, flat, outline, glass): one SVG, same mood motion */
function buildVector(){
  const W=Math.round(U*19);ANIM=g(view,'','anim');
  vecEl=document.createElement('div');vecEl.className='vecpet';vecEl.style.cssText=`width:${W}px;height:${W}px;left:${-W/2}px;top:${-W*.93}px`;
  ANIM.appendChild(vecEl);drawPixel();
}
function groundTopColor(k){return {lilac:'#ece4ff',grass:'#6cc04a',snow:'#f7faff',sand:'#f2d98b',stone:'#a3a3a3'}[k]||'#ece4ff'}
function drawPixel(face){if(pixImg)pixImg.src=pixelPet(cur,face||mood,PET.hat).toDataURL();if(vecEl)vecEl.innerHTML=vectorPet(cur,face||mood,PET.style,PET.hat)}

const pick=a=>a[Math.floor(Math.random()*a.length)];

/* line: what the bubble says (a random line for that mood if left out) */
function setMood(m,temp,line){
  if(busy)cancelTrick();
  mood=m;if(!temp)baseMood=m;
  stage.className='stage3d m-'+m;
  if(faceEl)faceEl.style.backgroundImage=`url(${faceURL(cur,m)})`;
  drawPixel();
  showBubble(line||pick(C[cur].lines[m]));
  startFx();
}

let bubbleTimer=null;
/* keep: leave the bubble up (reminders). Otherwise it fades after a few seconds. */
function showBubble(text,keep){
  clearTimeout(bubbleTimer);bubble.textContent=text;bubble.classList.remove('hide');
  if(!keep)bubbleTimer=setTimeout(()=>{if(!stickyBubble)bubble.classList.add('hide')},7000);
}
let stickyBubble=false;

/* floating icons: pixel art for blocky/pixel, matching line icons for the smooth styles */
const VFX={angry:['anger','#ff3b30'],party:['star','#ffb800'],star:['star','#ffb800'],love:['heart','#ff4f8b'],thirsty:['drop','#4aa8f0'],sleeping:['z','#8b8bd0']};
function fx(m,opt){opt=opt||{};
  if(typeof VSTYLES!=='undefined'&&VSTYLES.includes(PET.style)){const v=VFX[m];if(!v)return null;
    const e=document.createElement('span'),sz=Math.round(U*2.2);e.className=(opt.stick?'stick':'fx')+' vfx';e.style.cssText=`width:${sz}px;height:${sz}px;color:${v[1]};font:700 ${sz}px -apple-system,system-ui`;
    e.innerHTML=v[0]==='z'?'z':`<svg viewBox="0 0 24 24" width="${sz}" height="${sz}" fill="${v[0]==='anger'?'none':'currentColor'}" stroke="currentColor" stroke-width="${v[0]==='anger'?2.6:1.2}" stroke-linecap="round" stroke-linejoin="round">${ICONS[v[0]]}</svg>`;
    const W=stage.clientWidth,H=stage.clientHeight;e.style.left=(opt.x!=null?opt.x:W/2+(Math.random()*W*.36-W*.18))+'px';e.style.top=(opt.y!=null?opt.y:H*.38+Math.random()*30)+'px';
    e.dataset.fx=1;stage.appendChild(e);if(!opt.stick)setTimeout(()=>e.remove(),2300);return e}
  const i=iconURL(m,Math.max(3,Math.round(U/2.3))),e=document.createElement('img');e.src=i.url;e.className=opt.stick?'stick':'fx';
  e.style.width=i.w+'px';e.style.height=i.h+'px';const W=stage.clientWidth,H=stage.clientHeight;
  e.style.left=(opt.x!=null?opt.x:W/2+(Math.random()*W*.36-W*.18))+'px';e.style.top=(opt.y!=null?opt.y:H*.38+Math.random()*30)+'px';
  e.dataset.fx=1;stage.appendChild(e);if(!opt.stick)setTimeout(()=>e.remove(),2300);return e}
function clearFx(){stage.querySelectorAll('[data-fx]').forEach(e=>e.remove());clearInterval(fxTimer)}
function startFx(){
  clearFx();const W=stage.clientWidth,H=stage.clientHeight;
  if(mood==='sad'){fx('sad',{stick:true,x:W/2-10,y:H*.3});
    fxTimer=setInterval(()=>{const r=document.createElement('div');r.className='rain';r.dataset.fx=1;r.style.left=(W/2-6+Math.random()*18)+'px';r.style.top=(H*.3+18)+'px';stage.appendChild(r);setTimeout(()=>r.remove(),950)},260);return}
  if(mood==='angry'){fx('angry',{stick:true,x:W/2+W*.17,y:H*.3});return}
  if(mood==='tired'){fx('tired',{stick:true,x:W/2+W*.16,y:H*.34});return}
  const every={love:500,party:300,sleeping:1400,thirsty:1800,happy:6000}[mood];
  const go=()=>{if(mood==='party'){fx('party');fx('love')}else fx(mood==='happy'?'happy':mood,mood==='sleeping'?{x:W/2+W*.12+Math.random()*24}:null)};
  go();fxTimer=setInterval(go,every);
}
