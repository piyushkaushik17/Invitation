// The invitation is a single stage. One number, `position` (0 to 5), decides how
// close the temples are and where the golden thread has reached.
const stage=byId('stage'), thread=byId('thread'), glow=byId('glow'), nextButton=byId('next');
const scenes=[...stage.querySelectorAll('.scene')];
const finale=scenes.length-1;
const calm=matchMedia('(prefers-reduced-motion:reduce)');
const smooth=x=>x<.5?4*x*x*x:1-(2-2*x)**3/2;
const blend=(a,b,t)=>a+(b-a)*t;
// A curve through every scene's value with no overshoot, so nothing changes
// speed abruptly as one scene hands over to the next.
const along=(list,at)=>{
  const last=list.length-1, i=Math.max(0,Math.min(Math.floor(at),last-1)), t=at-i;
  const step=k=>k<0||k>=last?0:list[k+1]-list[k];
  const slope=k=>{const a=step(k-1), b=step(k);return a*b<=0?0:2*a*b/(a+b)};
  if(t<0||t>1)return blend(list[i],list[i+1],t);
  const t2=t*t, t3=t2*t;
  return list[i]*(2*t3-3*t2+1)+slope(i)*(t3-2*t2+t)+list[i+1]*(3*t2-2*t3)+slope(i+1)*(t3-t2);
};

// ---------------------------------------------------------------- Lettering
function splitText(el){
  const plain=el.cloneNode(true);
  plain.querySelectorAll('br').forEach(br=>br.replaceWith(' '));
  const label=plain.textContent.replace(/\s+/g,' ').trim();
  const byLetter=/focus|reunite|weave|roll/.test(el.dataset.fx);
  const bits=[];
  const piece=(tag,text)=>{
    const span=document.createElement('span');
    span.className=tag;
    span.textContent=text;
    if(tag.includes('bit'))bits.push(span);
    return span;
  };
  (function walk(node){
    for(const child of [...node.childNodes]){
      if(child.nodeType===1){if(child.tagName!=='BR')walk(child);continue}
      if(child.nodeType!==3)continue;
      child.replaceWith(...child.data.split(/(\s+)/).filter(Boolean).map(part=>{
        if(!part.trim())return ' ';
        if(!byLetter)return piece('word bit',part);
        const word=piece('word','');
        word.append(...Array.from(part,letter=>piece('bit',letter)));
        return word;
      }));
    }
  })(el);
  bits.forEach((bit,i)=>{
    bit.style.setProperty('--i',i);
    bit.style.setProperty('--c',i-(bits.length-1)/2);
    bit.style.setProperty('--r',(Math.random()*2-1).toFixed(2));
  });
  const visual=document.createElement('span');
  visual.setAttribute('aria-hidden','true');
  visual.append(...el.childNodes);
  const spoken=document.createElement('span');
  spoken.className='sr';
  spoken.textContent=label;
  el.replaceChildren(visual,spoken);
  el.dataset.label=label;
}
main.querySelectorAll('[data-fx]').forEach(el=>{
  if(/focus|bloom|reunite|weave|roll/.test(el.dataset.fx))splitText(el);
});

// ------------------------------------------------------------------ Scenery
const layers={
  temple:byId('temple'),left:byId('palaceLeft'),right:byId('palaceRight'),
  water:byId('waters'),hills:byId('hills'),sun:byId('sun'),mist:byId('mist')
};
const tints=[...byId('tints').children];
const closeness=[.4,.46,.53,.6,.69,1];
const shoreline=[.87,.885,.9,.917,.934,.95];
// The side palaces grow too, but always stay whole inside the screen.
const besides=[.38,.42,.455,.49,.525,.56];
let wide=0, tall=0, unit=4, palaceWidth=0;
function paintScenery(at){
  const size=along(closeness,at), shore=along(shoreline,at)*tall;
  const side=along(besides,at), apart=Math.max(wide*.2,Math.min(wide*.5-6-palaceWidth*side/2,wide*.38));
  const put=(layer,x,y,s)=>layer.style.transform=`translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0) scale(${s.toFixed(4)})`;
  put(layers.temple,0,shore+1,size);
  put(layers.left,-apart,shore-tall*.004,side);
  put(layers.right,apart,shore-tall*.004,side);
  put(layers.water,0,shore,1);
  put(layers.hills,0,shore+1,.8+size*.35);
  put(layers.mist,0,shore,.8+size*.4);
  put(layers.sun,0,shore-tall*.17*size,.45+size*.6);
  tints.forEach((tint,i)=>{if(i)tint.style.opacity=clamp(at-i+1)});
  window.paintLake?.(at,shore);
}

