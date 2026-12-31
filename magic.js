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
function trace(a,b){
  auraInk.beginPath();
  for(let n=a;n<=b;n++)auraInk.lineTo(xs[n],ys[n]);
  auraInk.stroke();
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
// Spots of light thrown round the room by the mirrored ball.
const flecks=Array.from({length:46},(_,i)=>({a:i*2.399,y:(i*.618)%1,size:3+i*7%6,tone:i%4}));
function paintFlecks(night,now){
  if(night<.02)return;
  for(const f of flecks){
    const a=f.a+now/2900, x=Math.sin(a), facing=Math.cos(a);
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
  // It spins quickly as it drops, then settles to a slow turn.
  const size=ball.width, R=size*.485, turn=now/2300+7*Math.exp(-(performance.now()-enteredAt)/850), ink=ballInk, stars=[];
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
function firework(x,y,tone){
  for(let i=0;i<54&&bits.length<420;i++){
    const a=i/54*TAU, speed=(i%3?125:78)*(Math.min(wide,430)/390)*(.92+Math.random()*.16);
    bits.push({x,y,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed,age:0,life:1.3+Math.random()*.5,streak:true,r:1.5,tone:i%3?tone:'#fff0bd',fall:38,slow:1.5});
  }
  sparksOn();
}
function paintSparks(now){
  const step=Math.min(.05,Math.max(0,now-sparkTime)/1000), dpr=sparks.width/wide;
  sparkTime=now;
  sparkInk.setTransform(dpr,0,0,dpr,0,0);
  sparkInk.clearRect(0,0,wide,tall);
  bits=story.inert?[]:bits.filter(b=>(b.age+=step)<b.life);
  for(const b of bits){
    const drag=Math.exp(-b.slow*step), left=1-b.age/b.life;
    b.vx*=drag;b.vy=b.vy*drag+b.fall*step;
    b.x+=b.vx*step;b.y+=b.vy*step;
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
const bursts=[[.2,.69,'#e58a2e'],[.81,.68,'#e0607c'],[.32,.03,'#f2b04a'],[.7,.67,'#c86fc0'],[.12,.68,'#e58a2e'],[.6,.02,'#e97f92']];
let burst=0;
function paintMagic(at,now){
  const time=calm.matches?4000:now, night=nightAt(at);
  turn++;
  // The lines and the light spots share one canvas, so they are drawn together.
  if(!light||turn%2||at%1){
    paintLines(at,time);
    paintFlecks(night,time);
  }
  if((!light||turn%2===0)&&scenes[3].classList.contains('onstage'))paintBall(time);
  tilt=tilt.map((v,i)=>v+(tiltTo[i]-v)*.08);
  if(Math.abs(tilt[0])+Math.abs(tilt[1])>.002){
    aura.style.transform=`translate3d(${(-tilt[0]*12).toFixed(1)}px,${(-tilt[1]*8).toFixed(1)}px,0)`;
    sunDisc.style.translate=`${(-tilt[0]*16).toFixed(1)}px ${(-tilt[1]*9).toFixed(1)}px`;
    templeLayer.style.translate=`${(tilt[0]*5).toFixed(1)}px 0`;
  }
  // Fireworks greet the closing scene, then return every so often.
  if(active===scenes.length-1&&!story.inert&&!reading&&!calm.matches&&now-enteredAt>700&&now>celebrated){
    const [x,y,tone]=bursts[burst++%bursts.length];
    celebrated=now+(now-enteredAt<4200?520:2600);
    firework(wide*x,tall*y,tone);
  }
}

layout();
