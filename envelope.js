// The envelope seen while the ribbon is untied: two doors of ivory silk stamped
// in gold and blush, with the chakra turning behind the knot. Everything ornamental is
// painted once, before the tap, so the opening itself only moves finished layers.
window.envelope=(()=>{
  const veil=byId('veil'), doors=[...veil.querySelectorAll('.door')];
  const motes=byId('motes'), ink=motes.getContext('2d');
  const still=matchMedia('(prefers-reduced-motion:reduce)');
  const TAU=Math.PI*2, KNOT_AT=.45;
  const within=x=>x<0?0:x>1?1:x, soft=x=>{const v=within(x);return v*v*(3-2*v)};
  let W=0, H=0, dpr=1, radius=0, built='';

  const sheet=(w,h)=>{
    const c=document.createElement('canvas');
    c.width=Math.max(1,Math.round(w*dpr));c.height=Math.max(1,Math.round(h*dpr));
    const g=c.getContext('2d');
    g.scale(dpr,dpr);g.lineCap=g.lineJoin='round';
    g.fillStyle=g.strokeStyle='#fff';
    return g;
  };
  const GOLD=['#b27a33','#dfb163','#a86f2b','#e8c27c','#ae752f','#d5a153','#9f6727','#e3b96e','#b57d37','#d9a85a'];
  const ROSE=['#c4566f','#e793a2','#b94862','#eda7b1','#c95f78','#e28797','#b5445f','#ea9dab','#c25570','#e48d9c'];
  // Lays a white drawing down as foil, with a lit edge and a pressed shadow.
  function gild(to,mask,w,h,strength=1,foil=GOLD){
    const tint=paint=>{
      const g=sheet(w,h);
      g.drawImage(mask.canvas,0,0,w,h);
      g.globalCompositeOperation='source-in';
      g.fillStyle=paint;g.fillRect(0,0,w,h);
      return g.canvas;
    };
    const leaf=to.createLinearGradient(0,0,w,h*.9);
    foil.forEach((c,i)=>leaf.addColorStop(i/9,c));
    to.save();
    to.globalAlpha=.2*strength;to.drawImage(tint('#7a4a22'),.7,1.3,w,h);
    to.globalAlpha=.9*strength;to.drawImage(tint('#ffffff'),-.5,-.7,w,h);
    to.globalAlpha=strength;to.drawImage(tint(leaf),0,0,w,h);
    to.restore();
  }
  const stroke=(g,d,w)=>{g.lineWidth=w;g.stroke(new Path2D(d))};
  const fill=(g,d)=>g.fill(new Path2D(d));
  const disc=(g,x,y,r)=>{g.beginPath();g.arc(x,y,r,0,TAU);g.fill()};
  const at=(g,x,y,s,turn,draw)=>{g.save();g.translate(x,y);g.rotate(turn);g.scale(s,s);draw(g);g.restore()};

  const blossom=g=>{
    for(let i=0;i<8;i++)at(g,0,0,1,i*TAU/8,()=>{
      fill(g,'M0 -3Q-6 -10 0 -17Q6 -10 0 -3Z');
      stroke(g,'M-4.6 -15Q0 -21 4.6 -15',.9);
    });
    disc(g,0,0,2.2);
  };
  const lotus=g=>{
    fill(g,'M0 0Q-10 -15 0 -31Q10 -15 0 0Z');
    stroke(g,'M-3 0Q-20 -9 -15 -27Q-6 -21 -3 -11M3 0Q20 -9 15 -27Q6 -21 3 -11M-6 1Q-29 -2 -29 -19Q-20 -17 -14 -10M6 1Q29 -2 29 -19Q20 -17 14 -10M-26 4Q0 11 26 4',1.5);
  };
  const leafShape='M0 0Q-5 -8 0 -17Q5 -8 0 0Z';
  // A curling stem with leaves along it and a flower at its heart.
  function scroll(g,blush,x,y,r,from,way){
    let d='';const stem=[];
    for(let i=0;i<=40;i++){
      const u=i/40, a=from+way*u*4.9, q=r*(1-.86*u);
      stem.push([x+q*Math.cos(a),y+q*Math.sin(a),a]);
      d+=(i?'L':'M')+stem[i][0].toFixed(1)+' '+stem[i][1].toFixed(1);
    }
    stroke(g,d,1.25);
    [3,9,15,21,27].forEach((i,n)=>at(g,stem[i][0],stem[i][1],r/46*(1-.1*n),stem[i][2]+Math.PI/2-way*.75,()=>fill(g,leafShape)));
    at(blush,x,y,r/44,from,blossom);
  }
  function peacock(g){
    // Tail: a half fan of plumes, each with its eye.
    for(let row=0;row<2;row++)for(let i=0;i<9-row;i++){
      const a=(190+(i+row*.5)*10.4)*Math.PI/180, l=(76+(i+row*.5)*8.6)*(row?.66:1), eye=.6+i*.05;
      const x=-17+Math.cos(a)*l, y=-34+Math.sin(a)*l*1.08;
      if(!row)stroke(g,`M-16 -33Q${(-17+Math.cos(a-.16)*l*.6).toFixed(1)} ${(-34+Math.sin(a-.16)*l*.62).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}`,.8);
      at(g,x,y,eye*(row?.8:1),a+Math.PI/2,()=>{
        stroke(g,'M0 11Q-10 2 -8 -6Q-6 -15 0 -19Q6 -15 8 -6Q10 2 0 11Z',1.15);
        fill(g,'M0 6Q-6 0 -4.6 -5Q-3 -10 0 -10Q3 -10 4.6 -5Q6 0 0 6Z');
      });
      for(let k=1;k<5;k++)if(!row)at(g,-17+Math.cos(a-.05)*l*(.38+k*.115),-34+Math.sin(a-.05)*l*(.4+k*.12),.34,a+Math.PI/2,()=>{fill(g,'M0 0Q-14 -4 -17 -17Q-4 -14 0 0ZM0 0Q14 -4 17 -17Q4 -14 0 0Z')});
    }
    g.save();
    g.globalCompositeOperation='destination-out';
    g.lineWidth=5;
    const body=new Path2D('M36 -106C32 -111 24 -109 21 -102C17 -90 22 -78 13 -63C7 -53 -8 -49 -28 -35C-18 -25 -3 -18 9 -21C24 -25 30 -40 28 -55C26 -70 24 -84 29 -95C31 -99 35 -99 38 -100L46 -99L38 -104Z');
    g.stroke(body);g.fill(body);
    g.restore();
    g.fill(body);
    stroke(g,'M26 -109Q21 -118 15 -121M28 -110Q26 -120 23 -126M31 -110Q33 -119 32 -126',.9);
    [[15,-122],[23,-127],[32,-127]].forEach(([x,y])=>disc(g,x,y,2));
    stroke(g,'M2 -18L0 0M10 -19L10 0M-5 1H5M5 1H16',1.5);
    g.save();
    g.globalCompositeOperation='destination-out';
    disc(g,31,-104,1.2);
    stroke(g,'M-17 -35Q-3 -27 13 -38M-11 -40Q2 -34 15 -47M20 -90Q23 -87 26 -89M19 -81Q22 -78 25 -80M16 -71Q21 -67 26 -70',1.1);
    g.restore();
  }
  const bellDrop=g=>{
    fill(g,'M-9 8Q-7 6 -7 0Q-7 -8 0 -9Q7 -8 7 0Q7 6 9 8Z');disc(g,0,11,2.1);disc(g,0,-10.5,1.8);
  };

  // The cusped palace arch that both doors share, as points on its left half.
  function archLeft(out,S){
    const x0=W*.085-out, spring=H*.235, top=H*.05-out, half=W/2-x0, pts=[[x0,H*.885],[x0,spring]], CUSPS=5;
    for(let i=1;i<=CUSPS*10;i++){
      const u=i/(CUSPS*10), a=u*Math.PI/2, peak=Math.max(0,(u-.8)/.2)**2;
      const scallop=Math.abs(Math.sin(u*Math.PI*CUSPS))*7*S*(1-peak);
      pts.push([x0+half*(1-Math.cos(a))+scallop*Math.cos(a)*-.9,spring-(spring-top)*(.86*Math.sin(a)+.14*peak)-scallop*Math.sin(a)]);
    }
    return pts;
  }
  const wire=(pts,close='')=>'M'+pts.map(p=>p[0].toFixed(1)+' '+p[1].toFixed(1)).join('L')+close;

  function paintDoors(){
    const S=Math.min(W/390,H/720), cx=W/2, cy=H*KNOT_AT, g=sheet(W,H);
    // Silk: ivory at the chakra, warming to blush at the edges.
    const silkTone=g.createRadialGradient(cx,cy,0,cx,cy,Math.hypot(cx,cy*1.25));
    [[0,'#fffdf7'],[.34,'#fff9ee'],[.68,'#fef2e3'],[1,'#fae2d0']].forEach(([p,c])=>silkTone.addColorStop(p,c));
    g.fillStyle=silkTone;g.fillRect(0,0,W,H);
    g.globalAlpha=.07;g.lineWidth=.5;g.strokeStyle='#a86a3a';
    for(let y=0;y<H;y+=2){g.beginPath();g.moveTo(0,y);g.lineTo(W,y);g.stroke()}
    g.globalAlpha=1;

    let g2;
    const blush=sheet(W,H);
    const mirror=draw=>[1,-1].forEach(side=>{
      for(const c of [g2,blush]){c.save();c.translate(cx,0);c.scale(side,1);c.translate(-cx,0)}
      draw();g2.restore();blush.restore();
    });
    const inner=archLeft(0,S), whole=inner.concat(inner.map(([x,y])=>[W-x,y]).reverse());
    const room=new Path2D(wire(whole,'Z'));

    // Inside the arch, a quiet brocade woven into the cloth.
    g2=sheet(W,H);
    g2.save();g2.clip(room);
    const step=44*S, tallStep=step*1.5, across=Math.ceil(W/step);
    for(let r=-1;r*tallStep/2<H+step;r++)for(let c=-across;c<=across;c++){
      if((r+c)%2)continue;
      const x=cx+c*step/2, y=cy+(r-Math.round(cy/(tallStep/2)))*tallStep/2, a=step/2, b=tallStep/2;
      stroke(g2,`M${x} ${y-b}C${x-a*.2} ${y-b*.55} ${x-a} ${y-b*.5} ${x-a} ${y}C${x-a} ${y+b*.5} ${x-a*.2} ${y+b*.55} ${x} ${y+b}`,.8);
      stroke(g2,`M${x} ${y-b}C${x+a*.2} ${y-b*.55} ${x+a} ${y-b*.5} ${x+a} ${y}C${x+a} ${y+b*.5} ${x+a*.2} ${y+b*.55} ${x} ${y+b}`,.8);
      at(g2,x,y+6*S,.42*S,0,lotus);
    }
    g2.restore();
    gild(g,g2,W,H,.3);

    // Gold leaf: frame, arch, flowers in its corners, lamps, and the peacocks.
    g2=sheet(W,H);
    const m=7*S;
    g2.lineWidth=1.6*S;g2.strokeRect(m,m,W-2*m,H-2*m);
    g2.lineWidth=.7*S;g2.strokeRect(m+4*S,m+4*S,W-2*m-8*S,H-2*m-8*S);
    mirror(()=>{
      g2.save();blush.save();
      const outer=archLeft(9*S,S);
      const corner=new Path2D(wire([[m+5*S,m+5*S],[m+5*S,H*.235],...outer.slice(1),[cx,m+5*S]],'Z'));
      g2.clip(corner);blush.clip(corner);
      const k=Math.min(W*.5,H*.24);
      scroll(g2,blush,m+k*.3,m+k*.27,k*.24,2.2,1);
      scroll(g2,blush,m+k*.78,m+k*.17,k*.145,2.9,-1);
      scroll(g2,blush,m+k*.17,m+k*.74,k*.13,-1.2,1);
      scroll(g2,blush,m+k*1.12,m+k*.11,k*.09,3,1);
      g2.restore();blush.restore();
      stroke(g2,wire(inner),2.1*S);
      stroke(g2,wire(archLeft(4.5*S,S)),.7*S);
      stroke(g2,wire(outer),1.1*S);
      // Lamps hung from the arch.
      [.145,.215].forEach((x,i)=>{
        const from=inner.reduce((best,p)=>Math.abs(p[0]-W*x)<Math.abs(best[0]-W*x)?p:best,inner[2])[1];
        const to=Math.min(H*.3,cy-Math.sqrt(Math.max(0,radius**2-(cx-W*x)**2))-17*S);
        if(to-from<22*S)return;
        stroke(g2,`M${W*x} ${from}V${to}`,.8*S);
        for(let b=from+7*S;b<to-9*S;b+=7*S)disc(g2,W*x,b,1.35*S);
        at(g2,W*x,to,(i?.86:1)*S,0,bellDrop);
      });
    });
    // Ground: a frieze of lotuses under the birds.
    const floor=H*.885, deep=H-m-5*S-floor, n=Math.max(7,Math.round(W/52)|1);
    g2.lineWidth=1.3*S;
    [floor,floor+4*S].forEach(y=>{g2.beginPath();g2.moveTo(m+5*S,y);g2.lineTo(W-m-5*S,y);g2.stroke()});
    const bud=Math.min(deep/48,S*.95), gap=(W-2*m-16*S-58*bud)/(n-1);
    for(let i=0;i<n;i++)at(i%2?g2:blush,cx+(i-(n-1)/2)*gap,floor+deep*.8,bud,0,lotus);
    const birdScale=Math.min(S*1.04,(floor-cy)/215);
    mirror(()=>at(g2,cx-66*birdScale,floor-1,birdScale,0,peacock));
    // A small lotus fountain grows between them.
    at(blush,cx,floor-4*S,.98*birdScale,0,lotus);

    // Monogram in the head of the arch, above the chakra.
    const headroom=cy-radius, size=Math.min(W*.165,headroom*.4), line=headroom*.74+size*.17;
    // The gilt edges of the doors pause for the monogram and the chakra.
    const seam=(a,b)=>{
      if(b-a<6)return;
      for(const s of [-1,1]){
        g2.lineWidth=1.1;g2.beginPath();g2.moveTo(cx+s*.9,a);g2.lineTo(cx+s*.9,b);g2.stroke();
        for(let y=a+5*S;y<b-2;y+=9*S)disc(g2,cx+s*5*S,y,1.25*S);
      }
    };
    seam(m,line-size*.95);
    seam(cy+radius+3*S,floor-36*birdScale);
    gild(g,g2,W,H);
    gild(g,blush,W,H,1,ROSE);
    g.textAlign='center';g.textBaseline='alphabetic';g.fillStyle='#72273b';
    g.font=`${size}px Script,cursive`;
    g.fillText('P',cx-size*.76,line);g.fillText('S',cx+size*.8,line);
    g.fillStyle='#ad7335';g.font=`italic ${size*.6}px SerifInvite,Georgia,serif`;
    g.fillText('&',cx,line-size*.06);

    // Pearls and rubies set along the arch.
    const gem=(x,y,r,ruby)=>{
      const shine=g.createRadialGradient(x-r*.35,y-r*.4,0,x,y,r);
      (ruby?['#ffd3d3','#e0324f','#5c0420']:['#ffffff','#fff0d2','#c08c55']).forEach((c,i)=>shine.addColorStop(i/2,c));
      g.fillStyle='#7a4a2244';disc(g,x+.5,y+1,r*1.08);
      g.fillStyle=shine;disc(g,x,y,r);
    };
    for(let i=0;i<=5;i++){
      const [x,y]=inner[1+i*10];
      for(const px of i<5?[x,W-x]:[x])gem(px,y,(i===5?4.4:2.9)*S,i%2===1||i===5);
    }
    for(let y=H*.235+17*S;y<H*.875;y+=17*S)for(const x of [inner[0][0]-4.5*S,W-inner[0][0]+4.5*S])gem(x,y,1.55*S,false);

    doors.forEach((door,i)=>{
      const art=door.querySelector('.art'), w=W/2;
      art.width=Math.round(w*dpr);art.height=Math.round(H*dpr);
      art.getContext('2d').drawImage(g.canvas,i?g.canvas.width-art.width:0,0,art.width,art.height,0,0,art.width,art.height);
    });
  }

  // The chakra keeps its lace of thirty-two petals, now in gold leaf, with a
  // lotus wheel inside it that turns the other way.
  function paintChakra(){
    const size=radius*2, k=radius/160;
    const wheel=draw=>{
      const g=sheet(size,size), mask=sheet(size,size);
      mask.translate(radius,radius);mask.scale(k,k);
      draw(mask);
      gild(g,mask,size,size);
      return g.canvas;
    };
    const around=(g,n,draw)=>{for(let i=0;i<n;i++)at(g,0,0,1,i*TAU/n,()=>draw(i))};
    const circle=(g,r,w)=>{g.lineWidth=w;g.beginPath();g.arc(0,0,r,0,TAU);g.stroke()};
    const lace=wheel(g=>{
      around(g,32,i=>{
        stroke(g,'M0 -80Q-24 -110 0 -147Q24 -110 0 -80M0 -95Q-11 -113 0 -133Q11 -113 0 -95',1.25);
        fill(g,'M0 -101Q-5.5 -113 0 -127Q5.5 -113 0 -101Z');
        disc(g,0,-153,i%4?2.1:3.3);
      });
      [[81,1.5],[86,.8],[98,.8],[139,1]].forEach(([r,w])=>circle(g,r,w));
    });
    const heart=wheel(g=>{
      around(g,16,()=>{
        stroke(g,'M0 -40Q-13 -57 0 -74Q13 -57 0 -40Z',1.3);
        fill(g,'M0 -48Q-5 -57 0 -67Q5 -57 0 -48Z');
        at(g,0,0,1,TAU/32,()=>disc(g,0,-70,1.9));
      });
      around(g,8,()=>fill(g,'M0 -8Q-9 -20 0 -34Q9 -20 0 -8Z'));
      circle(g,77,.9);circle(g,38,1.2);
    });
    doors.forEach(door=>[lace,heart].forEach((art,i)=>{
      const c=door.querySelectorAll('.wheel')[i];
      c.width=art.width;c.height=art.height;
      c.getContext('2d').drawImage(art,0,0);
    }));
  }

  const spark=(()=>{
    const c=document.createElement('canvas');c.width=c.height=64;
    const g=c.getContext('2d'), glow=g.createRadialGradient(32,32,0,32,32,32);
    [[0,'#fff6d8'],[.1,'#efbd58'],[.24,'#d9962fcc'],[.5,'#eab04a3d'],[1,'#eab04a00']].forEach(([p,t])=>glow.addColorStop(p,t));
    g.fillStyle=glow;g.fillRect(0,0,64,64);
    return c;
  })();
  const dust=Array.from({length:74},(_,i)=>({
    a:i*2.39996,r:.35+(i*.618%1)*1.15,speed:(.1+(i*.37%1)*.22)*(i%5?1:-1),
    size:3+(i*.73%1)**3*15,beat:1.4+(i*.29%1)*3,side:i%2?1:-1
  }));

  function fit(){
    const box=document.querySelector('#invite'), w=box.clientWidth, h=innerHeight;
    if(!w||!h)return;
    const sharp=Math.min(2,devicePixelRatio||1), near=built.split(' ').map(Number);
    // The address bar sliding away is no reason to paint everything again.
    if(near[0]===w&&near[2]===sharp&&Math.abs(near[1]-h)<h*.14)return;
    W=w;H=h;dpr=sharp;built=`${w} ${h} ${sharp}`;
    radius=Math.min(W*.468,H*.3);
    veil.style.setProperty('--wheel',`${radius*2}px`);
    paintDoors();paintChakra();
    motes.width=Math.round(W*Math.min(1.5,dpr));motes.height=Math.round(H*Math.min(1.5,dpr));
  }

  // from is the height of the bow on the cover, where the envelope blooms.
  function draw(t,now,from){
    const quiet=still.matches, set=(name,value)=>veil.style.setProperty(name,value);
    const bloom=soft(t/.19), open=soft((t-.61)/.33), loosen=soft((t-.14)/.42);
    const tallNow=innerHeight, knot=from+(tallNow*KNOT_AT-from)*soft(t/.2);
    const reach=bloom*Math.hypot(W/2,Math.max(knot,tallNow-knot))*1.04;
    veil.style.clipPath=quiet||bloom>=1?'none':`circle(${reach.toFixed(1)}px at 50% ${knot.toFixed(1)}px)`;
    set('--shown',quiet?soft(t/.12):1);
    set('--swing',quiet?0:open);
    set('--gone',quiet?open:soft((t-.88)/.06));
    set('--turn',quiet?'0deg':`${(t*118).toFixed(2)}deg`);
    set('--grow',quiet?1:.72+.28*soft((t-.03)/.24));
    set('--lit',soft((t-.08)/.2)*(.72+.28*loosen));
    set('--leak',loosen*(1-soft((t-.66)/.14)));
    set('--dawn',soft((t-.5)/.14)*(1-soft((t-.72)/.26)));

    const k=motes.width/W;
    ink.setTransform(k,0,0,motes.height/tallNow,0,0);
    ink.clearRect(0,0,W,tallNow);
    if(quiet)return;
    const put=(x,y,s,alpha)=>{if(alpha>.01){ink.globalAlpha=Math.min(1,alpha);ink.drawImage(spark,x-s/2,y-s/2,s,s)}};
    const s=now/1000, cx=W/2;
    // The rim of light that carries the envelope outwards from the knot.
    if(bloom<1){
      const fade=Math.min(1,bloom*8)*(1-bloom**3);
      ink.strokeStyle='#d19a45';
      for(const [w,a] of [[9,.16],[4,.35],[1.4,.9]]){ink.globalAlpha=a*fade;ink.lineWidth=w;ink.beginPath();ink.arc(cx,knot,Math.max(0,reach-w/2),0,TAU);ink.stroke()}
      for(let i=0;i<44;i++){
        const a=i*TAU/44+s*.5, q=reach-3-(i*.618%1)*26;
        put(cx+q*Math.cos(a),knot+q*Math.sin(a),8+i%5*5,fade*(.5+.5*Math.sin(s*11+i*2)));
      }
    }
    // Gold dust circles the chakra, then is blown aside by the doors.
    const here=soft((t-.1)/.2)*(1-soft((t-.72)/.2));
    for(const d of dust){
      const a=d.a+s*d.speed+loosen*1.2, q=radius*d.r*(1+.12*loosen);
      const blown=open*W*.62*(.5+d.r*.6);
      put(cx+q*Math.cos(a)+d.side*blown,tallNow*KNOT_AT+q*Math.sin(a)-open*60*d.r,
        d.size*(1+.5*open),here*(.3+.7*Math.sin(s*d.beat+d.a)**2));
    }
    // Sparks climb the seam as the knot gives way.
    const seam=loosen*(1-soft((t-.64)/.12));
    for(let i=0;i<22&&seam>.02;i++){
      const u=(s*(.16+i%4*.05)+i*.618)%1, y=tallNow*(KNOT_AT+(i%2?1:-1)*u*.52);
      put(cx+Math.sin(i*5+s*3)*(3+9*u),y,7+i%4*4,seam*Math.sin(Math.PI*u));
    }
    ink.globalAlpha=1;
  }

  let wait;
  addEventListener('resize',()=>{
    clearTimeout(wait);
    wait=setTimeout(()=>{if(!document.querySelector('#invite.opening'))fit()},350);
  });
  Promise.all([document.fonts.load('60px Script','P'),document.fonts.load('italic 40px SerifInvite','&')])
    .catch(()=>{}).then(()=>setTimeout(fit,60));
  return {fit,draw};
})();
