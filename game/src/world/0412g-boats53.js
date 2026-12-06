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
 const btn=document.createElement('button');btn.id='boat53';btn.type='button';
 btn.style.cssText='position:fixed;left:10px;top:calc(env(safe-area-inset-top,0px) + 205px);z-index:30;display:none;padding:9px 13px;border-radius:18px;border:1px solid rgba(255,255,255,.25);background:rgba(18,24,30,.78);color:#fff;font:600 14px system-ui,sans-serif;backdrop-filter:blur(6px);touch-action:manipulation';
 document.body.appendChild(btn);
 const nearest=()=>{const p=player.root.position;let best=null,bd=11;for(const b of list()){const d=Math.hypot(b.root.position.x-p.x,b.root.position.z-p.z);if(d<bd){bd=d;best=b;}}return best;};
 const exit=()=>{const b=st.boat;if(!b)return;const {x,z}=b.root.position;const spots=[[-222,-306.2],[clamp(x,-690,-272),-283.5],[clamp(x,118,340),-283.5]];let best=spots[0],bd=1e9;for(const s of spots){const d=Math.hypot(s[0]-x,s[1]-z);if(d<bd){bd=d;best=s;}}
  player.root.position.set(best[0],groundAt(best[0],best[1]),best[1]);player.moveX=player.moveZ=0;st.boat=null;st.speed=0;renderRestore=renderPrevious=null;frameClock.reset();};
 const board=b=>{st.boat=b;st.speed=0;st.heading=b.root.rotation.y;};
 btn.addEventListener('click',()=>{if(st.boat)exit();else{const b=nearest();if(b)board(b);}});
 const baseTick=tick;
 tick=function(dt){
  const b=st.boat;if(!b||!playing||driving||homeMode)return baseTick(dt);
  const ix=clamp(stick.x+(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0),-1,1),iz=clamp(stick.y+(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0)+buttons.accelerate-(buttons.reverse||0),-1,1);
  const saved={sx:stick.x,sy:stick.y,a:buttons.accelerate,r:buttons.reverse,k:['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowLeft','ArrowDown','ArrowRight','Space'].map(n=>[n,keys[n]])};
  stick.x=stick.y=0;buttons.accelerate=0;buttons.reverse=0;for(const [n] of saved.k)keys[n]=false;
  try{baseTick(dt);}finally{stick.x=saved.sx;stick.y=saved.sy;buttons.accelerate=saved.a;buttons.reverse=saved.r;for(const [n,v] of saved.k)keys[n]=v;}
  const r=b.root,max=9*b.rate,target=iz*(iz<0?max*.35:max);
  st.speed+=(target-st.speed)*(1-Math.exp(-dt*(Math.abs(target)>Math.abs(st.speed)?.9:.6)));
  st.heading+=ix*dt*(.35+Math.min(1,Math.abs(st.speed)/5)*.75)*(st.speed<-.2?-1:1);
  const fx=Math.sin(st.heading)*b.bow,fz=Math.cos(st.heading)*b.bow,nx=r.position.x+fx*st.speed*dt,nz=r.position.z+fz*st.speed*dt;
  if(waterOk(nx,nz)||(!waterOk(r.position.x,r.position.z)&&nz<r.position.z&&Math.abs(nx+222)>3.6)){r.position.x=nx;r.position.z=nz;}else st.speed*=-.25;
  r.rotation.y=st.heading;
  const m=r.metadata;if(m){if('x31' in m){m.x31=r.position.x;m.z31=r.position.z;}if(m.center){m.center.x=r.position.x;m.center.z=r.position.z;}}
  const pp=player.root.position;pp.x=r.position.x-fx*.2;pp.z=r.position.z-fz*.2;pp.y=r.position.y+b.deck;player.moveX=player.moveZ=0;
 };
 scene.onBeforeRenderObservable.add(()=>{
  const free=playing&&!driving&&!homeMode;let label='',show=false;
  if(free&&st.boat){show=true;label='⚓ Bajar de la lancha';}
  else if(free){const n=nearest();if(n){show=true;label='⛵ Subir a la lancha';}}
  btn.style.display=show?'block':'none';if(show&&btn.textContent!==label)btn.textContent=label;
  if(st.boat&&!free)st.boat=null;
 });
}