// ----------------------------------------------------------- Golden thread
const moon='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 15.5A9 9 0 0 1 9 3.2a9.2 9.2 0 1 0 11 12.3Z"/></svg>';
const love='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21C-3 11 4 1 12 7c8-6 15 4 0 14Z"/></svg>';
const wreath=art('-40 -40 80 80',`<g>${repeat(16,i=>group(`rotate(${i*22.5})`,
  i%2?dot(0,-33,1.5,'#d69b45'):shape('M0 -37Q5 -32 0 -28Q-5 -32 0 -37','#e0a653')))}</g>`,'wreath');
const beads=[
  {scene:2,mark:'08',name:'Lagan',note:'8 Feb · Noon'},
  {scene:3,mark:moon,name:'Sangeet',note:'8 Feb · Evening'},
  {scene:4,mark:'09',name:'Wedding',note:'9 Feb'},
  {scene:5,mark:love,name:'Always',note:''}
].map(bead=>{
  const button=document.createElement('button');
  button.className='bead';
  button.setAttribute('aria-label',`Go to ${bead.scene===finale?'our closing note':bead.name}`);
  button.innerHTML=`<span class="orb">${wreath}<i class="race"><i></i></i><i class="race"><i></i></i><span>${bead.mark}</span></span><span class="label">${bead.name}<small>${bead.note}</small></span>`;
  button.onclick=()=>go(bead.scene);
  thread.append(button);
  return {...bead,button,orb:button.querySelector('.orb'),label:button.querySelector('.label'),small:button.querySelector('small'),races:[...button.querySelectorAll('.race')]};
});
const threadArt=thread.querySelector('svg');
const pearls=thread.querySelector('.pearls');
const travelled=[...thread.querySelectorAll('.travelled')];
const comet=thread.querySelector('.comet'), aglow=thread.querySelector('.aglow'), tails=[...thread.querySelectorAll('.tail')];
let poses=[];
function measureThread(){
  const box=stage.getBoundingClientRect();
  poses=scenes.map((scene,i)=>{
    if(!i)return null;
    const slot=scene.querySelector('.slot').getBoundingClientRect();
    const overview=i===1;
    return {
      x:slot.left-box.left+slot.width/2,
      y:slot.top-box.top+(overview?unit*10.5:slot.height/2),
      w:slot.width,
      at:overview?1:i-2,
      gone:overview?-1.4:i-2,
      gap:slot.width*(overview?.31:.385),
      overview:Number(overview),
      wave:[0,.5,1,2,3,4][i]*Math.PI,
      shown:1
    };
  });
  poses[0]={...poses[1],gap:poses[1].gap*1.7,wave:0,shown:0};
  const edge=`linear-gradient(90deg,transparent ${poses[2].x-poses[2].w/2}px,#000 ${poses[2].x-poses[2].w*.36}px,#000 ${poses[2].x+poses[2].w*.36}px,transparent ${poses[2].x+poses[2].w/2}px)`;
  threadArt.style.setProperty('--edges',edge);
}
function paintThread(at,now){
  const pose={};
  for(const key in poses[1])pose[key]=along(poses.map(p=>p[key]),at);
  const shown=clamp(pose.shown*1.6-.6);
  thread.style.opacity=shown;
  thread.style.visibility=shown>.01?'visible':'hidden';
  if(shown<=.01)return;
  // Between scenes a wave runs down the thread and settles again.
  const swell=Math.sin(Math.PI*(at-Math.floor(at)))**2;
  const lift=unit*(3.3+2.6*swell);
  const phase=pose.wave+(calm.matches?0:.32*Math.sin(now/1900));
  const height=x=>pose.y+lift*(Math.sin((x-pose.x)/pose.w*5.6+phase)-Math.sin(phase));
  const from=pose.x-pose.w/2-4, to=pose.x+pose.w/2+4;
  const path=(a,b)=>{
    if(b<=a)return '';
    const steps=Math.max(2,Math.ceil((b-a)/9));
    let d='';
    for(let i=0;i<=steps;i++){
      const x=a+(b-a)*i/steps;
      d+=`${i?'L':'M'}${x.toFixed(1)} ${height(x).toFixed(1)}`;
    }
    return d;
  };
  const reached=pose.x+(pose.gone-pose.at)*pose.gap;
  const drift=pose.at*pose.gap;
  pearls.setAttribute('d',path(from,to));
  pearls.setAttribute('stroke-dasharray',`0 ${unit*1.9}`);
  pearls.setAttribute('stroke-dashoffset',drift);
  const gold=path(from,Math.min(reached,to));
  travelled.forEach(line=>line.setAttribute('d',gold));
  aglow.setAttribute('d',gold);
  aglow.setAttribute('opacity',.26+.12*Math.sin(now/700)+.3*swell);
  travelled[1].setAttribute('stroke-dasharray',`0 ${unit*3.8}`);
  travelled[1].setAttribute('stroke-dashoffset',drift);

  // A spark keeps running along the thread towards the current celebration.
  const run=now/(pose.overview>.5?5200:3600)%1;
  const goal=blend(Math.max(from,reached),to,pose.overview);
  const x=blend(from,goal,smooth(run));
  const twinkle=1+.35*Math.sin(now/90);
  comet.setAttribute('transform',`translate(${x.toFixed(1)} ${height(x).toFixed(1)}) rotate(${now/14%360}) scale(${(unit*.21*twinkle).toFixed(2)})`);
  const seen=Math.sin(Math.PI*run)**.6*(calm.matches?0:1);
  comet.setAttribute('opacity',seen);
  tails.forEach((tail,i)=>{
    tail.setAttribute('d',path(Math.max(from,x-unit*(4+i*5)*Math.sin(Math.PI*run)),x));
    tail.setAttribute('opacity',seen*(.75-.22*i));
  });

  beads.forEach((bead,i)=>{
    const away=ease(Math.abs(i-pose.at));
    const px=pose.x+(i-pose.at)*pose.gap;
    const size=blend(1-.5*away,1.08,pose.overview);
    const passing=pose.overview*Math.max(0,1-Math.abs(x-px)/(unit*9))*.12;
    const visible=clamp((.57-Math.abs(px-pose.x)/pose.w)/.1);
    // In the overview the light calls on each celebration in turn.
    const lit=Math.max(pose.overview*ease(1-Math.abs(x-px)/(unit*17)),(1-away)**2*(1-pose.overview));
    bead.races.forEach(race=>{race.style.opacity=lit;race.style.visibility=lit>.02?'visible':'hidden'});
    bead.button.style.transform=`translate3d(${px.toFixed(1)}px,${height(px).toFixed(1)}px,0)`;
    bead.button.style.opacity=visible;
    bead.button.style.visibility=visible>.05?'visible':'hidden';
    bead.orb.style.transform=`scale(${(size+passing).toFixed(3)})`;
    bead.label.style.transform=`translateY(${(size*unit*6+unit*blend(1,2.2,pose.overview)).toFixed(1)}px)`;
    bead.label.style.opacity=blend(away**3*.9,1,pose.overview);
    bead.small.style.opacity=pose.overview;
  });
}
function markBeads(){
  beads.forEach(bead=>{
    bead.button.classList.toggle('now',bead.scene===active);
    bead.button.classList.toggle('past',bead.scene<active);
    if(bead.scene===active)bead.button.setAttribute('aria-current','step');
    else bead.button.removeAttribute('aria-current');
  });
}

