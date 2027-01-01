// Decorative line work is part of the DOM so it can move with the celebration.
const byId = id => document.getElementById(id);
const repeat = (n, draw) => Array.from({length:n}, (_,i)=>draw(i)).join('');
const art = (box, body, cls='') => `<svg class="${cls}" viewBox="${box}" aria-hidden="true">${body}</svg>`;
const group = (transform, body, cls='') => `<g transform="${transform}" class="${cls}">${body}</g>`;
const place = (x,y,s,body,r=0) => group(`translate(${x} ${y}) rotate(${r}) scale(${s})`,body);
const line = (d,c,w=1) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
const shape = (d,c) => `<path d="${d}" fill="${c}"/>`;
const dot = (x,y,r,c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const gold='#ba813c', cream='#ffebbf', wine='#a72841', ink='#362127';
const grad=(id,a,b)=>`<linearGradient id="${id}" x2="0.25" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
document.querySelector('defs').insertAdjacentHTML('beforeend',`
  ${grad('leaf','#b5bc85','#566d54')}${grad('brass','#ffe7a0','#b46a27')}
  ${grad('petal','#ffd7ca','#e07178')}${grad('red','#ff9e98','#af294e')}
  ${grad('ball','#ede5ff','#864ca0')}
  <linearGradient id="glass"><stop stop-color="#162f2b"/><stop offset=".28" stop-color="#628472"/><stop offset=".45" stop-color="#234940"/><stop offset="1" stop-color="#0a2020"/></linearGradient>
  <linearGradient id="foil"><stop stop-color="#ad631d"/><stop offset=".32" stop-color="#ffefaa"/><stop offset="1" stop-color="#b77b2f"/></linearGradient>
  <linearGradient id="nameShine" gradientUnits="userSpaceOnUse" x1="-160" x2="-40" y1="0" y2="30">
    <stop stop-color="#f3c878" stop-opacity="0"/><stop offset=".42" stop-color="#e0a548"/><stop offset=".5" stop-color="#fff3cf"/><stop offset=".58" stop-color="#e0a548"/><stop offset="1" stop-color="#f3c878" stop-opacity="0"/>
    <animateTransform attributeName="gradientTransform" type="translate" values="0 0;520 0;520 0" keyTimes="0;.38;1" dur="5.6s" begin="2.6s" repeatCount="indefinite"/></linearGradient>
  <linearGradient id="bottleGlass"><stop stop-color="#04140f"/><stop offset=".1" stop-color="#1d4a38"/><stop offset=".2" stop-color="#8fbf9c"/><stop offset=".27" stop-color="#2b6248"/><stop offset=".55" stop-color="#0f3527"/><stop offset=".84" stop-color="#07211a"/><stop offset=".93" stop-color="#4f8a6c"/><stop offset="1" stop-color="#03110d"/></linearGradient>
  <linearGradient id="bottleFoil"><stop stop-color="#7c4a14"/><stop offset=".2" stop-color="#fff0b8"/><stop offset=".36" stop-color="#d9a243"/><stop offset=".62" stop-color="#9c6420"/><stop offset=".86" stop-color="#f1cb74"/><stop offset="1" stop-color="#6d3f10"/></linearGradient>
  <linearGradient id="corkSkin"><stop stop-color="#8f5a2c"/><stop offset=".35" stop-color="#e9bd86"/><stop offset="1" stop-color="#9a6533"/></linearGradient>
  <linearGradient id="paint" x2="0" y2="1"><stop stop-color="var(--stone)"/><stop offset="1" stop-color="var(--wall)"/></linearGradient>
  <linearGradient id="water" x2="0" y2="1"><stop stop-color="var(--water)"/><stop offset="1" stop-color="var(--paper)"/></linearGradient>`);

const sprig = repeat(6,i=>place(6+i*19, -i*8,.72-i*.06,
  shape('M0 0Q-10 -38 12 -59Q28 -23 0 0','url(#leaf)')+line('M0 0Q8 -29 10 -48','#e7dba0',1.4),i%2?103:9))+
  line('M0 4Q47 -24 122 -47','#887c45',1.6);
const petals = red => repeat(3,n=>repeat(7-n,j=>group(`rotate(${j*360/(7-n)+25*n}) scale(${1-n*.245})`,
  `<path d="M0 3C-9 -4 -30 -14 -20 -30Q-22 -43 -6 -42Q8 -54 17 -39C37 -34 19 -4 0 3Z" stroke="${red?'#e36b76':'#f7ada1'}" fill="url(#${red?'red':'petal'})" stroke-width="1"/>
  <path d="M-15 -32Q-4 -23 0 -5Q2 -23 14 -35M-20 -29Q-14 -19 -6 -15" fill="none" stroke="#fff4db" opacity=".5"/>`)))+
  dot(0,0,8,'#af5939')+repeat(12,j=>group(`rotate(${30*j})`,dot(0,-7-j%3,1.8,cream)));
document.querySelector('defs').insertAdjacentHTML('beforeend',`<g id="rose-pink">${petals(false)}</g><g id="rose-red">${petals(true)}</g>`);
const flower=red=>`<use href="#rose-${red?'red':'pink'}"/>`;
const jasmine=repeat(6,i=>group(`rotate(${i*60})`,'<ellipse cy="-7" rx="4" ry="8" fill="#fff7dd" stroke="#e6be84" stroke-width=".5"/>'))+dot(0,0,3,gold);
const bell=shape('M-25 15Q-20 11 -19 -3Q-19 -20 0 -24Q19 -20 19 -3Q20 11 25 15Z','url(#foil)')+
  `<ellipse cy="15" rx="25" ry="5" fill="#90522c" stroke="#f4cc72" stroke-width="2"/>`+
  line('M-19 -7Q0 -13 19 -7M-21 5Q0 0 21 5','#d18d3f',2)+dot(0,20,5,gold)+dot(0,-25,4,gold);
const strings=[[24,306],[65,218],[97,168],[147,123],[202,102],[290,68]].map(([x,h],i)=>
  group(`translate(${x} 0)`,`<g class="swing" style="animation-delay:${-i*1.21}s">
    ${line(`M0 0V${h}`,gold,1)}${repeat(Math.floor(h/12),j=>dot(0,j*12,j%3?1.65:3.4,j%3?gold:'#ddaf5f'))}
    ${place(0,h-24,.62,jasmine)}${place(0,h,i%2?.72:.5,bell)}</g>`)).join('');
const bouquet=place(15,19,1.8,sprig,53)+place(23,32,1.7,sprig,112)+place(155,19,1.52,sprig,27)+place(117,13,1.18,sprig,72)+place(10,116,1.12,sprig,97)+
  [[20,15,1.3],[89,58,.98],[35,105,.78],[163,19,.8],[232,20,.51],[6,167,.6],[305,5,.36]].map(([x,y,s],i)=>place(x,y,s,flower(i%3===0),i*33)).join('')+
  [[56,46],[140,65],[43,150],[196,54],[260,17],[14,211],[108,5],[123,92]].map(([x,y],i)=>place(x,y,.84+i%3*.15,jasmine)).join('');
byId('garlands').innerHTML=art('0 0 375 355',strings+bouquet,'left')+art('0 0 375 355',strings+bouquet,'right');

function pavilion(w,h,windows) {
  const pitch=w/windows;
  const cap=shape(`M${-w*.52} 0C${-w*.62} ${-w*.38} ${-w*.21} ${-w*.33} 0 ${-w*.69}C${w*.21} ${-w*.33} ${w*.62} ${-w*.38} ${w*.52} 0Z`,'url(#paint)')+
    repeat(5,j=>line(`M0 ${-w*.65}Q${(j-2)*w*.23} ${-w*.19} ${(j-2)*w*.18} 0`,'var(--cut)',1.4))+
    line(`M0 ${-w*.9}V${-w*.6}`,gold,1.3)+dot(0,-w*.73,w*.04,gold)+dot(0,-w*.85,w*.022,gold);
  const wall=`<rect x="${-w/2}" width="${w}" height="${h}" fill="url(#paint)"/>`+
    repeat(windows,j=>group(`translate(${(j+.5)*pitch-w*.5} 0) scale(${pitch/30} ${Math.min(1.55,h/52)})`,
      shape('M-10 48V23Q-13 18 -8 16Q-8 11 -4 11L0 6L4 11Q8 11 8 16Q13 18 10 23V48Z','var(--cut)')+
      line('M-14 49V6M-14 7H14M-14 46H14','var(--edge)',1.2)))+
    line(`M${-w*.59} 0H${w*.59}M${-w*.55} 5H${w*.55}`,'var(--edge)',3)+
    line(`M${-w*.57} -3H${w*.57}`,'var(--stone)',3);
  return cap+wall;
}
const tree=shape('M-3 2V-13Q-21 -23 -9 -63L0 -117L10 -57Q23 -23 3 -13V2Z','var(--tree)');
const palace=place(218,275,1,pavilion(253,55,10))+place(220,169,1,pavilion(124,105,3))+
  place(124,201,1,pavilion(55,76,2))+place(314,201,1,pavilion(55,76,2))+
  place(55,234,1,pavilion(90,96,3))+place(386,234,1,pavilion(90,96,3))+
  place(220,249,1,pavilion(167,82,5))+place(450,290,1,pavilion(45,40,2))+
  repeat(16,j=>place(6+j*32,330,.28+(j*17%9)/24,tree))+
  place(29,329,1.6,tree)+place(79,329,1.17,tree)+place(365,329,1.2,tree)+place(399,329,.94,tree)+
  line('M-10 331H504','var(--tree)',6);
const skyline=art('-24 0 549 395',palace+group('translate(0 665) scale(1 -1)',palace,'reflection'));
byId('palace').innerHTML=`<div class="hills"></div><div class="lake"></div><div class="city left">${skyline}</div><div class="city right">${skyline}</div>
  <div class="ripples">${repeat(42,i=>`<i style="left:${i*23%100}%;top:${i*71%100}%;width:${1+i%6}%;animation-delay:-${i*.33}s"></i>`)}</div>`;
byId('birds').innerHTML=repeat(5,i=>`<div style="--x:${[0,26,60,14,52][i]}%;--y:${[25,4,42,71,90][i]}%;--s:${[1,.68,.85,.55,.46][i]};--d:${-i*.6}s"><i></i><i></i></div>`);
byId('petals').innerHTML=repeat(19,i=>{
  const whole=i%4===3, size=whole?15+i%6:8+i*5%10;
  return `<b class="${whole?'whole':''}" style="left:${(37*i+i%3*5)%103}%;--fall:${9+i*3%8}s;--delay:-${(i*1.27+i%5).toFixed(2)}s;--sheer:${[1,.72,.88][i%3]};width:${size}px"><i>${whole?`<svg viewBox="0 0 100 100"><use href="#blossom${[1,2,0,4][(i>>2)%4]}"/></svg>`:''}</i></b>`;
});

// Draw the contours in gold before the calligraphy fills with burgundy ink.
for(const name of document.querySelectorAll('.calligraphy')){
  const word=name.textContent;
  const width=word==='Samridhi'?340:275;
  name.innerHTML=art(`0 0 ${width} 100`,`
    <text x="50%" y="81" text-anchor="middle">${word}</text>
    <text class="shine" x="50%" y="81" text-anchor="middle">${word}</text>
    <path class="flourish" pathLength="1" d="M12 98Q${width*.4} 80 ${width*.76} 101Q${width} 110 ${width-7} 95Q${width-13} 86 ${width-29} 99Q${width-37} 109 ${width-14} 111"/>
    <path class="pen-star" d="M0 -11Q1 0 9 0Q1 1 0 11Q-1 1 -9 0Q-1 0 0 -11"/>`);
}
const complexion='#f1b487';
const face=shape('M-27 -2Q-27 -32 1 -31Q28 -32 27 0Q26 29 0 30Q-27 28 -27 -2',complexion);
const features=`<g class="blink">${line('M-17 4q4 -6 9 0M8 4q4 -6 9 0',ink,2.5)}</g>`+
  dot(-18,11,4,'#ec926e')+dot(18,11,4,'#ec926e')+line('M-6 13Q0 19 6 13',wine,2.3);
const smile=face+features;
const glasses=repeat(2,i=>`<rect x="${i?3:-22}" y="-4" width="19" height="14" rx="6" fill="none" stroke="#443138" stroke-width="1.9"/>`)+line('M-3 1H3M22 0L28 -2M-22 0L-28 -2',ink,2);
const heart=shape('M0 8C-23 -8 -8 -18 0 -9C8 -18 23 -8 0 8',wine);
byId('couple').innerHTML=art('0 0 242 190',`
  <defs>${grad('silk','#fffef4','#efd8ad')}${grad('ruby','#f54a4d','#a30835')}</defs>
  ${dot(121,100,87,'#ffdfac77')}
  ${line('M31 146V93Q31 53 67 46Q71 25 106 22L121 10L136 22Q171 25 175 46Q211 53 211 93V146','#d89b4a',1.6)}
  ${place(36,134,.68,sprig,-71)}${group('translate(206 134) scale(-.68 .68) rotate(-71)',sprig)}
  ${place(122,45,.61,`<g class="heart">${heart}</g>`)}
  <g class="dance">
    <g class="partner him">
    ${shape('M43 169L51 116Q54 100 77 99L79 88H99L104 100Q123 102 125 136L120 173Z','url(#silk)')}
    ${line('M44 169L51 116Q54 100 77 99L87 110L103 99M87 110V170M56 109L57 170','#c89c5b',1.8)}
    ${repeat(4,i=>dot(93,115+i*14,2,gold))}
    ${group('translate(88 68) rotate(8)',`<g class="groom">${smile}
      ${shape('M-27 5C-41 -19 -25 -42 -8 -37Q-17 -40 -12 -44Q-4 -38 12 -42C35 -45 40 -23 24 -18Q6 -13 -18 -23L-24 3Z',ink)}
      ${line('M-15 -29Q4 -24 19 -30','#755144',2)}
      ${shape('M-27 2Q-18 22 -10 19Q-1 24 10 19Q23 20 27 1Q29 29 1 32Q-29 30 -27 2',ink)}${glasses}</g>`)}
    <g class="hands">
      ${line('M60 125Q65 155 112 137','#cb995e',18)}${line('M60 125Q65 155 112 137','#fff4d9',15)}
      ${line('M111 136L120 136',complexion,12)}
    </g></g>
    <g class="partner her">
    <g class="dupatta">${shape('M151 59Q185 47 194 95Q202 133 234 145Q186 178 159 145Z','url(#ruby)')}
      ${line('M171 62Q188 66 192 102Q199 132 228 145L210 154','#ffd590',3)}</g>
    ${shape('M113 175Q131 148 131 135L122 116Q127 106 147 108L165 105Q188 113 177 134L175 139Q201 146 211 171Q168 190 113 175','url(#ruby)')}
    ${line('M128 117L175 140M130 141L174 142M116 170Q165 182 205 168','#ffcd68',3)}
    ${repeat(6,i=>dot(135+11*i,158+i%2*5,2,cream))}
    ${group('translate(154 81) rotate(-7)',`<g class="bride">
      ${shape('M-34 24Q-41 -37 -3 -37Q40 -42 34 30L24 45L-26 30Z',ink)}${smile}
      ${shape('M-29 5Q-33 -34 0 -31Q34 -34 29 10Q7 -1 0 -20Q-4 -6 -29 5',ink)}
      ${line('M-32 0Q-30 -35 -1 -35Q30 -36 32 6','#e32941',6)}
      ${line('M-32 0Q-30 -34 -1 -34Q30 -35 32 6M0 -34V-18','#ffd776',2)}
      ${dot(0,-17,4,'#ffde88')}${dot(0,-7,2.3,wine)}${dot(-27,12,4,'#fdd579')}${dot(27,12,4,'#fdd579')}</g>`)}
    <g class="hands">
      ${line('M177 125Q166 152 124 137',complexion,11)}${line('M173 132Q165 145 145 141',wine,13)}
      ${line('M142 136L141 147M136 135L135 146','#ffd678',3)}
      ${line('M117 136L124 137',complexion,10)}${dot(119,133,2,'#fff1b8')}
    </g></g>
  </g>
  ${place(40,163,.33,flower(false))}${place(24,167,.64,jasmine)}${place(207,165,.31,flower(false))}${place(220,162,.66,jasmine)}`);

const diya=shape('M-60 0Q0 16 60 0Q49 36 0 36Q-49 36 -60 0Z','url(#foil)')+
  `<ellipse rx="60" ry="8" fill="#dc9138" stroke="#ffda7b" stroke-width="3"/>`+
  `<g class="flame">${shape('M0 0Q-22 -9 0 -48Q21 -7 0 0','#ff9831')}${shape('M0 0Q-11 -6 0 -28Q10 -8 0 0','#ffef9b')}</g>`;
const laganArt=art('0 0 240 138',place(120,80,1.24,`<g class="lamp">${diya}</g>`)+
  repeat(8,i=>place(i<4?20+i*18:164+(i-4)*18,110+i%2*10,.33,
    `<g class="rosette" style="--wait:${.25+Math.abs(i-3.5)*.13}s">${flower(i%2)}</g>`)));
const lace=art('-160 -160 320 320',repeat(32,i=>group(`rotate(${i*11.25})`,
  line('M0 -80Q-24 -110 0 -147Q24 -110 0 -80M0 -95Q-11 -113 0 -133Q11 -113 0 -95',gold,1.2)+
  dot(0,-152,2.3,gold)+dot(0,-119,2,gold)))+
  [81,86,98,139].map(r=>`<circle r="${r}" fill="none" stroke="${gold}"/>`).join(''));
byId('seal').innerHTML=lace;
const marigoldArt=repeat(10,j=>group(`rotate(${36*j})`,dot(0,6,4.3,j%2?'#e89724':'#f7b841')))+dot(0,0,5,'#d37122');
document.querySelector('defs').insertAdjacentHTML('beforeend',`<g id="marigold">${marigoldArt}</g>`);
const marigold='<use href="#marigold"/>';
byId('mandala').innerHTML=lace+art('-160 -160 320 320',repeat(30,i=>group(`rotate(${i*12}) translate(0 -139)`,
  `<g class="rosette" style="--wait:${.25+Math.abs(i-15)*.045}s">${place(0,0,i%5?.95:1.25,i%5?marigold:jasmine)}</g>`)),'ring');
const cosmos=repeat(8,i=>group(`rotate(${i*45})`,
  shape('M0 0Q-19 -40 0 -38Q19 -40 0 0',i%2?'#bd84b6':'#d6a5ce')+line('M0 -8V-30','#f6dae6',1.7)))+dot(0,0,9,'#f1b556');
const blooms=[flower(false),place(0,0,2.85,jasmine),place(0,0,4,marigold),flower(true),cosmos];
document.querySelector('defs').insertAdjacentHTML('beforeend',blooms.map((b,i)=>
  `<symbol id="blossom${i}" viewBox="-50 -50 100 100">${b}</symbol>`).join(''));
byId('shower').innerHTML=repeat(32,i=>{
  const fling=i<10;
  const x=fling?50:(i*37)%100;
  const drift=(i%2?1:-1)*(fling?18+i*13%38:7+i*11%17);
  const lag=fling?1.93+i*.018:2.26+(i*37%160)/100;
  return `<i class="${fling?'flung':'falling'}" style="--x:${x}%;--dx:${drift}cqw;--dy:${12+i*7%36}svh;--lag:${lag}s;--duration:${1.8+(i*41%95)/100}s;--size:${18+i*17%24}px">
    <svg viewBox="0 0 100 100"><use href="#blossom${i%5}"/></svg></i>`;
});
byId('diya').innerHTML=laganArt;
byId('disco').innerHTML='<div class="descent"><div class="pendulum"><div class="cable"></div><div class="halo"></div><canvas id="mirrorBall"></canvas></div></div>';
const chain=h=>line(`M0 0V${h}`,gold,1)+repeat(Math.floor(h/10),i=>dot(0,i*10,2,gold))+place(0,h,.52,bell);
byId('strings').innerHTML=art('0 0 400 180',repeat(4,i=>{
  const y=i*18;
  return line(`M-10 ${y}Q200 ${220-y*1.5} 410 ${y}`,i%2?'#be8456':'#bb8fa2',1)+
    `<g class="fairy" style="animation-delay:${-i*.65}s">`+repeat(22,j=>{
      const x=j/21;
      return dot(400*x,y+2*x*(1-x)*(220-y*2.5),3.3,'#ffbd55');
    })+'</g>';
}))+art('0 0 400 180',repeat(5,i=>place(55+i*72,[122,38,103,33,125][i],.8,
  `<g class="star">${shape('M0 -18Q1 0 13 0Q1 0 0 18Q-1 0 -13 0Q-1 0 0 -18','#ce9b4c')}</g>`)));

const pillar=shape('M0 175V38H20V175Z','url(#foil)')+
  line('M-5 175H25M-4 48H24M-3 56H23M-3 164H23',gold,5)+
  `<g class="drape">${shape('M-6 25Q80 31 155 25Q112 108 18 123L43 176L-9 165L7 118Z','#d87777')}`+
  line('M9 122Q102 107 150 27M9 121L29 173M10 121Q44 84 70 44','#ffdda0',3)+
  line('M1 118L22 124',gold,7)+'</g>';
// The couple again, on their feet for the pheras. Each figure stands on 0,0 and
// is walked round the fire by paintPheras in magic.js.
const varmala=repeat(9,i=>{const x=-14+i*3.5;return dot(x,-58+(1-(x/14)**2)*23,3.7,['#f08a24','#fff3da','#d8385a'][i%3])});
const leg=x=>`<g class="leg">${line(`M${x} -24V-6`,'#f6e6c4',11)}${shape(`M${x-7} -1Q${x-7} -9 ${x} -9Q${x+7} -9 ${x+7} -1Z`,wine)}</g>`;
const groomWalking=`${leg(-10)}${leg(10)}
  ${shape('M-29 -15L-25 -46Q-22 -61 -7 -62H7Q22 -61 25 -46L29 -15Q0 -9 -29 -15Z','url(#silk)')}
  ${line('M-28 -17Q0 -11 28 -17M0 -34V-13',gold,2)}
  ${shape('M-22 -59L-11 -63Q-9 -36 -13 -12L-27 -14Q-25 -38 -22 -59Z','url(#ruby)')}${line('M-11 -62Q-9 -36 -13 -12L-27 -14','#ffd590',2)}
  ${line('M22 -50Q35 -34 15 -27','#cb995e',12.5)}${line('M22 -50Q35 -34 15 -27','#fff4d9',10)}${line('M-22 -50Q-35 -34 -15 -27','#cb995e',12.5)}${line('M-22 -50Q-35 -34 -15 -27','#fff4d9',10)}
  ${line('M-9 -26H9',complexion,9)}${varmala}
  <g class="head">${face}<g class="look">${features}</g>
    ${shape('M-27 2Q-18 22 -10 19Q-1 24 10 19Q23 20 27 1Q29 29 1 32Q-29 30 -27 2',ink)}
    ${line('M-26 -8V4M26 -8V4',ink,4)}<g class="look">${glasses}</g>
    ${shape('M24 -24Q42 -18 38 6Q30 2 25 -10Z','#b3213f')}
    ${shape('M-31 -9Q-39 -44 0 -47Q39 -44 31 -9Q0 -25 -31 -9Z','url(#ruby)')}
    ${line('M-31 -15Q-8 -40 20 -44M-24 -20Q2 -33 31 -33M-6 -22Q14 -28 33 -21','#ffd590',2)}
    ${line('M-31 -10Q0 -26 31 -10','#ffd776',3)}
    ${line('M0 -30Q-3 -44 7 -52','#fff0bd',4)}${dot(0,-25,5,'#ffde88')}${dot(0,-25,2.4,wine)}</g>`;
const brideWalking=`${shape('M-27 -98Q-47 -52 -43 -12Q0 -2 43 -12Q47 -52 27 -98Z','#c71f3c')}${line('M-29 -90Q-46 -50 -42 -13M29 -90Q46 -50 42 -13','#ffd590',2.5)}
  <g class="leg">${dot(-11,-3,5,complexion)}</g><g class="leg">${dot(11,-3,5,complexion)}</g>
  ${shape('M-37 -5Q-27 -34 -14 -46H14Q27 -34 37 -5Q0 5 -37 -5Z','url(#ruby)')}
  ${line('M-35 -9Q0 1 35 -9M-32 -16Q0 -7 32 -16','#ffcd68',2.6)}${repeat(5,i=>dot(-20+10*i,-22+(i%2)*4,2,cream))}
  ${shape('M-16 -42L-20 -57Q0 -65 20 -57L16 -42Z',wine)}
  ${line('M0 -66V-58',complexion,13)}
  ${line('M19 -52Q31 -36 13 -29',wine,11)}${line('M-19 -52Q-31 -36 -13 -29',wine,11)}
  ${line('M-14 -29H14',complexion,8.5)}${line('M-13 -34V-25M-9 -34V-25M13 -34V-25M9 -34V-25','#ffd678',2.4)}${varmala}
  <g class="head">${shape('M-32 16Q-41 -37 0 -37Q41 -37 32 16Q28 26 20 22H-20Q-28 26 -32 16Z',ink)}${face}<g class="look">${features}</g>
    ${shape('M-29 5Q-33 -34 0 -31Q34 -34 29 5Q7 -1 0 -20Q-7 -1 -29 5',ink)}
    ${line('M-32 14Q-34 -35 0 -35Q34 -35 32 14','#e32941',8)}${line('M-28 12Q-31 -31 0 -31Q31 -31 28 12M0 -33V-18','#ffd776',2)}
    ${dot(0,-17,4,'#ffde88')}<g class="look">${dot(0,-7,2.3,wine)}</g>${dot(-27,13,4,'#fdd579')}${dot(27,13,4,'#fdd579')}</g>`;
byId('mandap').innerHTML=art('0 0 400 224',`
  ${dot(200,111,101,'#f9eacb')}
  ${line('M16 176H384M50 188H350M82 199H318',gold,3)}
  ${place(45,0,1,`<g class="canopy near">${pillar}</g>`)}${group('translate(355 0) scale(-1 1)',`<g class="canopy far">${pillar}</g>`)}
  ${repeat(5,i=>group(`translate(${120+i*40} 36)`,`<g class="swing" style="animation-delay:-${i*.38}s">${chain(i===2?40:26)}</g>`))}
  ${place(43,25,1.4,sprig,23)}${group('translate(357 25) scale(-1 1) rotate(23) scale(1.4)',sprig)}
  ${repeat(21,i=>place(36+16.4*i,34+Math.sin(i*2.3)*8,.3+.13*(i%3===0),`<g class="rosette" style="--wait:${.3+Math.abs(i-10)*.065}s">${flower(i%3===0)}</g>`,i*73))}
  ${repeat(14,i=>place(47+23*i,33+Math.sin(i)*17,.6,jasmine))}
  <g id="pheras"><g class="her">${brideWalking}</g><g class="him">${groomWalking}</g>
    <g class="knot">${line('','#ffd590',10)}${line('','#c71f3c',6.5)}<g>${shape('M0 0L-8 13L0 10L7 14Z','#c71f3c')}${dot(0,0,6,'#ffd590')}${dot(0,0,3.6,'#c71f3c')}</g></g>
  <g class="agni">${place(200,186,.42,diya)}
  ${place(200,172,.92,`<g class="flame">${shape('M0 13Q-20 5 -18 -17Q-13 -10 -8 -12Q-9 -27 1 -42Q5 -22 10 -19L16 -26Q26 5 0 13','#ee8934')}${shape('M0 10Q-15 1 1 -21Q14 6 0 10','#ffdd76')}</g>`)}</g></g>
  ${repeat(2,i=>place(i?345:55,174,.55,flower(true))+place(i?319:81,183,.4,flower(false)))}`);
const neons=['#ff32ac','#8e32ff','#00d2fc','#ffb34c'];
byId('lights').innerHTML='<i></i><i></i>'+
  repeat(12,i=>`<b style="top:${(i*33)%98}%;left:${(i*47)%99}%;--d:${-i*.73}s"></b>`)+
  repeat(8,i=>`<em style="--beam:${neons[i%4]};top:${(i*31)%92}%;left:${(i*47)%97}%;--d:${-i*.39}s"></em>`)+
  repeat(4,i=>`<u style="--beam:${neons[i%3]};--d:${-i*.73}s;--angle:${i<2?-1:1}"></u>`);
const champagne=art('0 0 320 430',`
  <g transform="translate(112 171) rotate(24)">
    <g class="bottle">
      ${shape('M-10 0H10L12 62C14 98 37 104 37 146V240Q37 254 26 254H-26Q-37 254 -37 240V146C-37 104 -14 98 -12 62Z','url(#bottleGlass)')}
      ${line('M-27 146C-27 118 -9 106 -7 72','#d9f3dc66',3)}${line('M-28 214V238','#d9f3dc55',3)}
      ${shape('M-12 0H12L14 66Q15 80 21 90L0 101L-21 90Q-15 80 -14 66Z','url(#bottleFoil)')}
      ${line('M-12 7Q0 11 12 7M-13 14Q0 18 13 14','#7a4a1799',1.6)}${line('M-20 90L0 100L20 90','#fff2c0',1.2)}
      ${shape('M-37 148Q0 158 37 148V205Q0 215 -37 205Z','#fdf3dc')}
      ${line('M-37 153Q0 163 37 153M-37 200Q0 210 37 200','#c5903f',1.6)}
      ${line('M0 188Q-12 178 0 165Q12 178 0 188M0 188Q-20 186 -19 172Q-6 174 0 188M0 188Q20 186 19 172Q6 174 0 188','#a9722c',1.3)}
      ${line('M-14 197Q0 200 14 197','#a9722c',1.2)}
      ${shape('M-37 148Q-31 151 -26 152V209Q-32 208 -37 205ZM37 148Q30 151 24 152V210Q31 208 37 205Z','#3b250d26')}
    </g>
    <g class="cork">${shape('M-9 2V-14Q-15 -16 -14 -23Q-12 -31 0 -31Q12 -31 14 -23Q15 -16 9 -14V2Z','url(#corkSkin)')}${line('M-12 -19Q0 -15 12 -19M-8 -26Q0 -29 8 -26','#ffe9bb',1.6)}</g>
    <ellipse rx="11" ry="3.6" fill="#1c0f08" stroke="#f6dc9b" stroke-width="2"/>
  </g>
`);
byId('toast').innerHTML=repeat(2,()=>`<div><div class="pour">${champagne}<canvas class="spray" width="540" height="540"></canvas></div></div>`);
