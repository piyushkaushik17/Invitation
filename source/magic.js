// Everything here keeps moving while the guest reads: the gold line work that
// changes shape with each celebration, the lake, the dance floor and the
// petals that answer a touch. story.js calls paintMagic on its own clock.
const aura=byId('aura'), auraInk=aura.getContext('2d');
const ball=byId('mirrorBall'), ballInk=ball.getContext('2d');
const sparks=byId('sparks'), sparkInk=sparks.getContext('2d');
const TAU=Math.PI*2;

// -------------------------------------------------------------------- Lake
const lotusFlower=`<ellipse rx="58" ry="7" fill="#869164" opacity=".85"/>
  <path d="M0 0Q-41 -1 -54 -31Q-14 -27 0 0M0 0Q41 -1 54 -31Q14 -27 0 0" fill="#c75c68"/>
  <path d="M0 0Q-34 -10 -28 -51Q-1 -39 0 0M0 0Q34 -10 28 -51Q1 -39 0 0" fill="#e98283"/>
  <path d="M0 0Q-29 -29 0 -64Q29 -29 0 0" fill="#f5a699" stroke="#fff1bf" stroke-width="2"/>`;
const lampBoat=`<circle cy="-24" r="46" fill="#ffc65c" opacity=".2"/><circle cy="-24" r="25" fill="#ffd98a" opacity=".35"/>
  <path d="M-34 -12Q0 -2 34 -12Q28 8 0 8Q-28 8 -34 -12Z" fill="#a8552c"/><ellipse cy="-12" rx="34" ry="5" fill="#e8a04a"/>
  <path d="M0 -13Q-11 -19 0 -42Q11 -19 0 -13" fill="#ffb03a"/>`;
// side is -1…1 across the page, depth 0…1 from the shore to the near edge.
const floaters=[[-.8,.62,1],[-.5,.3,.62],[.79,.68,1.05],[.52,.32,.6],[-.3,.74,.8,1],[.34,.58,.68,1]].map(([side,depth,size,lamp],i)=>{
  const el=document.createElement('div');
  if(lamp)el.className='lamp-boat';
  el.innerHTML=`<svg viewBox="-60 -66 120 74" style="--d:${-i*1.3}s">${lamp?lampBoat:lotusFlower}</svg>`;
  byId('floats').append(el);
  return {el,side,depth,size};
});
byId('glints').innerHTML=repeat(20,i=>`<i style="left:${i*37%96}%;top:${4+i*13%52}%;width:${5+i*7%15}%;--d:${(-i*.41).toFixed(2)}s"></i>`);
byId('flock').innerHTML=repeat(7,i=>`<div style="--y:${[17,20,14,23,18,62,65][i]}%;--s:${[1,.8,.75,.65,.6,.9,.7][i]};--d:${[-3,-3.7,-4.1,-4.6,-5.2,-17,-17.8][i]}s;--f:${-i*.23}s"><i></i><i></i></div>`);
const nightWater=byId('night'), mist=byId('mist'), sky=byId('clouds'), sunDisc=byId('sun'), farHills=byId('hills'), templeLayer=byId('temple');
const nightAt=at=>clamp(1-Math.abs(at-3));
function paintLake(at,shore){
  const water=tall-shore, broad=Math.min(wide*.15,tall*.075);
  for(const f of floaters){
    const w=Math.min(broad*f.size,water*1.05);
    f.el.style.width=`${w.toFixed(1)}px`;
    f.el.style.transform=`translate3d(${(wide/2+f.side*(wide/2-w*.42)-w/2).toFixed(1)}px,${(shore+water*f.depth-w*.55).toFixed(1)}px,0)`;
  }
  const night=nightAt(at);
  nightWater.style.opacity=night;
  mist.style.opacity=1-night;
  sky.style.opacity=1-.85*night;
  sunDisc.style.opacity=1-.7*night;
  farHills.style.opacity=.55-.4*night;
  main.classList.toggle('party',night>.42);
}

