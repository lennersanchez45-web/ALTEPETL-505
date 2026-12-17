// Destellos de disparo e impacto: esferas, trazadoras y partículas reutilizadas
// y sin iluminar, para que el fogonazo se vea brillante sin crear mallas ni
// materiales por disparo (cero basura por cuadro en ráfaga).
const flash31={pool:[],nextFlash:0,tracers:[],nextTracer:0,chips:[],nextChip:0};
function effectAt31(pos,col,size,life){
 let e=flash31.pool.find(f=>!f.active);
 if(!e){
  if(flash31.pool.length>=36)e=flash31.pool[flash31.nextFlash++%flash31.pool.length];
  else{
   const m=B.MeshBuilder.CreateSphere('flash31',{diameter:1,segments:6},scene);
   const mat=pbr('Destello de disparo','#000000',1);
   mat.emissiveColor=new B.Color3(1,.72,.30);mat.unlit=true;mat.backFaceCulling=false;
   m.material=mat;m.isPickable=false;m.setEnabled(false);
   e={m,mat,active:false,size:1,life:.05,until:0};
   flash31.pool.push(e);
  }
 }
 e.active=true;e.m.setEnabled(true);
 if(col&&typeof col==='string')e.mat.emissiveColor.copyFrom(B.Color3.FromHexString(col));
 e.m.position.copyFrom(pos);e.m.scaling.setAll(size);e.size=size;e.life=Math.max(.01,life);e.until=time+life;e.m.visibility=1;
 return e.m;
}
// Trazadora reutilizable: un cilindro fino estirado entre boca y blanco.
function tracer31(origin,end,life=.07){
 if(!origin||!end)return;
 const dx=end.x-origin.x,dy=end.y-origin.y,dz=end.z-origin.z,len=Math.hypot(dx,dy,dz);
 if(len<.08)return;
 let t=flash31.tracers.find(x=>!x.active);
 if(!t){
  if(flash31.tracers.length>=12)t=flash31.tracers[flash31.nextTracer++%flash31.tracers.length];
  else{
   const m=B.MeshBuilder.CreateCylinder('trazadora31',{height:1,diameter:.016,tessellation:5},scene);
   const mat=pbr('Trazadora de bala','#000000',1);
   mat.emissiveColor=new B.Color3(1,.82,.45);mat.unlit=true;mat.disableDepthWrite=true;mat.backFaceCulling=false;
   m.material=mat;m.isPickable=false;m.setEnabled(false);
   t={m,active:false,life:.07,until:0};flash31.tracers.push(t);
  }
 }
 t.active=true;t.m.setEnabled(true);t.life=Math.max(.01,life);t.until=time+t.life;
 const dir=new B.Vector3(dx/len,dy/len,dz/len);
 t.m.position.set((origin.x+end.x)*.5,(origin.y+end.y)*.5,(origin.z+end.z)*.5);
 t.m.rotationQuaternion=B.Quaternion.FromUnitVectorsToRef(B.Vector3.Up(),dir,t.m.rotationQuaternion||new B.Quaternion());
 t.m.scaling.set(1,len,1);t.m.visibility=1;
}
// Chispas de impacto en pared: cajas pequeñas con gravedad, también en pool.
function impactChips31(point,count=5){
 for(let j=0;j<count;j++){
  let c=flash31.chips.find(x=>!x.active);
  if(!c){
   if(flash31.chips.length>=30)c=flash31.chips[flash31.nextChip++%flash31.chips.length];
   else{
    const m=B.MeshBuilder.CreateBox('Chip impacto32',{size:1},scene);
    m.material=assetMats.steel||pbr('Metal de chispas','#8f9498',.55,.7);m.isPickable=false;m.setEnabled(false);
    c={m,active:false,life:.15,until:0,size:.024,x:0,y:0,z:0,vx:0,vy:0,vz:0};flash31.chips.push(c);
   }
  }
  const k=flash31.nextChip++,a=k*2.4,r=.55+((k*37)%100)/100*.6;
  c.active=true;c.m.setEnabled(true);c.m.visibility=1;
  c.size=.020+((k*17)%100)/100*.016;c.m.scaling.setAll(c.size);
  c.x=point.x+Math.sin(a)*.04;c.y=point.y+(j%2)*.02;c.z=point.z+Math.cos(a)*.04;
  c.vx=Math.sin(a)*r;c.vy=.55+((k*29)%100)/100*.7;c.vz=Math.cos(a)*r;
  c.life=.13+((k*13)%100)/100*.12;c.until=time+c.life;
  c.m.position.set(c.x,c.y,c.z);c.m.rotation.set(a,a*.7,0);
 }
}
function updateFlash31(){
 for(const e of flash31.pool){
  if(!e.active)continue;
  const left=e.until-time;
  if(left<=0){e.active=false;e.m.setEnabled(false);continue;}
  const k=left/e.life;e.m.scaling.setAll(e.size*(.55+.45*k));e.m.visibility=k;
 }
 for(const t of flash31.tracers){
  if(!t.active)continue;
  const left=t.until-time;
  if(left<=0){t.active=false;t.m.setEnabled(false);continue;}
  t.m.visibility=Math.min(1,left/t.life*1.6);
 }
 for(const c of flash31.chips){
  if(!c.active)continue;
  const left=c.until-time;
  if(left<=0){c.active=false;c.m.setEnabled(false);continue;}
  const age=c.life-left;
  c.m.position.set(c.x+c.vx*age,c.y+c.vy*age-4.9*age*age,c.z+c.vz*age);
  c.m.rotation.x=age*18;c.m.rotation.z=age*11;
  c.m.visibility=Math.min(1,left/c.life*1.5);
 }
}
