/* Tricks: Billo's, Shehdi's and Gul's animations. Copied from Pip-Characters.html. */
let busy=false,trickTok=0,RUN=[],PROPS=[],autoOn=true,curTrick=null;
const T=o=>{o=o||{};return `translate3d(${(o.x||0)*U}px,${-(o.y||0)*U}px,${(o.z||0)*U}px) rotateY(${o.ry||0}deg) rotateX(${o.rx||0}deg) rotateZ(${o.rz||0}deg) scale3d(${o.s||1},${o.sy||o.s||1},${o.s||1})`};
const chk=tk=>{if(tk!==trickTok)throw 'cancel'};
const wait=(ms,tk)=>new Promise(r=>setTimeout(r,ms)).then(()=>chk(tk));
function an(el,frames,ms,tk,ease){const a=el.animate(frames,{duration:ms,easing:ease||'ease-in-out',fill:'forwards'});RUN.push(a);return a.finished.then(()=>chk(tk),()=>{throw 'cancel'})}
const say=t=>showBubble(t,true);
const setFace=n=>{if(faceEl)faceEl.style.backgroundImage=`url(${faceURL(cur,n)})`;drawPixel(n)};
function prop(t){const p=g(view,t);PROPS.push(p);return p}
function resetRig(){RUN.forEach(a=>{try{a.cancel()}catch(e){}});RUN=[];PROPS.forEach(p=>p.remove());PROPS=[];stage.style.removeProperty('--flap');
  if(RIG)RIG.legs.forEach(l=>l.parentNode.style.visibility='')}
