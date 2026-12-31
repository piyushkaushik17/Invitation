const western={venue:'Western Court',address:'Sector-10, Panchkula',map:'https://maps.app.goo.gl/9LyD218fkaKQqrtW8'};
const events=[
  {...western,name:'Lagan',mark:'08',moment:'At noon',day:'Monday, 8 February 2027',times:[['Lagan','12 Noon'],['Lunch','1:30 PM']],start:'20270208T120000',end:'20270208T133000'},
  {...western,name:'Sangeet',mark:'☾',moment:'In the evening',day:'Monday, 8 February 2027',times:[['Sangeet','8:00 PM'],['Dinner','9:00 PM']],start:'20270208T200000',end:'20270208T210000'},
  {venue:'Palms Banquet',address:'Chandigarh-Ambala Highway, Zirakpur',map:'https://maps.app.goo.gl/EHDLxPXcGnERqJuP9',name:'Wedding',mark:'09',moment:'Wedding day',day:'Tuesday, 9 February 2027',times:[['Sehra Bandi','3:00 PM'],['Departure of Barat','6:00 PM']],start:'20270209T150000',end:'20270209T180000'}
];
const icon=id=>`<svg aria-hidden="true"><use href="#${id}"/></svg>`;
const main=byId('invite'), story=byId('story');
const dates=byId('dates');
const score=byId('score'), music=byId('music');
let sound=true, opening=false;

for(const [i,e] of events.entries()){
  const agenda=document.querySelector(`.agenda[data-event="${i}"]`);
  const [weekday,date]=e.day.split(', ');
  document.querySelector(`.when[data-event="${i}"]`).innerHTML=`<div class="slot" data-mark="${e.mark}"></div>
    <p class="day" data-fx="focus" style="--at:.6s">${weekday} · ${date}</p>
    <p class="hour" data-fx="bloom" style="--at:.75s">${e.moment}</p>`;
  agenda.innerHTML=`
    <dl>${e.times.map(([label,time],n)=>`<div><dt data-fx="focus" style="--at:${1.15+n*.15}s">${label}</dt><dd data-fx="roll" style="--at:${1+n*.15}s">${time}</dd></div>`).join('')}</dl>
    <p class="venue" data-fx="weave" style="--at:1.15s">${e.venue}</p>
    <p class="address" data-fx="bloom" style="--at:1.35s">${e.address}</p>
    <div class="actions" data-fx="lift" style="--at:1.5s"><a class="primary" href="${e.map}" target="_blank" rel="noopener">${icon('pin')}View map</a>
    <button class="save">${icon('calendar')}Add to calendar</button></div>`;
  const query=new URLSearchParams({
    action:'TEMPLATE',text:`${e.name} · Piyush & Samridhi`,
    dates:`${e.start}/${e.end}`,ctz:'Asia/Kolkata',
    location:`${e.venue}, ${e.address}, India`,
    details:e.times.map(t=>t.join(' · ')).join('\n')+' IST\n'+e.map
  });
  byId('options').insertAdjacentHTML('beforeend',`<div><strong>${e.name}</strong>
    <a href="calendar/${e.name.toLowerCase()}.ics" download>iOS / ICS</a>
    <a target="_blank" rel="noopener" href="https://calendar.google.com/calendar/render?${query}">Google / Android</a></div>`);
}

const timer=byId('time');
timer.innerHTML=['Days','Hours','Min','Sec'].map(label=>`<span class="unit"><b>00</b><small>${label}</small></span>`)
  .join('<i class="colon" aria-hidden="true">:</i>');
