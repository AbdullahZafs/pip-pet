/* Plum the ninja owl: an original pet by Abdullah Zafar.
   Fully jointed in the blocky 3D style (shoulders, elbows, hips, head, scarf),
   so it can weave wing signs and do moon, water, paper and smoke moves. */
C.ninja={name:'Plum',kind:'the ninja owl',w:10,h:8,ey:2,my:6,base:'#6d4c86',shade:'#5f4177',blush:'#ff9fb4',outline:'#2f1f42',glint:'#8d6bab',
  extra:(c)=>{const F='#fff0d9',F2='#f8e3c4';
    for(let y=1;y<8;y++)for(let x=1;x<9;x++){if((y===1&&(x===4||x===5))||(y===7&&(x===1||x===8)))continue;px(c,x,y,rnd(x,y,6)<.2?F2:F)}
    px(c,4,4,'#f59a2c');px(c,5,4,'#f59a2c');px(c,4,5,'#d97f1a');px(c,5,5,'#d97f1a')},
  about:'A night owl in ninja training. Weaves wing signs, leaps past the moon, bends water and folds paper birds out of thin air. Very stealthy, apart from the bright yellow scarf.',
  lines:{happy:['you did not hear me land 🦉','silent wings, happy heart','training is going well today'],love:['a ninja never blushes. ok, once 💛','hoo… more pats','you found my weak spot'],
    party:['secret technique: BREAK TIME! 🎉','perfect form, human!','moonlight dance!'],tired:['even owls rest their eyes 👀','look far away, like a scout','20 seconds. watch the horizon'],
    thirsty:['water style starts with a glass of water 💧','a dry ninja is a slow ninja','one sip, then we train'],sad:['the reels have captured you… 🥺','I trained you better than this','slip away quietly. close the tab'],
    sleeping:['zzz… stealth mode','zzz… hoo… zzz','shh, invisible right now'],
    angry:['you have been spotted. close it 😤','10 minutes of reels? to the training yard!','my scarf is twitching. close. it. 😠']}};
ORDER.push('ninja');

/* ---------- 3D body ---------- */
let NJ=null;
BUILD.ninja=(root,m)=>{
  const B=['#6d4c86','#5f4177'],BD=['#523768','#48305c'],CR=['#fff0d9','#f8e3c4'],SC=['#ffc53d','#f5b52a'],SA=['#1f8a84','#1a7a75'],AM=['#f59a2c','#e58a1e'];
  const joint=(par,x,y,z)=>g(g(par,`translate3d(${x*U}px,${-y*U}px,${z*U}px)`),'');
  const rig=g(g(root,'scale3d(.86,.86,.86)'),'','rig');
  // legs
  const leg=s=>{const j=joint(rig,s*1.9,2.4,0);box(j,[0,-.9,0],[2,1.8,2.2],BD);box(j,[0,-2.1,.7],[2.4,.6,3.4],AM);return j};
  const lL=leg(-1),lR=leg(1);
  // body, speckled belly, sash
  box(rig,[0,4.6,0],[7,4.8,6],B);
  box(rig,[0,5.2,3.05],[4.6,3.4,.1],CR,{front:tex(5,4,(x)=>{noise(x,5,4,CR[0],CR[1],4);[[1,1],[3,1],[2,2]].forEach(([a,b])=>px(x,a,b,'#c9a7d8'))})});
  box(rig,[0,3.1,0],[7.4,1.1,6.4],SA);box(rig,[2.2,2.4,3.3],[1,2,.4],SA);
  box(rig,[0,3.2,-3.6],[3,.8,2.4],BD);
  // wing arms: shoulder + elbow
  const arm=s=>{const sh=joint(rig,s*4.3,6.6,.4);box(sh,[0,-1.1,0],[1.7,2.8,2.6],B);
    const el=joint(sh,0,-2.3,0);box(el,[0,-1,0],[1.6,2.2,2.4],BD);box(el,[0,-2.4,0],[1.4,.8,2],SC);return [sh,el]};
  const [aL,eL]=arm(-1),[aR,eR]=arm(1);
  // scarf: a ring and a chain of three pieces that ripple behind
  box(rig,[0,7.2,0],[8,1.5,7.2],SC);
  let p=g(rig,`translate3d(${2*U}px,${-7.3*U}px,${-3.4*U}px)`);
  for(let i=0;i<3;i++){const s=g(p,'','scarf');s.style.setProperty('--sd',(-i*.28)+'s');box(s,[0,0,-1.7],[2.4-i*.3,.7,3.4],i===2?['#f5a81c','#e89a10']:SC);p=g(s,`translate3d(0px,0px,${-3.2*U}px)`)}
  // head with ear tufts
  const head=joint(rig,0,7.7,0);
  faceEl=box(head,[0,4,0],[10,8,8],B,{front:faceURL('ninja',m)}).front;
  [-1,1].forEach(s=>{box(head,[s*4,8.6,.5],[2,1.4,2],BD);box(head,[s*4.6,9.8,.3],[1,1.2,1.2],BD)});
  NJ={rig,head,aL,aR,eL,eR,lL,lR,now:{}};
};
HAT_SPOT.ninja=()=>({p:NJ&&NJ.head,y:8,z:0,w:10,s:.85});
HEAD_TOP.ninja=7;