// --------------------------------------------------------------- Gold dust
// The outgoing heading breaks into gold dust that flies on to write the next.
const dust=byId('dust'), dustInk=dust.getContext('2d');
const shades=['#c98c37','#e6b04e','#f6d488','#a8622b'];
let inkPoints=new Map(), swarm=null;
function pointsOf(scene){
  if(inkPoints.has(scene))return inkPoints.get(scene);
  const box=stage.getBoundingClientRect(), points=[];
  for(const el of scene.querySelectorAll('[data-hero]')){
    const r=el.getBoundingClientRect(), style=getComputedStyle(el);
    const paper=document.createElement('canvas');
    paper.width=Math.ceil(r.width);paper.height=Math.ceil(r.height);
    const ink=paper.getContext('2d',{willReadFrequently:true});
    ink.font=`${parseFloat(style.fontSize)}px ${style.fontFamily}`;
    ink.textAlign='center';
    const text=el.dataset.label||el.textContent.trim();
    const m=ink.measureText(text);
    ink.fillText(text,r.width/2,(r.height+m.fontBoundingBoxAscent-m.fontBoundingBoxDescent)/2);
    const {data,width,height}=ink.getImageData(0,0,paper.width,paper.height);
    for(let y=0;y<height;y+=2)for(let x=0;x<width;x+=2)
      if(data[(y*width+x)*4+3]>110)points.push([x+r.left-box.left,y+r.top-box.top]);
  }
  inkPoints.set(scene,points);
  return points;
}
function release(from,to){
  if(calm.matches)return;
  const a=pointsOf(from), b=pointsOf(to);
  if(!a.length||!b.length)return;
  const count=560;
  const draw=points=>Array.from({length:count},()=>{
    const p=points[Math.random()*points.length|0];
    return [...p,p[0]+Math.random()*wide*.16];
  }).sort((p,q)=>p[2]-q[2]);
  const start=draw(a), end=draw(b);
  swarm={start:performance.now(),grains:start.map((p,i)=>{
    const q=end[i], bend=(Math.random()-.5)*wide*.75;
    return {
      p,q,wait:i/count*.42+Math.random()*.03,shade:i%4,spark:i%23===0,
      cx:(p[0]+q[0])/2+bend,cy:(p[1]+q[1])/2-Math.random()*tall*.13,
      size:.7+Math.random()*1.15
    };
  })};
}
function paintDust(now){
  if(!swarm)return;
  const t=(now-swarm.start)/1850, dpr=dust.width/wide;
  dustInk.setTransform(dpr,0,0,dpr,0,0);
  dustInk.clearRect(0,0,wide,tall);
  if(t>=1.02){swarm=null;return}
  for(const g of swarm.grains){
    const s=clamp((t-g.wait)/.54);
    if(!s||s===1)continue;
    const e=smooth(s), k=1-e;
    const x=k*k*g.p[0]+2*k*e*g.cx+e*e*g.q[0], y=k*k*g.p[1]+2*k*e*g.cy+e*e*g.q[1];
    dustInk.globalAlpha=Math.min(1,s*6,(1-s)*5);
    dustInk.fillStyle=shades[g.shade];
    if(g.spark){
      const r=g.size*(3+2*Math.sin(now/60+g.cx));
      dustInk.fillRect(x-r,y-.4,2*r,.8);dustInk.fillRect(x-.4,y-r,.8,2*r);
    }
    dustInk.beginPath();dustInk.arc(x,y,g.size,0,7);dustInk.fill();
  }
}

