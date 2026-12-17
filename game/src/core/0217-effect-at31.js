// Destellos de disparo e impacto: esferas reutilizadas y sin iluminar, para que
// el fogonazo se vea brillante de verdad sin crear mallas ni materiales por disparo.
const flash31={pool:[]};
function effectAt31(pos,col,size,life){
 let e=flash31.pool.find(f=>!f.active);
 if(!e){
  const m=B.MeshBuilder.CreateSphere('flash31',{diameter:1,segments:6},scene);
  const mat=pbr('Destello de disparo','#000000',1);
  mat.emissiveColor=new B.Color3(1,.72,.30);mat.unlit=true;mat.backFaceCulling=false;
  m.material=mat;m.isPickable=false;m.setEnabled(false);
  e={m,mat,active:false,size:1,life:.05,until:0};
  flash31.pool.push(e);
 }
 e.active=true;e.m.setEnabled(true);
 if(col&&typeof col==='string')e.mat.emissiveColor.copyFrom(B.Color3.FromHexString(col));
 e.m.position.copyFrom(pos);e.m.scaling.setAll(size);e.size=size;e.life=Math.max(.01,life);e.until=time+life;e.m.visibility=1;
 return e.m;
}
function updateFlash31(){
 for(const e of flash31.pool){
  if(!e.active)continue;
  const left=e.until-time;
  if(left<=0){e.active=false;e.m.setEnabled(false);continue;}
  const k=left/e.life;e.m.scaling.setAll(e.size*(.55+.45*k));e.m.visibility=k;
 }
}
