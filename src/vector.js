/* Non-blocky art styles. Every pet is drawn once as smooth vector shapes
   (a 200 x 200 box, feet on y = 182) and each style paints those shapes
   its own way:
     soft     rounded 3D look (clay / plush): light from the top left
     flat     clean flat colours, no lines
     outline  a minimal line drawing
   vectorPet(id, mood, style, hat) gives an <svg> string. */
const VSTYLES=['soft','flat','outline'];
const VSTYLE_NAME={soft:'Soft',flat:'Flat',outline:'Outline',blocky:'Blocky',pixel:'Pixel'};
const INK='#2b2230';

function hexMix(a,b,t){const p=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),A=p(a),B=p(b);return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('')}

/* ---------- the pets as shapes ----------
   part: [tag, attributes, colour, extra]  extra: {cls, ring:width, ink:false} */
const VPETS={
  bee:{face:{x:86,y:116,gap:17,s:1,m:18},hat:{x:100,y:74,w:60},parts:()=>[
    ['ellipse',{cx:70,cy:74,rx:26,ry:15,transform:'rotate(-28 70 74)'},'#d3eaff',{cls:'v-wingL'}],
    ['ellipse',{cx:130,cy:74,rx:26,ry:15,transform:'rotate(28 130 74)'},'#d3eaff',{cls:'v-wingR'}],
    ['path',{d:'M84 80 Q78 60 70 48'},'#3a2620',{line:4}],['path',{d:'M110 78 Q118 60 128 48'},'#3a2620',{line:4}],
    ['circle',{cx:70,cy:46,r:6},'#3a2620'],['circle',{cx:128,cy:46,r:6},'#3a2620'],
    ['ellipse',{cx:79,cy:176,rx:9,ry:5},'#5b3a29'],['ellipse',{cx:113,cy:176,rx:9,ry:5},'#5b3a29'],
    ['path',{d:'M156 118 L176 124 L156 134 Z'},'#3a2620'],
    ['ellipse',{cx:100,cy:124,rx:60,ry:52},'#ffc93c',{clip:'body'}],
    ['rect',{x:122,y:60,width:14,height:130},'#5b3a29',{clipTo:'body'}],['rect',{x:146,y:60,width:12,height:130},'#5b3a29',{clipTo:'body'}]]},
  flower:{face:{x:100,y:74,gap:12,s:.82,m:12},hat:{x:100,y:30,w:52},parts:()=>[
    ['rect',{x:96,y:96,width:8,height:46,rx:4},'#5cbf60'],
    ['ellipse',{cx:80,cy:122,rx:18,ry:8,transform:'rotate(-28 80 122)'},'#5cbf60'],['ellipse',{cx:120,cy:114,rx:18,ry:8,transform:'rotate(28 120 114)'},'#5cbf60'],
    ['path',{d:'M64 146 L136 146 L128 182 L72 182 Z'},'#e08a5f'],['rect',{x:58,y:136,width:84,height:14,rx:6},'#e89a6e'],
    ...Array.from({length:8},(_,k)=>{const a=k*45,r=a*Math.PI/180;return ['ellipse',{cx:(100+36*Math.sin(r)).toFixed(1),cy:(74-36*Math.cos(r)).toFixed(1),rx:15,ry:22,transform:`rotate(${a} ${(100+36*Math.sin(r)).toFixed(1)} ${(74-36*Math.cos(r)).toFixed(1)})`},'#ff9ec4']}),
    ['circle',{cx:100,cy:74,r:31},'#ffe27a']]},
  pip:{face:{x:100,y:116,gap:19,s:1.05,m:18},hat:{x:100,y:64,w:70},parts:()=>[
    ['rect',{x:66,y:44,width:22,height:30,rx:11},'#ffc3d8'],['rect',{x:112,y:44,width:22,height:30,rx:11},'#ffc3d8'],
    ['ellipse',{cx:80,cy:178,rx:15,ry:6},'#ffd3e1'],['ellipse',{cx:120,cy:178,rx:15,ry:6},'#ffd3e1'],
    ['ellipse',{cx:44,cy:128,rx:9,ry:13},'#fff1f6'],['ellipse',{cx:156,cy:128,rx:9,ry:13},'#fff1f6'],
    ['rect',{x:46,y:60,width:108,height:118,rx:46},'#fff1f6']]},
  cup:{face:{x:96,y:120,gap:17,s:.95,m:17},hat:{x:98,y:76,w:84},parts:()=>[
    ['path',{d:'M84 64 Q76 52 84 40 Q92 28 84 16'},'#d9dde6',{line:5,cls:'v-steam'}],['path',{d:'M104 60 Q96 48 104 36 Q112 24 104 12'},'#d9dde6',{line:5,cls:'v-steam d2'}],['path',{d:'M124 64 Q116 52 124 40'},'#d9dde6',{line:5,cls:'v-steam d3'}],
    ['ellipse',{cx:100,cy:178,rx:72,ry:10},'#eceef4'],
    ['circle',{cx:150,cy:120,r:19},'#fdfdfd',{ring:11}],
    ['path',{d:'M52 80 L148 80 L140 158 Q138 174 122 174 L78 174 Q62 174 60 158 Z'},'#fdfdfd'],
    ['path',{d:'M56 144 L144 144 L143 152 L57 152 Z'},'#ff8fb8'],
    ['ellipse',{cx:100,cy:81,rx:47,ry:8},'#a0623a']]},
  mano:{cat:{body:'#cfcbdc',inner:'#ffb3c8',muzzle:'#ffffff',paw:'#ffffff',stripe:null}},
  billo:{cat:{body:'#ffb45c',inner:'#ffb3c8',muzzle:'#fff1df',paw:'#fff1df',stripe:'#e07b2a'}},
  penguin:{face:{x:100,y:86,gap:16,s:.95,m:27},hat:{x:100,y:48,w:64},parts:()=>[
    ['ellipse',{cx:52,cy:120,rx:12,ry:30,transform:'rotate(18 52 120)'},'#2b3156',{cls:'v-flipL'}],['ellipse',{cx:148,cy:120,rx:12,ry:30,transform:'rotate(-18 148 120)'},'#2b3156',{cls:'v-flipR'}],
    ['ellipse',{cx:82,cy:180,rx:14,ry:6},'#ffa62b'],['ellipse',{cx:118,cy:180,rx:14,ry:6},'#ffa62b'],
    ['ellipse',{cx:100,cy:112,rx:54,ry:68},'#2b3156'],
    ['ellipse',{cx:100,cy:130,rx:38,ry:48},'#f5f7ff'],['circle',{cx:85,cy:88,r:20},'#f5f7ff'],['circle',{cx:115,cy:88,r:20},'#f5f7ff'],
    ['path',{d:'M91 100 L109 100 L100 111 Z'},'#ffa62b']]},
  chip:{face:{x:100,y:110,gap:18,s:1,m:18},hat:{x:100,y:56,w:78},parts:()=>[
    ['path',{d:'M132 54 L132 32'},'#c4c9d8',{line:4}],['circle',{cx:132,cy:28,r:7},'#ff5c7a',{cls:'v-blink'}],
    ...[82,110,138].flatMap(y=>[['rect',{x:32,y,width:16,height:9,rx:3},'#c4c9d8'],['rect',{x:152,y,width:16,height:9,rx:3},'#c4c9d8']]),
    ['rect',{x:76,y:168,width:12,height:14,rx:3},'#c4c9d8'],['rect',{x:112,y:168,width:12,height:14,rx:3},'#c4c9d8'],
    ['rect',{x:46,y:54,width:108,height:118,rx:22},'#7c8cf5'],
    ['rect',{x:60,y:68,width:80,height:90,rx:14},'#8e9cf8'],
    ...[[64,72],[136,72],[64,154],[136,154]].map(([x,y])=>['circle',{cx:x,cy:y,r:3},'#ffd23f'])]},
  orbit:{face:{x:100,y:98,gap:24,s:1.3,m:22},hat:{x:100,y:58,w:66},parts:m=>{
    const B='#7fd6b4',IN='#c8f2e2',D='#5fc29c',droop=m==='sad'||m==='sleeping'||m==='tired';
    const ear=(sx)=>{const cx=100+sx*58,cy=droop?96:56,rot=droop?sx*-112:sx*38;
      return [['ellipse',{cx,cy,rx:19,ry:42,transform:`rotate(${rot} ${cx} ${cy})`},B,{cls:sx<0?'v-earL':'v-earR'}],['ellipse',{cx,cy,rx:10,ry:30,transform:`rotate(${rot} ${cx} ${cy})`},IN]]};
    const paws=m==='tired'?[['ellipse',{cx:70,cy:124,rx:13,ry:11},B],['ellipse',{cx:130,cy:124,rx:13,ry:11},B],['path',{d:'M64 118 L64 126 M70 117 L70 127 M76 118 L76 126 M124 118 L124 126 M130 117 L130 127 M136 118 L136 126'},'#2f7d63',{line:2,faint:1}]]:
      [['ellipse',{cx:66,cy:150,rx:10,ry:14,transform:'rotate(20 66 150)'},B],['ellipse',{cx:134,cy:150,rx:10,ry:14,transform:'rotate(-20 134 150)'},B]];
    return [
      ['path',{d:'M100 54 L104 26'},D,{line:4}],['circle',{cx:104,cy:24,r:7},'#ffd23f',{cls:'v-blink'}],
      ...ear(-1),...ear(1),
      ['ellipse',{cx:84,cy:180,rx:14,ry:6},D],['ellipse',{cx:116,cy:180,rx:14,ry:6},D],
      ['ellipse',{cx:100,cy:152,rx:38,ry:30},B],['ellipse',{cx:100,cy:158,rx:22,ry:18},IN],
      ['ellipse',{cx:100,cy:98,rx:58,ry:48},B],
      ...[[62,72,5],[140,70,6],[150,96,4],[54,100,4],[120,58,3.5]].map(([cx,cy,r])=>['circle',{cx,cy,r},D,{spot:1}]),
      ...(m==='tired'?[]:paws),...(m==='tired'?paws:[])]}},
  shroom:{face:{x:100,y:138,gap:15,s:.9,m:15},hat:{x:100,y:36,w:70},parts:()=>[
    ['ellipse',{cx:82,cy:180,rx:12,ry:5},'#f3d9b8'],['ellipse',{cx:118,cy:180,rx:12,ry:5},'#f3d9b8'],
    ['rect',{x:62,y:100,width:76,height:80,rx:28},'#fff1dc'],
    ['path',{d:'M22 110 Q22 32 100 32 Q178 32 178 110 Q100 122 22 110 Z'},'#e8453c'],
    ...[[68,66,11],[118,52,9],[148,86,10],[92,92,6],[52,96,6],[132,104,5]].map(([x,y,r])=>['circle',{cx:x,cy:y,r},'#ffffff',{spot:1}])]}
};
function catParts(P){return [
  ['path',{d:'M138 160 Q178 150 172 110 Q170 96 160 94'},P.body,{line:12,cls:'v-tail'}],
  ['ellipse',{cx:104,cy:156,rx:44,ry:26},P.body],
  ['ellipse',{cx:82,cy:178,rx:12,ry:6},P.paw],['ellipse',{cx:120,cy:178,rx:12,ry:6},P.paw],
  ['path',{d:'M54 80 L62 28 L96 58 Z'},P.body],['path',{d:'M146 80 L138 28 L104 58 Z'},P.body],
  ['path',{d:'M63 64 L67 40 L84 56 Z'},P.inner],['path',{d:'M137 64 L133 40 L116 56 Z'},P.inner],
  ['ellipse',{cx:100,cy:94,rx:56,ry:48},P.body],
  ...(P.stripe?[['path',{d:'M90 50 L92 62'},P.stripe,{line:5}],['path',{d:'M100 48 L100 62'},P.stripe,{line:5}],['path',{d:'M110 50 L108 62'},P.stripe,{line:5}]]:[]),
  ['ellipse',{cx:100,cy:114,rx:22,ry:14},P.muzzle],
  ['path',{d:'M95 104 L105 104 L100 110 Z'},'#ff8fab'],
  ['path',{d:'M74 112 L50 108 M74 117 L52 120 M126 112 L150 108 M126 117 L148 120'},INK,{line:1.6,faint:1}]]}

