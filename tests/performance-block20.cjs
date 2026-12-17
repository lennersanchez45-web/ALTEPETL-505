// Bloque 20: tendido53 agrupado en celdas espaciales de 125 m.
// La geometría debe ser exactamente la misma que con las 12 líneas completas:
// se compara la firma (SHA-256) de todas las piezas generadas con el mismo
// entorno simulado, y se estima el dibujo con un cono de frustum sencillo.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),vm=require('node:vm'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..');
const roots=[],mats={};
for(const n of ['toolWood','steel','white','roofMetal','rubber'])mats[n]={name:n};
const ctx={console,stage42:{},assetMats:mats,blocked:()=>false,inWorld:()=>true,
 groundAt:(x,z)=>((Math.round(x)*7+Math.round(z)*13)%5)*0.1,
 V:(x,y,z)=>({x,y,z}),
 makeDetailGroup(label,build){const pieces=[];
  build({
   box:(name,x,y,z,w,h,d,mat)=>pieces.push({kind:'box',name,x,y,z,w,h,d,mat:mat.name}),
   cylinder:(name,x,y,z,r,h,mat)=>pieces.push({kind:'cyl',name,x,y,z,r,h,mat:mat.name}),
   tube:(name,pts,r,mat)=>pieces.push({kind:'tube',name,path:pts.map(p=>[p.x,p.y,p.z]),r,mat:mat.name})});
  const group={label,pieces};roots.push(group);return group;},
 registerDetail31(group,x,z,r){group.metadata={x31:x,z31:z,r31:r};return group;}};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(root,'game/src/world/0412e-poles53.js'),'utf8'),ctx);
ctx.installPoles53();
ctx.installPoles53(); // segunda llamada: no debe duplicar nada
const pieces=roots.flatMap(r=>r.pieces);
assert.equal(ctx.stage42.poles53.poles,124,'postes en el entorno simulado');
assert.equal(pieces.length,1380,'piezas en el entorno simulado');
// Firma capturada del código anterior (12 líneas completas) con este mismo entorno.
const signature=crypto.createHash('sha256').update(pieces.map(p=>JSON.stringify(p)).sort().join('\n')).digest('hex');
assert.equal(signature,'53951ecdd54497a23a948fcd94f1217ce70fed240a0e9bdca14a224dad816437','la geometría cambió');
// Celdas: 16 raíces como máximo (4x4), una malla por material y celda.
assert(roots.length<=16,'raíces: '+roots.length);
const verts=p=>p.kind==='box'?24:p.kind==='cyl'?100:9*p.path.length;
const anchors=p=>p.kind==='tube'?p.path.map(q=>[q[0],q[2]]):[[p.x,p.z]];
const meshes=[];
for(const group of roots){
 // Radio de residencia: garantiza postes activos hasta ~172 m del jugador.
 assert(group.metadata.r31-Math.hypot(62.5,62.5)>=170,'radio de celda insuficiente');
 const byMat=new Map();
 for(const p of group.pieces){if(!byMat.has(p.mat))byMat.set(p.mat,[]);byMat.get(p.mat).push(p);}
 assert(byMat.size<=5,'materiales por celda');
 for(const ps of byMat.values()){
  const pts=ps.flatMap(anchors),xs=pts.map(q=>q[0]),zs=pts.map(q=>q[1]);
  const cx=(Math.min(...xs)+Math.max(...xs))/2,cz=(Math.min(...zs)+Math.max(...zs))/2;
  const rad=Math.max(...pts.map(q=>Math.hypot(q[0]-cx,q[1]-cz)))+1;
  meshes.push({group,cx,cz,rad,verts:ps.reduce((s,p)=>s+verts(p),0)});
 }
}
assert(meshes.length<=80,'mallas residentes: '+meshes.length);
const maxRadius=Math.max(...meshes.map(m=>m.rad));
assert(maxRadius<100,'esfera envolvente máxima: '+maxRadius.toFixed(1));
// Cono de frustum de semiángulo 35° sobre una rejilla de posiciones y rumbos.
// Base anterior con la misma simulación: 16,2 llamadas y 22.095 vértices de media.
let draws=0,drawnVerts=0,samples=0;
for(let px=-240;px<=240;px+=40)for(let pz=-240;pz<=240;pz+=40)for(let h=0;h<8;h++){
 const dx=Math.sin(h*Math.PI/4),dz=-Math.cos(h*Math.PI/4);
 for(const m of meshes){
  const md=m.group.metadata;
  if(Math.hypot(px-md.x31,pz-md.z31)>=md.r31)continue;
  const vx=m.cx-px,vz=m.cz-pz,dist=Math.hypot(vx,vz);
  if(dist>420+m.rad)continue;
  const cos=dist<1e-6?1:(vx*dx+vz*dz)/dist;
  if(Math.acos(Math.max(-1,Math.min(1,cos)))>35*Math.PI/180+Math.asin(Math.min(1,m.rad/Math.max(dist,1))))continue;
  draws++;drawnVerts+=m.verts;
 }
 samples++;
}
const avgDraws=draws/samples,avgVerts=drawnVerts/samples;
assert(avgDraws<14.5,'llamadas medias estimadas: '+avgDraws.toFixed(2));
assert(avgVerts<17000,'vértices medios estimados: '+Math.round(avgVerts));
console.log('performance-block20 ok roots='+roots.length+' meshes='+meshes.length+
 ' maxRadius='+maxRadius.toFixed(1)+' avgDraws='+avgDraws.toFixed(2)+' avgVerts='+Math.round(avgVerts));