// ---------------------------------------------------------------- Line art
// The same strands of gold take a new form in every scene: a palace arch, a
// woven rosette, the petals of a mandala, sound waves, seven circles for the
// seven pheras, and hearts.
const STRANDS=14, STEPS=84;
const forms=[
  (s,u)=>{
    const v=Math.abs(2*u-1), side=u<.5?-1:1, w=.56+s*.062, spring=-.25-s*.03;
    if(v>.5)return [side*w,spring+(v-.5)*2*1.7];
    const q=v*2, cusp=1-.045*Math.abs(Math.sin(q*Math.PI*4.5));
    return [side*w*q*cusp,spring-w*1.02*(.82*Math.sqrt(1-q*q)+.28*(1-q)**3)*cusp];
  },
  (s,u,t)=>{
    const a=u*TAU+Math.PI/2, r=.92+.2*Math.cos(6*a+s*TAU/STRANDS+t*.22)+.05*Math.cos(12*a-t*.3);
    return [r*Math.cos(a+t*.03),r*Math.sin(a+t*.03)*1.12-.05];
  },
  (s,u,t)=>{
    const a=s*TAU/STRANDS+t*.045, r=1.5*Math.sin(Math.PI*Math.min(u,.9999))**.9, b=a+.3*Math.sin(TAU*u)*(1.1-.35*r);
    return [r*Math.cos(b),r*Math.sin(b)-.55];
  },
  (s,u,t)=>{
    const k=s/(STRANDS-1)-.5, beat=.62+.38*Math.abs(Math.sin(t*2.05));
    return [(u-.5)*2.7,.1+k*.5+Math.sin(Math.PI*u)*(.34+.3*k)*beat*Math.sin(u*9+s*.33+t*1.35)+.12*Math.sin(u*21-t*2.2+s*.6)];
  },
  (s,u,t)=>{
    const k=s%7, a=k*TAU/7-Math.PI/2+t*.05, r=s<7?.66:.57, b=u*TAU+a;
    return [.44*Math.cos(a)+r*Math.cos(b),.44*Math.sin(a)+r*Math.sin(b)-.12];
  },
  (s,u,t)=>{
    const a=u*TAU+Math.PI, k=(.3+s*.075)*(1+.035*Math.sin(t*1.5-s*.42))/16;
    return [16*Math.sin(a)**3*k,-(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))*k-.15];
  }
];
const hues=[[196,140,62],[206,134,84],[214,142,40],[255,150,220],[198,96,76],[205,112,92]];
const disco=[[255,96,190],[150,110,255],[90,210,255],[255,196,96]];
const strength=[.3,.3,.32,.62,.34,.32];
const xs=new Float32Array(STEPS+1), ys=new Float32Array(STEPS+1);
function trace(a,b,ink=auraInk){
  ink.beginPath();
  for(let n=a;n<=b;n++)ink.lineTo(xs[n],ys[n]);
  ink.stroke();
}
// Phones that cannot keep up are quietly given a lighter version of the scenery.
let light=false, thin=1, slowFor=0, lastFrame=0, turn=0;
window.pace=(now,resting)=>{
  const gap=now-lastFrame;
  lastFrame=now;
  if(light||gap>400||!resting||now-enteredAt<2500)return;
  slowFor=Math.max(0,slowFor+(gap>27?gap:-gap*1.5));
  if(slowFor>2200){light=true;byId('invite').classList.add('light')}
};
function paintLines(at,now){
  const dpr=aura.width/wide, t=now/1000, i=Math.max(0,Math.min(4,Math.floor(at))), f=clamp(at-i);
  const R=Math.min(wide*.5,tall*.3), cx=wide/2, cy=tall*.4, shift=Math.floor(t*.8);
  auraInk.setTransform(dpr,0,0,dpr,0,0);
  auraInk.clearRect(0,0,wide,tall);
  auraInk.lineCap=auraInk.lineJoin='round';
  const tone=(k,s)=>k===3?disco[(s+shift)%4].map((c,j)=>blend(c,disco[(s+1+shift)%4][j],t*.8%1)):hues[k];
  if(light)thin=Math.max(0,thin-.04);
  for(let s=0;s<STRANDS;s++){
    const weight=s%2?thin:1;
    if(!weight)continue;
    const e=smooth(clamp(f*1.35-s/STRANDS*.35));
    // Mid-change the strands loosen and drift before they take the next form.
    const loose=Math.sin(Math.PI*e);
    for(let n=0;n<=STEPS;n++){
      const u=n/STEPS;
      const from=e<1?forms[i](s,u,t):null, to=e>0?forms[i+1](s,u,t):from, a=from||to;
      xs[n]=cx+R*(blend(a[0],to[0],e)+loose*.12*Math.sin(u*7+s+t));
      ys[n]=cy+R*(blend(a[1],to[1],e)+loose*.12*Math.cos(u*6+s*1.3-t));
    }
    const ca=tone(i,s), cb=tone(i+1,s), c=ca.map((v,j)=>Math.round(blend(v,cb[j],e)));
    const alpha=blend(strength[i],strength[i+1],e)*(1+.6*loose)*weight;
    auraInk.strokeStyle=`rgba(${c},${(alpha*(.75+.25*Math.sin(t*.7+s))).toFixed(3)})`;
    auraInk.lineWidth=1;
    trace(0,STEPS);
    // A glint of light travels along each strand.
    const head=((t*.075+s*.381)%1)*1.3-.15;
    for(let k=0;k<3;k++){
      const to=Math.min(STEPS,Math.round((head-k*.025)*STEPS)), from=Math.max(0,to-4);
      if(to<=from)continue;
      auraInk.strokeStyle=`rgba(${c.map(v=>Math.min(255,v+45))},${(.85-.26*k)*Math.min(1,alpha*2.4)})`;
      auraInk.lineWidth=2.1-.5*k;
      trace(from,to);
    }
  }
  // The lines fade behind the words, so the text always reads clearly.
  auraInk.globalCompositeOperation='destination-out';
  auraInk.setTransform(dpr*wide*.5,0,0,dpr*tall*.34,dpr*cx,dpr*tall*.36);
  const veil=auraInk.createRadialGradient(0,0,0,0,0,1);
  veil.addColorStop(0,'rgba(0,0,0,.55)');veil.addColorStop(.6,'rgba(0,0,0,.45)');veil.addColorStop(1,'rgba(0,0,0,0)');
  auraInk.fillStyle=veil;
  auraInk.fillRect(-1,-1,2,2);
  auraInk.globalCompositeOperation='source-over';
  auraInk.setTransform(dpr,0,0,dpr,0,0);
}
// On the cover a single golden thread draws the sign of infinity in the space
// between the two names, with their ampersand resting where its path crosses.
// Two lights, one gold and one rose, follow each other round it without end.
const endless=byId('endless'), endlessInk=endless.getContext('2d'), joined=document.querySelector('.cover .amp');
let coverPainted=-1e4, coverFrom=0;
window.paintCover=now=>{
  if(now-coverPainted<30)return;
  if(now-coverPainted>600)coverFrom=now;
  coverPainted=now;
  const w=endless.clientWidth, h=endless.clientHeight, dpr=Math.min(2,devicePixelRatio||1), ink=endlessInk;
  if(!w)return;
  if(endless.width!==Math.round(w*dpr)||endless.height!==Math.round(h*dpr)){endless.width=Math.round(w*dpr);endless.height=Math.round(h*dpr)}
  const t=calm.matches?4:now/1000, since=calm.matches?99:(now-coverFrom)/1000;
  const R=parseFloat(getComputedStyle(joined).getPropertyValue('--loop'))*parseFloat(getComputedStyle(joined.parentNode).fontSize);
  let cx=joined.offsetWidth/2, cy=joined.offsetHeight/2;
  for(let el=joined;el&&!el.classList.contains('cover');el=el.offsetParent){cx+=el.offsetLeft;cy+=el.offsetTop}
  ink.setTransform(dpr,0,0,dpr,0,0);
  ink.clearRect(0,0,w,h);
  ink.lineCap=ink.lineJoin='round';
  const grown=smooth(clamp((since-.7)/1.9)), drawn=Math.round(STEPS*grown);
  if(!drawn)return;
  for(let i=0;i<=STEPS;i++){
    const a=i/STEPS*TAU+Math.PI/2, q=R*(1+.02*Math.sin(t*.9))/(1+Math.sin(a)**2);
    xs[i]=cx+q*Math.cos(a);
    ys[i]=cy+q*Math.sin(a)*Math.cos(a)*(.84+.05*Math.sin(t*.7));
  }
  // The thread swells and thins like the stroke of a pen.
  for(let i=0;i<drawn;i++){
    const swell=.5+.5*Math.sin(i/STEPS*TAU*2-.9);
    ink.strokeStyle=`rgb(${Math.round(blend(190,222,swell))},${Math.round(blend(132,172,swell))},${Math.round(blend(58,98,swell))})`;
    ink.lineWidth=R*(.011+.017*swell);
    trace(i,i+1,ink);
  }
  const glow=(at,tone,strong)=>{
    const TAIL=15;
    for(let j=TAIL;j>=0;j--){
      const p=((at-j*.55)%STEPS+STEPS)%STEPS, n=Math.floor(p), f=p-n, x=blend(xs[n],xs[n+1],f), y=blend(ys[n],ys[n+1],f), near=1-j/(TAIL+1);
      ink.fillStyle=`rgba(${tone},${(strong*.75*near*near).toFixed(3)})`;
      ink.beginPath();ink.arc(x,y,R*(.008+.02*near),0,TAU);ink.fill();
      if(j)continue;
      const halo=ink.createRadialGradient(x,y,0,x,y,R*.15);
      halo.addColorStop(0,`rgba(${tone},${.55*strong})`);halo.addColorStop(1,`rgba(${tone},0)`);
      ink.fillStyle=halo;
      ink.beginPath();ink.arc(x,y,R*.15,0,TAU);ink.fill();
      ink.fillStyle=`rgba(255,253,240,${strong})`;
      ink.beginPath();ink.arc(x,y,R*.019,0,TAU);ink.fill();
    }
  };
  if(grown<1)glow(Math.min(STEPS-.01,STEPS*grown),'240,170,62',1);
  else{
    const run=(since-2.6)*.17*STEPS;
    glow(run,'240,170,62',1);
    glow(run+STEPS*.5,'226,96,118',clamp((since-2.6)*1.5));
  }
  // The thread parts around the ampersand, so it stays clear.
  const gap=ink.createRadialGradient(cx,cy,0,cx,cy,R*.25);
  gap.addColorStop(0,'#000');gap.addColorStop(.62,'#000');gap.addColorStop(1,'rgba(0,0,0,0)');
  ink.globalCompositeOperation='destination-out';
  ink.fillStyle=gap;
  ink.beginPath();ink.arc(cx,cy,R*.25,0,TAU);ink.fill();
  ink.globalCompositeOperation='source-over';
};

