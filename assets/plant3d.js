// CBworks: a clickable 3D furnace black plant. Each unit is a menu item.
import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {buildReactor,buildDryer} from './models.js';

// unit areas: centre, focus distance, hit box [x0,x1,y0,y1,z0,z1], label height
export const AREAS={
  feedstock:{c:[-50,3,-1],d:34,box:[-58,-42,0,8,-12,7],ly:8.5},
  reactor:{c:[-30,3,0],d:30,box:[-39,-21,0,7,-3.5,3.5],ly:7},
  heat:{c:[-15,5,0],d:26,box:[-19,-11.5,0,11,-2.5,2],ly:11},
  filter:{c:[-5.5,6,0],d:26,box:[-11,-1,0,10.5,-3,3.5],ly:11},
  tailgas:{c:[-7,11,-11],d:64,dir:[.3,.3,-1],box:[-15,-1,0,27,-15,-6],ly:27},
  pelletizer:{c:[6,3,0],d:19,box:[3,10.5,0,7,-2,2],ly:7},
  dryer:{c:[22,3,0],d:28,box:[14,30,0,7,-3,3],ly:6.5},
  storage:{c:[48,6,0],d:36,box:[37.5,59,0,13,-3,6],ly:13.5}
};

export function mountPlant(el,opts={}){
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const coarse=matchMedia('(pointer: coarse)').matches;
  let r;try{r=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'})}catch(e){return null}
  r.setPixelRatio(Math.min(devicePixelRatio,1.75));
  r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=1.05;r.outputColorSpace=THREE.SRGBColorSpace;
  r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFSoftShadowMap;
  r.domElement.setAttribute('aria-hidden','true');
  el.appendChild(r.domElement);
  const scene=new THREE.Scene(),bg=new THREE.Color('#000000');scene.background=null;r.setClearColor(0x000000,0);scene.fog=new THREE.Fog(bg,90,230);
  const pm=new THREE.PMREMGenerator(r);scene.environment=pm.fromScene(new RoomEnvironment(),.04).texture;scene.environmentIntensity=.55;
  const cam=new THREE.PerspectiveCamera(34,1,.5,700);

  // light
  scene.add(new THREE.HemisphereLight('#e8e2dc','#0a0806',.55));
  const sun=new THREE.DirectionalLight('#ffe9d6',2.2);sun.position.set(30,60,40);sun.castShadow=true;
  sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-75,right:75,top:40,bottom:-40,near:10,far:160});sun.shadow.bias=-.0004;sun.shadow.normalBias=.04;
  scene.add(sun);
  const rim=new THREE.DirectionalLight('#ff8a45',1.1);rim.position.set(-40,25,-50);scene.add(rim);

  // ground
  const ground=new THREE.Mesh(new THREE.PlaneGeometry(600,600),new THREE.MeshStandardMaterial({color:'#0b0a09',roughness:1,metalness:0}));
  ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);
  const grid=new THREE.GridHelper(400,100,'#2a1a10','#15100c');grid.position.y=.01;scene.add(grid);

  // materials for the simpler units
  const M=(c,m,ro)=>new THREE.MeshStandardMaterial({color:c,metalness:m,roughness:ro});
  const shell=M('#b9c0c8',.55,.4),dark=M('#7b838d',.6,.4),paint=M('#d9dcdf',.15,.6),steel=M('#4a5058',.6,.45),conc=M('#2a2826',0,.95),rust=M('#9a5a3a',.2,.7),blue=M('#2e4a7d',.35,.45);
  const g=new THREE.Group();scene.add(g);
  const H=Math.PI/2;
  const add=(geo,mat,x,y,z,rx=0,ry=0,rz=0)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.rotation.set(rx,ry,rz);m.castShadow=m.receiveShadow=true;g.add(m);return m};
  const C=(a,b,h,s=40)=>new THREE.CylinderGeometry(a,b,h,s),B=(w,h,d)=>new THREE.BoxGeometry(w,h,d);

  // plinths
  [[-50,-2,18,20],[-30,0,20,8],[-15,0,10,7],[-6,0,11,8],[6,0,9,6],[22,0,18,8],[48,1,24,12],[-8,-11,14,9]].forEach(([x,z,w,d])=>add(B(w,.3,d),conc,x,.15,z));
  // feedstock tanks
  [[-54,0,4.2,6.5],[-46,1,3.4,5.5],[-50,-8,3,4.8]].forEach(([x,z,rr,h])=>{add(C(rr,rr,h,56),paint,x,h/2+.3,z);add(new THREE.ConeGeometry(rr*1.02,.9,56),paint,x,h+.75,z);for(let k=1;k<4;k++)add(C(rr+.05,rr+.05,.08,56),dark,x,.3+k*h/4,z)});
  add(C(.25,.25,10),steel,-41,1.2,2,0,0,H);
  // reactor and dryer from the Field Guide models
  const reactor=buildReactor(THREE);reactor.setCut(false);reactor.group.position.set(-30,0,0);g.add(reactor.group);
  const dryer=buildDryer(THREE);dryer.setCut(false);dryer.group.position.set(22,0,0);g.add(dryer.group);
  [reactor.group,dryer.group].forEach(o=>o.traverse(m=>{if(m.isMesh){m.castShadow=m.receiveShadow=true}}));
  // quench tower and air preheater
  add(C(1.1,1.1,9,40),shell,-17,4.8,0);for(let k=0;k<6;k++)add(C(1.2,1.2,.14,40),dark,-17,1.3+k*1.5,0);
  add(C(1.3,1.3,10,40),shell,-13,5.3,-.5);for(let k=0;k<5;k++)add(C(1.42,1.42,.16,40),dark,-13,1.8+k*2,-.5);
  add(C(.6,.6,4),steel,-15,9.9,-.2,0,0,H);add(C(.5,.5,5),steel,-19.5,3.1,0,0,0,H);
  // bag filter house
  for(let i=0;i<4;i++){const x=-9.4+i*2.6;add(B(2.5,4.6,4),shell,x,7.6,0);add(new THREE.ConeGeometry(1.75,2.2,4),dark,x,4.2,0,Math.PI,Math.PI/4,0);add(B(.5,.5,.5),steel,x,2.85,0)}
  for(const x of [-10.6,-3.1])for(const z of [-1.9,1.9])add(B(.25,5,.25),steel,x,2.8,z);
  add(B(10.6,.2,4.6),dark,-5.5,10,0);add(C(.35,.35,11),steel,-5.5,2.4,2.6,0,0,H);
  // tail gas boiler and stack
  add(B(7,6,5),paint,-11,3.3,-11);add(B(7.2,.3,5.2),dark,-11,6.4,-11);add(C(.5,.5,7),steel,-7,9,-6.5,H*.75,0,0);
  add(C(.9,1.25,26,40),shell,-3.5,13.3,-11);for(let k=0;k<6;k++)add(C(1.08,1.08,.2,40),rust,-3.5,3.3+k*4,-11);
  // pelletizer
  add(C(.9,.9,5,40),blue,6,2.5,0,0,0,H);add(B(1.2,1,1),blue,9.2,2.5,0);for(const x of [4.2,7.8])add(B(.3,1.6,1.6),steel,x,1.1,0);
  add(C(1.1,.6,2.4,32),shell,6,5.7,0);add(C(.3,.3,2),steel,6,3.9,0);
  // silos and packing
  for(let i=0;i<4;i++){const x=40+i*3.6;add(C(1.5,1.5,9,56),paint,x,7.3,-1);add(new THREE.ConeGeometry(1.5,2,56),dark,x,1.8,-1,Math.PI,0,0);add(new THREE.ConeGeometry(1.55,.8,56),paint,x,12.2,-1);for(const dx of [-1.1,1.1])for(const dz of [-1.1,1.1])add(B(.18,2.6,.18),steel,x+dx,1.6,-1+dz)}
  add(B(14,.22,2),dark,45.4,12.9,-1);
  for(let i=0;i<3;i++)add(B(1.4,1.4,1.4),rust,40+i*2,1,4);add(B(6,2.8,4),paint,56,1.7,3);
  // conveyor from dryer to silos
  add(B(12,.3,.8),steel,34.5,8,-1,0,0,.62);
  // pipe rack
  for(let i=0;i<14;i++){const x=-50+i*8;add(B(.22,8,.22),steel,x,4,-5);add(B(.22,8,.22),steel,x,4,-3);add(B(.3,.22,2.4),steel,x,8,-4)}
  [[-4.6,.22],[-4,.3],[-3.4,.18]].forEach(([z,rr])=>add(C(rr,rr,106,20),dark,3,8.3+rr,z,0,0,H));

  // reactor glow
  const glowTex=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');const gr=x.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'rgba(255,170,90,1)');gr.addColorStop(.35,'rgba(255,120,50,.4)');gr.addColorStop(1,'rgba(255,90,30,0)');x.fillStyle=gr;x.fillRect(0,0,128,128);return new THREE.CanvasTexture(c)})();
  const embers=[[-35.4,3.1,1.4,5],[-31,3.1,1.2,3]].map(([x,y,z,s])=>{const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:.5}));sp.position.set(x,y,z);sp.scale.set(s,s*.7,1);scene.add(sp);return sp});

  // product and tail gas flow
  const P=(a)=>a.map(p=>new THREE.Vector3(...p));
  const paths=[
    {c:new THREE.CatmullRomCurve3(P([[-46,2,4],[-40,2,2],[-38,3.1,0],[-22,3.1,0],[-19.5,3.1,0],[-17,9.6,0],[-13,10.6,-.5],[-10,10.5,0],[-5.5,10.5,0],[-5.5,3.5,2.6],[0,2.4,2.6],[6,6.5,0],[6,2.5,0],[14,3,0],[29,3,0],[34,8,-1],[40,13.2,-1],[51,13.2,-1]]),false,'catmullrom',.1),n:420,col:'#ff8a3d',sp:.045,size:3},
    {c:new THREE.CatmullRomCurve3(P([[-5.5,10.4,-1],[-7,9.5,-6.5],[-11,6.8,-11],[-6,4,-11],[-3.5,3,-11],[-3.5,27,-11]]),false,'catmullrom',.1),n:140,col:'#9fb6c8',sp:.06,size:2.6}
  ];
  const flows=paths.map(f=>{const pos=new Float32Array(f.n*3),t=Array.from({length:f.n},()=>Math.random()),j=Array.from({length:f.n},()=>[(Math.random()-.5)*.5,(Math.random()-.5)*.5]);
    const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));
    const pts=new THREE.Points(geo,new THREE.PointsMaterial({color:f.col,size:f.size,sizeAttenuation:false,transparent:true,opacity:.85,blending:THREE.AdditiveBlending,depthWrite:false}));pts.renderOrder=5;scene.add(pts);
    const v=new THREE.Vector3();const upd=dt=>{for(let i=0;i<f.n;i++){t[i]=(t[i]+dt*f.sp)%1;f.c.getPointAt(t[i],v);pos[i*3]=v.x+j[i][0];pos[i*3+1]=v.y+j[i][1];pos[i*3+2]=v.z+j[i][0]}geo.attributes.position.needsUpdate=true};upd(0);return upd});

  // hit boxes and highlight plinths
  const hits=[],marks={};
  const hitMat=new THREE.MeshBasicMaterial({visible:false});
  for(const [id,a] of Object.entries(AREAS)){const [x0,x1,y0,y1,z0,z1]=a.box;
    const h=new THREE.Mesh(B(x1-x0,y1-y0,z1-z0),hitMat);h.position.set((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);h.userData.id=id;scene.add(h);hits.push(h);
    const w=x1-x0+1.6,d=z1-z0+1.6,grp=new THREE.Group();grp.position.set((x0+x1)/2,.34,(z0+z1)/2);
    const fill=new THREE.Mesh(new THREE.PlaneGeometry(w,d),new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.0,depthWrite:false}));fill.rotation.x=-H;grp.add(fill);
    const edge=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.PlaneGeometry(w,d)),new THREE.LineBasicMaterial({color:'#ffb27f',transparent:true,opacity:0}));edge.rotation.x=-H;grp.add(edge);
    scene.add(grp);marks[id]={fill,edge,v:0,target:0}}

  // label
  const label=document.createElement('div');label.className='p-label';label.hidden=true;el.appendChild(label);

  // camera and controls
  const controls=new OrbitControls(cam,r.domElement);
  Object.assign(controls,{enableDamping:true,dampingFactor:.08,enablePan:false,enableZoom:false,rotateSpeed:.55,minPolarAngle:.35,maxPolarAngle:1.32});
  if(coarse){controls.rotateSpeed=.8;controls.touches={ONE:THREE.TOUCH.ROTATE,TWO:THREE.TOUCH.DOLLY_PAN}}
  const DIR=new THREE.Vector3(.32,.5,1).normalize();
  function overviewDist(){const a=cam.aspect,hf=2*Math.atan(Math.tan(THREE.MathUtils.degToRad(cam.fov/2))*a);return Math.max(70,(64/Math.tan(hf/2))*(opts.fill||1))}
  const view={p:new THREE.Vector3(),t:new THREE.Vector3()};
  function overviewPose(){if(cam.aspect<1.1){const t=new THREE.Vector3(-1,3,-2),d=new THREE.Vector3(-.78,.55,.62).normalize();return{t,p:t.clone().addScaledVector(d,cam.aspect<.8?122:100)}}
    const t=new THREE.Vector3(opts.shiftX||2,opts.ty??4,-2);return{t,p:t.clone().addScaledVector(DIR,overviewDist())}}
  function unitPose(id){const a=AREAS[id],t=new THREE.Vector3(...a.c);const dir=new THREE.Vector3(...(a.dir||[.45,.42,1])).normalize();const k=cam.aspect<1?1.55:1;return{t,p:t.clone().addScaledVector(dir,a.d*k)}}
  let tween=null,selected=null,hover=null;
  function fly(pose,instant){if(instant||reduce){cam.position.copy(pose.p);controls.target.copy(pose.t);controls.update();tween=null;return}
    tween={p0:cam.position.clone(),t0:controls.target.clone(),p1:pose.p,t1:pose.t,k:0}}
  let offT=0,offC=0;function applyOff(){const w=el.clientWidth,h=el.clientHeight;if(Math.abs(offC)<.5)cam.clearViewOffset();else cam.setViewOffset(w,h,offC,0,w,h)}
  function size(){const w=el.clientWidth,h=el.clientHeight;r.setSize(w,h,false);cam.aspect=w/h;applyOff();cam.updateProjectionMatrix();if(!selected&&!tween)fly(opts.view?{p:new THREE.Vector3(...opts.view.p),t:new THREE.Vector3(...opts.view.t)}:overviewPose(),true)}
  new ResizeObserver(size).observe(el);size();

  // picking
  const ray=new THREE.Raycaster(),ndc=new THREE.Vector2();
  function pick(e){const b=r.domElement.getBoundingClientRect();ndc.set((e.clientX-b.left)/b.width*2-1,-(e.clientY-b.top)/b.height*2+1);ray.setFromCamera(ndc,cam);const h=ray.intersectObjects(hits)[0];return h?h.object.userData.id:null}
  function setHover(id){if(id===hover)return;hover=id;r.domElement.style.cursor=id?'pointer':'grab';opts.onHover&&opts.onHover(id)}
  r.domElement.addEventListener('pointermove',e=>{if(e.pointerType==='mouse')setHover(pick(e))});
  r.domElement.addEventListener('pointerleave',()=>setHover(null));
  let down=null;r.domElement.addEventListener('pointerdown',e=>{down=[e.clientX,e.clientY,performance.now()]});
  r.domElement.addEventListener('pointercancel',()=>{down=null});
  r.domElement.addEventListener('pointerup',e=>{if(!down)return;const moved=Math.hypot(e.clientX-down[0],e.clientY-down[1]),held=performance.now()-down[2];down=null;
    if(moved>(e.pointerType==='mouse'?8:14)||held>600)return;
    const id=pick(e)||(e.pointerType!=='mouse'?pickNear(e):null);
    if(id)opts.onPick&&opts.onPick(id);else opts.onEmpty&&opts.onEmpty()});
  r.domElement.addEventListener('dblclick',()=>opts.onEmpty&&opts.onEmpty(true));
  // fingers are less precise than a mouse: on touch, also accept the nearest unit label within 60px
  function pickNear(e){const b=r.domElement.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top;let best=null,bd=60;
    for(const [id,a] of Object.entries(AREAS)){v3.set(a.c[0],a.c[1],a.c[2]).project(cam);if(v3.z>1)continue;
      const px=(v3.x*.5+.5)*b.width,py=(-v3.y*.5+.5)*b.height,d=Math.hypot(px-x,py-y);if(d<bd){bd=d;best=id}}return best}

  const v3=new THREE.Vector3();
  function placeLabel(){const id=hover||selected;if(!id||!opts.names){label.hidden=true;return}
    const a=AREAS[id];v3.set(a.c[0],a.ly+1,a.c[2]).project(cam);
    if(v3.z>1){label.hidden=true;return}
    label.textContent=opts.names[id];label.hidden=false;label.classList.toggle('sel',id===selected);
    label.style.transform=`translate(${(v3.x*.5+.5)*el.clientWidth}px,${(-v3.y*.5+.5)*el.clientHeight}px) translate(-50%,-100%)`}

  let vis=true;new IntersectionObserver(es=>{vis=es[0].isIntersecting}).observe(el);
  const clock=new THREE.Clock();
  const ease=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
  function frame(){requestAnimationFrame(frame);const dt=Math.min(clock.getDelta(),.05);if(!vis||document.hidden)return;
    if(tween){tween.k=Math.min(1,tween.k+dt/1.15);const k=ease(tween.k);cam.position.lerpVectors(tween.p0,tween.p1,k);controls.target.lerpVectors(tween.t0,tween.t1,k);if(tween.k>=1)tween=null}
    if(offC!==offT){offC=reduce?offT:offC+(offT-offC)*Math.min(1,dt*4);if(Math.abs(offT-offC)<.5)offC=offT;applyOff()}
    controls.update();
    for(const [id,m] of Object.entries(marks)){m.target=id===selected?1:id===hover?.55:0;m.v+=(m.target-m.v)*Math.min(1,dt*8);m.fill.material.opacity=m.v*.16;m.edge.material.opacity=m.v*.95}
    if(!reduce){flows.forEach(u=>u(dt));dryer.update(dt,true);const tt=clock.elapsedTime;embers.forEach((e,i)=>e.material.opacity=.45+.12*Math.sin(tt*3+i*2))}
    placeLabel();r.render(scene,cam)}
  frame();
  return{
    focus(id){selected=id;fly(unitPose(id))},
    overview(){selected=null;fly(overviewPose())},
    hover:setHover,
    offset(px){offT=px}
  };
}
