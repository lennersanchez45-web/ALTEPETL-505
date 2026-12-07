// Lanchas conducibles del Puerto Salvador Allende: subir desde el muelle, navegar por el lago y bajar.
function installBoats53(){
 if(stage42.boats53)return;
 const st=stage42.boats53={boat:null,speed:0,near:null};
 const PANGA=['#e1b02e','#2a7a5a','#b6382c','#244f94','#2a7a5a','#e1b02e','#b6382c'],TL=[7.5,11.8,5.1],TW=[2.3,3.7,1.65];
 const specOf=r=>{const n=/(\d+)$/.exec(r.name)?+/(\d+)$/.exec(r.name)[1]:0;if(/^Panga/.test(r.name))return {kind:'panga',key:'p'+n,L:5.2,W:1.7,H:.3,D:.46,floor:-.07,top:PANGA[n%7],bottom:'#5a2a22',thwarts:[[.3,.3],[.58,.3]],cabin:false};
  return {kind:'turística',key:'t'+n,L:TL[n]||7.5,W:TW[n]||2.3,H:.55,D:.55,floor:.12,top:n%2?'#ecebe6':'#21458f',bottom:'#6a2823',roof:n%2?'#21458f':'#e7e7e2',trim:'#f1efe8',thwarts:n===1?[[.18,.32],[.4,.32]]:[[.22,.32],[.4,.32],[.58,.32]],cabin:n===1};};
 const list=()=>{const out=[];for(const f of lakeshore.floating)if(!f.buoy&&f.root&&/^Panga/.test(f.root.name))out.push({root:f.root,bow:1,kind:'panga',rate:1});for(const r of waterfront23.boats)out.push({root:r,bow:1,kind:'turística',rate:.9});return out;};
 const waterOk=(x,z)=>z<(x>96&&x<360?-299:-292.5)&&z>-560&&x>-640&&x<560&&!(Math.abs(x+222)<3.6&&z>-312.5);

 // Detalles nuevos del embarcadero (sin tocar lo existente): faroles, cajas, barriles y cabos.
 {const wood=pbr('Madera de cajas del muelle53','#8a6a43',.9),lid=pbr('Tapa de cajas53','#a98a5c',.88),steel=pbr('Acero de farol53','#2c3238',.6,.5),blue=pbr('Barril azul53','#2f5f86',.7),rust=pbr('Barril oxidado53','#9a4a2c',.85),band=pbr('Aro de barril53','#1c1f22',.7,.4),rope=pbr('Cabo de fibra53','#c9b88a',.95);
  const lamp=new B.StandardMaterial('Luz de farol53',scene);lamp.emissiveColor=new B.Color3(1,.82,.5);lamp.diffuseColor=new B.Color3(1,.9,.7);
  const root=makeDetailGroup('Detalles del embarcadero53',({box,cylinder,add})=>{
   for(const x of [-224.05,-219.95]){cylinder('Poste de farol53',x,1.75,-289,.045,2.9,steel);box('Brazo de farol53',x+(x<-222?.14:-.14),3.15,-289,.34,.05,.07,steel);box('Pantalla de farol53',x+(x<-222?.3:-.3),3.08,-289,.2,.1,.2,steel);box('Luz de farol53',x+(x<-222?.3:-.3),2.99,-289,.15,.04,.15,lamp);}
   for(const [x,z,y] of [[-223.55,-281.2,.54],[-223.55,-282.1,.54],[-223.5,-281.65,.95]]){box('Caja de pescado53',x,y,z,.62,.4,.52,wood);box('Tapa de caja53',x,y+.215,z,.66,.04,.56,lid);}
   for(const [x,z,m] of [[-220.55,-282,blue],[-220.5,-283.2,rust],[-220.6,-280.8,rust]]){cylinder('Barril53',x,.66,z,.26,.7,m);for(const dy of [-.2,.2])cylinder('Aro de barril53',x,.66+dy,z,.275,.035,band);}
   for(const [x,z] of [[-223.2,-291.2],[-220.9,-285]]){for(let k=0;k<3;k++){const c=B.MeshBuilder.CreateTorus('Rollo de cabo53',{diameter:.5-k*.07,thickness:.07,tessellation:18},scene);c.position.set(x,.35+k*.06,z);add(c,rope);}}
  });registerDetail31(root,-222,-288,200);
  addWorldBox(-223.55,-281.65,.7,1.1);for(const z of [-282,-283.2,-280.8])addWorldBox(-220.55,z,.55,.55);for(const x of [-224.05,-219.95])addWorldBox(x,-289,.14,.14);}
 // ---- Estela, espuma y rocío ----
 const discTex=(()=>{const t=new B.DynamicTexture('Disco de espuma53',{width:128,height:128},scene,false),c=t.getContext(),g=c.createRadialGradient(64,64,0,64,64,62);g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(.45,'rgba(255,255,255,.55)');g.addColorStop(1,'rgba(255,255,255,0)');c.clearRect(0,0,128,128);c.fillStyle=g;c.fillRect(0,0,128,128);t.update();t.hasAlpha=true;return t;})();
 const foamMat=new B.StandardMaterial('Espuma de estela53',scene);foamMat.disableLighting=true;foamMat.emissiveColor=new B.Color3(.92,.97,1);foamMat.diffuseColor=B.Color3.Black();foamMat.opacityTexture=discTex;foamMat.backFaceCulling=false;foamMat.disableDepthWrite=true;foamMat.zOffset=-3;
 const puffs=[];for(let i=0;i<46;i++){const m=B.MeshBuilder.CreateGround('Espuma de estela53',{width:1,height:1},scene);m.material=foamMat;m.isPickable=false;m.position.y=-.165;m.visibility=0;m.setEnabled(false);puffs.push({m,age:9,x:0,z:0,vx:0,vz:0,size:1});}
 const spray=new B.ParticleSystem('Rocío de proa53',70,scene);spray.particleTexture=discTex;spray.emitter=new B.Vector3(0,-5,0);spray.minEmitBox=new B.Vector3(-.25,0,-.1);spray.maxEmitBox=new B.Vector3(.25,0,.1);
 spray.color1=new B.Color4(1,1,1,.75);spray.color2=new B.Color4(.85,.95,1,.6);spray.colorDead=new B.Color4(1,1,1,0);spray.minSize=.07;spray.maxSize=.2;spray.minLifeTime=.35;spray.maxLifeTime=.75;spray.emitRate=0;spray.blendMode=B.ParticleSystem.BLENDMODE_STANDARD;spray.gravity=new B.Vector3(0,-9,0);spray.direction1=new B.Vector3(-1.2,2.2,-1.2);spray.direction2=new B.Vector3(1.2,3.2,1.2);spray.minEmitPower=.8;spray.maxEmitPower=1.8;spray.updateSpeed=.02;spray.isLocal=false;spray.start();
 let puffClock=0;
 const wake=(r,fx,fz,speed,dt,half)=>{
  const sp=Math.abs(speed);puffClock-=dt;
  if(sp>1.2&&puffClock<=0){puffClock=Math.max(.045,.5/(sp+2));for(const side of [-1,1]){const q=puffs.reduce((a,c)=>c.age>a.age?c:a);q.age=0;const lx=-fz*side*.5,lz=fx*side*.5;q.x=r.position.x-fx*half+lx;q.z=r.position.z-fz*half+lz;q.vx=lx*sp*.25-fx*sp*.12;q.vz=lz*sp*.25-fz*sp*.12;q.size=.7+Math.min(1,sp/10)*.8;q.m.setEnabled(true);}}
  for(const q of puffs){if(q.age>=2.6)continue;q.age+=dt;const k=q.age/2.6;q.x+=q.vx*dt;q.z+=q.vz*dt;q.m.position.x=q.x;q.m.position.z=q.z;q.m.scaling.setAll(q.size*(1+k*3.4));q.m.visibility=Math.max(0,.62*(1-k)*(1-k));if(q.age>=2.6){q.m.setEnabled(false);q.m.visibility=0;}}
  spray.emitRate=sp>3?Math.min(90,sp*7):0;spray.emitter.set(r.position.x+fx*half*.92,r.position.y+.15,r.position.z+fz*half*.92);
 };

 // ---- Cascos nuevos: se reconstruyen todas las embarcaciones con casco real ----
 const dress=b=>{const root=b.root;if(root.__boat53)return root.__boat53;if(b.kind!=='panga')root.rotation.y+=Math.PI;
  const pos0=root.position.clone(),rot0=root.rotation.clone();root.position.set(0,0,0);root.rotation.set(0,0,0);root.computeWorldMatrix(true);
  const sp=specOf(root),info=buildBoat53(root,sp);mergeDetail23(root);root.position.copyFrom(pos0);root.rotation.copyFrom(rot0);
  return root.__boat53={spec:sp,info,helm:{x:0,z:sp.L*(sp.kind==='panga'?-.2:-.28),deck:info.floorTop-.34}};};
 const helm=b=>dress(b).helm;
 for(const b of list())dress(b);
 const btn=document.createElement('button');btn.id='boat53';btn.type='button';
 btn.style.cssText='position:fixed;left:10px;top:calc(env(safe-area-inset-top,0px) + 205px);z-index:30;display:none;padding:9px 13px;border-radius:18px;border:1px solid rgba(255,255,255,.25);background:rgba(18,24,30,.78);color:#fff;font:600 14px system-ui,sans-serif;backdrop-filter:blur(6px);touch-action:manipulation';
 document.body.appendChild(btn);
 const nearest=()=>{const p=player.root.position;let best=null,bd=11;for(const b of list()){const d=Math.hypot(b.root.position.x-p.x,b.root.position.z-p.z);if(d<bd){bd=d;best=b;}}return best;};
 const exit=()=>{const b=st.boat;if(!b)return;const {x,z}=b.root.position;const spots=[[-222,-306.2],[clamp(x,-690,-272),-283.5],[clamp(x,118,340),-283.5]];let best=spots[0],bd=1e9;for(const s of spots){const d=Math.hypot(s[0]-x,s[1]-z);if(d<bd){bd=d;best=s;}}
  // Cerca del bote se baja al agua (a nadar); lejos de él se regresa a tierra.
  if(bd>40&&x>-690&&x<-190&&z>-355){const fx=Math.sin(b.root.rotation.y)*b.bow,fz=Math.cos(b.root.rotation.y)*b.bow;best=[x-fz*2.2,z+fx*2.2];}
  player.root.position.set(best[0],groundAt(best[0],best[1]),best[1]);player.moveX=player.moveZ=0;b.root.rotation.z=b.root.rotation.x=0;if(st.zoom0)cameraRig.zoomTarget=st.zoom0;st.boat=null;st.speed=0;renderRestore=renderPrevious=null;frameClock.reset();};
 const board=b=>{dress(b);st.zoom0=cameraRig.zoomTarget;cameraRig.zoomTarget=clamp(Math.max(cameraRig.zoomTarget,b.kind==='panga'?1.3:1.55),.55,1.9);st.boat=b;st.speed=0;st.vx=st.vz=0;st.heading=b.root.rotation.y;st.roll=0;st.pitch=0;};
 btn.addEventListener('click',()=>{if(st.boat)exit();else{const b=nearest();if(b)board(b);}});
 const baseTick=tick;
 tick=function(dt){
  const b=st.boat;if(!b||!playing||driving||homeMode)return baseTick(dt);
  const ix=clamp(stick.x+(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0),-1,1),iz=clamp((keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0)+buttons.accelerate-(buttons.reverse||0),-1,1),hand=buttons.brake?1:0,boost=buttons.run32||keys.ShiftLeft||keys.ShiftRight?1.25:1;
  const saved={sx:stick.x,sy:stick.y,a:buttons.accelerate,r:buttons.reverse,h:buttons.brake,k:['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowLeft','ArrowDown','ArrowRight','Space'].map(n=>[n,keys[n]])};
  stick.x=stick.y=0;buttons.accelerate=0;buttons.reverse=0;buttons.brake=0;for(const [n] of saved.k)keys[n]=false;
  try{baseTick(dt);}finally{stick.x=saved.sx;stick.y=saved.sy;buttons.accelerate=saved.a;buttons.reverse=saved.r;buttons.brake=saved.h;for(const [n,v] of saved.k)keys[n]=v;}
  const r=b.root,max=(b.kind==='panga'?14:10.5)*boost,half=b.kind==='panga'?2.6:3.4;
  // Velocidad con inercia: el casco gira antes que la velocidad (deriva lateral suave).
  let fx=Math.sin(st.heading)*b.bow,fz=Math.cos(st.heading)*b.bow;
  let fwd=st.vx*fx+st.vz*fz;const target=iz*(iz<0?max*.4:max);
  const braking=iz<0&&fwd>.4;fwd+=(target-fwd)*(1-Math.exp(-dt*(braking?2.6:Math.abs(target)>Math.abs(fwd)?1.5:.8)));if(hand)fwd*=Math.exp(-dt*2.2);
  const yawRate=ix*(.3+Math.min(1,Math.abs(fwd)/6)*.95)*(fwd<-.2?-1:1);st.heading+=yawRate*dt;
  fx=Math.sin(st.heading)*b.bow;fz=Math.cos(st.heading)*b.bow;
  const lat=-st.vx*fz+st.vz*fx,lat2=lat*Math.exp(-dt*(hand?.5:1.7));
  st.vx=fx*fwd-fz*lat2;st.vz=fz*fwd+fx*lat2;st.speed=fwd;
  const nx=r.position.x+st.vx*dt,nz=r.position.z+st.vz*dt;
  if(waterOk(nx,nz)||(!waterOk(r.position.x,r.position.z)&&nz<r.position.z&&Math.abs(nx+222)>3.6)){r.position.x=nx;r.position.z=nz;}else{st.vx*=-.3;st.vz*=-.3;st.speed*=-.3;}
  // Alabeo en curvas y proa levantada con la velocidad.
  const wave=Math.sin(time*1.3+r.position.x*.05)*.012;st.roll+=(-yawRate*Math.min(1,Math.abs(fwd)/8)*.2-st.roll)*(1-Math.exp(-dt*3));st.pitch+=(Math.min(1,Math.abs(fwd)/max)*.05-st.pitch)*(1-Math.exp(-dt*2));
  r.rotation.y=st.heading;r.rotation.z=st.roll+wave;r.rotation.x=-b.bow*st.pitch;
  const m=r.metadata;if(m){if('x31' in m){m.x31=r.position.x;m.z31=r.position.z;}if(m.center){m.center.x=r.position.x;m.center.z=r.position.z;}}
  // Piloto de pie junto al motor, mirando hacia la proa.
  const h=helm(b),c=Math.cos(st.heading),s=Math.sin(st.heading),pp=player.root.position;
  pp.x=r.position.x+h.x*c+h.z*s;pp.z=r.position.z-h.x*s+h.z*c;pp.y=r.position.y+h.deck;player.root.rotation.y=Math.atan2(-fx,-fz);player.root.rotation.x=.12+st.pitch*.5;player.moveX=player.moveZ=0;
  // La cámara se coloca detrás de la proa, como al conducir la camioneta.
  if(Math.abs(fwd)>1.5&&time-lastLook>1.2){const tgt=Math.atan2(fx,-fz),d=Math.atan2(Math.sin(tgt-yaw),Math.cos(tgt-yaw));yaw+=d*(1-Math.exp(-dt*2.8*clamp(Math.abs(fwd)/7,.35,1)));}
  wake(r,fx,fz,fwd,dt,half);
 };
 st.exit=exit;st.ride=()=>!!st.boat;
 scene.onBeforeRenderObservable.add(()=>{
  const free=playing&&!driving&&!homeMode&&!st.boat;let show=false;
  if(free){const n=nearest();if(n)show=true;}
  const label='⛵ Subir a la lancha';btn.style.display=show?'block':'none';if(show&&btn.textContent!==label)btn.textContent=label;
  if(st.boat&&(!playing||driving||homeMode)){st.boat.root.rotation.z=st.boat.root.rotation.x=0;st.boat=null;}
  if(!st.boat){spray.emitRate=0;}
 });
}