// Spots of light thrown round the room by the mirrored ball.
const flecks=Array.from({length:46},(_,i)=>({a:i*2.399,y:(i*.618)%1,size:3+i*7%6,tone:i%4}));
function paintFlecks(night,now){
  if(night<.02)return;
  for(const f of flecks){
    const a=f.a+now/1500, x=Math.sin(a), facing=Math.cos(a);
    if(facing<0)continue;
    auraInk.fillStyle=`rgba(${disco[f.tone].map(c=>Math.min(255,c+50))},${(night*.6*facing*(.6+.4*Math.sin(now/260+f.a*5))).toFixed(3)})`;
    auraInk.beginPath();
    auraInk.ellipse(wide*(.5+.62*x),tall*(.02+f.y*.76+.03*x*x),f.size*(1+.8*Math.abs(x)),f.size*.75,x*.5,0,TAU);
    auraInk.fill();
  }
}

// ----------------------------------------------------------- Mirrored ball
const tiles=[];
for(let r=0;r<15;r++){
  const a=-Math.PI/2+Math.PI*r/15, b=a+Math.PI/15, girth=Math.cos((a+b)/2), count=Math.max(5,Math.round(30*girth));
  for(let k=0;k<count;k++){
    const grain=n=>(Math.sin(r*91.7+k*47.3+n*13.1)*43758.5)%1;
    tiles.push({a:a+.013,b:b-.013,from:k*TAU/count+.018/girth,to:(k+1)*TAU/count-.018/girth,
      tip:grain(1)*.2,turn:grain(2)*.24,tone:Math.abs(Math.floor(grain(3)*7))});
  }
}
const lamps=[[-.62,-.55,.56,[255,250,240]],[.7,-.25,.66,[255,110,200]],[-.45,.6,.66,[110,190,255]],[.3,.72,.62,[255,190,100]],[.1,-.9,.42,[190,140,255]]];
const lean=.2, leanCos=Math.cos(lean), leanSin=Math.sin(lean);
function onBall(lat,lon){
  const x=Math.cos(lat)*Math.sin(lon), z=Math.cos(lat)*Math.cos(lon), y=Math.sin(lat);
  return [x,y*leanCos-z*leanSin,y*leanSin+z*leanCos];
}
function paintBall(now){
  // It spins quickly as it drops, then settles to a lively turn.
  const size=ball.width, R=size*.485, turn=now/750+7*Math.exp(-(performance.now()-enteredAt)/850), ink=ballInk, stars=[];
  ink.setTransform(1,0,0,1,size/2,size/2);
  ink.clearRect(-size/2,-size/2,size,size);
  ink.fillStyle='#1d1233';
  ink.beginPath();ink.arc(0,0,R,0,TAU);ink.fill();
  for(const q of tiles){
    const mid=(q.from+q.to)/2+turn, lat=(q.a+q.b)/2, m=onBall(lat,mid);
    if(m[2]<.03)continue;
    // Each mirror reflects a different part of the room.
    const n=onBall(lat+q.tip,mid+q.turn), rx=2*n[2]*n[0], ry=2*n[2]*n[1], rz=2*n[2]*n[2]-1;
    const room=.5+.5*Math.sin(rx*5+q.tone)*Math.cos(ry*4-q.tone);
    let red=58+95*room, green=48+80*room, blue=92+110*room, hot=0;
    for(let i=0;i<lamps.length;i++){
      const [x,y,z,tone]=lamps[i], d=Math.max(0,rx*(x+Math.sin(now/900+i*2)*.22)+ry*y+rz*z);
      const flash=d**26, g=d**5*.75+flash*1.6;
      hot+=flash;red+=tone[0]*g;green+=tone[1]*g;blue+=tone[2]*g;
    }
    const shade=.42+.58*m[2]**.7;
    ink.fillStyle=`rgb(${Math.min(255,red*shade)|0},${Math.min(255,green*shade)|0},${Math.min(255,blue*shade)|0})`;
    ink.beginPath();
    for(const [la,lo] of [[q.a,q.from],[q.a,q.to],[q.b,q.to],[q.b,q.from]]){
      const p=onBall(la,lo+turn);
      ink.lineTo(p[0]*R,p[1]*R);
    }
    ink.fill();
    if(hot>.72)stars.push([m[0]*R,m[1]*R,hot]);
  }
  const depth=ink.createRadialGradient(-R*.3,-R*.36,R*.1,0,0,R);
  depth.addColorStop(0,'rgba(255,255,255,.2)');depth.addColorStop(.45,'rgba(255,255,255,0)');depth.addColorStop(.85,'rgba(22,6,48,.3)');depth.addColorStop(1,'rgba(16,2,38,.72)');
  ink.fillStyle=depth;
  ink.beginPath();ink.arc(0,0,R,0,TAU);ink.fill();
  ink.fillStyle='#fff';
  stars.sort((a,b)=>b[2]-a[2]).slice(0,5).forEach(([x,y,hot])=>{
    const r=R*.26*Math.min(1.3,hot), w=R*.018;
    ink.beginPath();
    for(const [dx,dy] of [[0,-r],[w,-w],[r,0],[w,w],[0,r],[-w,w],[-r,0],[-w,-w]])ink.lineTo(x+dx,y+dy);
    ink.fill();
  });
}