const digits=[...timer.querySelectorAll('b')];
let clockRun=1;
function countdown(){
  const midnight=Date.parse('2027-02-09T00:00:00+05:30');
  const left=Math.max(0,Math.ceil((midnight-Date.now())/1000));
  if(!left){
    timer.hidden=true;
    const message=Date.now()<midnight+86400000?'Today is our wedding day':'Married on 9 February 2027';
    const until=byId('until');
    if(until.dataset.label!==message){until.textContent=message;delete until.dataset.label;globalThis.splitText?.(until)}
    return;
  }
  const parts=[Math.floor(left/86400),Math.floor(left/3600)%24,Math.floor(left/60)%60,left%60];
  parts.forEach((n,i)=>{
    const value=String(Math.round(n*clockRun)).padStart(2,'0');
    if(digits[i].textContent===value)return;
    digits[i].textContent=value;
    if(clockRun===1)digits[i].animate([{transform:'translateY(-.28em)',opacity:.1},{transform:'none',opacity:1}],{duration:420,easing:'cubic-bezier(.2,.8,.3,1)'});
  });
}
// The figures count up from zero each time the countdown comes into view.
function spinClock(){
  const start=performance.now()+350;
  (function run(now){
    clockRun=1-(1-clamp((now-start)/1500))**3;
    countdown();
    if(clockRun<1)requestAnimationFrame(run);
  })(start);
}
countdown();
setInterval(countdown,1000);

function notice(message){
  byId('notice').textContent=message;
  setTimeout(()=>byId('notice').textContent='',4500);
}
function updateMusicButton(){
  const playing=sound&&!score.paused;
  music.classList.toggle('autoplay-blocked',sound&&score.paused);
  music.setAttribute('aria-pressed',String(playing));
  music.title=playing?'Mute music':'Play music';
  music.setAttribute('aria-label',music.title);
}
async function soundtrack(){
  if(!sound||document.hidden){score.pause();return}
  try {
    if(score.paused)await score.play();
  } catch(error){
    if(error.name==='AbortError'||!sound||!score.paused)return;
    if(error.name==='NotAllowedError'){updateMusicButton();return}
    sound=false;
    updateMusicButton();
    notice('Music could not start.');
    console.error(error);
  }
}
music.onclick=()=>{
  sound=score.paused;
  score.autoplay=sound;
  soundtrack();
  updateMusicButton();
};
score.onplaying=updateMusicButton;
// Audible autoplay may require a gesture. Any cover tap can start the music,
// without triggering the ribbon or overriding a guest's explicit mute.
function startOnInteraction(event){
  if(sound&&score.paused&&!music.contains(event.target))soundtrack();
}
document.addEventListener('pointerup',startOnInteraction,true);
document.addEventListener('click',startOnInteraction,true);
document.addEventListener('visibilitychange',soundtrack);
soundtrack();
// Mobile WebKit can rewind local audio without resuming playback.
score.onseeked=()=>{
  if(sound&&score.paused&&score.currentTime<.5)soundtrack();
};

const clamp=x=>Math.min(1,Math.max(0,x));
const ease=x=>{const v=clamp(x);return v*v*(3-2*v)};
const veil=byId('veil'),ribbon=byId('ribbon');
const bow=byId('open').querySelector('svg');
function measureBow(){
  const rect=bow.getBoundingClientRect();
  veil.style.setProperty('--origin',`${rect.top+rect.height/2-innerHeight/2}px`);
  veil.style.setProperty('--size',rect.width/main.clientWidth);
}