/* ---------- faces ---------- */
function vFace(f,m){
  const {x,y,gap,s}=f,my=y+f.m,ex=[x-gap,x+gap],o=[],L=(d,w)=>o.push(`<path d="${d}" fill="none" stroke="${INK}" stroke-width="${(w||3.4)*s}" stroke-linecap="round" stroke-linejoin="round"/>`);
  const dot=(cx,big)=>o.push(`<ellipse cx="${cx}" cy="${y}" rx="${(big?6.5:5.5)*s}" ry="${(big?8:7)*s}" fill="${INK}"/><circle cx="${cx-1.8*s}" cy="${y-2.6*s}" r="${2*s}" fill="#fff"/>`);
  const blush=()=>ex.forEach((cx,i)=>o.push(`<ellipse cx="${cx+(i?1:-1)*9*s}" cy="${y+10*s}" rx="${7*s}" ry="${4*s}" fill="#ff8fab" opacity=".55"/>`));
  const heart=cx=>o.push(`<path d="M${cx} ${y+6*s} C${cx-12*s} ${y-2*s} ${cx-6*s} ${y-11*s} ${cx} ${y-4*s} C${cx+6*s} ${y-11*s} ${cx+12*s} ${y-2*s} ${cx} ${y+6*s}Z" fill="#ff4f8b"/>`);
  const smile=()=>L(`M${x-7*s} ${my} Q${x} ${my+7*s} ${x+7*s} ${my}`);
  const happyEyes=()=>{o.push('<g class="v-eyes">');ex.forEach(cx=>dot(cx));o.push('</g>')};
  switch(m){
    case 'love':ex.forEach(heart);blush();smile();break;
    case 'party':case 'content':ex.forEach(cx=>L(`M${cx-6*s} ${y+2*s} Q${cx} ${y-6*s} ${cx+6*s} ${y+2*s}`));blush();
      if(m==='party')o.push(`<path d="M${x-8*s} ${my-1} Q${x} ${my+12*s} ${x+8*s} ${my-1} Z" fill="${INK}"/><ellipse cx="${x}" cy="${my+5*s}" rx="${4*s}" ry="${2.5*s}" fill="#ff6f91"/>`);else smile();break;
    case 'tired':ex.forEach(cx=>{o.push(`<ellipse cx="${cx}" cy="${y+2*s}" rx="${5*s}" ry="${3.2*s}" fill="${INK}"/>`);L(`M${cx-7*s} ${y-1*s} L${cx+7*s} ${y-1*s}`,3);o.push(`<path d="M${cx-5*s} ${y+8*s} Q${cx} ${y+11*s} ${cx+5*s} ${y+8*s}" fill="none" stroke="#c9a0dc" stroke-width="${2.2*s}" stroke-linecap="round"/>`)});
      L(`M${x-4*s} ${my+2*s} L${x+4*s} ${my+2*s}`);break;
    case 'thirsty':happyEyes();blush();o.push(`<ellipse cx="${x}" cy="${my+2*s}" rx="${3.6*s}" ry="${4.4*s}" fill="${INK}"/>`);
      o.push(`<path d="M${x+gap+18*s} ${y-18*s} q${5*s} ${7*s} 0 ${11*s} q${-5*s} ${-4*s} 0 ${-11*s}z" fill="#6ec6ff"/>`);break;
    case 'sad':ex.forEach(cx=>dot(cx));ex.forEach((cx,i)=>L(`M${cx-6*s} ${y-12*s+(i?0:3*s)} L${cx+6*s} ${y-12*s+(i?3*s:0)}`,2.6));
      L(`M${x-7*s} ${my+5*s} Q${x} ${my-2*s} ${x+7*s} ${my+5*s}`);o.push(`<path d="M${ex[0]} ${y+9*s} q${3.5*s} ${6*s} 0 ${9*s} q${-3.5*s} ${-3*s} 0 ${-9*s}z" fill="#6ec6ff"/>`);break;
    case 'angry':ex.forEach(cx=>dot(cx));ex.forEach((cx,i)=>L(`M${cx-7*s} ${y-12*s+(i?7*s:0)} L${cx+7*s} ${y-12*s+(i?0:7*s)}`,3.4));
      ex.forEach((cx,i)=>o.push(`<ellipse cx="${cx+(i?1:-1)*9*s}" cy="${y+10*s}" rx="${7.5*s}" ry="${4.4*s}" fill="#ff3b30" opacity=".45"/>`));
      L(`M${x-8*s} ${my+5*s} Q${x} ${my-3*s} ${x+8*s} ${my+5*s}`);break;
    case 'sleeping':ex.forEach(cx=>L(`M${cx-6*s} ${y} Q${cx} ${y+6*s} ${cx+6*s} ${y}`));blush();o.push(`<ellipse cx="${x}" cy="${my+2*s}" rx="${2.6*s}" ry="${2*s}" fill="${INK}"/>`);break;
    case 'dizzy':ex.forEach(cx=>L(`M${cx-5*s} ${y-5*s} L${cx+5*s} ${y+5*s} M${cx+5*s} ${y-5*s} L${cx-5*s} ${y+5*s}`));L(`M${x-8*s} ${my} q${4*s} ${-4*s} ${8*s} 0 q${4*s} ${4*s} ${8*s} 0`);break;
    case 'shock':ex.forEach(cx=>o.push(`<circle cx="${cx}" cy="${y}" r="${7.5*s}" fill="#fff" stroke="${INK}" stroke-width="${2.6*s}"/><circle cx="${cx}" cy="${y}" r="${2.6*s}" fill="${INK}"/>`));o.push(`<ellipse cx="${x}" cy="${my+3*s}" rx="${5*s}" ry="${6.5*s}" fill="${INK}"/>`);break;
    case 'smug':ex.forEach(cx=>{L(`M${cx-6*s} ${y-1*s} L${cx+6*s} ${y-1*s}`,3);o.push(`<path d="M${cx-5*s} ${y} A${5*s} ${5*s} 0 0 0 ${cx+5*s} ${y}Z" fill="${INK}"/>`)});blush();L(`M${x-6*s} ${my+2*s} Q${x+2*s} ${my+4*s} ${x+8*s} ${my-2*s}`);break;
    case 'derp':dot(ex[0],true);o.push(`<circle cx="${ex[1]}" cy="${y+2*s}" r="${3.4*s}" fill="${INK}"/>`);blush();smile();o.push(`<ellipse cx="${x+2*s}" cy="${my+5*s}" rx="${3.4*s}" ry="${3*s}" fill="#ff6f91"/>`);break;
    default:happyEyes();blush();smile();
  }
  return o.join('');
}

