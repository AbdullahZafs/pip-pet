/* Extras on top of characters.js:
   - 3 more blocky pets: Frost the penguin, Chippy the computer chip, Button the mushroom
   - grounds: lilac, grass block, snow block, sand block, stone block
   - hats (3D cubes + flat pixel versions), and where each pet wears them
   All our own designs, blocky "Minecraft-style" look but no Mojang characters. */

/* ---------- new pets ---------- */
Object.assign(C,{
  penguin:{name:'Frost',kind:'the penguin',w:10,h:12,ey:4,my:8,base:'#f5f7ff',shade:'#e8edf8',blush:'#ff9fc0',outline:'#1f2440',
    extra:(c,w,h)=>{const N='#2b3156',N2='#343b66';
      for(let y=0;y<h;y++)for(let x=0;x<w;x++){const edge=y<3||x===0||x===w-1||(y<5&&(x===1||x===w-2));if(edge)px(c,x,y,rnd(x,y,5)<.25?N2:N)}
      px(c,4,7,'#ffa62b');px(c,5,7,'#ffa62b')},
    about:'Chilled out and a little clumsy. Waddles, slides on its belly, and reminds you that even penguins drink water.',
    lines:{happy:['hello from the ice ❄️','chill vibes only 🐧','waddle waddle, hi!'],love:['penguin hug! 💙','you\'re ice-cream nice 🍦','aww, I\'m melting'],
      party:['SLIDE TIME! 🎉','belly slide yay!!','waddle dance!'],tired:['my eyes are frozen… look away? 👀','blink blink, 20 seconds','look at the far-away icebergs 🧊'],
      thirsty:['even penguins drink water 💧','glass of water? no ice needed','water please 🥤'],sad:['too much scrolling… I\'m melting 🥺','come back to the iceberg?','my flippers are sad'],
      sleeping:['zzz… snowy dreams','zzz… 🐧','shh, iceberg nap']}},
  chip:{name:'Chippy',kind:'the computer chip',w:10,h:10,ey:3,my:6,base:'#7c8cf5',shade:'#6f7fe8',blush:'#ff9fc0',outline:'#2d3170',
    extra:(c,w,h)=>{const Gd='#ffd23f';[[0,0],[w-1,0],[0,h-1],[w-1,h-1]].forEach(([x,y])=>px(c,x,y,Gd));for(let x=2;x<w-2;x+=3)px(c,x,h-1,'#9aa6ff')},
    about:'A tiny CPU with a big heart. Talks in computer jokes and overclocks with joy when you take a break.',
    lines:{happy:['all systems happy 💾','CPU at 1% stress 😎','fetch, decode, smile!'],love:['❤️ loaded into memory','you\'re my favourite input','beep boop, thank you'],
      party:['OVERCLOCKED WITH JOY 🎉','break.exe ran successfully','beep beep hooray!'],tired:['your eyes need a cooldown 👀','screen time overheating… look away','20 second pause instruction'],
      thirsty:['water cooling required 💧','low on H2O, please refill','sip = system update'],sad:['infinite scroll loop detected 🥺','error 404: break not found','ctrl+w that tab?'],
      sleeping:['sleep mode… zzz','zzz… dreaming in binary','powering down, goodnight']}},
  shroom:{name:'Button',kind:'the mushroom',w:8,h:6,ey:1,my:4,base:'#fff1dc',shade:'#f6e3c8',blush:'#ff9fb4',outline:'#a8352d',extra:null,
    about:'A small forest friend with a big red cap. Loves rain, shade and you going outside for a bit.',
    lines:{happy:['hi! fresh from the forest 🍄','growing nicely today','spore-tacular day!'],love:['mushroom hug 💗','you make me grow','aww, thank you!'],
      party:['BOING! 🎉','fun-gi time!!','mushroom party!'],tired:['look at the trees far away 🌳','eyes need shade, like me','20 seconds, look out the window'],
      thirsty:['I need rain… you need water 💧','drink some water, I\'ll wait','drip drip please'],sad:['too much scrolling, not enough sun 🥺','I\'m wilting…','come back outside?'],
      sleeping:['zzz… forest dreams','zzz… 🍄','shh, mushrooms nap in the dark']}}
});
ORDER.push('penguin','chip','shroom');