// The sash, hanging tail and folded loop have independent satin highlights.
const mirrored='translate(400 0) scale(-1 1)';
ribbon.innerHTML=repeat(2,i=>group(i?mirrored:'translate(0 0)',`
  <path class="band" fill="url(#sash)"/>
  <g class="embroidery">${repeat(13,j=>group(`translate(${j*14} 68)`,
    line('M-7 0L0 -4L7 0L0 4Z','#ecc481',.8)+dot(0,0,1.25,'#ffdc8c')))}</g>`))+
  repeat(2,i=>group(i?mirrored:'translate(0 0)',`
  <g class="strand">
    <path class="tail" fill="url(#satin)" stroke="#8d2339" stroke-width=".75"/>
    <path class="seam" stroke="#ffdfa2" stroke-width="1.65" stroke-dasharray="3 1.4" fill="none"/>
    <path class="crease" stroke="#f69e9d" stroke-width="2.5" fill="none"/>
    <g class="fold">
      <path fill="url(#loopSilk)" d="M0 58C46 40 92 -16 119 18C140 43 124 94 92 98C59 103 26 83 0 77Z"/>
      <path fill="url(#lining)" d="M6 65C44 45 100 5 112 35C128 70 74 90 6 65"/>
      <path fill="url(#satin)" d="M3 62C41 44 87 12 112 35C107 16 91 9 69 22C46 34 20 50 3 62"/>
      <path fill="url(#satin)" d="M1 61C47 60 93 101 123 46C132 83 101 107 68 97C34 92 29 76 0 78Z"/>
      <path fill="#ffb0a7" opacity=".55" d="M4 62Q88 91 106 66Q90 94 4 62M8 59C54 36 103 -19 120 25C96 -10 53 45 8 59Z"/>
      ${line('M7 72Q39 69 76 92M7 59Q45 38 78 22','#610d2899',2.1)}
      ${line('M3 65C45 61 95 102 123 45M3 57C42 45 93 -13 118 21','#ffd289',1.65)}
      ${line('M8 76C42 78 96 128 121 68M18 53Q69 26 87 24','#efb875',1)}
      ${repeat(9,j=>dot(20+j*10,66+Math.sin(j*.32)*8,1.2,'#ffe8a6'))}
    </g>
  </g>`))+
  `<g id="jewel">
    ${dot(0,0,22,'url(#foil)')}${dot(0,0,20,'#8f4529')}
    ${repeat(10,i=>group(`rotate(${i*36})`,
      shape('M0 -21Q-9 -16 0 -8Q9 -16 0 -21','url(#pearl)')+dot(0,-22,2.35,'url(#pearl)')))}
    ${dot(0,0,10,'url(#brass)')}${dot(0,0,8,'url(#rubyStone)')}
    <g class="pendant">${line('M0 22V35',gold,1.5)}${dot(0,28,2,'url(#pearl)')}
      ${shape('M0 32C-16 52 16 52 0 32','url(#pearl)')}</g>
    <path class="gleam" transform="translate(-12 -14)" fill="#fffcec" d="M0 -11Q1 -1 10 0Q1 1 0 11Q-1 1 -10 0Q-1 -1 0 -11"/></g>`;
