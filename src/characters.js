/* Pip characters: pixel faces, moods and the 3D cube builder.
   Copied from Atika Labs/Pip-Characters.html (15 Dec 2026). Atika: edit the characters here. */
/* ---------- pixel helpers ---------- */
function rnd(x,y,s){let n=Math.sin(x*12.9898+y*78.233+s*37.719)*43758.5453;return n-Math.floor(n)}
function mk(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
function px(ctx,x,y,col){if(!col)return;ctx.fillStyle=col;ctx.fillRect(x,y,1,1)}
function noise(ctx,w,h,a,b,seed,r){r=r||.22;for(let y=0;y<h;y++)for(let x=0;x<w;x++)px(ctx,x,y,rnd(x,y,seed)<r?b:a)}
function tex(w,h,paint){const c=mk(w,h);paint(c.getContext('2d'),w,h);return c.toDataURL()}
function grid(ctx,ox,oy,rows,cols){rows.forEach((r,y)=>[...r].forEach((ch,x)=>{if(cols[ch])px(ctx,ox+x,oy+y,cols[ch])}))}

const D='#2b1d2e',WH='#ffffff';
const MOODS=['happy','love','party','tired','thirsty','sad','sleeping','angry'];
const MOOD_LABEL={happy:'Happy',love:'Love',party:'Party',tired:'Tired eyes',thirsty:'Thirsty',sad:'Sad',sleeping:'Sleeping',angry:'Angry'};

/* ---------- characters ---------- */
const C={
  bee:{name:'Shehdi',kind:'the honeybee',w:10,h:8,ey:2,my:5,base:'#ffc93c',shade:'#ffb627',blush:'#ff8fab',outline:'#5b3a29',
    extra:(c,w)=>{for(let x=0;x<w;x++)if(rnd(x,0,9)<.55)px(c,x,0,'#6e4632')},
    about:'Busy, buzzy, a bit dramatic. Flies loops, visits flowers, does the real honeybee waggle dance, and sometimes bonks into your screen.',
    lines:{happy:['bzz! hi friend 🍯','what a sweet day','buzzing with you today'],love:['you\'re my favourite human 💛','bzz… that tickles','honey, you\'re the best'],
      party:['BZZ BZZ! break time 🎉','best. break. ever.','honey party!!'],tired:['my eyes are buzzing… look away?','20 seconds, out the window? 🪟','so… sleepy… bzz'],
      thirsty:['need nectar… I mean water 💧','glass of water? for me?','sip sip please'],sad:['so many reels… I miss you 🥺','bzz… that\'s a lot of scrolling','come back to me?'],
      sleeping:['zzz… honey dreams','zzz… bzz… zzz','shh, bee sleeping']}},
  pip:{name:'Pip',kind:'the marshmallow cube',w:10,h:10,ey:3,my:6,base:'#fff4f8',shade:'#ffe6ef',blush:'#ff9fc0',outline:'#e58fb0',
    extra:null,
    about:'Soft and huggy. The default pet: calm, kind, never pushy.',
    lines:{happy:['hi hi! let\'s have a good day','I\'m right here 🙂','we\'re doing great'],love:['hehe that tickles 💗','more pats please','you\'re so nice to me'],
      party:['yay, you took a break! 🎉','woohoo!! 🥳','that\'s my human!'],tired:['staring contest? you win… now rest','eyes need a little break 👀','look far away for me?'],
      thirsty:['glug glug time? 💧','water break? 🥤','I\'m a bit dry…'],sad:['one more video? please no 🥺','I miss you…','let\'s close that tab together?'],
      sleeping:['zzz… 2am again?','zzz…','sleepy cube mode']}},
  cup:{name:'Chai',kind:'the tea cup',w:8,h:9,ey:2,my:5,base:'#fdfdfd',shade:'#eef0f3',blush:'#ffb0c8',outline:'#b49bc9',
    extra:(c,w)=>{for(let x=0;x<w;x++){px(c,x,7,rnd(x,7,2)<.2?'#ff7aa8':'#ff8fb8')}},
    about:'Warm and chatty. Every break is a chai break. Talks a bit desi.',
    lines:{happy:['garam chai, garam vibes ☕','chai ready, are you?','sab theek, sab badhiya'],love:['you + me = chai biscuits 🍪','aww, shukriya!','meri favourite insaan'],
      party:['break mil gaya! 🎉','chai break = best break','wah wah!'],tired:['aankhen thak gayi… look out the window','screen se thora door?','20 second break, jldi 😌'],
      thirsty:['pani bhi peelo, sirf chai nahi 💧','one glass of water please','paani paani!'],sad:['thandi ho gayi main… like your scrolling 😔','bas karo reels 🥺','I\'m getting cold…'],
      sleeping:['zzz… kal subah phir milenge','zzz… chai dreams','so jao, late ho gaya']}},
  mano:{name:'Mano',kind:'the grey cat',w:10,h:8,ey:2,my:5,base:'#cfcbdc',shade:'#c1bcd2',blush:'#ff9fc0',outline:'#6f6788',
    extra:(c)=>catMuzzle(c,'#ffffff','#f1eef8'),
    about:'Calm and sleepy. Teaches you the slow blink, which is how cats say "I trust you".',
    lines:{happy:['meow! hi hooman 🐾','I sat on your keyboard, you\'re welcome','purr-fect day'],love:['purrrr… 💗','head boop! 🐾','ok one more scratch'],
      party:['ZOOMIES!! 🎉','you took a break, I did a flip','meow meow meow!'],tired:['slow blink… you try too 😌','look away like a cat at a wall','eyes need a cat nap'],
      thirsty:['my bowl is empty… and yours? 💧','water o\'clock 🥤','sip, then pats'],sad:['more reels? I\'m right here… 🥺','I\'m cuter than that video','meow… (sad)'],
      sleeping:['zzz… cat nap','zzz… dreaming of fish','do not disturb, very busy sleeping']}},
  billo:{name:'Billo',kind:'the orange tabby',w:10,h:8,ey:2,my:5,base:'#ffb45c',shade:'#ffa443',blush:'#ff8fab',outline:'#a85a1c',
    extra:(c)=>{[3,5,7].forEach(x=>px(c,x,0,'#e07b2a'));[4,6].forEach(x=>px(c,x,1,'#e07b2a'));catMuzzle(c,'#fff1df','#ffe6c8')},
    about:'Chaotic and loving, with one shared orange brain cell. Knocks your phone off the table, gets the zoomies, panics at cucumbers.',
    lines:{happy:['meow, kya haal hai? 🐾','sab set hai boss','orange cat energy ☀️'],love:['purr purr, shukriya 💗','aur pyaar karo','I love you (don\'t tell Mano)'],
      party:['zoomies time!! 🎉','break mil gaya, let\'s gooo','wah billo wah!'],tired:['aankhen band karo, thora sa 😌','screen se door, jldi','20 seconds, window ki taraf 🪟'],
      thirsty:['doodh nahi, pani! 💧','pani peelo pehle','glass of water, please?'],sad:['mujhe ignore kar rahe ho? 🥺','phone neeche rakh do…','I will knock that phone off the table 📱'],
      sleeping:['zzz… billi ki neend','zzz… dreaming of chicken','so raha hoon, shh']}}
};
function catMuzzle(c,a,b){for(let y=5;y<8;y++)for(let x=3;x<7;x++)px(c,x,y,rnd(x,y,3)<.25?b:a);px(c,4,4,'#ff7aa8');px(c,5,4,'#ff7aa8');[0,9].forEach(x=>{px(c,x,6,'#6d6480');px(c,x,7,'#6d6480')})}
C.flower={name:'Gul',kind:'the flower',w:8,h:7,ey:2,my:4,base:'#ffe27a',shade:'#ffd650',blush:'#ff8fab',outline:'#c2577f',extra:null,
  about:'Gentle and sunny. Shines when you take care of yourself, wilts a little when you forget to drink water.',
  lines:{happy:['hello sunshine! 🌸','I\'m blooming today','you look lovely today'],love:['aww, I\'m blushing 🌷','you make me bloom 💗','a bee AND you? lucky me'],
    party:['I\'m SHINING ✨','full bloom!!','sparkle sparkle ✨'],tired:['drooping a little… rest your eyes too?','even flowers need shade 🌥️','close your eyes for 20 seconds?'],
    thirsty:['water please… I\'m wilting 💧','one glass for you, one for me?','so… thirsty…'],sad:['my petals are falling… 🥺','too much scrolling, not enough sunshine','come back to the sun?'],
    sleeping:['petals closed… goodnight 🌙','zzz… dreaming of bees','shh, the garden is asleep']}};
const ORDER=['bee','flower','pip','cup','mano','billo'];

/* ---------- faces ---------- */
function drawMood(ctx,cfg,m){
  const {w,ey,my}=cfg,L=Math.floor(w/2)-3,R=Math.ceil(w/2)+1,cx=w/2,PK=cfg.blush;
  const eye=(x,y)=>{px(ctx,x,y,D);px(ctx,x+1,y,D);px(ctx,x,y+1,D);px(ctx,x+1,y+1,D);px(ctx,x,y,WH)};
  const blush=()=>{px(ctx,L-1,ey+2,PK);px(ctx,R+2,ey+2,PK)};
  const smile=()=>{px(ctx,cx-2,my,D);px(ctx,cx+1,my,D);px(ctx,cx-1,my+1,D);px(ctx,cx,my+1,D)};
  const H='#ff4f8b';
  if(m==='happy'){eye(L,ey);eye(R,ey);blush();smile()}
  if(m==='love'){[L-1,R].forEach(x=>grid(ctx,x,ey,['X.X','XXX','.X.'],{X:H}));blush();smile()}
  if(m==='party'){[L-1,R].forEach(x=>{px(ctx,x,ey+1,D);px(ctx,x+1,ey,D);px(ctx,x+2,ey+1,D)});blush();
    grid(ctx,cx-2,my,['XXXX','XTTX','.XX.'],{X:D,T:'#ff6f91'})}
  if(m==='tired'){[L,R].forEach(x=>{px(ctx,x,ey,cfg.shade);px(ctx,x+1,ey,cfg.shade);px(ctx,x,ey+1,D);px(ctx,x+1,ey+1,D);px(ctx,x,ey+2,'#c9a0dc');px(ctx,x+1,ey+2,'#c9a0dc')});
    px(ctx,cx-1,my+1,D);px(ctx,cx,my+1,D)}
  if(m==='thirsty'){eye(L,ey);eye(R,ey);blush();grid(ctx,cx-1,my,['XX','XX'],{X:D});px(ctx,w-1,1,'#6ec6ff');px(ctx,w-1,2,'#6ec6ff')}
  if(m==='sad'){eye(L,ey);eye(R,ey);
    px(ctx,L,ey+2,'#6ec6ff');px(ctx,L,ey+3,'#6ec6ff');
    px(ctx,cx-2,my+1,D);px(ctx,cx-1,my,D);px(ctx,cx,my,D);px(ctx,cx+1,my+1,D)}
  if(m==='dizzy'){[L-1,R].forEach(x=>grid(ctx,x,ey,['X.X','.X.','X.X'],{X:D}));px(ctx,cx-2,my+1,D);px(ctx,cx-1,my,D);px(ctx,cx,my+1,D);px(ctx,cx+1,my,D)}
  if(m==='smug'){[L,R].forEach(x=>{px(ctx,x,ey,cfg.shade);px(ctx,x+1,ey,cfg.shade);px(ctx,x,ey+1,D);px(ctx,x+1,ey+1,D)});px(ctx,L+1,ey+1,WH);px(ctx,R+1,ey+1,WH);blush();
    px(ctx,cx-1,my+1,D);px(ctx,cx,my+1,D);px(ctx,cx+1,my,D)}
  if(m==='shock'){[L-1,R].forEach(x=>grid(ctx,x,ey,['XXX','XWX','XXX'],{X:D,W:WH}));grid(ctx,cx-1,my,['XX','XX','XX'],{X:D})}
  if(m==='derp'){eye(L,ey);px(ctx,R+1,ey+1,D);smile();px(ctx,cx,my+2,'#ff6f91');px(ctx,cx-1,my+2,'#ff6f91');blush()}
  if(m==='content'){[L-1,R].forEach(x=>{px(ctx,x,ey+1,D);px(ctx,x+1,ey,D);px(ctx,x+2,ey+1,D)});blush();smile()}
  if(m==='angry'){const RED='#d7263d';eye(L,ey+1);eye(R,ey+1);
    px(ctx,L-1,ey-1,D);px(ctx,L,ey,D);px(ctx,L+1,ey,D);px(ctx,R+2,ey-1,D);px(ctx,R+1,ey,D);px(ctx,R,ey,D);
    px(ctx,cx-2,my+1,D);px(ctx,cx-1,my,D);px(ctx,cx,my,D);px(ctx,cx+1,my+1,D);px(ctx,L-1,ey+3,RED);px(ctx,R+2,ey+3,RED)}
  if(m==='sleeping'){[L,R].forEach(x=>{px(ctx,x,ey+1,D);px(ctx,x+1,ey+1,D)});blush();px(ctx,cx-1,my,D);px(ctx,cx,my,D)}
}
const faceCache={};
function faceCanvas(id,m){const k=id+m;if(faceCache[k])return faceCache[k];const cfg=C[id],c=mk(cfg.w,cfg.h),x=c.getContext('2d');
  noise(x,cfg.w,cfg.h,cfg.base,cfg.shade,id.length*3);if(cfg.extra)cfg.extra(x,cfg.w,cfg.h);drawMood(x,cfg,m);faceCache[k]=c;return c}
const faceURL=(id,m)=>faceCanvas(id,m).toDataURL();

/* ---------- mood icons ---------- */
const ICON={
  happy:{g:['.P.','PYP','.P.'],c:{P:'#ff8fb8',Y:'#ffd23f'}},
  love:{g:['.X.X.','XXXXX','XXXXX','.XXX.','..X..'],c:{X:'#ff4f8b'}},
  party:{g:['..X..','..X..','XXXXX','..X..','..X..'],c:{X:'#ffcf2e'}},
  tired:{g:['XXXXX.','Xr..XX','XXXXX.'],c:{X:'#8b7f99',r:'#ff6b6b'}},
  thirsty:{g:['..X..','.XXX.','XwXXX','XXXXX','.XXX.'],c:{X:'#5bb8f5',w:'#d8f0ff'}},
  sad:{g:['.XXX.','XXXXX','.b.b.'],c:{X:'#b7b3c8',b:'#6ec6ff'}},
  sleeping:{g:['XXXX','..X.','.X..','XXXX'],c:{X:'#9b87f5'}},
  angry:{g:['X.X.X','.....','XX.XX','.....','X.X.X'],c:{X:'#ff3b30'}},
  shock:{g:['X','X','X','.','X'],c:{X:'#ff4f5e'}},
  star:{g:['..X..','.XXX.','XXXXX','.XXX.','..X..'],c:{X:'#ffd23f'}},
  sun:{g:['..X.X.X..','...XXX...','X.XXXXX.X','.XXXXXXX.','XXXXXXXXX','.XXXXXXX.','X.XXXXX.X','...XXX...','..X.X.X..'],c:{X:'#ffcf2e'}},
  honey:{g:['.XXX.','XXXXX','XHXXX','XXXXX','.XXX.'],c:{X:'#f5a623',H:'#ffe08a'}},
  bread:{g:['.XXX.','XXXXX','XcccX','XcccX','XXXXX'],c:{X:'#c9803d',c:'#f3c98b'}}
};
function iconURL(m,scale){const I=ICON[m],w=I.g[0].length,h=I.g.length,c=mk(w,h);grid(c.getContext('2d'),0,0,I.g,I.c);return {url:c.toDataURL(),w:w*scale,h:h*scale}}

/* ---------- flat sprites (front view) ---------- */
const spriteCache={};
function sprite(id,m){
  const k=id+m;if(spriteCache[k])return spriteCache[k];
  const cfg=C[id],c=mk(20,18),x=c.getContext('2d');x.imageSmoothingEnabled=false;
  if(id==='bee'){const ox=5,oy=7;
    for(let yy=0;yy<4;yy++)for(let xx=0;xx<3;xx++){const e=yy==0||xx==0;px(x,ox-3+xx,oy-2+yy,e?'rgba(150,205,245,.95)':'rgba(225,243,255,.9)');px(x,ox+12-xx,oy-2+yy,e?'rgba(150,205,245,.95)':'rgba(225,243,255,.9)')}
    x.drawImage(faceCanvas(id,m),ox,oy);
    for(let i=1;i<=3;i++){px(x,ox+2,oy-i,'#3a2620');px(x,ox+7,oy-i,'#3a2620')}
    px(x,ox+1,oy-3,'#3a2620');px(x,ox+8,oy-3,'#3a2620');
    [2,7].forEach(d=>{px(x,ox+d,oy+8,'#5b3a29');px(x,ox+d,oy+9,'#5b3a29')});}
  if(id==='pip'){const ox=5,oy=6,P='#ffc3d8',P2='#ff8fb5';
    [0,7].forEach(d=>{for(let yy=0;yy<3;yy++)for(let xx=0;xx<3;xx++)px(x,ox+d+xx,oy-3+yy,(xx==1&&yy>0)?P2:P)});
    x.drawImage(faceCanvas(id,m),ox,oy);
    [[-1],[10]].forEach(([d])=>{px(x,ox+d,oy+6,'#ffe0ea');px(x,ox+d,oy+7,'#ffe0ea')});
    [1,2,7,8].forEach(d=>px(x,ox+d,oy+10,'#ffd3e1'));}
  if(id==='cup'){const ox=5,oy=7,Hc='#e6e8ee';
    x.drawImage(faceCanvas(id,m),ox,oy);
    [[8,2],[9,2],[10,3],[10,4],[9,5],[8,5]].forEach(([a,b])=>px(x,ox+a,oy+b,Hc));
    [[2,-2],[3,-3],[2,-4],[5,-2],[4,-3],[5,-4]].forEach(([a,b])=>px(x,ox+a,oy+b,'#dfe3ec'));}
  if(id==='mano'||id==='billo'){const ox=5,oy=6,P=CAT[id];
    [1,7].forEach(d=>{for(let a=0;a<2;a++)for(let b2=0;b2<2;b2++)px(x,ox+d+a,oy-2+b2,P.ear);px(x,ox+d+(d<5?1:0),oy-1,'#ffa6c4')});
    for(let i=0;i<6;i++)px(x,ox+10,oy+2+i,i<1?P.tip:P.body[0]);px(x,ox+11,oy+1,P.tip);
    for(let yy=0;yy<2;yy++)for(let xx=1;xx<9;xx++)px(x,ox+xx,oy+8+yy,rnd(xx,yy,6)<.3?P.body[1]:P.body[0]);
    [2,3,6,7].forEach(d=>px(x,ox+d,oy+10,P.paw));
    x.drawImage(faceCanvas(id,m),ox,oy);}
  if(id==='flower'){const ox=6,oy=2,P='#ff9ec4',P2='#ffc2dc',G='#4caf50',pet=(a,b)=>px(x,a,b,P);
    for(let i=7;i<=12;i++){pet(i,1);pet(i,9)}
    for(let j=3;j<=7;j++){pet(5,j);pet(14,j)}for(let j=4;j<=6;j++){pet(4,j);pet(15,j)}
    [[5,2],[14,2],[5,8],[14,8],[6,1],[13,1],[6,9],[13,9]].forEach(([a,b])=>pet(a,b));
    [[8,1],[11,1],[8,9],[11,9],[4,5],[15,5]].forEach(([a,b])=>px(x,a,b,P2));
    x.drawImage(faceCanvas(id,m),ox,oy);
    for(let j=10;j<=11;j++){px(x,9,j,G);px(x,10,j,G)}
    [[7,11],[8,11],[11,10],[12,10]].forEach(([a,b])=>px(x,a,b,'#5cbf60'));
    for(let i=5;i<=14;i++)px(x,i,12,'#e89a6e');
    for(let j=13;j<=16;j++)for(let i=6;i<=13;i++)px(x,i,j,rnd(i,j,5)<.2?'#d27a4f':'#e08a5f');}
  if(typeof SPRITE_EXTRA!=='undefined'&&SPRITE_EXTRA[id])SPRITE_EXTRA[id](x,m); // new pets (extras.js)
  // outline pass
  const im=x.getImageData(0,0,20,18),d=im.data,op=(i,j)=>i>=0&&j>=0&&i<20&&j<18&&d[(j*20+i)*4+3]>0,out=[];
  for(let j=0;j<18;j++)for(let i=0;i<20;i++)if(!op(i,j)&&(op(i-1,j)||op(i+1,j)||op(i,j-1)||op(i,j+1)))out.push([i,j]);
  out.forEach(([i,j])=>px(x,i,j,cfg.outline));
  if(m!=='happy'){const I=ICON[m];grid(x,20-I.g[0].length,0,I.g,I.c)}
  spriteCache[k]=c;return c;
}
const spriteURL=(id,m)=>sprite(id,m).toDataURL();

/* ---------- 3D voxel builder ---------- */
let U=16;
const ROT={front:'',back:'rotateY(180deg)',right:'rotateY(90deg)',left:'rotateY(-90deg)',top:'rotateX(90deg)',bottom:'rotateX(-90deg)'};
let seedN=1;
function g(par,t,cls){const e=document.createElement('div');e.className='g'+(cls?' '+cls:'');if(t)e.style.transform=t;par.appendChild(e);return e}
function box(par,c,s,mat,ov){
  ov=ov||{};const [cx,cy,cz]=c,[w,h,d]=s,seed=seedN++;
  const dims={front:[w,h,d/2],back:[w,h,d/2],right:[d,h,w/2],left:[d,h,w/2],top:[w,d,h/2],bottom:[w,d,h/2]},els={};
  for(const f in dims){const [fw,fh,k]=dims[f],W=fw*U,H=fh*U,el=document.createElement('div');
    el.className='face f-'+f;el.style.width=W+'px';el.style.height=H+'px';
    el.style.transform=`translate3d(${cx*U-W/2}px,${-cy*U-H/2}px,${cz*U}px) ${ROT[f]} translateZ(${k*U}px)`;
    const url=ov[f]||tex(Math.max(1,Math.round(fw)),Math.max(1,Math.round(fh)),(x,tw,th)=>noise(x,tw,th,mat[0],mat[1],seed*7+f.length));
    el.style.backgroundImage=`url(${url})`;par.appendChild(el);els[f]=el}
  return els;
}
let faceEl=null;
const BUILD={
  bee(root,m){
    root=g(g(root,'scale3d(.8,.8,.8)'),'','rig');BEE={rig:root};
    const Y=['#ffc93c','#ffb627'],B=['#5b3a29','#6e4632'],K=['#3a2620','#4a3024'];
    const stripe=i=>(i>=3&&i<=4)||(i>=7&&i<=8);
    const side=flip=>tex(12,8,(x,w,h)=>{for(let yy=0;yy<h;yy++)for(let xx=0;xx<w;xx++){const i=flip?w-1-xx:xx,p=stripe(i)?B:Y;px(x,xx,yy,rnd(xx,yy,flip?3:4)<.22?p[1]:p[0])}});
    const top=tex(10,12,(x,w,h)=>{for(let yy=0;yy<h;yy++)for(let xx=0;xx<w;xx++){const i=h-1-yy,p=stripe(i)?B:Y;px(x,xx,yy,rnd(xx,yy,5)<.22?p[1]:p[0])}});
    faceEl=box(root,[0,6,0],[10,8,12],Y,{front:faceURL('bee',m),right:side(false),left:side(true),top:top,
      bottom:tex(10,12,(x,w,h)=>noise(x,w,h,B[0],B[1],7))}).front;
    [-1,1].forEach(s=>{box(root,[s*2.5,11.5,4.5],[1,3,1],K);box(root,[s*3.5,12.5,4.5],[1,1,1],K)});
    box(root,[0,5,-6.75],[1,1,1.5],K);
    [[-2.5,3],[2.5,3],[-2.5,-3],[2.5,-3]].forEach(([a,b])=>box(root,[a,1,b],[1,2,1],B));
    const wingT=tex(6,5,(x,w,h)=>{for(let yy=0;yy<h;yy++)for(let xx=0;xx<w;xx++){const e=xx==0||yy==0||xx==w-1||yy==h-1;px(x,xx,yy,e?'rgba(150,205,245,.95)':(xx==2||yy==2?'rgba(190,225,250,.9)':'rgba(232,246,255,.82)'))}});
    [-1,1].forEach(s=>{const pos=g(root,`translate3d(${s*3*U}px,${-10*U}px,${-1*U}px)`),fl=g(pos,'',s<0?'flapL':'flapR');
      box(fl,[s*3,.25,0],[6,.5,5],['rgba(225,243,255,.85)','rgba(190,225,250,.9)'],{top:wingT,bottom:wingT})});
  },
  pip(root,m){
    const Cm=['#fff4f8','#ffe6ef'],P=['#ffc3d8','#ffb0cb'];
    faceEl=box(root,[0,6,0],[10,10,10],Cm,{front:faceURL('pip',m)}).front;
    const ear=tex(3,3,(x,w,h)=>{noise(x,w,h,P[0],P[1],8);px(x,1,1,'#ff8fb5');px(x,1,2,'#ff8fb5')});
    [-1,1].forEach(s=>{box(root,[s*3.5,12.5,0],[3,3,2],P,{front:ear});box(root,[s*5.5,5.5,1],[1,2,2],Cm);box(root,[s*2.5,.5,1.5],[2,1,3],['#ffe0ea','#ffd3e1'])});
    box(root,[0,3,-5.5],[2,2,1],P);
  },
  cup(root,m){
    const Wc=['#fdfdfd','#eef0f3'];
    const side=tex(8,9,(x,w,h)=>{noise(x,w,h,Wc[0],Wc[1],11);for(let xx=0;xx<w;xx++)px(x,xx,7,rnd(xx,7,2)<.2?'#ff7aa8':'#ff8fb8')});
    const top=tex(8,8,(x,w,h)=>{for(let yy=0;yy<h;yy++)for(let xx=0;xx<w;xx++){const e=xx==0||yy==0||xx==w-1||yy==h-1;px(x,xx,yy,e?'#fdfdfd':(rnd(xx,yy,4)<.25?'#d9a77c':'#a0623a'))}});
    faceEl=box(root,[0,4.5,0],[8,9,8],Wc,{front:faceURL('cup',m),back:side,left:side,right:side,top:top}).front;
    box(root,[5,6.5,0],[2,1,2],Wc);box(root,[6.5,5,0],[1,4,2],Wc);box(root,[5,3.5,0],[2,1,2],Wc);
    [[-1,10,0],[1,10.5,1],[0,11,-1]].forEach(([a,b,cc],i)=>{const p=g(root,`translate3d(${a*U}px,${-b*U}px,${cc*U}px)`),pf=g(p,'','puff');pf.style.setProperty('--d',(i*.85)+'s');box(pf,[0,0,0],[1,1,1],['#ffffff','#eef2f8'])});
  }
};
const CAT={mano:{body:['#cfcbdc','#c1bcd2'],stripe:null,tip:'#9d97b4',ear:'#b5afc8',paw:'#ffffff'},
  billo:{body:['#ffb45c','#ffa443'],stripe:'#e07b2a',tip:'#e07b2a',ear:'#f29a3e',paw:'#fff1df'}};
let RIG=null;
function buildCat(root,m,id){
  const P=CAT[id],B=P.body,st=P.stripe;
  const striped=(w,h,seed,along)=>tex(w,h,(x,tw,th)=>{noise(x,tw,th,B[0],B[1],seed);if(st)for(let i=1;i<(along?tw:th);i+=3)for(let j=0;j<(along?th:tw);j++){if(rnd(i,j,seed)<.85)px(x,along?i:j,along?j:i,st)}});
  const rig=g(root,'','rig');
  const legs=[[-2,3],[2,3],[-2,-4],[2,-4]].map(([a,b])=>{const pos=g(rig,`translate3d(${a*U}px,${-2*U}px,${b*U}px)`),sw=g(pos,'');box(sw,[0,-1,0],[2,2,2],[P.paw,P.paw]);return sw});
  box(rig,[0,4.5,-1],[8,5,10],B,{left:striped(10,5,31,true),right:striped(10,5,32,true),top:striped(8,10,33,false)});
  const neck=g(rig,`translate3d(0px,${-9*U}px,${4*U}px)`),head=g(neck,'');
  faceEl=box(head,[0,0,3],[10,8,6],B,{front:faceURL(id,m),top:striped(10,6,34,false),left:striped(6,8,35,true),right:striped(6,8,36,true)}).front;
  const ear=tex(2,2,(x)=>{px(x,0,0,P.ear);px(x,1,0,P.ear);px(x,0,1,'#ffa6c4');px(x,1,1,'#ffa6c4')});
  [-1,1].forEach(s=>box(head,[s*3,5,2.5],[2,2,1],[P.ear,P.ear],{front:ear}));
  const base=g(rig,`translate3d(0px,${-6*U}px,${-6.5*U}px)`),wag=g(base,'','wag');
  box(wag,[0,2.5,0],[1,5,1],B);box(wag,[0,5.5,0],[1,1,1],[P.tip,P.tip]);
  RIG={rig,head,legs,tail:wag};
}
let BEE=null,FL=null;
function glowDiv(par,x,y,z,size,col){const d=document.createElement('div');d.className='glow';const S=size*U;
  d.style.cssText=`width:${S}px;height:${S}px;transform:translate3d(${x*U-S/2}px,${-y*U-S/2}px,${z*U}px);background:radial-gradient(circle,${col||'rgba(255,236,140,.95)'} 0,rgba(255,214,90,.45) 35%,rgba(255,214,90,0) 70%)`;
  par.appendChild(d);return d}
BUILD.flower=(root,m)=>{
  const sc=g(root,'scale3d(.82,.82,.82)'),rig=g(sc,'','rig');
  const pot=['#e08a5f','#d27a4f'],G=['#5cbf60','#4caf50'],P=['#ff9ec4','#ff86b6'];
  box(rig,[0,1.5,0],[7,3,7],pot);
  box(rig,[0,3.5,0],[8.4,1,8.4],['#e89a6e','#df8c5f'],{top:tex(8,8,(x)=>{noise(x,8,8,'#e89a6e','#df8c5f',12);for(let j=1;j<7;j++)for(let i=1;i<7;i++)px(x,i,j,rnd(i,j,3)<.3?'#5e3820':'#7a4a2e')})});
  const pp=g(rig,`translate3d(0px,${-4*U}px,0px)`),plant=g(pp,'','plant');
  box(plant,[0,2,0],[1,4,1],G);
  const leaves=[-1,1].map(s=>{const lp=g(plant,`translate3d(${s*.5*U}px,${-1.8*U}px,0px)`),lf=g(lp,'',s<0?'leafL':'leafR');box(lf,[s*1.6,0,0],[3.2,1,1.6],G);return lf});
  const hp=g(plant,`translate3d(0px,${-4*U}px,0px)`),head=g(hp,'','fhead');
  const glow=glowDiv(head,0,4,-2.6,24);
  faceEl=box(head,[0,4,0],[8,7,2],[C.flower.base,C.flower.shade],{front:faceURL('flower',m)}).front;
  const ppos=g(head,`translate3d(0px,${-4*U}px,${-1.6*U}px)`),petals=g(ppos,'','petals');
  const pt=tex(4,4,(x)=>{noise(x,4,4,P[0],P[1],13);[[1,1],[2,1],[1,2],[2,2]].forEach(([a,b])=>px(x,a,b,'#ffc2dc'))});
  const folds=[];for(let k=0;k<8;k++){const r=g(petals,`rotateZ(${k*45}deg)`),pv=g(r,`translate3d(0px,${-(k%2?3.6:3.4)*U}px,0px)`),f=g(pv,'','fold');box(f,[0,2,0],[4,4,1],P,{front:pt,back:pt});folds.push(f)}
  FL={rig,plant,head,petals,folds,glow,leaves};
};
BUILD.mano=(r,m)=>buildCat(r,m,'mano');BUILD.billo=(r,m)=>buildCat(r,m,'billo');
function platform(root){
  const top=tex(16,16,(x,w,h)=>{noise(x,w,h,'#ece4ff','#e0d5ff',21);
    [[3,3],[11,4],[6,10],[13,12],[2,13],[9,7]].forEach(([a,b])=>{px(x,a,b,'#ffd23f');px(x,a-1,b,'#ffb3cd');px(x,a+1,b,'#ffb3cd');px(x,a,b-1,'#ffb3cd');px(x,a,b+1,'#ffb3cd')})});
  box(root,[0,-.75,0],[16,1.5,16],['#d9ccff','#cdbdff'],{top:top});
}