/* Orbit the space critter: an original big-eared alien pet */
C.orbit={name:'Orbit',kind:'the space critter',w:10,h:8,ey:2,my:6,base:'#7fd6b4',shade:'#72cca9',blush:'#ff9fbe',outline:'#2f7d63',
  extra:(c)=>{[[1,1],[8,1],[0,5],[9,6]].forEach(([x,y])=>px(c,x,y,'#5fc29c'))},
  about:'A curious little critter from another planet. Big ears, bigger feelings: they droop when you scroll, and perk up when you take a break.',
  lines:{happy:['beep! hello, earthling 🪐','best planet, best human','orbiting around you today'],love:['my ears are wiggling 💗','earthlings are the best','beep boop, thank you!'],
    party:['zero gravity dance! 🎉','break time = space time','woo-hoo, earthling!'],tired:['so… exhausted… look away for me? 😩','my eyes are pulling down','20 seconds of looking far away, please'],
    thirsty:['water: the best thing on Earth 💧','one glass for the earthling?','thirsty from space travel'],sad:['you went to the reels planet… 🥺','I miss you, earthling','come back to orbit?'],
    sleeping:['zzz… dreaming of stars','zzz… 🪐','shh, space nap']}};
ORDER.push('orbit');

/* Coco the monkey and Ember the dragon (both original) */
C.monkey={name:'Coco',kind:'the cheeky monkey',w:10,h:8,ey:2,my:6,base:'#efcfb2',shade:'#e6c3a4',blush:'#ff9f8f',outline:'#4a3320',
  extra:(c)=>{[0,9].forEach(x=>{for(let y=0;y<4;y++)px(c,x,y,'#8a6a4a')});for(let x=0;x<10;x++)px(c,x,0,'#8a6a4a')},
  about:'A cheeky little monkey who always has a plan. Thinks hard about water, panics at reels, and has a big-brain moment every time you take a break.',
  lines:{happy:['heh. I know something you don\'t 😏','what are we planning today?','cheeky mode: on'],love:['ook ook! 💗','you\'re my favourite human','banana-level happy'],
    party:['big brain move! 🧠','that break? genius.','smartest human alive 🎉'],tired:['my brain needs a nap…','eyes off the screen, please','20 seconds, look at a tree 🌳'],
    thirsty:['hmm… what if… we drank water? 🤔','thinking about water… 💧','a sip would be smart'],sad:['AAAH not the reels! 😱','panic mode! close it!','my head hurts from scrolling 😩'],
    sleeping:['zzz… banana dreams','zzz… 🐒','shh, monkey nap']}};
C.dragon={name:'Ember',kind:'the little dragon',w:10,h:8,ey:2,my:6,base:'#34466b',shade:'#2f3f62',blush:'#ff8fab',outline:'#141a2a',
  extra:(c)=>{px(c,4,0,'#273654');px(c,5,0,'#273654')},
  about:'A small, curious dragon with a big gummy grin. Goes puppy-eyed when you scroll, and gives you the side-eye if you keep going.',
  lines:{happy:['rawr! (that means hi) 🐉','big grin, big day','tiny dragon, huge smile'],love:['blep 😛','you\'re my favourite human','*happy dragon noises*'],
    party:['blep blep! break time! 🎉','tiny wings, big dance','fire-breathing happiness 🔥'],tired:['my eyes are smoking… rest them?','look far away, like over a mountain','20 seconds, then fly again'],
    thirsty:['even dragons need water 💧','one glass? for me?','my fire is getting dry'],sad:['*puppy eyes* please close it 🥺','you\'re scrolling… again?','come back to me?'],
    sleeping:['zzz… curled up in my cave','zzz… 🐉','shh, dragon nap']}};