/* flat pixel version */
SPRITE_EXTRA.ninja=(x,m)=>{const ox=5,oy=6,S='#ffc53d',B='#6d4c86';
  [[0,-1],[1,-1],[8,-1],[9,-1],[0,-2],[9,-2]].forEach(([a,b])=>px(x,ox+a,oy+b,'#523768'));
  x.drawImage(faceCanvas('ninja',m),ox,oy);
  for(let i=1;i<9;i++){px(x,ox+i,oy+8,S);px(x,ox+i,oy+9,i>3&&i<6?'#fff0d9':B);px(x,ox+i,oy+10,'#1f8a84')}
  [[9,8],[10,8],[11,7],[12,7],[13,6]].forEach(([a,b])=>px(x,ox+a,oy+b,S));
  [2,3,6,7].forEach(d=>px(x,ox+d,oy+11,'#f59a2c'))};

/* smooth styles */
VPETS.ninja={face:{x:100,y:90,gap:21,s:1.1,m:27},hat:{x:100,y:48,w:60},parts:()=>{const B='#6d4c86',D='#523768',F='#fff0d9',S='#ffc53d';return [
  ['path',{d:'M124 138 Q152 146 166 130 Q176 120 188 126 Q180 152 154 158 Q134 160 120 148 Z'},S,{cls:'v-tail'}],
  ['ellipse',{cx:84,cy:180,rx:14,ry:6},'#f59a2c'],['ellipse',{cx:116,cy:180,rx:14,ry:6},'#f59a2c'],
  ['ellipse',{cx:100,cy:154,rx:37,ry:27},B],['ellipse',{cx:100,cy:155,rx:22,ry:18},F],
  ['path',{d:'M65 162 Q100 172 135 162 L132 171 Q100 181 68 171 Z'},'#1f8a84'],
  ['ellipse',{cx:62,cy:154,rx:10,ry:19,transform:'rotate(16 62 154)'},D,{cls:'v-flipL'}],['ellipse',{cx:138,cy:154,rx:10,ry:19,transform:'rotate(-16 138 154)'},D,{cls:'v-flipR'}],
  ['path',{d:'M50 72 Q42 44 50 32 Q64 44 80 52 Z'},D],['path',{d:'M150 72 Q158 44 150 32 Q136 44 120 52 Z'},D],
  ['ellipse',{cx:100,cy:90,rx:58,ry:46},B],
  ['circle',{cx:78,cy:92,r:29},F],['circle',{cx:122,cy:92,r:29},F],['ellipse',{cx:100,cy:112,rx:28,ry:18},F],
  ['path',{d:'M93 97 L107 97 L100 110 Z'},'#f59a2c'],
  ['path',{d:'M60 128 Q100 148 140 128 Q144 138 136 142 Q100 158 64 142 Q56 138 60 128 Z'},S]]}};