const strands=[...ribbon.querySelectorAll('.strand')];
const bands=ribbon.querySelectorAll('.band');
const braid=ribbon.querySelectorAll('.embroidery');
function pullStrand(strand,t,i){
  const loosen=ease((t-.18-i*.085)/.31);
  const slip=ease((t-.405-i*.08)/.23);
  const pull=ease((t-.54-i*.065)/.17);
  const swing=Math.sin(Math.PI*slip);
  const x=200-18*loosen-54*slip-265*pull;
  const y=68+(i?1:-1)*swing*25;
  const w=1-loosen+.12*Math.sin(loosen*Math.PI);
  strand.querySelector('.fold').setAttribute('transform',
    `translate(${x} ${y}) rotate(${(i?3:-3)-loosen*39}) scale(${w} ${w*(1-.4*loosen)}) translate(0 -68)`);
  bands[i].setAttribute('d',`M-94 54 Q${x-74} 54 ${x+2} ${y-10}v20 Q${x-70} 82 -94 82Z`);
  braid[i].setAttribute('transform',`translate(${x-200} 0)`);
  braid[i].setAttribute('opacity',1-slip);
  const endX=x-91-9*i+178*slip;
  const endY=y+78+12*loosen-89*slip-6*i;
  const curve=`M${x} ${y} C${x-44+78*slip} ${y+21} ${endX+77-93*slip} ${endY+12-21*swing} ${endX} ${endY}`;
  const fold=`C${endX+55-86*slip} ${endY-21} ${x-41+65*slip} ${y-7} ${x+3} ${y-12}`;
  strand.querySelector('.tail').setAttribute('d',`${curve} l17 -13 -12 -16 ${fold}Z`);
  strand.querySelector('.crease').setAttribute('d',`M${x-12} ${y+1}Q${x-44} ${y+40} ${endX+9} ${endY-20}`);
  strand.querySelector('.crease').setAttribute('opacity',.61*(1-slip));
  strand.querySelector('.seam').setAttribute('d',curve);
}
strands.forEach((s,i)=>pullStrand(s,0,i));
byId('jewel').setAttribute('transform','translate(200 68)');
// Keep the inline bow visible until all its detailed artwork is ready.
bow.replaceChildren(...Array.from(ribbon.children,child=>{
  const copy=child.cloneNode(true);
  copy.removeAttribute('id');
  return copy;
}));
function drawKnot(t){
  const rise=ease(t/.19),pull=ease((t-.19)/.44);
  const retract=ease((t-.59)/.22), split=ease((t-.655)/.345);
  strands.forEach((s,i)=>pullStrand(s,t,i));
  const release=ease((t-.245)/.22);
  byId('jewel').setAttribute('transform',`translate(200 ${68-44*release}) scale(${1-release}) rotate(${release*140})`);
  veil.style.setProperty('--rise',rise);
  veil.style.setProperty('--split',`${split*108}%`);
  veil.style.setProperty('--turn',`${t*75}deg`);
  veil.style.setProperty('--glow',Math.sin(Math.PI*pull));
  veil.style.setProperty('--fade',1-ease((t-.57)/.15));
  veil.style.setProperty('--retract',retract);
  veil.style.setProperty('--paper-rise',ease(t/.09));
}
const cover=document.querySelector('.cover');
function reveal(){
  cover.remove();
  story.inert=false;
  main.classList.add('opened');
  main.classList.remove('replaying');
  tale.open();
  story.focus({preventScroll:true});
}
function untie(){
  if(opening||!story.inert)return;
  measureBow();
  opening=true;
  byId('shower').classList.add('blooming');
  setTimeout(()=>byId('shower').classList.remove('blooming'),6600);
  main.classList.add('opening');
  document.documentElement.classList.add('untying');
  const start=performance.now();
  let revealed=false;
  function step(now){
    const t=clamp((now-start)/3450);
    drawKnot(t);
    if(!revealed&&t>=.6){reveal();revealed=true}
    if(t>=.8&&!main.classList.contains('together')){main.classList.add('together');tale.begin()}
    if(t<1){requestAnimationFrame(step);return}
    document.documentElement.classList.remove('untying');
    main.classList.remove('opening');
    opening=false;
  }
  step(start);
}
// A swipe that starts on the ribbon must never count as an intentional tap.
const openKnot=byId('open');
let press,dragged=false;
openKnot.onpointerdown=e=>{press=[e.clientX,e.clientY];dragged=false};
openKnot.onpointermove=e=>{
  if(press&&Math.hypot(e.clientX-press[0],e.clientY-press[1])>9)dragged=true;
};
openKnot.onpointercancel=()=>{press=null;dragged=true};
openKnot.onpointerup=()=>{press=null};
openKnot.onclick=e=>{if(!dragged||!e.detail)untie()};

byId('toTop').onclick=()=>tale.go(0);
byId('replay').onclick=()=>{
  tale.close();
  story.inert=true;
  main.classList.remove('opened','together');
  main.classList.add('replaying');
  byId('shower').classList.remove('blooming');
  main.insertBefore(cover,story);
  window.scrollTo(0,0);
  openKnot.focus({preventScroll:true});
};

