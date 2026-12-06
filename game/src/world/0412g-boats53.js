// Lanchas conducibles del Puerto Salvador Allende: subir desde el muelle, navegar por el lago y bajar.
function installBoats53(){
 if(stage42.boats53)return;
 const st=stage42.boats53={boat:null,speed:0,near:null};
 const list=()=>{const out=[];for(const f of lakeshore.floating)if(!f.buoy&&f.root&&/^Panga/.test(f.root.name))out.push({root:f.root,bow:1,kind:'panga',deck:.2,rate:1});for(const r of waterfront23.boats)out.push({root:r,bow:-1,kind:'turística',deck:.35,rate:.9});return out;};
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
 // ---- Estructura detallada de cada lancha ----
 const fit=pbr('Motor fuera de borda53','#b6322a',.55,.2),dark=pbr('Eje y hélice53','#23272b',.5,.6),gun=pbr('Borda de madera53','#6d4c2c',.8),fuel=pbr('Bidón de gasolina53','#c9302c',.6),cabo=pbr('Cabo de proa53','#d6c598',.95),navG=new B.StandardMaterial('Luz verde53',scene),navR=new B.StandardMaterial('Luz roja53',scene);
 navG.emissiveColor=new B.Color3(.1,.9,.3);navR.emissiveColor=new B.Color3(.95,.12,.1);
 const outboard=({cylinder,box,tube,add},zs,dir)=>{cylinder('Capota del motor53',0,.95,zs,.17,.34,fit);box('Tapa del motor53',0,1.14,zs,.3,.06,.34,dark);cylinder('Eje del motor53',0,.35,zs,.045,1.05,dark);box('Hélice53',0,-.17,zs-dir*.12,.5,.05,.1,dark);box('Pie del motor53',0,-.05,zs,.12,.26,.3,dark);tube('Palanca del timón53',[V(0,.88,zs+dir*.18),V(0,.84,zs+dir*.85),V(0,.9,zs+dir*1.15)],.02,dark);};
 const dress=b=>{
  if(b.dressed)return;b.dressed=true;const r=b.root;let g;
  if(b.kind==='panga'){
   const L=5.2,W=1.7,H=.62;
   g=makeDetailGroup('Detalles de lancha53',t=>{const {cylinder,box,tube,add}=t;
    for(const side of [-1,1]){const path=[];for(let i=0;i<=12;i++){const q=i/12,beam=Math.max(.05,q<.62?.82+q*.29:Math.cos((q-.62)/.38*Math.PI/2))*W/2;path.push(V(side*beam,(1+(q>.7?(q-.7)*.9:0))*H+.02,L*(q-.5)));}tube('Borda de madera53',path,.035,gun);}
    outboard(t,-2.78,1);box('Bidón de gasolina53',.45,.38,-2.0,.3,.42,.2,fuel);cylinder('Tapón de bidón53',.45,.62,-2.0,.04,.06,dark);
    const c=B.MeshBuilder.CreateTorus('Cabo de proa53',{diameter:.42,thickness:.06,tessellation:16},scene);c.position.set(0,.2,1.95);add(c,cabo);box('Cornamusa53',0,.66,2.45,.22,.04,.08,dark);
   });
  }else{
   const idx=+(/(\d+)$/.exec(r.name)||[0,0])[1],L=[7.5,11.8,5.1][idx]||7.5,W=[2.3,3.7,1.65][idx]||2.3;
   g=makeDetailGroup('Detalles de lancha53',t=>{const {cylinder,box,tube,add}=t;
    outboard(t,L*.52,1);
    cylinder('Mástil de proa53',0,1.12,-L*.47,.025,1.4,dark);box('Luz verde53',.07,1.7,-L*.47,.08,.08,.08,dark);box('Luz roja53',-.07,1.7,-L*.47,.08,.08,.08,dark);
    for(const side of [-1,1])for(const zz of [-L*.18,L*.14]){const d=B.MeshBuilder.CreateTorus('Defensa de llanta53',{diameter:.34,thickness:.11,tessellation:16},scene);d.position.set(side*(W/2+.02),.42,zz);d.rotation.z=Math.PI/2;add(d,dark);}
    const c=B.MeshBuilder.CreateTorus('Cabo de proa53',{diameter:.4,thickness:.06,tessellation:16},scene);c.position.set(0,.34,-L*.38);add(c,cabo);
   });
  }
  g.parent=r;
 };
 const HELM={panga:{x:0,z:-1.45,deck:.17},turística:{x:0,z:null,deck:.31}};
 const helm=b=>{if(b.kind==='panga')return {x:0,z:-1.45,deck:.17};const idx=+(/(\d+)$/.exec(b.root.name)||[0,0])[1],L=[7.5,11.8,5.1][idx]||7.5;return {x:0,z:L*.3,deck:.31};};
 for(const b of list())dress(b);
 const btn=document.createElement('button');btn.id='boat53';btn.type='button';
 btn.style.cssText='position:fixed;left:10px;top:calc(env(safe-area-inset-top,0px) + 205px);z-index:30;display:none;padding:9px 13px;border-radius:18px;border:1px solid rgba(255,255,255,.25);background:rgba(18,24,30,.78);color:#fff;font:600 14px system-ui,sans-serif;backdrop-filter:blur(6px);touch-action:manipulation';
 document.body.appendChild(btn);
 const nearest=()=>{const p=player.root.position;let best=null,bd=11;for(const b of list()){const d=Math.hypot(b.root.position.x-p.x,b.root.position.z-p.z);if(d<bd){bd=d;best=b;}}return best;};
 const exit=()=>{const b=st.boat;if(!b)return;const {x,z}=b.root.position;const spots=[[-222,-306.2],[clamp(x,-690,-272),-283.5],[clamp(x,118,340),-283.5]];let best=spots[0],bd=1e9;for(const s of spots){const d=Math.hypot(s[0]-x,s[1]-z);if(d<bd){bd=d;best=s;}}
  // Cerca del bote se baja al agua (a nadar); lejos de él se regresa a tierra.
  if(bd>40&&x>-690&&x<-190&&z>-355){const fx=Math.sin(b.root.rotation.y)*b.bow,fz=Math.cos(b.root.rotation.y)*b.bow;best=[x-fz*2.2,z+fx*2.2];}
  player.root.position.set(best[0],groundAt(best[0],best[1]),best[1]);player.moveX=player.moveZ=0;b.root.rotation.z=b.root.rotation.x=0;st.boat=null;st.speed=0;renderRestore=renderPrevious=null;frameClock.reset();};
 const board=b=>{dress(b);st.boat=b;st.speed=0;st.vx=st.vz=0;st.heading=b.root.rotation.y;st.roll=0;st.pitch=0;};
 btn.addEventListener('click',()=>{if(st.boat)exit();else{const b=nearest();if(b)board(b);}});
 const baseTick=tick;
 tick=function(dt){
  const b=st.boat;if(!b||!playing||driving||homeMode)return baseTick(dt);
  const ix=clamp(stick.x+(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0),-1,1),iz=clamp(stick.y+(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0)+buttons.accelerate-(buttons.reverse||0),-1,1),boost=buttons.run32||keys.ShiftLeft||keys.ShiftRight?1.25:1;
  const saved={sx:stick.x,sy:stick.y,a:buttons.accelerate,r:buttons.reverse,k:['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowLeft','ArrowDown','ArrowRight','Space'].map(n=>[n,keys[n]])};
  stick.x=stick.y=0;buttons.accelerate=0;buttons.reverse=0;for(const [n] of saved.k)keys[n]=false;
  try{baseTick(dt);}finally{stick.x=saved.sx;stick.y=saved.sy;buttons.accelerate=saved.a;buttons.reverse=saved.r;for(const [n,v] of saved.k)keys[n]=v;}
  const r=b.root,max=(b.kind==='panga'?14:10.5)*boost,half=b.kind==='panga'?2.6:3.4;
  // Velocidad con inercia: el casco gira antes que la velocidad (deriva lateral suave).
  let fx=Math.sin(st.heading)*b.bow,fz=Math.cos(st.heading)*b.bow;
  let fwd=st.vx*fx+st.vz*fz;const target=iz*(iz<0?max*.4:max);
  fwd+=(target-fwd)*(1-Math.exp(-dt*(Math.abs(target)>Math.abs(fwd)?1.5:.8)));
  const yawRate=ix*(.3+Math.min(1,Math.abs(fwd)/6)*.95)*(fwd<-.2?-1:1);st.heading+=yawRate*dt;
  fx=Math.sin(st.heading)*b.bow;fz=Math.cos(st.heading)*b.bow;
  const lat=-st.vx*fz+st.vz*fx,lat2=lat*Math.exp(-dt*1.7);
  st.vx=fx*fwd-fz*lat2;st.vz=fz*fwd+fx*lat2;st.speed=fwd;
  const nx=r.position.x+st.vx*dt,nz=r.position.z+st.vz*dt;
  if(waterOk(nx,nz)||(!waterOk(r.position.x,r.position.z)&&nz<r.position.z&&Math.abs(nx+222)>3.6)){r.position.x=nx;r.position.z=nz;}else{st.vx*=-.3;st.vz*=-.3;st.speed*=-.3;}
  // Alabeo en curvas y proa levantada con la velocidad.
  const wave=Math.sin(time*1.3+r.position.x*.05)*.012;st.roll+=(-yawRate*Math.min(1,Math.abs(fwd)/8)*.2-st.roll)*(1-Math.exp(-dt*3));st.pitch+=(Math.min(1,Math.abs(fwd)/max)*.05-st.pitch)*(1-Math.exp(-dt*2));
  r.rotation.y=st.heading;r.rotation.z=st.roll+wave;r.rotation.x=-b.bow*st.pitch;
  const m=r.metadata;if(m){if('x31' in m){m.x31=r.position.x;m.z31=r.position.z;}if(m.center){m.center.x=r.position.x;m.center.z=r.position.z;}}
  // Piloto de pie junto al motor, mirando hacia la proa.
  const h=helm(b),c=Math.cos(st.heading),s=Math.sin(st.heading),pp=player.root.position;
  pp.x=r.position.x+h.x*c+h.z*s;pp.z=r.position.z-h.x*s+h.z*c;pp.y=r.position.y+h.deck;player.root.rotation.y=Math.atan2(-fx,-fz);player.moveX=player.moveZ=0;
  wake(r,fx,fz,fwd,dt,half);
 };
 scene.onBeforeRenderObservable.add(()=>{
  const free=playing&&!driving&&!homeMode;let label='',show=false;
  if(free&&st.boat){show=true;label='⚓ Bajar de la lancha';}
  else if(free){const n=nearest();if(n){show=true;label='⛵ Subir a la lancha';}}
  btn.style.display=show?'block':'none';if(show&&btn.textContent!==label)btn.textContent=label;
  if(st.boat&&!free){st.boat.root.rotation.z=st.boat.root.rotation.x=0;st.boat=null;}
  if(!st.boat){spray.emitRate=0;}
 });
}