// ------------------------------------------------------- Petals and sparks
let bits=[], celebrated=0, sparkFrame=0, sparkTime=0;
const petalTones=['#e8808c','#f4a9a4','#f7c56b','#c94862','#ffe2bd'], sparkTones=['#f0b44c','#ffd98a','#d99a3a'];
function sparksOn(){
  if(sparkFrame)return;
  sparkTime=performance.now();
  sparkFrame=requestAnimationFrame(paintSparks);
}
function scatter(x,y,count,force=1){
  if(calm.matches)return;
  for(let i=0;i<count&&bits.length<420;i++){
    const a=Math.random()*TAU, speed=(40+Math.random()*150)*force, petal=i%5<2;
    bits.push({x,y,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed-50*force,age:0,life:petal?1.5+Math.random():.6+Math.random()*.6,
      petal,r:petal?4+Math.random()*4:.8+Math.random()*1.4,turn:Math.random()*7,spin:(Math.random()-.5)*8,
      tone:petal?petalTones[Math.random()*5|0]:sparkTones[Math.random()*3|0],fall:petal?110:60,slow:petal?2.2:1.8});
  }
  sparksOn();
}
function firework(x,y,tone,size=1){
  for(let i=0;i<54&&bits.length<420;i++){
    const a=i/54*TAU, speed=(i%3?125:78)*size*(Math.min(wide,430)/390)*(.92+Math.random()*.16);
    bits.push({x,y,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed,age:0,life:1.3+Math.random()*.5,streak:true,r:1.5,tone:i%3?tone:'#fff0bd',fall:38,slow:1.5});
  }
  sparksOn();
}
// Party poppers tumble from the ceiling of the dance floor and go off as they
// fall, filling the air with foil confetti and paper streamers.
const partyTones=['#ffd36a','#ff5fb4','#6fe0ff','#fff3c9','#b78bff','#ff8f62','#7df0b2'];
const popperArt=[['#f0428f','#ffe3a0'],['#7a55f0','#ffcf5e'],['#12a9bd','#fff0c4'],['#f0803c','#fff0c4']].map(([body,band])=>{
  const art=document.createElement('canvas'), ink=art.getContext('2d');
  art.width=art.height=160;
  ink.translate(80,80);ink.scale(1.6,1.6);
  ink.save();
  ink.beginPath();ink.moveTo(-19,-20);ink.lineTo(19,-20);ink.lineTo(2.5,40);ink.quadraticCurveTo(0,43,-2.5,40);ink.closePath();ink.clip();
  ink.fillStyle=body;ink.fillRect(-30,-30,60,80);
  ink.strokeStyle=band;ink.lineWidth=5;
  for(let y=-34;y<50;y+=14){ink.beginPath();ink.moveTo(-24,y+14);ink.lineTo(24,y);ink.stroke()}
  const sheen=ink.createLinearGradient(-19,0,19,0);
  sheen.addColorStop(0,'rgba(40,0,50,.35)');sheen.addColorStop(.35,'rgba(255,255,255,.4)');sheen.addColorStop(.6,'rgba(255,255,255,0)');sheen.addColorStop(1,'rgba(40,0,50,.45)');
  ink.fillStyle=sheen;ink.fillRect(-30,-30,60,80);
  ink.restore();
  ink.beginPath();ink.ellipse(0,-20,19.5,6.5,0,0,TAU);
  ink.fillStyle='#4a1a4d';ink.fill();ink.strokeStyle='#ffdc86';ink.lineWidth=2.6;ink.stroke();
  return art;
});
const partyRoom=()=>bits.length<(light?170:340);
function confetti(x,y,vx,vy,curl){
  if(!partyRoom())return;
  bits.push({party:curl?'curl':'flake',x,y,vx,vy,age:0,life:15,r:curl?1:.75+Math.random()*.6,turn:Math.random()*TAU,spin:(Math.random()-.5)*(curl?2.4:6),
    flip:4+Math.random()*7,tone:partyTones[Math.random()*partyTones.length|0],fall:150+Math.random()*130,slow:1.9});
}
function dropPopper(n){
  if(!partyRoom())return;
  bits.push({party:'popper',x:wide*(.07+.86*((n*.618+.1)%1)),y:-34,vx:(Math.random()-.5)*50,vy:120+Math.random()*90,age:0,life:15,
    r:.62+Math.random()*.3,turn:(Math.random()-.5)*2.4,spin:(Math.random()<.5?-1:1)*(.7+Math.random()*1.5),tone:popperArt[n%popperArt.length],
    bang:.3+Math.random()*1.1,fall:290,slow:1.4});
  sparksOn();
}
function bang(b){
  const a=b.turn-Math.PI/2, x=b.x+Math.cos(a)*26*b.r, y=b.y+Math.sin(a)*26*b.r;
  b.fired=b.age;
  b.vx-=Math.cos(a)*90;b.vy-=Math.sin(a)*90;
  for(let i=0;i<(light?9:19);i++){
    const way=a+(Math.random()-.5)*1.15, speed=130+Math.random()*330;
    confetti(x,y,Math.cos(way)*speed,Math.sin(way)*speed,i%5===0);
  }
}
let partyOf=0, dropped=0, nextPopper=0, nextFlake=0;
function party(now){
  const floor=scenes[3].classList, on=active===3&&floor.contains('onstage')&&floor.contains('in')&&!story.inert&&!reading&&!calm.matches;
  if(!on){
    if(partyOf)for(const b of bits)if(b.party)b.life=Math.min(b.life,b.age+.7);
    partyOf=0;
    return;
  }
  if(partyOf!==enteredAt){partyOf=enteredAt;dropped=0;nextPopper=now+800;nextFlake=now+700}
  if(now>nextPopper){
    dropPopper(dropped++);
    nextPopper=now+(dropped<14?150:1250);
  }
  if(now>nextFlake){
    const rush=now-enteredAt<3200;
    for(let i=0;i<(rush?2:1);i++)confetti(Math.random()*wide,-12,(Math.random()-.5)*60,60+Math.random()*80,Math.random()<.16);
    nextFlake=now+(rush?45:light?230:110);
    sparksOn();
  }
}
function paintParty(b,step,dpr){
  const ink=sparkInk;
  b.turn+=b.spin*step;
  ink.globalAlpha=clamp((b.life-b.age)/.7);
  const c=Math.cos(b.turn)*dpr*b.r, s=Math.sin(b.turn)*dpr*b.r;
  if(b.party==='popper'){
    if(b.fired===undefined&&b.age>b.bang)bang(b);
    ink.setTransform(c,s,-s,c,b.x*dpr,b.y*dpr);
    const flash=b.fired===undefined?0:1-(b.age-b.fired)/.22;
    if(flash>0){
      const r=24+44*(1-flash), glow=ink.createRadialGradient(0,-26,0,0,-26,r);
      glow.addColorStop(0,`rgba(255,252,230,${flash})`);glow.addColorStop(.4,`rgba(255,214,120,${.6*flash})`);glow.addColorStop(1,'rgba(255,190,110,0)');
      ink.fillStyle=glow;ink.fillRect(-r,-26-r,2*r,2*r);
    }
    ink.drawImage(b.tone,-50,-50,100,100);
  }else if(b.party==='curl'){
    ink.setTransform(c,s,-s,c,b.x*dpr,b.y*dpr);
    ink.strokeStyle=b.tone;ink.lineWidth=2.4;
    ink.beginPath();
    for(let n=0;n<=16;n++)ink.lineTo(Math.sin(n*.95+b.age*b.flip)*4.6,(n-8)*2.1);
    ink.stroke();
  }else{
    // Each piece of foil flutters, showing its bright and its shaded side.
    const face=Math.cos(b.age*b.flip+b.x*.01);
    b.x+=Math.sin(b.age*2.2+b.flip)*16*step;
    ink.setTransform(c,s,-s*face,c*face,b.x*dpr,b.y*dpr);
    if(face<0)ink.globalAlpha*=.68;
    ink.fillStyle=b.tone;ink.fillRect(-4.6,-3.1,9.2,6.2);
  }
  ink.setTransform(dpr,0,0,dpr,0,0);
}
function paintSparks(now){
  const step=Math.min(.05,Math.max(0,now-sparkTime)/1000), dpr=sparks.width/wide;
  sparkTime=now;
  sparkInk.setTransform(dpr,0,0,dpr,0,0);
  sparkInk.clearRect(0,0,wide,tall);
  bits=story.inert?[]:bits.filter(b=>(b.age+=step)<b.life&&!(b.party&&b.y>tall+40));
  for(const b of bits){
    const drag=Math.exp(-b.slow*step), left=1-b.age/b.life;
    b.vx*=drag;b.vy=b.vy*drag+b.fall*step;
    b.x+=b.vx*step;b.y+=b.vy*step;
    if(b.party){paintParty(b,step,dpr);continue}
    sparkInk.globalAlpha=Math.min(1,left*2);
    sparkInk.fillStyle=sparkInk.strokeStyle=b.tone;
    sparkInk.beginPath();
    if(b.petal){
      b.turn+=b.spin*step;
      const c=Math.cos(b.turn)*b.r, s=Math.sin(b.turn)*b.r, w=.35+.65*Math.abs(Math.sin(b.age*4+b.r));
      sparkInk.moveTo(b.x-c,b.y-s);
      sparkInk.quadraticCurveTo(b.x+s*w,b.y-c*w,b.x+c,b.y+s);
      sparkInk.quadraticCurveTo(b.x-s*w,b.y+c*w,b.x-c,b.y-s);
      sparkInk.fill();
    }else if(b.streak){
      sparkInk.lineWidth=b.r*left+.4;
      sparkInk.moveTo(b.x,b.y);sparkInk.lineTo(b.x-b.vx*.09,b.y-b.vy*.09);sparkInk.stroke();
    }else{
      sparkInk.arc(b.x,b.y,b.r*(.5+left*.7),0,TAU);sparkInk.fill();
    }
  }
  sparkFrame=bits.length?requestAnimationFrame(paintSparks):0;
}
// A tap scatters petals; a finger moving across the page leaves gold dust.
let trailAt=0;
const touchSpot=e=>{const box=stage.getBoundingClientRect();return [e.clientX-box.left,e.clientY-box.top]};
story.addEventListener('pointerdown',e=>{if(!story.inert&&!reading&&e.isPrimary)scatter(...touchSpot(e),18)});
story.addEventListener('pointermove',e=>{
  if(story.inert||reading||!e.isPrimary||!e.pressure||e.timeStamp-trailAt<34)return;
  trailAt=e.timeStamp;
  scatter(...touchSpot(e),3,.35);
});