ORDER.push('monkey','dragon');
BUILD.monkey=(root,m)=>{const F=['#8a6a4a','#7f6142'],S=['#efcfb2','#e6c3a4'];
  box(root,[0,2.6,0],[7,4.6,6],F);box(root,[0,2.6,3.05],[4.2,3.6,.1],S);
  [-1,1].forEach(s=>box(root,[s*2,.3,.8],[2.2,.6,3],['#6f5236','#664b31']));
  faceEl=box(root,[0,8.6,0],[10,8,8],F,{front:faceURL('monkey',m)}).front;
  [-1,1].forEach(s=>{box(root,[s*5.6,9,0],[1.2,3,3],F);box(root,[s*5.9,9,.2],[.6,2,2],['#d9a98a','#d09e80'])});
  const t=g(root,'','wag');box(t,[4,2,-3.6],[1,1,4],F);box(t,[4,3.5,-5.2],[1,3,1],F);
};
BUILD.dragon=(root,m)=>{const B=['#34466b','#2f3f62'],L=['#9fc0ec','#93b5e4'],H=['#d9e2f0','#cbd6e8'];
  box(root,[0,2.6,0],[7,4.6,6],B);box(root,[0,2.6,3.05],[4.2,3.6,.1],L);
  [-1,1].forEach(s=>box(root,[s*2,.3,.8],[2.2,.6,3],['#273654','#22304b']));
  faceEl=box(root,[0,8.6,0],[10,8,8],B,{front:faceURL('dragon',m)}).front;
  [-1,1].forEach(s=>{box(root,[s*3,13.6,-1],[1.2,2.2,1.2],H);box(root,[s*3.4,15,-1.6],[1,1.2,1],H)});
  [-1,1].forEach(s=>{const pos=g(root,`translate3d(${s*3.5*U}px,${-6*U}px,${-3*U}px)`),w=g(pos,'',s<0?'flapL':'flapR');box(w,[s*2.5,0,0],[5,.4,3],['#273654','#22304b'])});
  box(root,[0,2,-4.2],[1.2,1.2,3],B);box(root,[0,2.4,-6.2],[1.6,.4,1.6],['#273654','#22304b']);
};
BUILD.orbit=(root,m)=>{
  const B=['#7fd6b4','#72cca9'],IN=['#c8f2e2','#b8ecd8'];
  box(root,[0,2.6,0],[7,4.6,6],B);box(root,[0,2.6,3.05],[4.4,3.4,.1],IN);
  [-1,1].forEach(s=>box(root,[s*2,.3,.8],[2.2,.6,3],['#5fc29c','#56b891']));
  faceEl=box(root,[0,8.6,0],[10,8,8],B,{front:faceURL('orbit',m)}).front;
  [-1,1].forEach(s=>{const pos=g(root,`translate3d(${s*4.6*U}px,${-11.5*U}px,0px)`),ear=g(pos,'',s<0?'orbEarL':'orbEarR');
    box(ear,[s*2.6,1.2,0],[5.6,2.4,1.2],B,{front:tex(6,3,(x)=>{noise(x,6,3,B[0],B[1],4);for(let i=1;i<5;i++)px(x,i,1,IN[0])})})});
  box(root,[0,13.6,0],[.6,2.2,.6],['#5fc29c','#56b891']);const st=g(root,'','blink');box(st,[0,15.2,0],[1.2,1.2,1.2],['#ffd23f','#ffc61a']);
};