/* ---------- hats ---------- */
function vHat(id,a,paint){
  const {x,y,w}=a,h=w;let p=[];
  const P=(tag,at,c)=>p.push([tag,at,c]);
  if(id==='party'){P('path',{d:`M${x-w*.32} ${y} L${x+w*.32} ${y} L${x} ${y-h*.8} Z`},'#ff8fb8');P('path',{d:`M${x-w*.2} ${y-h*.28} L${x+w*.2} ${y-h*.28} L${x+w*.13} ${y-h*.4} L${x-w*.13} ${y-h*.4} Z`},'#ffd23f');P('circle',{cx:x,cy:y-h*.82,r:w*.1},'#ffffff')}
  if(id==='beanie'){P('path',{d:`M${x-w*.5} ${y} Q${x-w*.5} ${y-h*.62} ${x} ${y-h*.62} Q${x+w*.5} ${y-h*.62} ${x+w*.5} ${y} Z`},'#e8453c');P('rect',{x:x-w*.54,y:y-h*.16,width:w*1.08,height:h*.2,rx:h*.08},'#ffffff');P('circle',{cx:x,cy:y-h*.66,r:w*.11},'#ffffff')}
  if(id==='flowers'){P('path',{d:`M${x-w*.5} ${y-h*.06} Q${x} ${y-h*.22} ${x+w*.5} ${y-h*.06}`},'#5cbf60');['#ff8fb8','#ffd23f','#7cc4ff','#ff8fb8','#ffd23f'].forEach((c,i)=>{const t=i/4,cx=x-w*.46+w*.92*t,cy=y-h*.06-Math.sin(t*Math.PI)*h*.16;P('circle',{cx,cy,r:w*.1},c);P('circle',{cx,cy,r:w*.035},'#fff7d6')})}
  if(id==='cap'){P('path',{d:`M${x-w*.46} ${y} Q${x-w*.46} ${y-h*.5} ${x} ${y-h*.5} Q${x+w*.46} ${y-h*.5} ${x+w*.46} ${y} Z`},'#4a7cf0');P('path',{d:`M${x+w*.2} ${y} L${x+w*.82} ${y+h*.04} Q${x+w*.82} ${y-h*.1} ${x+w*.4} ${y-h*.1} Z`},'#2f5fd0');P('circle',{cx:x,cy:y-h*.5,r:w*.05},'#ffd23f')}
  if(id==='chef'){P('rect',{x:x-w*.32,y:y-h*.34,width:w*.64,height:h*.36,rx:w*.06},'#ffffff');[[-.24,-.5,.2],[0,-.62,.24],[.24,-.5,.2]].forEach(([dx,dy,r])=>P('circle',{cx:x+w*dx,cy:y+h*dy,r:w*r},'#ffffff'))}
  if(id==='crown'){P('path',{d:`M${x-w*.38} ${y} L${x-w*.42} ${y-h*.42} L${x-w*.2} ${y-h*.2} L${x} ${y-h*.5} L${x+w*.2} ${y-h*.2} L${x+w*.42} ${y-h*.42} L${x+w*.38} ${y} Z`},'#ffcf2e');P('circle',{cx:x,cy:y-h*.12,r:w*.06},'#ff4f6d');P('circle',{cx:x-w*.24,cy:y-h*.1,r:w*.045},'#5bb8f5');P('circle',{cx:x+w*.24,cy:y-h*.1,r:w*.045},'#5bb8f5')}
  if(id==='headphones'){p.push(['path',{d:`M${x-w*.56} ${y+h*.3} Q${x-w*.56} ${y-h*.5} ${x} ${y-h*.5} Q${x+w*.56} ${y-h*.5} ${x+w*.56} ${y+h*.3}`},'#3a2b3f',{line:w*.09}]);P('rect',{x:x-w*.7,y:y+h*.12,width:w*.24,height:h*.4,rx:w*.1},'#ff8fb8');P('rect',{x:x+w*.46,y:y+h*.12,width:w*.24,height:h*.4,rx:w*.1},'#ff8fb8')}
  if(id==='wizard'){P('path',{d:`M${x-w*.32} ${y-h*.02} Q${x-w*.1} ${y-h*.5} ${x+w*.1} ${y-h*.92} Q${x+w*.12} ${y-h*.5} ${x+w*.34} ${y-h*.02} Z`},'#8e6ff0');P('ellipse',{cx:x,cy:y,rx:w*.6,ry:h*.1},'#7d5de0');P('path',{d:`M${x} ${y-h*.42} l${w*.04} ${w*.08} l${w*.09} ${0} l${-w*.07} ${w*.06} l${w*.03} ${w*.09} l${-w*.09} ${-w*.05} l${-w*.09} ${w*.05} l${w*.03} ${-w*.09} l${-w*.07} ${-w*.06} l${w*.09} 0 Z`},'#ffd23f')}
  return p;
}