cover.classList.add('onstage','seen');
cover.querySelector('.verse').classList.add('seen');
const partyScene=document.querySelector('.sangeet');
document.addEventListener('visibilitychange',()=>syncSpray());
// Spray follows the same clock as the cork and bottle recoil. Each droplet
// leaves the lip at a different speed and falls as the pressure drops.
const sprays=[...document.querySelectorAll('.spray')].map((canvas,side)=>{
  let seed=971+side*421;
  const random=()=>((seed=seed*16807%2147483647)/2147483647);
  const particles=Array.from({length:480},(_,i)=>{
    const at=random()**1.5*1.57;
    const mist=i%4===0;
    const speed=(680-340*at)*(mist?.78+random()*.46:.91+random()*.16);
    const angle=.45+.05*Math.sin(at*20)+(random()-.5)*(mist?.97:.34);
    return {at,vx:speed*Math.sin(angle),vy:speed*Math.cos(angle),
      r:mist?1+random()*2.7:2.6+random()*5.7,life:.37+random()*.47,
      tone:['#f7cc7e','#fff9cd','#fffef9','#ffffff'][i%4]};
  });
  return {canvas,ctx:canvas.getContext('2d'),particles};
});
function drawSpray(seconds){
  sprays.forEach(({ctx,particles},side)=>{
    const t=(seconds-side*.19)%5.4-1.296;
    ctx.clearRect(0,0,540,540);
    if(t<0||t>2.7)return;
    ctx.save();
    ctx.translate(112,281);
    ctx.lineCap='round';
    for(const p of particles){
      const age=t-p.at;
      if(age<0||age>p.life)continue;
      const x=p.vx*age, y=820*age*age-p.vy*age;
      const radius=p.r*(1.2-.93*age/p.life);
      ctx.globalAlpha=.95*(1-(age/p.life)**2);
      ctx.beginPath();
      ctx.moveTo(x,y);
      ctx.lineTo(x+p.vx*.008,y+(1640*age-p.vy)*.008);
      ctx.strokeStyle=p.tone;
      ctx.lineWidth=radius*1.7;
      ctx.stroke();
    }
    // Aerated core breaks into a fan of fine spray above the neck.
    const pressure=clamp((1.56-t)/.78);
    const height=Math.min(t*550,96)*pressure;
    if(height>1){
      for(let k=0;k<11;k++){
        ctx.globalAlpha=.75*pressure;
        ctx.strokeStyle=k%3?'#fffef2':'#ffe4a3';
        ctx.lineWidth=2.5+Math.sin(k*3+t*21);
        ctx.beginPath();ctx.moveTo(k-5,0);
        ctx.quadraticCurveTo(.21*height+k-5,-.47*height,
          (.3+k*.05)*height,-height*(.75+Math.sin(k*5+t*16)*.11));
        ctx.stroke();
      }
    }
    ctx.rotate(.419);
    for(let i=0;i<56;i++){
      const age=t-.018*i;
      if(age<0||age>1.47)continue;
      ctx.globalAlpha=1-age/1.47;
      const y=age*age*(40+i%5*14);
      const x=Math.sin(i*4.2)*10-Math.max(0,y-48)*.21;
      ctx.fillStyle=i%3?'#fffdf1':'#ffedb9';
      ctx.beginPath();ctx.ellipse(x,y,4+i%4,5+i%5,0,0,Math.PI*2);ctx.fill();
    }
    ctx.restore();
  });
}
let sprayFrame=0;
function syncSpray(){
  cancelAnimationFrame(sprayFrame);
  if(document.hidden||story.inert||!partyScene.classList.contains('onstage'))return;
  const animation=byId('toast').querySelector('.pour').getAnimations()[0];
  if(!animation)return;
  let last=-Infinity;
  function paint(now){
    if(now-last>=30&&animation.currentTime!=null){
      drawSpray(animation.currentTime/1000);
      last=now;
    }
    sprayFrame=requestAnimationFrame(paint);
  }
  sprayFrame=requestAnimationFrame(paint);
}

document.querySelectorAll('.save').forEach(button=>button.onclick=()=>{
  const id=button.closest('.agenda')?.dataset.event;
  const event=events[id];
  byId('datesTitle').textContent=event?.name??'Save the dates';
  dates.querySelector('p').textContent=(event?.day??'8–9 February 2027')+' · IST';
  [...byId('options').children].forEach((row,i)=>row.hidden=!!event&&i!==Number(id));
  dates.querySelector('.secondary').hidden=!!event;
  dates.showModal();
});
dates.querySelector('.close').onclick=()=>dates.close();
dates.addEventListener('click',e=>{
  if(e.target!==dates)return;
  const box=dates.getBoundingClientRect();
  if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)dates.close();
});