BUILD.penguin=(root,m)=>{
  const N=['#2b3156','#343b66'],O=['#ffa62b','#f59a1c'];
  faceEl=box(root,[0,6.5,0],[10,12,8],N,{front:faceURL('penguin',m)}).front;
  [-1,1].forEach(s=>{const pos=g(root,`translate3d(${s*5.3*U}px,${-10*U}px,0px)`),fl=g(pos,'',s<0?'flipL':'flipR');box(fl,[s*.5,-3,0],[1,6,4],N)});
  [-1,1].forEach(s=>box(root,[s*2.5,.25,2],[3,.5,4],O));
  box(root,[0,7.5,4.4],[2,1,1],O);
};
BUILD.chip=(root,m)=>{
  const B=['#7c8cf5','#6f7fe8'],S=['#d8dce8','#c4c9d8'];
  const top=tex(10,4,(x)=>{noise(x,10,4,'#2d3170','#3a3f88',3);px(x,4,1,'#ffd23f');px(x,5,1,'#ffd23f');px(x,4,2,'#ffd23f');px(x,5,2,'#ffd23f')});
  faceEl=box(root,[0,5.5,0],[10,10,4],B,{front:faceURL('chip',m),top}).front;
  [2.5,5.5,8.5].forEach(y=>[-1,1].forEach(s=>box(root,[s*5.5,y,0],[1,1,2],S)));
  [-1,1].forEach(s=>box(root,[s*2.5,.25,0],[1.5,.5,2],S));
  box(root,[3,11.5,0],[.6,2,.6],S);const led=g(root,'','blink');box(led,[3,13,0],[1.2,1.2,1.2],['#ff5c7a','#ff3d64']);
};
BUILD.shroom=(root,m)=>{
  const R=['#e8453c','#d93a32'];
  const spots=(w,h,seed)=>tex(w,h,(x)=>{noise(x,w,h,R[0],R[1],seed);for(let i=0;i<w*h/9;i++){const a=Math.floor(rnd(i,1,seed)*w),b=Math.floor(rnd(i,2,seed)*h);px(x,a,b,'#ffffff')}});
  faceEl=box(root,[0,3.5,0],[8,6,7],[C.shroom.base,C.shroom.shade],{front:faceURL('shroom',m)}).front;
  [-1,1].forEach(s=>box(root,[s*2,.25,1.5],[2.4,.5,3],['#f3d9b8','#e8c9a3']));
  box(root,[0,8.5,0],[14,3,14],R,{top:spots(14,14,7),front:spots(14,3,8),back:spots(14,3,9),left:spots(14,3,10),right:spots(14,3,11),bottom:tex(14,14,(x)=>noise(x,14,14,'#f3d9b8','#e3c39a',4,.4))});
  box(root,[0,10.5,0],[10,1,10],R,{top:spots(10,10,12)});
};

/* flat pixel versions of the new pets (20 x 18) */
const SPRITE_EXTRA={
  penguin(x,m){const ox=5,oy=4;x.drawImage(faceCanvas('penguin',m),ox,oy);
    for(let j=6;j<12;j++){px(x,ox-1,oy+j,'#2b3156');px(x,ox+10,oy+j,'#2b3156')}
    [1,2,7,8].forEach(d=>px(x,ox+d,oy+12,'#ffa62b'))},
  chip(x,m){const ox=5,oy=6;x.drawImage(faceCanvas('chip',m),ox,oy);
    [2,5,8].forEach(j=>{px(x,ox-1,oy+j,'#c4c9d8');px(x,ox+10,oy+j,'#c4c9d8')});
    px(x,ox+8,oy-1,'#c4c9d8');px(x,ox+8,oy-2,'#ff5c7a');[2,7].forEach(d=>px(x,ox+d,oy+10,'#c4c9d8'))},
  shroom(x,m){const ox=6,oy=10;x.drawImage(faceCanvas('shroom',m),ox,oy);
    for(let j=0;j<5;j++){const ww=j===0?8:j===1?12:14;for(let i=0;i<ww;i++){const xx=10-ww/2+i;px(x,xx,oy-5+j,(rnd(i,j,4)<.18&&j<4)?'#ffffff':'#e8453c')}}
    [1,2,5,6].forEach(d=>px(x,ox+d,oy+6,'#f3d9b8'))}
};