/* ---------- painting ---------- */
let vUid=0;
function vectorPet(id,mood,style,hat){
  const D=VPETS[id]||VPETS.bee,uid='v'+(++vUid),defs=[],grads={};
  const def=D.cat?{face:{x:100,y:92,gap:22,s:1,m:22},hat:{x:100,y:52,w:72},parts:()=>catParts(D.cat)}:D;
  let parts=def.parts(mood);
  if(hat&&HAT_INFO[hat])parts=parts.concat(vHat(hat,def.hat).map(p=>p.length===3?p.concat([{}]):p));
  const grad=c=>{if(grads[c])return grads[c];const gid=uid+'g'+Object.keys(grads).length;grads[c]=gid;
    defs.push(`<radialGradient id="${gid}" cx="35%" cy="28%" r="80%"><stop offset="0" stop-color="${hexMix(c,'#ffffff',.55)}"/><stop offset=".55" stop-color="${c}"/><stop offset="1" stop-color="${hexMix(c,'#000000',.18)}"/></radialGradient>`);return gid};
  let clipId=null;
  const out=parts.map(([tag,at,c,ex])=>{ex=ex||{};const wrap=ex.cls?`<g class="${ex.cls}">`:'';const r=paintPart(tag,at,c,ex);return wrap?wrap+r+'</g>':r}).join('');
  function paintPart(tag,at,c,ex){
    const a=Object.entries(at).map(([k,v])=>`${k}="${v}"`).join(' ');
    let cls='',clipAttr='';
    if(ex.clip){clipId=uid+'c';defs.push(`<clipPath id="${clipId}"><${tag} ${a}/></clipPath>`)}
    if(ex.clipTo&&clipId)clipAttr=` clip-path="url(#${clipId})"`;
    // lines (antennae, steam, tail, whiskers)
    if(ex.line){const sw=ex.line,col=style==='outline'?(ex.faint?INK:INK):style==='glass'?hexMix(c,'#ffffff',.2):c;
      const op=ex.faint?' opacity=".35"':style==='glass'?' opacity=".75"':'';
      const under=style==='outline'&&sw>6?`<${tag} ${a} fill="none" stroke="${INK}" stroke-width="${sw+5}" stroke-linecap="round"${cls}/>`:'';
      return under+`<${tag} ${a} fill="none" stroke="${style==='outline'&&sw>6?'#ffffff':col}" stroke-width="${sw}" stroke-linecap="round"${op}${cls}/>`}
    if(ex.ring){const sw=ex.ring;return style==='outline'?`<${tag} ${a} fill="none" stroke="${INK}" stroke-width="${sw+6}"/><${tag} ${a} fill="none" stroke="#fff" stroke-width="${sw}"/>`:
      `<${tag} ${a} fill="none" stroke="${style==='soft'?hexMix(c,'#000000',.08):c}" stroke-width="${sw}"${style==='glass'?' opacity=".6"':''}/>`}
    if(style==='flat')return `<${tag} ${a} fill="${c}"${cls}${clipAttr}/>`;
    if(style==='soft')return `<${tag} ${a} fill="url(#${grad(c)})"${cls}${clipAttr}/>`;
    if(style==='outline'){if(ex.spot)return `<${tag} ${a} fill="#fff" stroke="${INK}" stroke-width="2.6"/>`;
      return `<${tag} ${a} fill="${hexMix(c,'#ffffff',.78)}" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"${cls}${clipAttr}/>`}
    // glass
    return `<${tag} ${a} fill="${hexMix(c,'#ffffff',.35)}" fill-opacity=".6" stroke="#ffffff" stroke-opacity=".9" stroke-width="1.8"${cls}${clipAttr}/>`;
  }
  const shadow=style==='outline'?`<ellipse cx="100" cy="184" rx="52" ry="5" fill="${INK}" opacity=".12"/>`:`<ellipse cx="100" cy="184" rx="56" ry="7" fill="#000" opacity="${style==='glass'?.08:.13}"/>`;
  const sheen=style==='glass'?`<ellipse cx="78" cy="78" rx="34" ry="14" transform="rotate(-24 78 78)" fill="#fff" opacity=".45"/>`:style==='soft'?'':'';
  const blurDef=style==='glass'?`<filter id="${uid}f"><feGaussianBlur stdDeviation=".3"/></filter>`:'';
  return `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" class="vsvg v-${style}"><defs>${defs.join('')}${blurDef}</defs>${shadow}<g>${out}</g>${sheen}<g>${id==='orbit'?orbitFace(def.face,mood):def.faceFn?def.faceFn(def.face,mood):vFace(def.face,mood)}</g></svg>`;
}
const vecURL=(id,mood,style,hat)=>'data:image/svg+xml;utf8,'+encodeURIComponent(vectorPet(id,mood,style,hat).replace('<svg ','<svg width="200" height="200" '));
function vecHatURL(id,style){const a={x:100,y:150,w:110},parts=vHat(id,a).map(p=>p.length===3?p.concat([{}]):p);
  const body=parts.map(([tag,at,c,ex])=>{const s=Object.entries(at).map(([k,v])=>`${k}="${v}"`).join(' ');
    if(ex&&ex.line)return `<${tag} ${s} fill="none" stroke="${c}" stroke-width="${ex.line}" stroke-linecap="round"/>`;
    return style==='outline'?`<${tag} ${s} fill="${hexMix(c,'#ffffff',.78)}" stroke="${INK}" stroke-width="4"/>`:style==='glass'?`<${tag} ${s} fill="${c}" fill-opacity=".45" stroke="#fff" stroke-width="2"/>`:`<${tag} ${s} fill="${c}"/>`}).join('');
  return 'data:image/svg+xml;utf8,'+encodeURIComponent(`<svg viewBox="0 20 200 160" width="200" height="160" xmlns="http://www.w3.org/2000/svg">${body}</svg>`)}