function cancelTrick(){trickTok++;resetRig();busy=false;curTrick=null;markTrick()}
const ang=(a,from)=>{while(a-from>180)a-=360;while(a-from<-180)a+=360;return a};
const TRICKS={
  knock:{label:'📱 Knock the phone off',async run(tk){
    setFace('smug');say('ooh, what\'s this? 👀');
    const P0=`translate3d(${5*U}px,${-.2*U}px,${5.5*U}px) rotateY(20deg)`,ph=prop(P0);
    const scr=tex(3,5,(x)=>{noise(x,3,5,'#7fd1ff','#ff8fb8',4,.4);px(x,1,0,'#222')});
    box(ph,[0,0,0],[3,.4,5],['#2b2b33','#3a3a44'],{top:scr});
    await an(RIG.rig,[{transform:T()},{transform:T({x:1,z:.8,y:.6,ry:20})},{transform:T({x:2,z:1.5,ry:37})}],900,tk);
    say('*tap*');
    for(let i=0;i<2;i++){await an(RIG.legs[1],[{transform:'rotateX(0deg)'},{transform:'rotateX(80deg)'},{transform:'rotateX(0deg)'}],280,tk);await wait(220,tk)}
    an(RIG.legs[1],[{transform:'rotateX(0deg)'},{transform:'rotateX(85deg)'},{transform:'rotateX(0deg)'}],240,tk).catch(()=>{});
    say('oops 😼');
    await an(ph,[{transform:P0},{transform:`translate3d(${8.6*U}px,${-.2*U}px,${7*U}px) rotateY(40deg)`,offset:.35},{transform:`translate3d(${11*U}px,${12*U}px,${9*U}px) rotateY(90deg) rotateZ(170deg)`}],950,tk,'ease-in');
    ph.remove();
    await an(RIG.rig,[{transform:T({x:2,z:1.5,ry:37})},{transform:T({x:2,z:1.5,ry:0})}],450,tk);
    an(RIG.head,[{transform:'rotateZ(0deg)'},{transform:'rotateZ(-14deg)'}],300,tk).catch(()=>{});
    say('no doomscrolling today 📵');await wait(1900,tk);
  }},
  zoomies:{label:'💨 Zoomies',async run(tk){
    setFace('party');say('ZOOMIES!!! 💨');const R=3.5,fr=[];
    for(let i=0;i<=24;i++){const a=i/24*720,r=a*Math.PI/180;fr.push({transform:T({x:R*Math.sin(r),z:R*Math.cos(r),y:i%2?1.2:0,ry:a+90})})}
    an(RIG.tail,[{transform:'rotateX(60deg)'},{transform:'rotateX(60deg)'}],2200,tk).catch(()=>{});
    await an(RIG.rig,fr,2200,tk,'linear');
    await an(RIG.rig,[{transform:T({z:R,ry:810})},{transform:T({z:R,ry:720})}],300,tk);
    setFace('dizzy');say('where am I 😵‍💫');fx('star');fx('star');
    await an(RIG.rig,[0,1,2,3,4,5].map(i=>({transform:T({z:R,ry:720,rz:[0,12,-12,9,-6,0][i]})})),1500,tk);
    await wait(700,tk);
  }},
  laser:{label:'🔴 Chase the laser',async run(tk){
    setFace('happy');say('a red dot?! 🔴');
    const dot=prop(`translate3d(${6*U}px,0px,${6*U}px)`);box(dot,[0,.06,0],[1,.12,1],['#ff2d55','#ff5577']);
    let x0=0,z0=0,a0=0,d=[6,6];
    await wait(500,tk);
    for(const [x,z] of [[5,5],[-5,4],[-4,-5],[5,-3]]){
      await an(dot,[{transform:`translate3d(${d[0]*U}px,0px,${d[1]*U}px)`},{transform:`translate3d(${x*U}px,0px,${z*U}px)`}],320,tk);d=[x,z];
      const a=ang(Math.atan2(x-x0,z-z0)*180/Math.PI,a0);
      await an(RIG.rig,[{transform:T({x:x0,z:z0,ry:a0})},{transform:T({x:x0,z:z0,ry:a})}],240,tk);
      say(['*wiggle wiggle*','*butt wiggle intensifies*','hehehe','focus…'][Math.floor(Math.random()*4)]);
      await an(RIG.rig,[0,1,2,3,4,5,6].map(i=>({transform:T({x:x0,z:z0,ry:a+(i%2?7:-7),rx:-6})})),560,tk,'linear');
      const nx=x0+(x-x0)*.55,nz=z0+(z-z0)*.55;say('POUNCE!');
      await an(RIG.rig,[{transform:T({x:x0,z:z0,ry:a,rx:-6})},{transform:T({x:(x0+nx)/2,z:(z0+nz)/2,y:6,ry:a,rx:10})},{transform:T({x:nx,z:nz,ry:a})}],430,tk,'ease-out');
      x0=nx;z0=nz;a0=a;
    }
    dot.remove();setFace('shock');say('where did it GO?? 😾');fx('shock',{x:stage.clientWidth/2+40,y:stage.clientHeight*.25});
    await an(RIG.head,[{transform:'rotateY(0deg)'},{transform:'rotateY(-35deg)'},{transform:'rotateY(35deg)'},{transform:'rotateY(0deg)'}],1300,tk);
    await wait(600,tk);
  }},
  box:{label:'📦 If I fits I sits',async run(tk){
    setFace('shock');say('is that… a BOX?! 📦');
    const card=['#d9a066','#c98f55'],H0=`translate3d(0px,${-26*U}px,0px)`,bx=prop(H0);
    box(bx,[0,.25,1.5],[12,.5,18],card);box(bx,[-5.7,3,1.5],[.6,6,18],card);box(bx,[5.7,3,1.5],[.6,6,18],card);
    box(bx,[0,3,10.5],[12,6,.6],card,{front:tex(12,6,(x)=>{noise(x,12,6,card[0],card[1],44);for(let i=0;i<12;i++)px(x,i,0,'#e9c58f');grid(x,4,2,['.XX.','XXXX','.XX.'],{X:'#a8703c'})})});
    box(bx,[0,3,-7.5],[12,6,.6],card);
    an(RIG.head,[{transform:'rotateX(0deg)'},{transform:'rotateX(28deg)'}],400,tk).catch(()=>{});
    await wait(500,tk);setFace('party');say('wheee!');
    an(RIG.head,[{transform:'rotateX(28deg)'},{transform:'rotateX(0deg)'}],300,tk).catch(()=>{});
    await an(RIG.rig,[{transform:T()},{transform:T({y:13})}],380,tk,'ease-out');
    await an(bx,[{transform:H0},{transform:'translate3d(0px,0px,0px)'}],320,tk,'ease-in');
    await an(RIG.rig,[{transform:T({y:13})},{transform:T({y:1})}],420,tk,'ease-in');
    setFace('content');say('if I fits, I sits 😌');
    await an(RIG.rig,[{transform:T({y:1})},{transform:T({y:1,sy:.94})},{transform:T({y:1})}],500,tk);
    await wait(1500,tk);say('this is my house now');await wait(1300,tk);
  }},
  loaf:{label:'🍞 Loaf mode',async run(tk){
    setFace('content');say('loaf mode activated 🍞');
    an(RIG.tail,[{transform:'rotateX(0deg)'},{transform:'rotateX(82deg) rotateZ(25deg)'}],500,tk).catch(()=>{});
    await an(RIG.rig,[{transform:T()},{transform:T({y:-2})}],500,tk);
    RIG.legs.forEach(l=>l.parentNode.style.visibility='hidden');
    fx('bread');
    await an(RIG.rig,[0,1,2,3,4].map(i=>({transform:T({y:-2,sy:i%2?1.04:1})})),2400,tk);
    say('orange cat → orange bread');fx('bread');await wait(1500,tk);
    RIG.legs.forEach(l=>l.parentNode.style.visibility='');
    await an(RIG.rig,[{transform:T({y:-2})},{transform:T()}],400,tk);
  }},
  cucumber:{label:'🥒 Cucumber panic',async run(tk){
    setFace('content');say('just chilling… 😌');
    const C0=`translate3d(${-18*U}px,0px,${-8.5*U}px)`,cu=prop(C0);
    box(cu,[0,1,0],[6,2,2],['#4caf50','#3d9142'],{top:tex(6,2,(x)=>{noise(x,6,2,'#4caf50','#7bd17f',5,.3)})});
    await an(cu,[{transform:C0},{transform:`translate3d(${-1*U}px,0px,${-8.5*U}px)`}],1600,tk,'ease-out');
    say('…');await wait(600,tk);
    await an(RIG.head,[{transform:'rotateY(0deg)'},{transform:'rotateY(-60deg)'}],450,tk);
    setFace('shock');say('!!!!!!');fx('shock',{x:stage.clientWidth/2-30,y:stage.clientHeight*.2});
    await wait(250,tk);
    an(RIG.head,[{transform:'rotateY(-60deg)'},{transform:'rotateY(0deg)'}],400,tk).catch(()=>{});
    say('AAAA CUCUMBER!!! 🥒');
    await an(RIG.rig,[{transform:T()},{transform:T({x:2,z:3,y:15,ry:90,rz:-15,s:1.15}),offset:.45},{transform:T({x:4,z:4,y:4,ry:170,s:1.15}),offset:.8},{transform:T({x:4,z:4,ry:180,s:1.1})}],1000,tk,'ease-out');
    await an(cu,[{transform:`translate3d(${-1*U}px,0px,${-8.5*U}px)`},{transform:`translate3d(${-20*U}px,0px,${-8.5*U}px) rotateX(-720deg)`}],1000,tk,'ease-in');
    cu.remove();
    await an(RIG.rig,[{transform:T({x:4,z:4,ry:180,s:1.1})},{transform:T({x:4,z:4,ry:0})}],600,tk);
    setFace('derp');say('…I wasn\'t scared. that was a dance move');await wait(2100,tk);
  }},
  belly:{label:'🙃 Belly rub trap',async run(tk){
    setFace('content');say('*flops over*');
    await an(RIG.rig,[{transform:T()},{transform:T({x:-7,y:5,rz:90})}],650,tk,'cubic-bezier(.3,1.3,.5,1)');
    say('belly rub? 🥺');
    await Promise.all(RIG.legs.map((l,i)=>an(l,[0,1,2,3,4,5,6].map(k=>({transform:`rotateX(${(k+i)%2?28:-28}deg)`})),1400,tk)));
    setFace('smug');say('IT\'S A TRAP 😼');fx('shock',{x:stage.clientWidth/2-60,y:stage.clientHeight*.3});
    await Promise.all(RIG.legs.slice(2).map((l,i)=>an(l,[0,1,2,3,4,5,6,7,8].map(k=>({transform:`rotateX(${(k+i)%2?-70:0}deg)`})),900,tk,'linear')));
    await an(RIG.rig,[{transform:T({x:-7,y:5,rz:90})},{transform:T()}],500,tk);
    say('you fell for it 😹');await wait(1200,tk);
  }}
};
const flap=v=>{if(v)stage.style.setProperty('--flap',v);else stage.style.removeProperty('--flap')};
const BEE_TRICKS={
  flower:{label:'🌸 Visit the flower',async run(tk){
    setFace('happy');say('I smell nectar… 🌸');
    const F0=`translate3d(${-6*U}px,0px,${5*U}px)`,fp=prop(F0);
    box(fp,[0,1.5,0],[.8,3,.8],['#5cbf60','#4caf50']);box(fp,[-1,1.4,0],[1.6,.6,.8],['#5cbf60','#4caf50']);
    box(fp,[0,4.2,0],[3,3,1.2],['#ffe27a','#ffd650']);
    [[0,2.2],[0,-2.2],[2.2,0],[-2.2,0]].forEach(([a,b])=>box(fp,[a,4.2+b,-.3],[2,2,.8],['#ff9ec4','#ff86b6']));
    const gl=glowDiv(fp,0,4.2,-1,12);
    await wait(500,tk);flap('.05s');
    await an(BEE.rig,[{transform:T()},{transform:T({y:7,rz:-6})}],600,tk,'ease-out');
    await an(BEE.rig,[{transform:T({y:7,rz:-6})},{transform:T({x:-3,z:2.5,y:11,ry:-50,rz:8})},{transform:T({x:-6,z:5,y:9.2,ry:0})}],1100,tk);
    setFace('love');say('slurp slurp 🍯');
    an(gl,[{opacity:0},{opacity:1}],600,tk).catch(()=>{});
    an(fp,[0,1,2,3,4].map(i=>({transform:F0+` rotateZ(${[0,7,-7,5,0][i]}deg)`})),1400,tk).catch(()=>{});
    fx('star',{x:stage.clientWidth*.34,y:stage.clientHeight*.38});fx('love',{x:stage.clientWidth*.3,y:stage.clientHeight*.42});
    await an(BEE.rig,[0,1,2,3,4,5,6].map(i=>({transform:T({x:-6,z:5,y:i%2?9.9:9.2})})),1600,tk);
    say('look, the flower is SHINING ✨');fx('star',{x:stage.clientWidth*.28,y:stage.clientHeight*.35});
    await an(BEE.rig,[{transform:T({x:-6,z:5,y:9.2})},{transform:T({x:-3,z:3,y:11,ry:40,rz:-8})},{transform:T({y:7,ry:0})},{transform:T()}],1300,tk);
    flap();setFace('party');say('made honey! 🍯');fx('honey');fx('honey');await wait(1600,tk);
  }},
  fly:{label:'✈️ Fly around',async run(tk){
    setFace('party');say('bzzz, take off! ✈️');flap('.05s');
    await an(BEE.rig,[{transform:T()},{transform:T({y:6,rz:-5})}],600,tk,'ease-out');
    const R=6,fr=[];for(let i=0;i<=32;i++){const a=i/32*720,r=a*Math.PI/180;fr.push({transform:T({x:R*Math.sin(r),z:R*Math.cos(r)-R,y:5+1.2*Math.sin(r*2),ry:a+90,rz:-16})})}
    an(BEE.rig,[{transform:T({y:6,rz:-5})},{transform:T({z:-R,y:5,ry:90,rz:-16})}],1,tk).catch(()=>{});
    say('wheee, look at me go!');
    await an(BEE.rig,fr,3600,tk,'linear');
    await an(BEE.rig,[{transform:T({z:0,y:5,ry:810,rz:-16})},{transform:T({y:4,ry:720})},{transform:T({ry:720})}],900,tk,'ease-in-out');
    flap();setFace('happy');say('smooth landing 😎');await wait(1300,tk);
  }},
  loop:{label:'🔄 Loop-de-loop',async run(tk){
    setFace('happy');say('watch this! 👀');flap('.05s');
    await an(BEE.rig,[{transform:T()},{transform:T({y:5})}],500,tk,'ease-out');
    const fr=[];for(let i=0;i<=24;i++){const a=i/24*360,r=a*Math.PI/180;fr.push({transform:T({z:4*Math.sin(r),y:9-4*Math.cos(r),rx:a})})}
    setFace('party');say('wheeeee!!');
    await an(BEE.rig,fr,1500,tk,'ease-in-out');
    await an(BEE.rig,[{transform:T({y:5,rx:360})},{transform:T({rx:360})}],500,tk);
    flap();say('ta-daa! 🎉');fx('star');fx('party');await wait(1300,tk);
  }},
  waggle:{label:'💃 Waggle dance',async run(tk){
    setFace('party');say('the waggle dance! 💃');
    let base=0;
    for(const side of [1,-1]){
      await an(BEE.rig,[0,1,2,3,4,5,6,7,8,9,10].map(i=>({transform:T({z:-3+i*.6,ry:base,rz:i%2?16:-16})})),1400,tk,'linear');
      if(side===1)say('this is how bees tell friends where the flowers are 🐝');
      const pts=[[0,3,0],[3*side,3,90],[4.5*side,0,180],[3*side,-3,270],[0,-3,360]];
      await an(BEE.rig,pts.map(([x,z,r])=>({transform:T({x,z,ry:base+side*r})})),1300,tk,'linear');
      base+=side*360;
    }
    say('flowers: that way ↗, 3 minutes!');await wait(1500,tk);
  }},
  bonk:{label:'💥 Bonk the screen',async run(tk){
    setFace('happy');say('hello? anyone in there? 👋');flap('.05s');
    await an(BEE.rig,[{transform:T()},{transform:T({y:6})}],500,tk,'ease-out');
    await an(BEE.rig,[{transform:T({y:6})},{transform:T({z:20,y:9,ry:0,rx:8})}],650,tk,'ease-in');
    setFace('shock');say('BONK! 💥');fx('shock',{x:stage.clientWidth/2,y:stage.clientHeight*.25});
    await an(BEE.rig,[{transform:T({z:20,y:9,rx:8})},{transform:T({z:6,y:7,rx:-35,rz:25}),offset:.5},{transform:T({z:0,y:0,rz:0})}],900,tk,'ease-in');
    flap();setFace('dizzy');say('who put a screen there 😵‍💫');fx('star');fx('star');
    await an(BEE.rig,[0,1,2,3,4,5].map(i=>({transform:T({rz:[0,10,-10,7,-4,0][i]})})),1400,tk);await wait(500,tk);
  }}
};
const FLOWER_TRICKS={
  bloom:{label:'🌷 Bloom',async run(tk){
    setFace('sleeping');say('shh… I\'m just a bud 🌱');
    await Promise.all(FL.folds.map(f=>an(f,[{transform:'rotateX(0deg)'},{transform:'rotateX(-85deg)'}],500,tk)));
    await an(FL.head,[0,1,2,3,4].map(i=>({transform:`rotateZ(${[0,6,-6,4,0][i]}deg)`})),900,tk);
    say('…');await wait(500,tk);
    setFace('party');say('ta-daa! full bloom ✨');
    an(FL.glow,[{opacity:0},{opacity:1}],400,tk).catch(()=>{});
    an(FL.petals,[{transform:'rotateZ(0deg)'},{transform:'rotateZ(360deg)'}],1400,tk,'ease-out').catch(()=>{});
    await Promise.all(FL.folds.map(f=>an(f,[{transform:'rotateX(-85deg)'},{transform:'rotateX(14deg)'},{transform:'rotateX(0deg)'}],800,tk,'ease-out')));
    fx('star');fx('love');fx('star');await wait(900,tk);fx('star');fx('star');await wait(1200,tk);
  }},
  sun:{label:'☀️ Sunshine',async run(tk){
    setFace('happy');say('is that… the sun? ☀️');
    fx('sun',{stick:true,x:60,y:36});
    await an(FL.head,[{transform:'rotateY(0deg)'},{transform:'rotateY(-32deg) rotateX(14deg)'}],700,tk);
    setFace('love');an(FL.glow,[{opacity:0},{opacity:1}],700,tk).catch(()=>{});
    for(let i=0;i<4;i++){fx('star');await wait(350,tk)}
    setFace('party');say('I\'m SHINING ✨');
    await an(FL.petals,[{transform:'rotateZ(0deg)'},{transform:'rotateZ(360deg)'}],1800,tk,'ease-in-out');
    say('sunshine is free. go outside for 5 minutes? 🌞');await wait(1600,tk);
  }},
  water:{label:'💧 Water me',async run(tk){
    setFace('thirsty');say('water… please… 💧');
    an(FL.head,[{transform:'rotateX(0deg)'},{transform:'rotateX(-45deg)'}],700,tk).catch(()=>{});
    an(FL.plant,[{transform:'rotateZ(0deg)'},{transform:'rotateZ(10deg)'}],700,tk).catch(()=>{});
    FL.leaves.forEach((l,i)=>an(l,[{transform:'rotateZ(0deg)'},{transform:`rotateZ(${i?38:-38}deg)`}],700,tk).catch(()=>{}));
    const C0=`translate3d(${16*U}px,${-20*U}px,0px)`,can=prop(C0);
    box(can,[0,0,0],[4,3,3],['#7cc4ff','#5fb2f5']);box(can,[-3,.8,0],[2.4,.8,.8],['#7cc4ff','#5fb2f5']);box(can,[0,2,0],[2.6,.5,.5],['#5fb2f5','#4aa3ea']);
    await wait(900,tk);
    await an(can,[{transform:C0},{transform:`translate3d(${8*U}px,${-21*U}px,0px)`}],700,tk,'ease-out');
    await an(can,[{transform:`translate3d(${8*U}px,${-21*U}px,0px)`},{transform:`translate3d(${8*U}px,${-21*U}px,0px) rotateZ(-38deg)`}],400,tk);
    say('glug glug glug 💦');
    const W=stage.clientWidth,H=stage.clientHeight;
    for(let i=0;i<14;i++){const r=document.createElement('div');r.className='rain';r.dataset.fx=1;r.style.left=(W/2+20+Math.random()*50)+'px';r.style.top=(H*.12+Math.random()*20)+'px';stage.appendChild(r);setTimeout(()=>r.remove(),950);await wait(110,tk)}
    an(can,[{transform:`translate3d(${8*U}px,${-21*U}px,0px) rotateZ(-38deg)`},{transform:`translate3d(${18*U}px,${-24*U}px,0px)`}],700,tk,'ease-in').catch(()=>{});
    setFace('party');say('thank you!! I feel ALIVE ✨');
    an(FL.head,[{transform:'rotateX(-45deg)'},{transform:'rotateX(8deg)'},{transform:'rotateX(0deg)'}],700,tk,'ease-out').catch(()=>{});
    FL.leaves.forEach((l,i)=>an(l,[{transform:`rotateZ(${i?38:-38}deg)`},{transform:`rotateZ(${i?-12:12}deg)`},{transform:'rotateZ(0deg)'}],700,tk,'ease-out').catch(()=>{}));
    an(FL.glow,[{opacity:0},{opacity:1}],600,tk).catch(()=>{});
    await an(FL.plant,[{transform:'rotateZ(10deg)'},{transform:'rotateZ(0deg) scale3d(1,1.25,1)'},{transform:'scale3d(1,1,1)'}],800,tk,'ease-out');
    fx('star');fx('star');fx('love');
    say('now you drink some water too 💧');await wait(1700,tk);
  }}
};