// ------------------------------------------------------------------- Clock
let position=0, flight=null, frameId=0, painted=0, camera=-1;
function fly(to,duration){flight={from:position,to,start:performance.now(),duration}}
function frame(now){
  frameId=requestAnimationFrame(frame);
  window.pace?.(now,!flight&&!drag&&!swarm);
  if(flight){
    const t=clamp((now-flight.start)/flight.duration);
    position=blend(flight.from,flight.to,smooth(t));
    if(t===1){position=flight.to;flight=null}
  }else if(!drag&&!swarm&&now-painted<30)return;
  painted=now;
  if(camera!==position){paintScenery(position);camera=position}
  if(!reading){paintThread(position,now);paintDust(now)}
  window.paintMagic?.(position,now);
}
function run(){
  cancelAnimationFrame(frameId);
  if(!story.inert&&!document.hidden)frameId=requestAnimationFrame(frame);
}
document.addEventListener('visibilitychange',run);

// ------------------------------------------------------------------ Scenes
let active=0, begun=false, locked=false, queued=null, enteredAt=0, timers=[], reading=false;
const later=(job,ms)=>timers.push(setTimeout(job,ms));
const spoken=document.createElement('p');
spoken.className='sr';
spoken.setAttribute('role','status');
stage.append(spoken);
function leaveStage(scene){
  scene.classList.remove('onstage','in','out','hurry','settling');
  scene.style.removeProperty('--pull');
  scene.style.removeProperty('--pulled');
}
function enter(scene){
  scene.classList.add('onstage','in');
  enteredAt=performance.now();
  if(scene===scenes[1])spinClock();
  syncSpray();
}
function setActive(n){
  active=n;
  scenes.forEach((scene,i)=>scene.inert=!reading&&i!==n);
  nextButton.classList.toggle('ready',begun&&n<finale);
  nextButton.inert=n===finale;
  markBeads();
}
function go(n){
  n=Math.max(0,Math.min(finale,n));
  if(!begun||n===active)return;
  if(reading){scenes[n].scrollIntoView({behavior:'smooth'});return}
  if(locked){queued=n;return}
  locked=true;
  const from=scenes[active], to=scenes[n], steps=Math.abs(n-active);
  stage.style.setProperty('--dir',n>active?1:-1);
  if(from.contains(document.activeElement))story.focus({preventScroll:true});
  // Letters still arriving are faded together rather than restarted.
  const arriving=performance.now()-enteredAt<2500;
  if(!arriving)from.classList.remove('in');
  from.classList.remove('settling');
  from.classList.add(arriving?'hurry':'out','settled');
  setActive(n);
  spoken.textContent=to.getAttribute('aria-label');
  release(from,to);
  glow.classList.remove('flare');void glow.offsetWidth;glow.classList.add('flare');
  fly(n,1750+180*(steps-1));
  later(()=>enter(to),400);
  later(()=>{leaveStage(from);syncSpray()},620);
  later(()=>{
    locked=false;
    const wish=queued;queued=null;
    if(wish!==null)go(wish);
  },950);
}
nextButton.onclick=()=>go(active+1);

