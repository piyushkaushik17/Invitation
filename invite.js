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
const veil=byId('veil'), bow=byId('bow');
// One piece of silk is used for the cover and the opening. On the cover it
// follows the space kept for it; as it is untied it moves to the middle.
const calmly=matchMedia('(prefers-reduced-motion:reduce)');
let home={y:0,scale:1}, tension=0, pressed=false, bowFrame=0, silkSize='';
function measureBow(){
  const rect=bow.getBoundingClientRect(), w=main.clientWidth;
  home={y:rect.top+rect.height*.36,scale:rect.height/166};
  const h=Math.round(Math.min(innerHeight,Math.max(w*1.55,420)));
  if(silkSize!==`${w} ${h}`){
    silkSize=`${w} ${h}`;
    silkBox.style.height=`${h}px`;
    silk.fit(w,h);
  }
}
function placeSilk(t,now){
  if(t<.2)window.paintCover?.(now);
  const rise=ease(t/.2), large=Math.min(main.clientWidth/330,innerHeight/560);
  const y=home.y+(innerHeight*.45-home.y)*rise;
  silkBox.style.transform=`translate3d(0,${(y-silkBox.offsetHeight*silk.KNOT).toFixed(1)}px,0)`;
  silk.draw(t,calmly.matches?0:now/1000,home.scale+(large-home.scale)*rise);
}
function restBow(now){
  bowFrame=0;
  if(opening||!story.inert||document.hidden)return;
  measureBow();
  tension+=((pressed?.1:0)-tension)*.16;
  silkBox.style.visibility='visible';
  // Pressing the bow tightens the silk without moving it off its place.
  placeSilk(0,now);
  if(tension>.002)silk.draw(tension,calmly.matches?0:now/1000,home.scale);
  if(!calmly.matches||pressed||tension>.002)bowFrame=requestAnimationFrame(restBow);
}
function wakeBow(){if(!bowFrame)bowFrame=requestAnimationFrame(restBow)}
document.addEventListener('visibilitychange',wakeBow);
addEventListener('scroll',wakeBow,{passive:true});
new ResizeObserver(wakeBow).observe(main);
document.fonts.ready.then(()=>{silkBox.classList.add('ready');wakeBow()});

function drawKnot(t,now=performance.now()){
  const pull=ease((t-.14)/.4);
  placeSilk(t,now);
  veil.style.setProperty('--rise',ease(t/.2));
  veil.style.setProperty('--split',`${ease((t-.62)/.36)*108}%`);
  veil.style.setProperty('--turn',`${t*75}deg`);
  veil.style.setProperty('--glow',Math.sin(Math.PI*pull));
  veil.style.setProperty('--fade',1-ease((t-.54)/.15));
  veil.style.setProperty('--retract',ease((t-.6)/.24));
  veil.style.setProperty('--paper-rise',ease(t/.12));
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
// iPhones have no vibration for web pages, but recent ones give a light tick
// when a switch is flipped, so an unseen switch stands in for it.
function buzz(pattern){
  if(navigator.vibrate){navigator.vibrate(pattern);return}
  const label=document.createElement('label'), tick=document.createElement('input');
  label.style.display='none';
  tick.type='checkbox';
  tick.setAttribute('switch','');
  label.append(tick);
  document.head.append(label);
  label.click();
  label.remove();
}
function untie(){
  if(opening||!story.inert)return;
  measureBow();
  opening=true;
  cancelAnimationFrame(bowFrame);bowFrame=0;pressed=false;
  buzz([14,60,22]);
  byId('shower').classList.add('blooming');
  setTimeout(()=>byId('shower').classList.remove('blooming'),6600);
  main.classList.add('opening');
  document.documentElement.classList.add('untying');
  const start=performance.now();
  let revealed=false;
  function step(now){
    const t=clamp((now-start)/4000);
    drawKnot(t,now);
    if(!revealed&&t>=.6){reveal();revealed=true}
    if(t>=.8&&!main.classList.contains('together')){main.classList.add('together');tale.begin()}
    if(t<1){requestAnimationFrame(step);return}
    document.documentElement.classList.remove('untying');
    main.classList.remove('opening');
    silkBox.style.visibility='hidden';
    opening=false;
  }
  step(start);
}
// A swipe that starts on the ribbon must never count as an intentional tap.
const openKnot=byId('open');
let press,dragged=false;
openKnot.onpointerdown=e=>{press=[e.clientX,e.clientY];dragged=false;pressed=true;wakeBow()};
openKnot.onpointermove=e=>{
  if(press&&Math.hypot(e.clientX-press[0],e.clientY-press[1])>9){dragged=true;pressed=false}
};
openKnot.onpointercancel=()=>{press=null;dragged=true;pressed=false};
openKnot.onpointerup=openKnot.onpointerleave=()=>{press=null;pressed=false};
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
  wakeBow();
  openKnot.focus({preventScroll:true});
};

cover.classList.add('onstage','seen');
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
    // The pop: a flash, then a cloud of cold mist rolling off the neck.
    if(t>=0&&t<.3){
      const flash=1-t/.3, r=30+t*330, light=ctx.createRadialGradient(8,-14,0,8,-14,r);
      light.addColorStop(0,`rgba(255,255,240,${.95*flash})`);light.addColorStop(.4,`rgba(255,222,140,${.5*flash})`);light.addColorStop(1,'rgba(255,210,120,0)');
      ctx.fillStyle=light;ctx.fillRect(8-r,-14-r,2*r,2*r);
    }
    for(let i=0;i<9;i++){
      const age=t-i*.045;
      if(age<0||age>1.5)continue;
      const r=14+age*(62+i%3*16), x=age*(70+i*17)*.8, y=-age*(150-i*9)+age*age*26, puff=ctx.createRadialGradient(x,y,0,x,y,r);
      puff.addColorStop(0,`rgba(255,250,236,${.34*(1-age/1.5)})`);puff.addColorStop(1,'rgba(255,250,236,0)');
      ctx.fillStyle=puff;ctx.fillRect(x-r,y-r,2*r,2*r);
    }
    // Confetti thrown up with the cork turns as it falls.
    for(let i=0;i<34&&t>0;i++){
      const a=.42+Math.sin(i*12.9)*.75, speed=330+i*53%240, drag=1-Math.exp(-t*1.9);
      ctx.save();
      ctx.translate(Math.sin(a)*speed*drag*.62+Math.sin(t*5+i)*7,-Math.cos(a)*speed*drag*.8+95*t*t);
      ctx.rotate(t*(3+i%4)+i);ctx.scale(1,Math.cos(t*(7+i%5)+i));
      ctx.globalAlpha=clamp((2.6-t)*1.6);
      ctx.fillStyle=['#ffd36a','#ff5fb4','#8fe6ff','#fff3c9','#c79bff'][i%5];
      ctx.fillRect(-4.5,-3,9,6);
      ctx.restore();
    }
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