/* ---------- grounds ---------- */
const GROUNDS={
  lilac:{name:'Lilac',h:1.5,side:['#d9ccff','#cdbdff'],
    top:()=>tex(16,16,(x,w,h)=>{noise(x,w,h,'#ece4ff','#e0d5ff',21);
      [[3,3],[11,4],[6,10],[13,12],[2,13],[9,7]].forEach(([a,b])=>{px(x,a,b,'#ffd23f');px(x,a-1,b,'#ffb3cd');px(x,a+1,b,'#ffb3cd');px(x,a,b-1,'#ffb3cd');px(x,a,b+1,'#ffb3cd')})})},
  grass:{name:'Grass block',h:3,side:['#8b5a2b','#7a4e25'],
    top:()=>tex(16,16,(x,w,h)=>{noise(x,w,h,'#6cc04a','#5aa83c',31,.3);for(let i=0;i<10;i++)px(x,Math.floor(rnd(i,3,2)*16),Math.floor(rnd(i,4,2)*16),'#86d65f')}),
    face:()=>tex(32,6,(x,w,h)=>{noise(x,w,h,'#8b5a2b','#7a4e25',32,.3);for(let i=0;i<w;i++){px(x,i,0,rnd(i,0,1)<.3?'#5aa83c':'#6cc04a');px(x,i,1,'#5aa83c');if(rnd(i,2,3)<.4)px(x,i,2,'#5aa83c')}
      for(let i=0;i<8;i++)px(x,Math.floor(rnd(i,7,3)*w),3+Math.floor(rnd(i,8,3)*3),'#a9a9a9')})},
  snow:{name:'Snow block',h:3,side:['#8b5a2b','#7a4e25'],
    top:()=>tex(16,16,(x,w,h)=>noise(x,w,h,'#f7faff','#e3ecf8',41,.25)),
    face:()=>tex(32,6,(x,w,h)=>{noise(x,w,h,'#8b5a2b','#7a4e25',42,.3);for(let i=0;i<w;i++){px(x,i,0,'#f7faff');px(x,i,1,rnd(i,1,4)<.3?'#e3ecf8':'#f7faff');if(rnd(i,2,4)<.45)px(x,i,2,'#f7faff')}})},
  sand:{name:'Sand block',h:3,side:['#f2d98b','#e8cc76'],
    top:()=>tex(16,16,(x,w,h)=>{noise(x,w,h,'#f2d98b','#e8cc76',51,.3);px(x,4,5,'#ffffff');px(x,11,10,'#ff9fb4')}),
    face:()=>tex(32,6,(x,w,h)=>noise(x,w,h,'#ecd17f','#dfc06a',52,.3))},
  stone:{name:'Stone block',h:3,side:['#9a9a9a','#8a8a8a'],
    top:()=>tex(16,16,(x,w,h)=>{noise(x,w,h,'#a3a3a3','#929292',61,.3);for(let i=0;i<14;i++)px(x,Math.floor(rnd(i,5,6)*16),Math.floor(rnd(i,6,6)*16),'#7d7d7d')}),
    face:()=>tex(32,6,(x,w,h)=>{noise(x,w,h,'#9a9a9a','#8a8a8a',62,.3);for(let i=0;i<10;i++)px(x,Math.floor(rnd(i,5,7)*w),Math.floor(rnd(i,6,7)*h),'#767676')})},
  none:{name:'No ground'}
};
function ground(root,kind){
  const G=GROUNDS[kind]||GROUNDS.lilac;if(!G.h)return;
  const f=G.face&&G.face(),ov={top:G.top()};if(f)Object.assign(ov,{front:f,back:f,left:f,right:f});
  box(root,[0,-G.h/2,0],[16,G.h,16],G.side,ov);
}