// Where the phone allows it, the scenery shifts slightly as it is tilted.
let tilt=[0,0], tiltTo=[0,0];
addEventListener('deviceorientation',e=>{
  if(e.gamma===null||calm.matches)return;
  tiltTo=[Math.max(-1,Math.min(1,e.gamma/28)),Math.max(-1,Math.min(1,(e.beta-45)/35))];
});

function fitMagic(){
  const dpr=Math.min(1.5,devicePixelRatio||1);
  for(const canvas of [aura,sparks]){canvas.width=Math.round(wide*dpr);canvas.height=Math.round(tall*dpr)}
  ball.width=ball.height=Math.max(60,Math.round(ball.offsetWidth*Math.min(2,devicePixelRatio||1)));
}
const bursts=[[.18,.66,'#e58a2e'],[.82,.65,'#e0607c'],[.3,.04,'#eda032'],[.72,.62,'#c86fc0'],[.1,.6,'#e0607c'],[.64,.05,'#e97f92'],[.34,.6,'#d9982f'],[.9,.7,'#e58a2e'],[.14,.09,'#c86fc0'],[.62,.68,'#e0607c']];
let burst=0;
// One grand firework opens the closing scene. It climbs from behind the temple
// and flowers across the sky, behind the words.
const GRAND=350, CLIMB=.8, BLOOM=3.7;
const grand=[[1,60,'#d8842a'],[.97,30,'#d9486a'],[.74,44,'#c25fb8'],[.5,34,'#e0607c'],[.28,22,'#dc9a2c']].map(([reach,count,tone])=>({tone,
  rays:Array.from({length:count},(_,i)=>{const a=(i+Math.random()*.5)/count*TAU, r=reach*(.93+Math.random()*.12);return [Math.cos(a)*r,Math.sin(a)*r,Math.random()*TAU]})}));