// Shrink a little before giving up on the single-screen layout.
function layout(){
  if(story.inert)return;
  wide=stage.clientWidth;
  tall=main.clientHeight;
  const fits=()=>scenes.every(scene=>{
    const halves=[...scene.querySelectorAll(':scope>.half')], style=getComputedStyle(scene);
    const used=Math.max(...halves.map(h=>h.offsetTop+h.offsetHeight))-Math.min(...halves.map(h=>h.offsetTop));
    const room=scene.clientHeight-parseFloat(style.paddingTop)-parseFloat(style.paddingBottom);
    return used<=room+1&&halves.every(h=>[...h.querySelectorAll('.actions,.title,dl,#time,h2')].every(el=>el.scrollWidth<=el.clientWidth+1&&el.offsetWidth<=h.clientWidth*1.16));
  });
  story.classList.remove('reader');
  reading=true;
  for(const fit of [1,.95,.9,.85,.8]){
    stage.style.setProperty('--fit',fit);
    if(fits()){reading=false;break}
  }
  if(reading)stage.style.setProperty('--fit',1);
  story.classList.toggle('reader',reading);
  unit=beads[0].orb.offsetWidth/12||wide/100;
  const dpr=Math.min(2,devicePixelRatio||1);
  dust.width=Math.round(wide*dpr);dust.height=Math.round(tall*dpr);
  palaceWidth=layers.left.offsetWidth;
  swarm=null;inkPoints.clear();camera=-1;
  window.fitMagic?.();
  if(!reading)measureThread();
  setActive(active);
}
const watcher=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting,intersectionRatio})=>{
  if(!reading||!begun||!isIntersecting)return;
  if(!target.classList.contains('in'))enter(target);
  const n=scenes.indexOf(target);
  if(intersectionRatio>.5&&n!==active){setActive(n);fly(n,900)}
}),{threshold:[.15,.55]});
scenes.forEach(scene=>watcher.observe(scene));
new ResizeObserver(layout).observe(main);
document.fonts?.ready.then(layout);