/* Orbit's own faces: big glossy eyes.
   happy: shiny and round. sad: looking up, eyes welling up, little pout.
   tired = exhausted: red-rimmed eyes pulled down, gritted teeth (its paws pull the cheeks). */
function orbitFace(f,m){
  const {x,y,gap,s}=f,ex=[x-gap,x+gap],o=[],my=y+f.m;
  const big=(cx,look)=>{o.push(`<ellipse cx="${cx}" cy="${y}" rx="${11*s}" ry="${13*s}" fill="#1d1a26"/>`);
    o.push(`<ellipse cx="${cx-3*s}" cy="${y-(look?7:5)*s}" rx="${3.6*s}" ry="${3*s}" fill="#e7d8ff"/><circle cx="${cx+4*s}" cy="${y+4*s}" r="${1.5*s}" fill="#fff" opacity=".7"/>`)};
  const blush=()=>ex.forEach((cx,i)=>o.push(`<ellipse cx="${cx+(i?1:-1)*12*s}" cy="${y+13*s}" rx="${7*s}" ry="${4*s}" fill="#ff8fbe" opacity=".5"/>`));
  const nose=()=>o.push(`<ellipse cx="${x}" cy="${y+12*s}" rx="${6*s}" ry="${4.2*s}" fill="#2f5d4e"/>`);
  if(m==='happy'||m==='love'||m==='thirsty'){o.push('<g class="v-eyes">');ex.forEach(cx=>big(cx));o.push('</g>');nose();blush();
    o.push(`<path d="M${x-8*s} ${my} Q${x} ${my+8*s} ${x+8*s} ${my}" fill="none" stroke="#1d1a26" stroke-width="${3*s}" stroke-linecap="round"/>`);
    if(m==='thirsty')o.push(`<path d="M${x+gap+20*s} ${y-20*s} q${5*s} ${7*s} 0 ${11*s} q${-5*s} ${-4*s} 0 ${-11*s}z" fill="#6ec6ff"/>`);return o.join('')}
  if(m==='sad'){ex.forEach(cx=>{big(cx,true);o.push(`<path d="M${cx-10*s} ${y+6*s} Q${cx} ${y+14*s} ${cx+10*s} ${y+6*s}" fill="#9fd4ff" opacity=".85"/>`)});
    o.push(`<path d="M${ex[0]+6*s} ${y+12*s} q${4*s} ${7*s} 0 ${11*s} q${-4*s} ${-4*s} 0 ${-11*s}z" fill="#8ccaff"/>`);nose();
    o.push(`<path d="M${x-7*s} ${my+4*s} Q${x} ${my-1*s} ${x+7*s} ${my+4*s}" fill="none" stroke="#1d1a26" stroke-width="${2.8*s}" stroke-linecap="round"/>`);return o.join('')}
  if(m==='tired'){ex.forEach((cx,i)=>{
      o.push(`<ellipse cx="${cx}" cy="${y+3*s}" rx="${13*s}" ry="${14*s}" fill="#e2566e"/><ellipse cx="${cx}" cy="${y+2*s}" rx="${10*s}" ry="${11*s}" fill="#ff9fb2"/>`);
      o.push(`<ellipse cx="${cx}" cy="${y+2*s}" rx="${8*s}" ry="${8.5*s}" fill="#1d1a26"/><circle cx="${cx-2*s}" cy="${y-1*s}" r="${2*s}" fill="#e7d8ff"/>`);
      o.push(`<path d="M${cx-14*s} ${y-12*s} L${cx+14*s} ${y-12*s} L${cx+14*s} ${y-2*s} Q${cx} ${y+(i?-6:-4)*s} ${cx-14*s} ${y-2*s} Z" fill="#7fd6b4"/>`);
      o.push(`<path d="M${cx-13*s} ${y-3*s} Q${cx} ${y-8*s} ${cx+13*s} ${y-3*s}" fill="none" stroke="#1d1a26" stroke-width="${2.6*s}" stroke-linecap="round"/>`)});
    nose();
    o.push(`<rect x="${x-13*s}" y="${my-3*s}" width="${26*s}" height="${11*s}" rx="${5*s}" fill="#5a1f2c"/>`);
    o.push(`<path d="M${x-12*s} ${my-2*s} L${x-8*s} ${my+3*s} L${x-4*s} ${my-2*s} L${x} ${my+3*s} L${x+4*s} ${my-2*s} L${x+8*s} ${my+3*s} L${x+12*s} ${my-2*s} Z" fill="#fff4dc"/>`);
    o.push(`<path d="M${x-12*s} ${my+7*s} L${x-7*s} ${my+3*s} L${x-2*s} ${my+7*s} L${x+3*s} ${my+3*s} L${x+8*s} ${my+7*s} L${x+12*s} ${my+5*s}" fill="#fff4dc"/>`);return o.join('')}
  return vFace(f,m);
}