/* ---------- moves ---------- */
/* a pose: angles per joint as [x,y,z]. Joints left out stay where they are. */
const NJ_REST={aL:[0,0,8],aR:[0,0,-8],eL:[0,0,0],eR:[0,0,0],lL:[0,0,0],lR:[0,0,0],head:[0,0,0]};
const jt=([x,y,z])=>`rotateY(${y||0}deg) rotateZ(${z||0}deg) rotateX(${x||0}deg)`;
function pose(p,ms,tk,ease){return Promise.all(Object.entries(p).map(([k,v])=>{
  const to=k==='rig'?T(v):jt(v),from=NJ.now[k]||(k==='rig'?T():jt([0,0,0]));NJ.now[k]=to;
  return an(NJ[k],[{transform:from},{transform:to}],ms,tk,ease||'cubic-bezier(.3,1.2,.5,1)')}))}
/* both arms mirrored: x forward, y inward, z outward, e elbow */
const arms=(x,y,z,e)=>({aL:[x,y,z],aR:[x,-y,-z],eL:[e||0,0,0],eR:[e||0,0,0]});
const ready=tk=>{NJ.now={};return pose({...NJ_REST,rig:{}},200,tk)};
const home=tk=>pose({...NJ_REST,rig:{}},420,tk,'ease-in-out');
/* wing signs: quick invented shapes with both wings in front of the chest */
async function signs(tk,n){
  const S=[arms(48,38,0,62),{...arms(74,30,0,30),head:[6,0,0]},{aL:[82,34,0],eL:[38,0,0],aR:[38,-40,0],eR:[70,0,0],head:[0,0,-5]},{aL:[38,40,0],eL:[70,0,0],aR:[82,-34,0],eR:[38,0,0],head:[0,0,5]},arms(60,44,0,50)];
  for(let i=0;i<n;i++){await pose(S[i%S.length],130,tk);fx('star',{x:stage.clientWidth/2+(i%2?18:-26),y:stage.clientHeight*.55});await wait(90,tk)}
}
const at=(x,y,z,s)=>`translate3d(${x*U}px,${-y*U}px,${z*U}px) scale3d(${s},${s},${s})`;
function smoke(tk){
  for(let i=0;i<11;i++){const a=i/11*Math.PI*2,r=2+rnd(i,1,3)*3,y=2+rnd(i,2,3)*10,q=prop(at(0,y,0,.01));
    box(q,[0,0,0],[4,4,4],i%2?['#efe8f7','#e2d8ef']:['#d9cde8','#cdbfe0']);
    an(q,[{transform:at(0,y,2,.01)},{transform:at(Math.sin(a)*r,y,Math.cos(a)*r+2,1.15),offset:.35},{transform:at(Math.sin(a)*r*2,y+4,Math.cos(a)*r*2,.01)}],950,tk,'ease-out').then(()=>q.remove()).catch(()=>{})}
}
const NINJA_TRICKS={
  moon:{label:'🌙 Moon leap',async run(tk){
    await ready(tk);setFace('smug');say('wing signs… 🦉');await signs(tk,5);
    const M0=at(3,2,-9,.01),M1=at(3,16,-9,1),mo=prop(M0);
    [4,6,8,8,8,8,6,4].forEach((w,i)=>box(mo,[0,3.5-i,0],[w,1,1.4],['#fff3c4','#ffe9a3']));
    [[-1.5,1.5],[1.6,-.6],[-.6,-2.2]].forEach(([a,b])=>box(mo,[a,b,.72],[1.3,1.1,.2],['#f3d98a','#ecd07c']));
    glowDiv(mo,0,0,-1.5,17,'rgba(255,240,180,.8)').style.opacity=1;
    say('moon, rise!');await Promise.all([pose({...arms(0,0,140,0),head:[-14,0,0]},500,tk),an(mo,[{transform:M0},{transform:M1}],900,tk,'cubic-bezier(.2,1.2,.4,1)')]);
    await pose({...arms(-35,0,20,20),head:[0,0,0],rig:{y:-.6,sy:.86}},260,tk);
    setFace('party');say('MOON LEAP!');pose({...arms(20,0,85,0),lL:[60,0,0],lR:[-35,0,0]},240,tk).catch(()=>{});
    // backflip around the middle of the body (h), not the feet
    const h=7,fr=[];for(let i=0;i<=20;i++){const t=i/20,a=-360*t,r=a*Math.PI/180;fr.push({transform:T({x:2*Math.sin(Math.PI*t),y:h-h*Math.cos(r)+7*Math.sin(Math.PI*t)-(i%20?0:.6),z:h*Math.sin(r),rx:a})})}
    await an(NJ.rig,fr,1250,tk,'linear');
    NJ.now.rig=T();
    await pose({aL:[80,0,10],eL:[0,0,0],aR:[-20,0,-50],eR:[60,0,0],lL:[25,0,0],lR:[-25,0,0],rig:{y:-.5,ry:20}},220,tk);
    fx('star');fx('star');setFace('smug');say('nobody saw that. perfect 🌙');await wait(1500,tk);
    an(mo,[{transform:M1},{transform:M0}],600,tk,'ease-in').catch(()=>{});await home(tk);await wait(250,tk);
  }},
  water:{label:'💧 Water ribbon',async run(tk){
    await ready(tk);setFace('content');say('breathe in…');await signs(tk,4);
    const R0='translate3d(0px,0px,0px) rotateY(0deg) scale3d(.01,.01,.01)',rb=prop(R0),N=22;
    for(let i=0;i<N;i++){const a=i/N*Math.PI*4,r=8-i*.12,s=1.7-i*.045;box(rb,[Math.sin(a)*r,1+i*.62,Math.cos(a)*r],[s,s,s],i%4===0?['#e3f6ff','#c9ecff']:['#5bb8f5','#4aa8ea'])}
    say('water, flow with me 💧');
    pose({...arms(25,0,80,10),head:[-8,0,0]},450,tk).catch(()=>{});
    await an(rb,[{transform:R0},{transform:'translate3d(0px,0px,0px) rotateY(200deg) scale3d(1,1,1)'}],800,tk,'ease-out');
    const turn=an(rb,[{transform:'translate3d(0px,0px,0px) rotateY(200deg) scale3d(1,1,1)'},{transform:'translate3d(0px,0px,0px) rotateY(920deg) scale3d(1,1,1)'}],2600,tk,'linear');
    for(const s of [1,-1,1]){fx('thirsty');await pose({aL:[s>0?95:15,0,60],aR:[s>0?15:95,0,-60],lL:[s>0?25:0,0,0],lR:[s>0?0:25,0,0],rig:{ry:s*24,rz:s*-5}},780,tk,'ease-in-out')}
    await turn;setFace('party');say('and… splash!');
    pose({...arms(0,0,140,0),lL:[0,0,0],lR:[0,0,0],rig:{y:2.5}},260,tk).catch(()=>{});
    await an(rb,[{transform:'translate3d(0px,0px,0px) rotateY(920deg) scale3d(1,1,1)'},{transform:`translate3d(0px,${-6*U}px,0px) rotateY(1100deg) scale3d(1.5,.05,1.5)`}],520,tk,'ease-in');
    rb.remove();fx('thirsty');fx('thirsty');fx('thirsty');await home(tk);say('your turn: one glass 🥛');await wait(1600,tk);
  }},
  paper:{label:'🕊️ Paper birds',async run(tk){
    await ready(tk);setFace('content');say('fold… fold… fold…');await signs(tk,5);
    const COL=[['#ffffff','#f1edf6'],['#ffc53d','#f5b52a'],['#ff9fb4','#f98ea6'],['#8fd8d2','#7fccc6']],W0='translate3d(0px,0px,0px) rotateY(0deg) scale3d(.01,.01,.01)',W1='translate3d(0px,0px,0px) rotateY(180deg) scale3d(1,1,1)',flock=prop(W0);
    for(let i=0;i<8;i++){const a=i*45,y=4+(i*5%8)*1.5,b=g(flock,`rotateY(${a}deg) translate3d(0px,${-y*U}px,${8*U}px) rotateY(90deg)`),c=COL[i%4];
      box(b,[0,0,0],[.7,.8,2.6],c);box(b,[0,.8,1.4],[.5,1.2,.5],c);
      [-1,1].forEach(s=>{const w=g(b,'',s<0?'flapL':'flapR');box(w,[s*1.2,.2,0],[2,.25,1.5],c)})}
    flap('.22s');setFace('party');say('…fly! 🕊️');
    pose({...arms(20,0,100,10),head:[-12,0,0]},420,tk).catch(()=>{});
    await an(flock,[{transform:W0},{transform:W1}],800,tk,'ease-out');
    const go=an(flock,[{transform:W1},{transform:'translate3d(0px,0px,0px) rotateY(720deg) scale3d(1,1,1)'}],3000,tk,'linear');
    pose({rig:{ry:360}},2600,tk,'ease-in-out').catch(()=>{});await wait(1300,tk);say('eyes up, follow one around the room 👀');
    await go;NJ.now.rig=T();
    await an(flock,[{transform:'translate3d(0px,0px,0px) rotateY(720deg) scale3d(1,1,1)'},{transform:`translate3d(0px,${-22*U}px,0px) rotateY(960deg) scale3d(.3,.3,.3)`}],900,tk,'ease-in');
    flock.remove();flap();await home(tk);setFace('happy');say('paper: recycled, of course');await wait(1300,tk);
  }},
  vanish:{label:'💨 Smoke swap',async run(tk){
    await ready(tk);setFace('smug');say('now you see me…');await signs(tk,3);
    smoke(tk);await wait(230,tk);
    await an(NJ.rig,[{transform:T()},{transform:T({s:.01})}],90,tk);
    const cu=prop(at(0,0,0,1));box(cu,[0,1.3,0],[7,2.6,6],['#8fd8d2','#7fccc6']);box(cu,[0,2.7,0],[5,.4,4],['#a9e4df','#99dad5']);box(cu,[0,3,0],[1,.5,1],['#ffc53d','#f5b52a']);
    await wait(850,tk);say('…');await wait(700,tk);
    await an(cu,[{transform:at(0,0,0,1)},{transform:at(0,1.2,0,1)},{transform:at(0,0,0,1)}],360,tk,'ease-out');
    smoke(tk);await wait(230,tk);cu.remove();
    await an(NJ.rig,[{transform:T({y:8,s:.01})},{transform:T({y:7.5,ry:180})}],160,tk);
    setFace('party');pose(arms(20,0,95,0),200,tk).catch(()=>{});say('…now you do!');
    await an(NJ.rig,[{transform:T({y:7.5,ry:180})},{transform:T({y:0,ry:360})},{transform:T({y:0,ry:360,sy:.86})},{transform:T({ry:360})}],760,tk,'ease-in');
    NJ.now.rig=T();fx('star');fx('star');say('vanish from that tab like this 💨');await wait(1500,tk);await home(tk);
  }},
  kata:{label:'🥋 Training',async run(tk){
    await ready(tk);setFace('content');say('training time. join me?');
    await pose({...arms(30,20,0,60),head:[22,0,0],rig:{rx:-12}},420,tk);await wait(300,tk);await pose({head:[0,0,0],rig:{}},300,tk);
    setFace('smug');
    for(const [i,w] of ['hoo!','hah!','hoo!'].entries()){const l=i%2===0;say(w);
      await pose({aL:l?[90,14,0]:[-25,0,12],eL:l?[0,0,0]:[95,0,0],aR:l?[-25,0,-12]:[90,-14,0],eR:l?[95,0,0]:[0,0,0],lL:[l?28:-22,0,0],lR:[l?-22:28,0,0],rig:{ry:l?16:-16,z:1}},190,tk);await wait(210,tk)}
    setFace('party');say('spinning kick!');pose({...arms(10,0,85,0),lR:[95,0,0],lL:[0,0,0]},180,tk).catch(()=>{});
    await an(NJ.rig,[{transform:T({z:1,ry:16})},{transform:T({y:5,ry:380})},{transform:T({y:0,ry:720})}],900,tk,'ease-in-out');NJ.now.rig=T();
    setFace('content');say('and stretch… reach up');
    await pose({...arms(0,0,150,0),lR:[0,0,0],head:[-14,0,0],rig:{y:.6,sy:1.05}},700,tk,'ease-in-out');await wait(500,tk);
    for(const s of [1,-1]){await pose({rig:{rz:s*13,y:.4}},650,tk,'ease-in-out');await wait(250,tk)}
    await home(tk);setFace('happy');say('good. shoulders down, back straight');await wait(1400,tk);
  }}
};
const ninjaDance=k=>k==='water'?'water':k==='eye'?'paper':k==='stretch'?'kata':k==='escape'?'vanish':'moon';