function paintGrand(age){
  const R=Math.min(wide*.68,tall*.4), cx=wide/2, cy=tall*.31, c=auraInk;
  c.save();
  c.lineCap='round';
  if(age<CLIMB){
    const rise=q=>{const k=1-(1-clamp(q))**2;return [cx+Math.sin(q*9)*3,blend(tall*.8,cy,k)]}, q=age/CLIMB;
    for(let i=0;i<14;i++){
      const [x,y]=rise(q-i*.022), [x2,y2]=rise(q-(i+1)*.022);
      c.globalAlpha=(1-i/14)*.9;c.strokeStyle=i<3?'#f6b23c':'#df8a34';c.lineWidth=4.2*(1-i/16);
      c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.stroke();
    }
    c.restore();return;
  }
  const t=age-CLIMB, left=clamp((BLOOM-t)/1.7);
  // The flash, and the warm light it leaves in the sky.
  const flash=Math.max(0,1-t/.45), glow=R*(.5+.8*(1-Math.exp(-t*4))), light=c.createRadialGradient(cx,cy,0,cx,cy,glow);
  light.addColorStop(0,`rgba(255,250,222,${(.25*left+.75*flash).toFixed(3)})`);
  light.addColorStop(.4,`rgba(255,205,120,${(.24*left+.4*flash).toFixed(3)})`);
  light.addColorStop(1,'rgba(255,170,130,0)');
  c.fillStyle=light;c.fillRect(0,0,wide,tall);
  const at=(ray,q)=>{q=Math.max(0,q);const far=R*(1-Math.exp(-2.6*q));return [cx+ray[0]*far,cy+ray[1]*far+R*.055*q*q]};
  for(const {rays,tone} of grand){
    c.strokeStyle=c.fillStyle=tone;
    for(const [tail,alpha,width] of [[.62,.24,1.1],[.3,.42,1.7],[.1,.85,2.5]]){
      c.globalAlpha=alpha*left;c.lineWidth=width*(.45+.55*left);
      c.beginPath();
      for(const ray of rays){
        c.moveTo(...at(ray,t-tail));
        if(tail>.2)c.lineTo(...at(ray,t-tail/2));
        c.lineTo(...at(ray,t));
      }
      c.stroke();
    }
    // The tips glitter as they fall.
    c.globalAlpha=left;c.beginPath();
    for(const ray of rays){
      const r=1+1.9*Math.max(0,Math.sin(t*13+ray[2]))*clamp(t), [x,y]=at(ray,t);
      c.moveTo(x+r,y);c.arc(x,y,r,0,TAU);
    }
    c.fill();
  }
  c.restore();
}
// The pheras: he leads, she follows, their scarves knotted together, and they
// walk clockwise round the fire, behind it and then in front of it.
const pheras=byId('pheras'), agni=pheras.querySelector('.agni'), knot=pheras.querySelector('.knot'), scarf=knot.querySelectorAll('path'), tie=knot.querySelector('g');
const walkers=['him','her'].map(name=>{const el=pheras.querySelector('.'+name);return {el,head:el.querySelector('.head'),looks:el.querySelectorAll('.look'),legs:el.querySelectorAll('.leg')}});
let depthOrder='';
function paintPheras(now){
  const lap=now/17000*TAU-Math.PI/2, mid=lap+.2*Math.sin(2*lap);
  walkers.forEach((w,i)=>{
    const a=mid+(i?-.92:.92), step=now/250+i*1.4;
    w.depth=Math.sin(a);w.s=(i?.84:.88)+.07*w.depth;
    w.x=200+62*Math.cos(a);w.y=182+14*w.depth-Math.abs(Math.sin(step))*2.6;
    w.el.setAttribute('transform',`translate(${w.x.toFixed(2)} ${w.y.toFixed(2)}) scale(${w.s.toFixed(3)}) rotate(${(Math.sin(step)*1.6-w.depth*1.5).toFixed(2)})`);
    w.head.setAttribute('transform',`translate(${(-w.depth*2).toFixed(2)} -91) rotate(${(-w.depth*4+Math.sin(step*.5)*2).toFixed(2)})`);
    w.looks.forEach(el=>el.setAttribute('transform',`translate(${(-w.depth*3.4).toFixed(2)} 0)`));
    w.legs.forEach((el,n)=>el.setAttribute('transform',`translate(${(-w.depth*Math.cos(step+n*Math.PI)*3).toFixed(2)} ${(-Math.max(0,Math.sin(step+n*Math.PI))*5).toFixed(2)})`));
  });
  const [him,her]=walkers, lean=Math.max(-1,Math.min(1,(her.x-him.x)/40));
  const x1=him.x+lean*20*him.s, y1=him.y-27*him.s, x2=her.x-lean*24*her.s, y2=her.y-27*her.s;
  const mx=(x1+x2)/2, my=(y1+y2)/2+17+Math.sin(now/480)*2;
  scarf[0].setAttribute('d',`M${x1.toFixed(1)} ${y1.toFixed(1)}Q${mx.toFixed(1)} ${my.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`);
  scarf[1].setAttribute('d',scarf[0].getAttribute('d'));
  tie.setAttribute('transform',`translate(${mx.toFixed(1)} ${((y1+y2)/4+my/2).toFixed(1)}) rotate(${(Math.sin(now/480)*7).toFixed(1)})`);
  const order=[[him.depth,him.el],[her.depth,her.el],[(him.depth+her.depth)/2+.01,knot],[0,agni]].sort((a,b)=>a[0]-b[0]).map(v=>v[1]);
  const key=order.map(el=>el.getAttribute('class')).join();
  if(key===depthOrder)return;
  depthOrder=key;
  const fire=order.indexOf(agni);
  order.forEach((el,i)=>{if(i<fire)pheras.insertBefore(el,agni);else if(i>fire)pheras.append(el)});
}
paintPheras(0);
function paintMagic(at,now){
  const time=calm.matches?4000:now, night=nightAt(at);
  const closing=active===scenes.length-1&&scenes[active].classList.contains('onstage')&&!story.inert&&!reading&&!calm.matches;
  turn++;
  if(!calm.matches&&(!light||turn%2)&&scenes[4].classList.contains('onstage'))paintPheras(now);
  // The lines and the light spots share one canvas, so they are drawn together.
  if(!light||turn%2||at%1){
    paintLines(at,time);
    paintFlecks(night,time);
    const age=(now-enteredAt-GRAND)/1000;
    if(closing&&age>0&&age<CLIMB+BLOOM)paintGrand(age);
  }
  if((!light||turn%2===0)&&scenes[3].classList.contains('onstage'))paintBall(time);
  tilt=tilt.map((v,i)=>v+(tiltTo[i]-v)*.08);
  if(Math.abs(tilt[0])+Math.abs(tilt[1])>.002){
    aura.style.transform=`translate3d(${(-tilt[0]*12).toFixed(1)}px,${(-tilt[1]*8).toFixed(1)}px,0)`;
    sunDisc.style.translate=`${(-tilt[0]*16).toFixed(1)}px ${(-tilt[1]*9).toFixed(1)}px`;
    templeLayer.style.translate=`${(tilt[0]*5).toFixed(1)}px 0`;
  }
  party(now);
  // Smaller ones follow the grand firework and keep the sky busy.
  if(closing&&now-enteredAt>2700&&now>celebrated){
    const [x,y,tone]=bursts[burst++%bursts.length];
    celebrated=now+(light?1200:480+Math.random()*320);
    firework(wide*(x+Math.random()*.06-.03),tall*(y+Math.random()*.03-.015),tone,.75+Math.random()*.45);
  }
}

layout();
wakeBow();