/* ---------- Coco the monkey (original). Moods from classic monkey memes:
   happy = smug grin, thirsty = thinking (finger on chin), sad/doom = panic (hands on head),
   angry = scheming (rubbing hands, evil grin), party = big brain ---------- */
VPETS.monkey={face:{x:100,y:90,gap:15,s:1,m:24},hat:{x:100,y:46,w:66},faceFn:monkeyFace,parts:m=>{
  const F='#8a6a4a',FD='#6f5236',SK='#efcfb2',P='#d9a98a';
  const arm=(d)=>['path',{d},F,{line:13}],hand=(cx,cy)=>['circle',{cx,cy,r:9},P];
  let arms;
  if(m==='sad')arms=[arm('M70 148 Q44 110 64 62'),arm('M130 148 Q156 110 136 62'),hand(70,56),hand(130,56)];             // hands on head
  else if(m==='thirsty')arms=[arm('M70 150 Q58 168 70 176'),arm('M130 148 Q146 136 118 130'),hand(112,128)];              // finger on chin
  else if(m==='angry')arms=[arm('M72 148 Q80 140 92 142'),arm('M128 148 Q120 140 108 142'),hand(94,142),hand(106,140)];   // rubbing hands
  else arms=[arm('M70 150 Q58 166 68 176'),arm('M130 150 Q142 166 132 176')];
  return [
    ['path',{d:'M132 168 Q176 164 172 132 Q168 112 152 118 Q144 124 154 130'},F,{line:8,cls:'v-tail'}],
    ['ellipse',{cx:84,cy:180,rx:13,ry:6},FD],['ellipse',{cx:116,cy:180,rx:13,ry:6},FD],
    ['ellipse',{cx:100,cy:158,rx:36,ry:26},F],['ellipse',{cx:100,cy:162,rx:22,ry:17},SK],
    ['circle',{cx:46,cy:90,r:18},F],['circle',{cx:46,cy:90,r:10},P],['circle',{cx:154,cy:90,r:18},F],['circle',{cx:154,cy:90,r:10},P],
    ['ellipse',{cx:100,cy:88,rx:54,ry:48},F],
    ['circle',{cx:84,cy:84,r:22},SK],['circle',{cx:116,cy:84,r:22},SK],['ellipse',{cx:100,cy:110,rx:32,ry:24},SK],
    ...(m==='party'?[['ellipse',{cx:100,cy:50,rx:28,ry:15},'#f3a6c4'],['path',{d:'M80 50 q5 -8 10 0 q5 -8 10 0 q5 -8 10 0 q5 -8 10 0 M84 56 q6 -5 12 0 q6 -5 12 0'},'#c45a86',{line:2.4}]]:[]),
    ...arms]}};