/* ---------- hats ---------- */
/* p: pixel version (for the flat style and the shop). b: built from cubes. */
const HAT_INFO={
  party:{name:'Party hat',p:{g:['...W...','..PYP..','..YPY..','.PYPYP.','.YPYPY.','PYPYPYP'],c:{P:'#ff8fb8',Y:'#ffd23f',W:'#ffffff'}},
    b(h){box(h,[0,1,0],[5,2,5],['#ff8fb8','#ff7aa8']);box(h,[0,3,0],[3.6,2,3.6],['#ffd23f','#f5c518']);box(h,[0,4.7,0],[2,1.4,2],['#ff8fb8','#ff7aa8']);box(h,[0,5.9,0],[1.2,1.2,1.2],['#ffffff','#f1f1f1'])}},
  beanie:{name:'Cosy beanie',p:{g:['...WW...','..RRRR..','.RRRRRR.','RRWRRWRR','WWWWWWWW'],c:{R:'#e8453c',W:'#ffffff'}},
    b(h){box(h,[0,1.3,0],[7,2.4,7],['#e8453c','#d93a32']);box(h,[0,.4,0],[7.4,.8,7.4],['#ffffff','#f1f1f1']);box(h,[0,3,0],[2,1.2,2],['#ffffff','#f1f1f1'])}},
  flowers:{name:'Flower crown',p:{g:['P.Y.B.P.','PGYGBGPG'],c:{P:'#ff8fb8',Y:'#ffd23f',B:'#7cc4ff',G:'#5cbf60'}},
    b(h){box(h,[0,.25,0],[7,.5,7],['#5cbf60','#4caf50']);const col=[['#ff8fb8','#ff7aa8'],['#ffd23f','#f5c518'],['#7cc4ff','#5fb2f5']];
      for(let k=0;k<8;k++){const a=k/8*Math.PI*2;box(h,[3.3*Math.sin(a),.9,3.3*Math.cos(a)],[1.4,1.2,1.4],col[k%3])}}},
  cap:{name:'Cool cap',p:{g:['..BBBB....','.BBBBBB...','BBBYBBBB..','BBBBBBBBDD'],c:{B:'#4a7cf0',D:'#2f5fd0',Y:'#ffd23f'}},
    b(h){box(h,[0,1.2,0],[6.6,2.4,6.6],['#4a7cf0','#3f6fe0'],{front:tex(7,2,(x)=>{noise(x,7,2,'#4a7cf0','#3f6fe0',2);px(x,3,0,'#ffd23f')})});box(h,[0,.3,4.6],[6.6,.6,3],['#2f5fd0','#2852b8'])}},
  chef:{name:'Chef hat',p:{g:['.OOOOOO.','OWWWWWWO','OWWWWWWO','.OWWWWO.','.OwwwwO.','.OOOOOO.'],c:{W:'#ffffff',w:'#e2e6ee',O:'#aab3c5'}},
    b(h){box(h,[0,1,0],[6,2,6],['#ffffff','#eef1f6']);box(h,[0,3.3,0],[7.6,2.6,7.6],['#ffffff','#f3f5f9'])}},
  crown:{name:'Golden crown',p:{g:['Y..Y..Y','YY.Y.YY','YYYYYYY','YRYBYRY'],c:{Y:'#ffcf2e',R:'#ff4f6d',B:'#5bb8f5'}},
    b(h){const Gd=['#ffcf2e','#f5b700'];[[0,3],[0,-3]].forEach(([x,z])=>box(h,[x,1,z],[6.6,2,.6],Gd));[[3,0],[-3,0]].forEach(([x,z])=>box(h,[x,1,z],[.6,2,6.6],Gd));
      [-2.7,0,2.7].forEach(x=>[-3,3].forEach(z=>box(h,[x,2.5,z],[1,1,.6],Gd)));box(h,[0,1,3.4],[1,1,.3],['#ff4f6d','#e83a58'])}},
  headphones:{name:'Headphones',p:{g:['..DDDDDD..','.D......D.','D........D','PP......PP','PP......PP'],c:{D:'#3a2b3f',P:'#ff8fb8'}},
    b(h,w){const D=['#3a2b3f','#4a3a50'],P=['#ff8fb8','#ff7aa8'],e=w/2+.6;box(h,[0,1.4,0],[w+1.6,1,1.4],D);
      [-1,1].forEach(s=>{box(h,[s*e,.1,0],[1,2.6,1.4],D);box(h,[s*(e+.2),-2.4,0],[1.6,3,3],P)})}},
  wizard:{name:'Wizard hat',p:{g:['.....P..','....PP..','...PPP..','..PPYP..','..PPPPP.','PPPPPPPP'],c:{P:'#8e6ff0',Y:'#ffd23f'}},
    b(h){const P=['#8e6ff0','#7d5de0'];box(h,[0,.3,0],[8.4,.6,8.4],P);box(h,[0,1.6,0],[5,2,5],P,{front:tex(5,2,(x)=>{noise(x,5,2,P[0],P[1],5);px(x,2,1,'#ffd23f')})});
      box(h,[.3,3.4,0],[3.6,1.8,3.6],P);box(h,[.8,4.9,0],[2.2,1.4,2.2],P);box(h,[1.4,6,0],[1.2,1,1.2],P)}}
};
const HAT_ORDER=['party','beanie','flowers','cap','chef','crown','headphones','wizard'];
function hatURL(id,scale){const P=HAT_INFO[id].p,w=Math.max(...P.g.map(r=>r.length)),h=P.g.length,c=mk(w,h);grid(c.getContext('2d'),0,0,P.g,P.c);
  if(!scale)return c.toDataURL();const s=mk(w*scale,h*scale),x=s.getContext('2d');x.imageSmoothingEnabled=false;x.drawImage(c,0,0,s.width,s.height);return s.toDataURL()}

