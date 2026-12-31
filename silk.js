// The ribbon on the cover is real geometry: two lengths of satin, each running
// from the edge of the page into the knot, round a loop and out as a tail.
// Untying feeds the loops back through the knot, so nothing stretches or jumps.
const silkBox=byId('satin'), silkCanvas=silkBox.querySelector('canvas');
const silk=(()=>{
  const ACROSS=8, STRIDE=13;
  const PATHS=[[96,'strand'],[96,'strand'],[46,'loop'],[46,'loop'],[16,'knot']];
  const data=new Float32Array(PATHS.reduce((n,[steps])=>n+(steps+1)*(ACROSS+1),0)*STRIDE);
  const index=[], ranges=[];
  let first=0;
  for(const [steps] of PATHS){
    const from=index.length;
    for(let i=0;i<steps;i++)for(let j=0;j<ACROSS;j++){
      const a=first+i*(ACROSS+1)+j, b=a+ACROSS+1;
      index.push(a,b,a+1,a+1,b,b+1);
    }
    ranges.push([from,index.length-from]);
    first+=(steps+1)*(ACROSS+1);
  }
  const mix=(a,b,t)=>a+(b-a)*t;
  const clip=x=>x<0?0:x>1?1:x;
  const soft=x=>{const v=clip(x);return v*v*v*(v*(v*6-15)+10)};
  const unit=v=>{const l=Math.hypot(...v)||1;return [v[0]/l,v[1]/l,v[2]/l]};
  const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  let cursor=0;
  // One row of vertices across the width of the ribbon.
  function row(p,tangent,wide,half,cup,gather,end,shade){
    const t=unit(tangent), n=unit(cross(t,wide)), w=unit(cross(n,t));
    for(let j=0;j<=ACROSS;j++){
      const v=j/ACROSS*2-1, bulge=cup*(1-v*v);
      const m=unit([n[0]+w[0]*2*cup*v/half,n[1]+w[1]*2*cup*v/half,n[2]+w[2]*2*cup*v/half]);
      data.set([p[0]+w[0]*half*v+n[0]*bulge,p[1]+w[1]*half*v+n[1]*bulge,p[2]+w[2]*half*v+n[2]*bulge,
        ...m,...t,v,end,gather,shade],cursor);
      cursor+=STRIDE;
    }
  }
  function ribbon(steps,at){
    const pts=Array.from({length:steps+1},(_,i)=>at(i/steps));
    pts.forEach((q,i)=>{
      const a=pts[Math.max(0,i-1)].p, b=pts[Math.min(steps,i+1)].p;
      row(q.p,[b[0]-a[0],b[1]-a[1],b[2]-a[2]],q.w,q.half,q.cup,q.gather,q.end,q.shade);
    });
  }
  // t runs from the tied bow (0) to an empty page (1); time keeps it alive.
  function build(t,time,reach){
    cursor=0;
    const pulls=[0,1].map(i=>soft((t-.09-i*.045)/.37));
    const loose=soft((t-.36)/.16);
    for(let i=0;i<2;i++){
      const side=i?1:-1, pull=pulls[i];
      const swing=soft((t-.41-i*.03)/.3), slip=clip((t-.45-i*.03)/.35)**2.1*(reach+420);
      const length=(i?116:104)+215*pull, far=reach+30;
      const heading=mix(mix(i?-1.98:-2.09,-1.86,pull),-.32,swing);
      const bend=6+90*swing, flow=.1+.5*pull*(1-.4*swing);
      const span=far+Math.max(0,length-slip), start=-far-Math.max(0,slip-length);
      // Integrate the direction of travel, so the length of silk never changes.
      const STEP=6, trail=[[0,0]], lead=[[0,0]];
      for(let a=0;a<length;a+=STEP){
        const k=clip(a/60), h=heading*soft((a+bend)/(2*bend)+(1-swing)*.5)
          +k*flow*Math.sin(a/38-time*2.1+i*1.7)*(1-.2*k)+k*.05*Math.sin(time*1.3+i*2);
        const [x,y]=trail[trail.length-1];
        trail.push([x+Math.cos(h)*STEP,y+Math.sin(h)*STEP]);
      }
      for(let a=0;a>start-far-STEP;a-=STEP){
        const h=heading*soft((a+bend)/(2*bend))*swing+.16*swing*Math.sin(a/46-time*2.1+i);
        const [x,y]=lead[lead.length-1];
        lead.push([x-Math.cos(h)*STEP,y-Math.sin(h)*STEP]);
      }
      const point=a=>{
        const list=a<0?lead:trail, s=Math.min(Math.abs(a)/STEP,list.length-1.001), n=s|0, f=s-n;
        return [mix(list[n][0],list[n+1][0],f),mix(list[n][1],list[n+1][1],f)];
      };
      ribbon(PATHS[i][0],u=>{
        const a=start+span*u, [x,y]=point(a), [x2,y2]=point(a+4);
        const pinch=Math.exp(-((a/(a<0?30:26))**2))*(1-loose);
        const along=Math.atan2(y2-y,x2-x), k=clip(a/40);
        const twist=.12+(a<0?clip(-a/60)*.5*swing*Math.sin(a/50-time*2):k*(.5+.25*pull)*Math.sin(a/33-time*1.7+i*2.4));
        const c=Math.cos(twist), s=Math.sin(twist);
        return {
          p:[side*-x,y,-12-36*i-(a<0?(76-36*i)*soft(-a/34):0)+k*7*Math.sin(a/30-time*1.7+i*2.2)],
          w:[side*Math.sin(along)*c,Math.cos(along)*c,s],
          half:mix(a<0?12.5:mix(13.5,16,clip(a/90)),6,pinch),cup:a<0?1.6:2.6,
          gather:pinch,end:length-slip-a,shade:1-.62*pinch
        };
      });
    }
    for(let i=0;i<2;i++){
      const side=i?1:-1, left=1-pulls[i], breathe=1+.018*Math.sin(time*1.25+i*1.4);
      const size=left*(i?101:97)*breathe, open=mix(.62,1,left)*mix(.2,1,clip(left*2.4));
      const lift=(i?.23:.27)-.5*(1-left)+.022*Math.sin(time*1.05+i*2);
      const c=Math.cos(lift), s=Math.sin(lift);
      ribbon(PATHS[2+i][0],u=>{
        const wave=Math.sin(Math.PI*u), full=wave**.62;
        const out=size*wave**.86, over=size*.36*Math.sin(2*Math.PI*u);
        const tilt=.78+.16*(u-.5);
        let x=-out, y=over*Math.cos(tilt)-out*out/size*.1*1.4*(size>1), z=over*Math.sin(tilt)*1.05+4;
        if(size<1){y=0}
        const px=x*c+y*s*1, py=-x*s+y*c;
        return {
          p:[-side*px*1,py,z],
          w:[side*.2*(u-.5),-Math.sin(tilt)*1,Math.cos(tilt)],
          half:mix(6.5,30*open,full)*mix(.25,1,clip(left*1.8)),cup:3.6*full*open,
          gather:1-full*.86,end:99,shade:mix(.32,1,clip(full*1.25-.12))
        };
      });
    }
    const calm=1-loose;
    ribbon(PATHS[4][0],u=>{
      const a=(u-.5)*2.75, waist=1+.2*Math.sin(a)**2;
      return {
        p:[0,-1+17.5*(1+.25*loose)*Math.sin(a),12+13*Math.cos(a)],w:[1,.07,0],
        half:12.5*waist*(1+.5*loose),cup:4.4,gather:.75,end:99,shade:mix(.45,1,Math.cos(a)**.7||0)
      };
    });
    return calm;
  }

  const vertex=`attribute vec3 p,n,t;attribute vec4 e;uniform vec4 view;uniform vec4 shift;
    varying vec3 N,T;varying vec4 E;
    void main(){N=n;T=t;E=e;vec2 q=(p.xy*view.z+shift.xy)/view.xy*2.;
    gl_Position=vec4(q.x,q.y+view.w,shift.w>0.?shift.z:-p.z/300.,1.);}`;
  const fragment=`precision highp float;varying vec3 N,T;varying vec4 E;uniform vec4 shift;uniform vec3 sun;uniform float veil;
    void main(){
      float v=E.x;
      if(E.y<15.*(1.-abs(v)))discard;
      if(shift.w>0.){gl_FragColor=vec4(.30,.09,.08,1.)*shift.w*veil;return;}
      vec3 n=normalize(N),t=normalize(T);
      float back=step(n.z,0.);
      n*=1.-2.*back;
      vec3 w=normalize(cross(n,t));
      float g=E.z;
      n=normalize(n+w*g*(.52*sin(v*7.6+.7)+.24*sin(v*16.+2.))+w*.05*sin(v*5.+E.y*.05));
      vec3 h=normalize(sun+vec3(0.,0.,1.));
      float d=dot(n,sun)*.5+.5;
      float th=dot(t,h);
      float silk=pow(max(0.,1.-th*th),22.)*smoothstep(.45,.95,d);
      float shine=pow(max(dot(n,h),0.),26.);
      vec3 c=mix(vec3(.20,.008,.055),vec3(.56,.045,.155),smoothstep(.12,.66,d));
      c=mix(c,vec3(.80,.19,.30),smoothstep(.62,.98,d));
      c+=vec3(1.,.60,.56)*(.17*silk+.36*shine);
      c*=mix(1.,.66,back);
      float rim=pow(1.-abs(n.z),3.);
      c+=vec3(.5,.12,.16)*rim*.28;
      float a=abs(v);
      float hem=smoothstep(.845,.875,a)*(1.-smoothstep(.915,.945,a));
      c=mix(c,mix(vec3(.46,.24,.10),vec3(1.,.86,.60),smoothstep(.35,.97,d)+.5*shine),hem*.82);
      c*=1.+.022*sin(v*150.);
      c*=mix(.24,1.,E.w);
      gl_FragColor=vec4(c,1.)*veil;
    }`;
  let gl=null, flat=null, program, at={};
  function prepare(){
    const make=(type,code)=>{
      const s=gl.createShader(type);
      gl.shaderSource(s,code);gl.compileShader(s);
      if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)&&!gl.isContextLost())throw Error(gl.getShaderInfoLog(s));
      gl.attachShader(program,s);
    };
    program=gl.createProgram();
    make(gl.VERTEX_SHADER,vertex);make(gl.FRAGMENT_SHADER,fragment);
    gl.linkProgram(program);gl.useProgram(program);
    for(const name of ['view','shift','sun','veil'])at[name]=gl.getUniformLocation(program,name);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(index),gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER,data.byteLength,gl.DYNAMIC_DRAW);
    [['p',3,0],['n',3,3],['t',3,6],['e',4,9]].forEach(([name,size,offset])=>{
      const place=gl.getAttribLocation(program,name);
      gl.enableVertexAttribArray(place);
      gl.vertexAttribPointer(place,size,gl.FLOAT,false,STRIDE*4,offset*4);
    });
    gl.enable(gl.DEPTH_TEST);gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  }
  try{
    gl=silkCanvas.getContext('webgl',{antialias:true,alpha:true,premultipliedAlpha:true});
    if(gl)prepare();
  }catch(error){console.error(error);gl=null}
  // A canvas that once held WebGL cannot switch, so the plain painter gets its own.
  let surface=silkCanvas;
  if(!gl){
    surface=document.createElement('canvas');
    silkCanvas.replaceWith(surface);
    flat=surface.getContext('2d');
  }
  surface.addEventListener('webglcontextlost',e=>e.preventDefault());
  surface.addEventListener('webglcontextrestored',()=>{prepare();draw(...last)});

  let width=0, height=0, dpr=1, last=[0,0,1];
  function fit(w,h){
    dpr=Math.min(2,devicePixelRatio||1);
    width=w;height=h;
    surface.width=Math.round(w*dpr);surface.height=Math.round(h*dpr);
    gl?.viewport(0,0,surface.width,surface.height);
  }
  // Without WebGL the same mesh is painted as flat panels, furthest first.
  function paintFlat(scale,calm,sun){
    flat.setTransform(dpr*scale,0,0,-dpr*scale,surface.width/2,surface.height*KNOT);
    flat.clearRect(-2e3,-2e3,4e3,4e3);
    const quads=[];
    ranges.forEach(([from,count],part)=>{
      if(part===4&&calm<.02)return;
      for(let k=from;k<from+count;k+=6){
        const [a,b,c,,,d]=index.slice(k,k+6).map(i=>i*STRIDE);
        if(data[a+10]<8)continue;
        const flip=data[a+5]<0?-1:1;
        const light=.5+.5*flip*(data[a+3]*sun[0]+data[a+4]*sun[1]+data[a+5]*sun[2]);
        quads.push({z:data[a+2]+data[d+2],p:[a,b,d,c],light:light*data[a+12],gold:Math.abs(data[a+9]+.12)>.86,alpha:part===4?calm:1});
      }
    });
    quads.sort((a,b)=>a.z-b.z);
    for(const q of quads){
      flat.globalAlpha=q.alpha;
      flat.fillStyle=flat.strokeStyle=q.gold?`hsl(36 60% ${35+45*q.light}%)`:`hsl(345 72% ${8+q.light*q.light*46}%)`;
      flat.lineWidth=.6;
      flat.beginPath();
      q.p.forEach((i,n)=>flat[n?'lineTo':'moveTo'](data[i],data[i+1]));
      flat.closePath();flat.fill();flat.stroke();
    }
  }
  const KNOT=.4;
  function draw(t,time,scale){
    last=[t,time,scale];
    if(!width)return;
    const calm=build(t,time,width/2/scale);
    const angle=Math.sin(time*.55)*.42;
    const sun=unit([-.34+angle,.62,.74]);
    const knotFade=clip(1-(t-.4)/.1);
    if(!gl){paintFlat(scale,knotFade,sun);return}
    gl.bufferSubData(gl.ARRAY_BUFFER,0,data);
    gl.clearColor(0,0,0,0);
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.uniform4f(at.view,width,height,scale,1-2*KNOT);
    gl.uniform3f(at.sun,...sun);
    gl.uniform1f(at.veil,1);
    const show=(from,to)=>gl.drawElements(gl.TRIANGLES,ranges[to][0]+ranges[to][1]-ranges[from][0],gl.UNSIGNED_SHORT,ranges[from][0]*2);
    for(let k=0;k<7;k++){
      gl.uniform4f(at.shift,Math.cos(k*2.4)*k*.75,-3-k*.9+Math.sin(k*2.4)*k*.5,.9-k*.02,.042);
      show(0,3);
    }
    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.uniform4f(at.shift,0,0,0,0);
    show(0,3);
    if(knotFade>0){gl.uniform1f(at.veil,knotFade);show(4,4)}
  }
  return {fit,draw,KNOT};
})();