// ---------------------------------------------------------------- Gestures
let drag=null, moved=false;
const zoomed=()=>(globalThis.visualViewport?.scale??1)>1.05;
function pull(amount){
  const scene=scenes[active];
  scene.style.setProperty('--pull',amount);
  scene.style.setProperty('--pulled',Math.abs(amount));
  position=active+amount*.22;
}
story.addEventListener('pointerdown',e=>{
  moved=false;
  if(!begun||reading||!e.isPrimary||e.button||zoomed())return;
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,at:e.timeStamp,travel:0};
});
story.addEventListener('pointermove',e=>{
  if(!drag||e.pointerId!==drag.id)return;
  const dx=drag.x-e.clientX, dy=drag.y-e.clientY;
  if(!drag.axis){
    if(Math.hypot(dx,dy)<9)return;
    drag.axis=Math.abs(dy)>=Math.abs(dx)?'y':'x';
    moved=true;
    story.setPointerCapture(e.pointerId);
    scenes[active].classList.remove('settling');
  }
  drag.travel=drag.axis==='y'?dy:dx;
  if(locked||flight)return;
  const edge=(active===0&&drag.travel<0)||(active===finale&&drag.travel>0);
  pull(Math.max(-1,Math.min(1,drag.travel/(tall*.3)))*(edge?.3:1));
});
function drop(e,cancelled){
  if(!drag||e.pointerId!==drag.id)return;
  const {travel,at}=drag;
  drag=null;
  if(!moved)return;
  const quick=Math.abs(travel)/Math.max(1,e.timeStamp-at)>.35&&Math.abs(travel)>22;
  const target=active+Math.sign(travel);
  if(!cancelled&&(quick||Math.abs(travel)>48)&&target>=0&&target<=finale){buzz(22);go(target);return}
  if(locked||flight)return;
  const scene=scenes[active];
  scene.classList.add('settling');
  scene.style.setProperty('--pull',0);
  scene.style.setProperty('--pulled',0);
  fly(active,450);
}
story.addEventListener('pointerup',e=>drop(e,false));
story.addEventListener('pointercancel',e=>drop(e,true));
story.addEventListener('dragstart',e=>e.preventDefault());
// A swipe that begins on a button must not press it.
story.addEventListener('click',e=>{
  if(moved&&e.detail){e.preventDefault();e.stopPropagation()}
  moved=false;
},true);
story.addEventListener('touchmove',e=>{
  if(!reading&&e.touches.length===1&&e.cancelable&&!zoomed())e.preventDefault();
},{passive:false});

let rolled=0, rolledAt=0, spent=false;
story.addEventListener('wheel',e=>{
  if(reading||e.ctrlKey)return;
  e.preventDefault();
  if(e.timeStamp-rolledAt>180){rolled=0;spent=false}
  rolledAt=e.timeStamp;
  if(spent)return;
  rolled+=e.deltaY;
  if(Math.abs(rolled)>30){spent=true;go(active+Math.sign(rolled))}
},{passive:false});
document.addEventListener('keydown',e=>{
  if(story.inert||reading||dates.open||e.altKey||e.ctrlKey||e.metaKey)return;
  const onControl=e.target.closest?.('button,a');
  const target={ArrowDown:active+1,ArrowRight:active+1,PageDown:active+1,ArrowUp:active-1,ArrowLeft:active-1,PageUp:active-1,Home:0,End:finale}[e.key]
    ??(e.key===' '&&!onControl?active+(e.shiftKey?-1:1):undefined);
  if(target===undefined)return;
  e.preventDefault();
  go(target);
});

// ------------------------------------------------- Called by the ribbon
const tale={
  go,
  open(){
    begun=false;position=0;flight=null;
    layout();
    run();
  },
  begin(){
    begun=true;
    stage.style.setProperty('--dir',1);
    setActive(0);
    if(reading){
      // Observe again so the scenes already in view announce themselves.
      scenes.forEach(scene=>{watcher.unobserve(scene);watcher.observe(scene)});
    }else enter(scenes[0]);
  },
  close(){
    timers.forEach(clearTimeout);
    timers=[];begun=false;locked=false;queued=null;drag=null;flight=null;swarm=null;
    scenes.forEach(leaveStage);
    scenes[0].classList.remove('settled');
    dustInk.clearRect(0,0,dust.width,dust.height);
    cancelAnimationFrame(frameId);
    story.scrollTop=0;
    setActive(0);
  }
};