/* where each pet wears a hat: parent group, height of the head top, forward, head width, size */
let ANIM=null;
const HAT_SPOT={
  bee:()=>({p:BEE&&BEE.rig,y:10,z:.5,w:10,s:1}),
  pip:()=>({p:ANIM,y:11,z:0,w:10,s:1}),
  cup:()=>({p:ANIM,y:9,z:0,w:8,s:.9}),
  mano:()=>({p:RIG&&RIG.head,y:4,z:3,w:10,s:1}),
  billo:()=>({p:RIG&&RIG.head,y:4,z:3,w:10,s:1}),
  flower:()=>({p:FL&&FL.head,y:10.6,z:0,w:8,s:.9}),
  penguin:()=>({p:ANIM,y:12.5,z:0,w:10,s:1}),
  chip:()=>({p:ANIM,y:10.5,z:0,w:10,s:1}),
  shroom:()=>({p:ANIM,y:11,z:0,w:10,s:1.1}),
  orbit:()=>({p:ANIM,y:12.6,z:0,w:10,s:1}),
  monkey:()=>({p:ANIM,y:12.6,z:0,w:10,s:1}),
  dragon:()=>({p:ANIM,y:12.6,z:0,w:10,s:.9})
};
function addHat(id){
  if(!id||!HAT_INFO[id]||!HAT_SPOT[cur])return;const a=HAT_SPOT[cur]();if(!a.p)return;
  const h=g(a.p,`translate3d(0px,${-a.y*U}px,${a.z*U}px) scale3d(${a.s},${a.s},${a.s})`);HAT_INFO[id].b(h,a.w);
}
/* flat style: where the top of the head is in the 20x18 sprite */
const HEAD_TOP={bee:7,pip:6,cup:7,mano:5,billo:5,flower:1,penguin:4,chip:6,shroom:5,orbit:6,monkey:6,dragon:6};
function pixelPet(id,m,hat){
  const c=mk(24,26),x=c.getContext('2d');x.imageSmoothingEnabled=false;x.drawImage(sprite(id,m),2,8);
  if(hat&&HAT_INFO[hat]){const P=HAT_INFO[hat].p,w=Math.max(...P.g.map(r=>r.length)),h=P.g.length;grid(x,12-Math.floor(w/2),8+HEAD_TOP[id]-h+1,P.g,P.c)}
  return c;
}