function monkeyFace(f,m){
  const {x,y,gap,s}=f,ex=[x-gap,x+gap],o=[],my=y+f.m,K='#2b1d14',L=(d,w)=>o.push(`<path d="${d}" fill="none" stroke="${K}" stroke-width="${(w||3)*s}" stroke-linecap="round" stroke-linejoin="round"/>`);
  const eye=(cx,dx,dy,r)=>o.push(`<circle cx="${cx}" cy="${y}" r="${(r||6)*s}" fill="#fff"/><circle cx="${cx+(dx||0)}" cy="${y+(dy||0)}" r="${3.6*s}" fill="${K}"/>`);
  const nose=()=>{o.push(`<ellipse cx="${x-4}" cy="${y+12}" rx="2.2" ry="1.6" fill="${K}"/><ellipse cx="${x+4}" cy="${y+12}" rx="2.2" ry="1.6" fill="${K}"/>`)};
  const teeth=(w,up)=>{o.push(`<path d="M${x-w} ${my-2} Q${x} ${my+(up?10:12)} ${x+w} ${my-2} Z" fill="#5a2418"/><path d="M${x-w+3} ${my} L${x+w-3} ${my} L${x+w-6} ${my+4} L${x-w+6} ${my+4} Z" fill="#fff8e6"/>`)};
  switch(m){
    case 'thirsty':ex.forEach(cx=>eye(cx,2,-3));L(`M${ex[0]-7} ${y-10} L${ex[0]+7} ${y-10}`,2.6);L(`M${ex[1]-7} ${y-12} Q${ex[1]} ${y-19} ${ex[1]+7} ${y-13}`,2.6);nose();
      o.push(`<ellipse cx="${x+3}" cy="${my+1}" rx="4" ry="3" fill="${K}"/>`);o.push(`<path d="M${x+gap+20} ${y-20} q5 7 0 11 q-5 -4 0 -11z" fill="#6ec6ff"/>`);break;
    case 'sad':case 'shock':ex.forEach(cx=>eye(cx,0,0,7));ex.forEach((cx,i)=>L(`M${cx-6} ${y-13} Q${cx} ${y-17} ${cx+6} ${y-13}`,2.6));nose();
      o.push(`<ellipse cx="${x}" cy="${my+3}" rx="7" ry="9" fill="#5a2418"/>`);break;
    case 'angry':ex.forEach((cx,i)=>{o.push(`<circle cx="${cx}" cy="${y+1}" r="${5*s}" fill="#fff"/><circle cx="${cx+(i?-1.5:1.5)}" cy="${y+2}" r="${3*s}" fill="${K}"/>`);
        L(i?`M${cx-8} ${y-5} L${cx+8} ${y-11}`:`M${cx-8} ${y-11} L${cx+8} ${y-5}`,3.4)});nose();
      o.push(`<path d="M${x-20} ${my-6} Q${x} ${my+16} ${x+20} ${my-6} Q${x} ${my+2} ${x-20} ${my-6}Z" fill="#5a2418"/><path d="M${x-17} ${my-4} Q${x} ${my+5} ${x+17} ${my-4} L${x+15} ${my} Q${x} ${my+8} ${x-15} ${my}Z" fill="#fff8e6"/>`);
      ex.forEach((cx,i)=>o.push(`<ellipse cx="${cx+(i?1:-1)*12}" cy="${y+12}" rx="6" ry="3.5" fill="#ff5a4a" opacity=".4"/>`));break;
    case 'party':ex.forEach(cx=>{o.push(`<circle cx="${cx}" cy="${y}" r="${5.5*s}" fill="#fff"/><circle cx="${cx+3}" cy="${y}" r="${3.2*s}" fill="${K}"/>`);L(`M${cx-7} ${y-3} L${cx+7} ${y-3}`,2.6)});nose();
      L(`M${x-6} ${my+2} Q${x+2} ${my+5} ${x+9} ${my-1}`,2.8);o.push(`<path d="M${x-30} ${y-48} l3 -7 l3 7 l7 3 l-7 3 l-3 7 l-3 -7 l-7 -3z M${x+34} ${y-44} l2 -5 l2 5 l5 2 l-5 2 l-2 5 l-2 -5 l-5 -2z" fill="#ffcf2e"/>`);break;
    case 'tired':ex.forEach(cx=>{o.push(`<circle cx="${cx}" cy="${y+2}" r="${4*s}" fill="${K}"/>`);L(`M${cx-7} ${y-1} L${cx+7} ${y-1}`,3)});nose();L(`M${x-5} ${my+2} L${x+5} ${my+2}`,2.6);break;
    case 'sleeping':ex.forEach(cx=>L(`M${cx-6} ${y} Q${cx} ${y+5} ${cx+6} ${y}`,2.8));nose();o.push(`<ellipse cx="${x}" cy="${my+2}" rx="3" ry="2.4" fill="${K}"/>`);break;
    case 'love':ex.forEach(cx=>o.push(`<path d="M${cx} ${y+6} C${cx-12} ${y-2} ${cx-6} ${y-11} ${cx} ${y-4} C${cx+6} ${y-11} ${cx+12} ${y-2} ${cx} ${y+6}Z" fill="#ff4f8b"/>`));nose();teeth(12,true);break;
    default: // smug grin
      ex.forEach(cx=>{o.push(`<circle cx="${cx}" cy="${y+1}" r="${5.5*s}" fill="#fff"/><circle cx="${cx+1}" cy="${y+2}" r="${3.4*s}" fill="${K}"/>`);L(`M${cx-7} ${y-2} Q${cx} ${y-5} ${cx+7} ${y-2}`,2.8)});nose();
      o.push(`<path d="M${x-14} ${my-3} Q${x+2} ${my+12} ${x+16} ${my-6} Q${x+2} ${my+2} ${x-14} ${my-3}Z" fill="#5a2418"/><path d="M${x-11} ${my-2} Q${x+2} ${my+4} ${x+14} ${my-5} L${x+12} ${my-1} Q${x+2} ${my+6} ${x-9} ${my+1}Z" fill="#fff8e6"/>`);
  }
  return o.join('');
}

/* ---------- Ember the dragon (original): midnight blue, amber eyes, small horns ----------
   happy = big gummy grin, love/party = derpy tongue out, angry = narrow eyes + teeth,
   sad = huge round puppy eyes */