/* Tricks any pet can do (they move the whole pet), used by the pets without
   their own tricks and by the flat pixel style. */
const GENERIC_TRICKS={
  dance:{label:'💃 Dance',async run(tk){
    setFace('party');say(pick(['dance time! 💃','watch my moves!','la la la 🎶']));
    const fr=[];for(let i=0;i<=8;i++)fr.push({transform:T({x:i%2?1.2:-1.2,y:i%2?2.2:0,rz:i%2?-10:10})});
    await an(ANIM,fr,1700,tk,'ease-in-out');
    await an(ANIM,[{transform:T()},{transform:T({y:3,ry:180})},{transform:T({ry:360})}],750,tk);
    await an(ANIM,[{transform:T()},{transform:T({y:4.5,sy:1.08})},{transform:T({sy:.9})},{transform:T()}],600,tk,'ease-out');
    say('ta-daa! ✨');fx('star');fx('love');await wait(900,tk);
  }},
  hop:{label:'🐸 Boing',async run(tk){
    setFace('happy');say('boing boing!');
    for(let i=0;i<3;i++){await an(ANIM,[{transform:T({sy:.85})},{transform:T({y:3.5,sy:1.1})},{transform:T({sy:.9})},{transform:T()}],560,tk,'ease-out')}
    await wait(500,tk);
  }},
  spin:{label:'🌀 Spin',async run(tk){
    setFace('party');say('wheeee!');
    await an(ANIM,[{transform:T()},{transform:T({ry:720,y:1.5})},{transform:T({ry:720})}],1300,tk);
    setFace('dizzy');say('the room is spinning 😵‍💫');fx('star');await wait(1300,tk);
  }},
  peek:{label:'👀 Look around',async run(tk){
    setFace('smug');say(pick(['what\'s over there? 👀','hmm…','is someone there?']));
    await an(ANIM,[{transform:T()},{transform:T({ry:-35})},{transform:T({ry:-35})},{transform:T({ry:35})},{transform:T({ry:35})},{transform:T()}],2200,tk);
    setFace('happy');await wait(600,tk);
  }}
};