/* angry: 10+ minutes of reels / doomscrolling */
const ANGRY_LINES={
  bee:['BZZ! that\'s enough reels 😤','10 minutes?! close it, bzz 😠','I\'m buzzing mad right now'],
  flower:['my petals are shaking 😤','enough scrolling, go get sunshine!','close it. please. now. 🌸'],
  pip:['I\'m a very angry marshmallow 😤','that\'s too many reels!','close the app, please 😠'],
  cup:['stop! my tea went cold 😤','itni reels? phone rakho! 😠','I\'m boiling now 🔥'],
  mano:['hiss! enough scrolling 😾','I will sit on your keyboard 😾','close it, hooman. now.'],
  billo:['enough! put the phone down 😾','I\'m about to knock that phone over 📱😾','10 minutes! close it'],
  penguin:['I\'m not chill anymore 😤','enough reels, back to the ice!','my flippers are flapping mad 😠'],
  chip:['ERROR: too much scrolling 😤','overheating! close the app 🔥','infinite loop detected, abort! 😠'],
  monkey:['I\'m plotting my revenge… 😈','10 minutes?! I have a plan for that phone','heh heh heh. close it. now. 😤'],
  dragon:['*narrows eyes* close it. 😒','10 minutes of reels? grrr 🔥','I\'m giving you the side-eye 😤'],
  orbit:['my ears are steaming 😤','10 minutes on the reels planet! 😠','beep. beep. BEEP. close it!'],
  shroom:['my cap is turning redder 😤','enough scrolling, go outside!','close it and I\'ll calm down 😠']
};
Object.keys(C).forEach(id=>{C[id].lines.angry=ANGRY_LINES[id]||['that\'s enough scrolling 😤','close it, please 😠']});

/* Orbit, flat pixel version */
SPRITE_EXTRA.orbit=(x,m)=>{const ox=5,oy=7;
  for(let j=0;j<3;j++){px(x,ox-1-j,oy+1-j,'#7fd6b4');px(x,ox-2-j,oy+1-j,'#7fd6b4');px(x,ox+10+j,oy+1-j,'#7fd6b4');px(x,ox+11+j,oy+1-j,'#7fd6b4')}
  px(x,ox+5,oy-1,'#5fc29c');px(x,ox+5,oy-2,'#ffd23f');
  x.drawImage(faceCanvas('orbit',m),ox,oy);
  for(let i=2;i<8;i++){px(x,ox+i,oy+8,'#7fd6b4');px(x,ox+i,oy+9,i>3&&i<6?'#c8f2e2':'#7fd6b4')}[2,7].forEach(d=>px(x,ox+d,oy+10,'#5fc29c'))};

/* Coco + Ember, flat pixel versions */
SPRITE_EXTRA.monkey=(x,m)=>{const ox=5,oy=7;[[ox-2,oy+2],[ox+10,oy+2]].forEach(([a,b])=>{for(let j=0;j<3;j++)for(let i=0;i<2;i++)px(x,a+i,b+j,'#8a6a4a')});
  x.drawImage(faceCanvas('monkey',m),ox,oy);for(let i=2;i<8;i++){px(x,ox+i,oy+8,'#8a6a4a');px(x,ox+i,oy+9,i>3&&i<6?'#efcfb2':'#8a6a4a')}[2,7].forEach(d=>px(x,ox+d,oy+10,'#6f5236'));px(x,ox+9,oy+9,'#8a6a4a');px(x,ox+10,oy+8,'#8a6a4a')};
SPRITE_EXTRA.dragon=(x,m)=>{const ox=5,oy=7;[[ox+2,oy-1],[ox+7,oy-1],[ox+2,oy-2],[ox+7,oy-2]].forEach(([a,b])=>px(x,a,b,'#d9e2f0'));
  for(let j=0;j<3;j++){px(x,ox-1-j,oy+3+j,'#273654');px(x,ox+10+j,oy+3+j,'#273654')}
  x.drawImage(faceCanvas('dragon',m),ox,oy);for(let i=2;i<8;i++){px(x,ox+i,oy+8,'#34466b');px(x,ox+i,oy+9,i>3&&i<6?'#9fc0ec':'#34466b')}[2,7].forEach(d=>px(x,ox+d,oy+10,'#273654'))};