VPETS.dragon={face:{x:100,y:92,gap:24,s:1.2,m:26},hat:{x:100,y:54,w:52},faceFn:dragonFace,parts:m=>{
  const B='#34466b',BD='#273654',BL='#9fc0ec',H='#d9e2f0';
  return [
    ['path',{d:'M62 132 Q20 100 26 70 Q46 92 64 96 Z'},BD,{cls:'v-wingL'}],['path',{d:'M138 132 Q180 100 174 70 Q154 92 136 96 Z'},BD,{cls:'v-wingR'}],
    ['path',{d:'M132 168 Q176 166 178 138'},B,{line:10,cls:'v-tail'}],['path',{d:'M170 136 L186 128 L180 146 Z'},BD],
    ['ellipse',{cx:84,cy:180,rx:14,ry:6},BD],['ellipse',{cx:116,cy:180,rx:14,ry:6},BD],
    ['ellipse',{cx:100,cy:154,rx:38,ry:30},B],['ellipse',{cx:100,cy:160,rx:22,ry:20},BL],
    ['path',{d:'M66 56 Q58 36 70 26 Q72 42 80 50 Z'},H],['path',{d:'M134 56 Q142 36 130 26 Q128 42 120 50 Z'},H],
    ['ellipse',{cx:100,cy:94,rx:58,ry:46},B],
    ['circle',{cx:44,cy:100,r:9},B],['circle',{cx:156,cy:100,r:9},B],
    ['path',{d:'M100 48 L104 58 L96 58 Z M92 44 L95 52 L89 52 Z M108 44 L111 52 L105 52 Z'},BD]]}};
function dragonFace(f,m){
  const {x,y,gap,s}=f,ex=[x-gap,x+gap],o=[],my=y+f.m,K='#141a2a',IR='#ffc24a',L=(d,w)=>o.push(`<path d="${d}" fill="none" stroke="${K}" stroke-width="${(w||3)*s}" stroke-linecap="round" stroke-linejoin="round"/>`);
  const eye=(cx,pr,dx,dy)=>{o.push(`<ellipse cx="${cx}" cy="${y}" rx="${11*s}" ry="${12*s}" fill="${IR}"/><circle cx="${cx+(dx||0)}" cy="${y+(dy||0)}" r="${(pr||5)*s}" fill="${K}"/><circle cx="${cx-3*s+(dx||0)}" cy="${y-4*s}" r="${2*s}" fill="#fff"/>`)};
  const nost=()=>o.push(`<ellipse cx="${x-6}" cy="${y+14}" rx="2" ry="1.4" fill="${K}"/><ellipse cx="${x+6}" cy="${y+14}" rx="2" ry="1.4" fill="${K}"/>`);
  switch(m){
    case 'love':case 'party':
      o.push(`<ellipse cx="${ex[0]}" cy="${y}" rx="${11*s}" ry="${12*s}" fill="${IR}"/><circle cx="${ex[0]+4}" cy="${y+3}" r="${8*s}" fill="${K}"/>`);
      o.push(`<ellipse cx="${ex[1]}" cy="${y}" rx="${11*s}" ry="${12*s}" fill="${IR}"/><circle cx="${ex[1]-5}" cy="${y-2}" r="${8*s}" fill="${K}"/>`);
      ex.forEach(cx=>L(`M${cx-13} ${y-6} Q${cx} ${y-11} ${cx+13} ${y-6}`,2.6));nost();
      L(`M${x-22} ${my-4} Q${x} ${my+4} ${x+22} ${my-4}`,3);o.push(`<path d="M${x-8} ${my-1} Q${x-8} ${my+12} ${x} ${my+12} Q${x+8} ${my+12} ${x+8} ${my-1}Z" fill="#ff8fa8"/><path d="M${x} ${my+1} L${x} ${my+9}" stroke="#e06a86" stroke-width="1.6"/>`);break;
    case 'angry':ex.forEach((cx,i)=>{eye(cx,3.4,i?-3:3,1);o.push(`<path d="M${cx-14} ${y-14} L${cx+14} ${y-14} L${cx+14} ${y+(i?-6:2)} L${cx-14} ${y+(i?2:-6)} Z" fill="#34466b"/>`)});nost();
      o.push(`<path d="M${x-26} ${my-6} Q${x} ${my+8} ${x+26} ${my-6} Q${x} ${my+2} ${x-26} ${my-6}Z" fill="#5a2030"/>`);
      for(let i=-4;i<=4;i++)o.push(`<path d="M${x+i*5-2.2} ${my-2+Math.abs(i)*.2} l2.2 5 l2.2 -5 z" fill="#fff8e6"/>`);break;
    case 'sad':ex.forEach(cx=>{o.push(`<ellipse cx="${cx}" cy="${y}" rx="${11*s}" ry="${12*s}" fill="${IR}"/><circle cx="${cx}" cy="${y+1}" r="${9.5*s}" fill="${K}"/><circle cx="${cx-4*s}" cy="${y-4*s}" r="${3*s}" fill="#fff"/><circle cx="${cx+3*s}" cy="${y+4*s}" r="${1.4*s}" fill="#fff"/>`)});nost();
      L(`M${x-10} ${my+3} Q${x} ${my-3} ${x+10} ${my+3}`,2.6);break;
    case 'tired':case 'sleeping':ex.forEach(cx=>{if(m==='tired'){eye(cx,4,0,3);o.push(`<path d="M${cx-14} ${y-14} L${cx+14} ${y-14} L${cx+14} ${y-1} Q${cx} ${y+2} ${cx-14} ${y-1} Z" fill="#34466b"/>`)}else L(`M${cx-9} ${y} Q${cx} ${y+6} ${cx+9} ${y}`,3)});nost();L(`M${x-8} ${my} L${x+8} ${my}`,2.6);break;
    case 'thirsty':ex.forEach(cx=>eye(cx,5));nost();o.push(`<path d="M${x-14} ${my-3} Q${x} ${my+10} ${x+14} ${my-3}Z" fill="#5a2030"/><ellipse cx="${x+3}" cy="${my+7}" rx="5" ry="6" fill="#ff8fa8"/>`);
      o.push(`<path d="M${x+gap+22} ${y-20} q5 7 0 11 q-5 -4 0 -11z" fill="#6ec6ff"/>`);break;
    default: // big gummy grin
      ex.forEach(cx=>eye(cx,5.5));nost();
      o.push(`<path d="M${x-30} ${my-8} Q${x} ${my+18} ${x+30} ${my-8} Q${x} ${my+4} ${x-30} ${my-8}Z" fill="#5a2030"/><path d="M${x-14} ${my+2} Q${x} ${my+12} ${x+14} ${my+2} Q${x} ${my+6} ${x-14} ${my+2}Z" fill="#ff8fa8"/>`);
      L(`M${x-30} ${my-8} Q${x} ${my+4} ${x+30} ${my-8}`,2.6);
  }
  return o.join('');
}
