// Etapa 67: cemento gris claro granulizado en TODAS las avenidas y fluidez
// real sin bajar calidad. Tres frentes, todo fusionado por material y sin
// un solo draw call nuevo de objeto:
//  1) La textura del material base 'asfalto' pasa a cemento claro (lienzo
//     1024 propio, mismo estilo que la etapa 59) y sus UVs se reescriben por
//     posición mundial con fase distinta cada 56 m: el patrón no se repite.
//  2) Las 28 piezas de la calle de cemento de la etapa 59 (4 calles centrales)
//     se funden en 12 mallas (3 por calle) y reciben la misma fase por
//     segmento. Los 18 parches de pavimento de la etapa 33 se funden en 1.
//  3) Nada cambia de lugar: los negocios, señales y piruetas quedan intactos;
//     el módulo solo recombina mallas ya existentes. Ver docs/RENDIMIENTO.md.
async function installMejoras67(){
 if(stage42.mejoras67)return;
 const st=stage42.mejoras67={cementoAntes:0,cementoDespues:0,parchesAntes:0,parchesDespues:0,
  mallasAntes:scene.meshes.length,mallasDespues:null,callesFundidas:0,faseBase:0,
  cementoBase:false,err:null};
 try{
  const soltar=roots=>{for(const r of roots){const i=district31.roots.indexOf(r);if(i>=0)district31.roots.splice(i,1);r.dispose(false,false);}};
  const fundir=parts=>{try{return B.Mesh.MergeMeshes(parts,true,true,undefined,false,false);}catch(e){return null;}};
  // ---- Fase de textura por segmento: UV desde posición mundial con salto
  // determinista cada 56 m. El tile de cemento (juntas, manchas, parches)
  // queda desfasado tramo a tramo: el patrón de 5,5 m deja de leerse. ----
  const faseUV=(mesh,eje,saltoM)=>{
   const pos=mesh.getVerticesData(B.VertexBuffer.PositionKind),nor=mesh.getVerticesData(B.VertexBuffer.NormalKind);
   if(!pos)return;
   mesh.computeWorldMatrix(true);const world=mesh.getWorldMatrix(),uv=new Float32Array(pos.length/3*2);
   for(let i=0;i<pos.length/3;i++){
    const j=i*3,p=B.Vector3.TransformCoordinates(V(pos[j],pos[j+1],pos[j+2]),world);
    const n=nor?Math.abs(B.Vector3.TransformNormal(V(nor[j],nor[j+1],nor[j+2]),world).y):1;
    if(n<.6){uv[i*2]=p.x/saltoM;uv[i*2+1]=p.z/saltoM;continue;} // caras laterales: proyección simple
    const a=eje==='x'?p.x:p.z,cr=eje==='x'?p.z:p.x;
    const seg=Math.floor(a/56); // sin límite: también los tramos negativos reciben fase propia
    const ou=(Math.imul(seg*2+3,2654435761)>>>16&255)/255,ov=(Math.imul(seg*2+4,40503)>>>16&255)/255;
    uv[i*2]=cr/saltoM+ou;uv[i*2+1]=a/saltoM+ov;
   }
   mesh.setVerticesData(B.VertexBuffer.UVKind,uv,false);
   st.faseBase++;
  };
  // ---- 1) Cemento base en las avenidas: material 'asfalto' a cemento claro ----
  const asf=scene.materials.find(m=>m.name==='asfalto');
  if(asf){
   const tex=cementoBase67();
   if(tex){
    asf.albedoTexture=tex;asf.albedoColor=B.Color3.White();asf.roughness=.96;asf.metallic=0;
    // Las mallas que el streaming cree después con este material proyectan al
    // mismo tile de 5,5 m (finishMeshUV34 usa metadata.worldScale).
    asf.metadata={...(asf.metadata||{}),worldScale:5.5,surface34:asf.metadata?.surface34||null};
    for(const m of scene.meshes)if(m.material===asf)faseUV(m,Math.abs((m.getBoundingInfo().boundingSphere.maximumWorld.x-m.getBoundingInfo().boundingSphere.minimumWorld.x))>=Math.abs((m.getBoundingInfo().boundingSphere.maximumWorld.z-m.getBoundingInfo().boundingSphere.minimumWorld.z))?'x':'z',5.5);
    st.cementoBase=true;
   }
  }
  await loadYield25();
  // ---- 2) Fundir las 28 piezas de cemento de la etapa 59: 4 calles → 12 mallas ----
  const pv=scene.materials.find(m=>m.name==='Cemento del centro59'),
   am=scene.materials.find(m=>m.name==='Amarillo vial58'),
   dm=scene.materials.find(m=>m.name==='Reductor oscuro58');
  const calles=new Map();
  for(const r of district31.roots){
   if(!r.name||r.name.indexOf('Cemento centro59 ')!==0)continue;
   const tag=r.name.slice('Cemento centro59 '.length),eje=tag[0],c0=parseFloat(tag.slice(1).split('/')[0]);
   const key=eje+c0;let list=calles.get(key);if(!list){list=[];calles.set(key,list);}list.push(r);
  }
  for(const [key,roots] of calles){
   if(roots.length<2||!pv)continue;
   st.cementoAntes+=roots.reduce((s,r)=>s+r.getChildMeshes().length,0);
   const eje=key[0],c0=parseFloat(key.slice(1));
   const root=new B.TransformNode('Cemento fundido67 '+key,scene);
   for(const mat of [pv,am,dm]){
    const parts=roots.map(r=>r.getChildMeshes().find(m=>m.material===mat)).filter(Boolean);
    if(parts.length<2)continue;
    const joined=fundir(parts);
    if(!joined)continue;
    joined.name='Cemento fundido67 '+key+' '+mat.name;
    joined.parent=root;
    if(mat===pv)faseUV(joined,eje,5.6);
   }
   registerDetail31(root,eje==='x'?0:c0,eje==='x'?c0:0,210);
   soltar(roots);st.callesFundidas++;
   await loadYield25();
  }
  for(const r of district31.roots)if(r.name&&r.name.indexOf('Cemento fundido67')===0)
   st.cementoDespues+=r.getChildMeshes().length;
  // ---- 3) Los 18 parches de pavimento de la etapa 33 → una sola malla ----
  const parches=district31.roots.filter(r=>r.name&&r.name.indexOf('Reparaciones del pavimento33')===0);
  if(parches.length>1){
   st.parchesAntes=parches.reduce((s,r)=>s+r.getChildMeshes().length,0);
   const parts=parches.map(r=>r.getChildMeshes()[0]).filter(Boolean);
   const joined=fundir(parts);
   if(joined){
    joined.name='Parche de asfalto fundido67'; // el filtro de sombras ya excluye 'Parche de asfalto'
    soltar(parches);
    const root=new B.TransformNode('Parche de asfalto fundido67',scene);
    joined.parent=root;registerDetail31(root,0,-19,270);
    st.parchesDespues=root.getChildMeshes().length;
   }
  }
  st.mallasDespues=scene.meshes.length;
 }catch(e){st.err=String(e&&e.stack||e);console.error('MJ67',e);}
}

// Lienzo de cemento gris claro granulizado estilo Managua: grano fino en un
// solo pase de ImageData (rápido), manchas grandes, desgaste de rodadura,
// parches de reparación con borde, juntas de losa, grietas y manchas de aceite.
function cementoBase67(){
 if(stage42.cementoBase67)return stage42.cementoBase67;
 const tex=new B.DynamicTexture('Cemento base67',{width:1024,height:1024},scene,true),c=tex.getContext();
 c.fillStyle='#a9aeb4';c.fillRect(0,0,1024,1024);
 let s=6701;const rr=()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};
 for(let i=0;i<44;i++){const x=rr()*1024,y=rr()*1024,r=110+rr()*320,v=rr();
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,v<.5?'rgba(112,118,127,.20)':'rgba(207,212,217,.20)');
  g.addColorStop(1,'rgba(169,174,180,0)');c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,7);c.fill();}
 for(const bx of [256,768]){const g=c.createLinearGradient(bx-150,0,bx+150,0);
  g.addColorStop(0,'rgba(96,102,110,0)');g.addColorStop(.5,'rgba(96,102,110,.15)');g.addColorStop(1,'rgba(96,102,110,0)');
  c.fillStyle=g;c.fillRect(bx-150,0,300,1024);}
 for(let i=0;i<16;i++){const x=rr()*960,y=rr()*960,w=70+rr()*160,h=50+rr()*120;
  c.fillStyle=rr()<.5?'rgba(128,134,142,.34)':'rgba(190,195,201,.34)';c.fillRect(x,y,w,h);
  c.strokeStyle='rgba(84,90,98,.45)';c.lineWidth=3;c.strokeRect(x,y,w,h);}
 for(let i=0;i<40;i++){c.fillStyle=rr()<.5?'rgba(132,138,146,.26)':'rgba(188,193,199,.28)';
  c.beginPath();c.ellipse(rr()*1024,rr()*1024,28+rr()*95,16+rr()*52,rr()*3,0,7);c.fill();}
 c.fillStyle='rgba(78,84,92,.5)';c.fillRect(0,508,1024,6);
 c.fillStyle='rgba(220,224,228,.32)';c.fillRect(0,514,1024,3);
 const im=c.getImageData(0,0,1024,1024),d=im.data;
 for(let i=0;i<d.length;i+=4){const n=(Math.imul((i>>2)+s,2654435761)>>>16&127)/127-63.5;
  d[i]=Math.max(0,Math.min(255,d[i]+n*.55));d[i+1]=Math.max(0,Math.min(255,d[i+1]+n*.55));d[i+2]=Math.max(0,Math.min(255,d[i+2]+n*.5));}
 c.putImageData(im,0,0);
 for(let i=0;i<1100;i++){c.fillStyle='rgba(96,100,106,.5)';c.beginPath();c.arc(rr()*1024,rr()*1024,.8+rr()*2.4,0,7);c.fill();}
 for(let i=0;i<26;i++){const x=rr()*1024,y=rr()*1024;
  c.fillStyle='rgba(100,105,112,.45)';c.beginPath();c.ellipse(x,y,9+rr()*20,5+rr()*11,rr()*3,0,7);c.fill();
  c.fillStyle='rgba(212,216,220,.32)';c.beginPath();c.ellipse(x-4,y-4,5+rr()*11,3+rr()*7,rr()*3,0,7);c.fill();}
 for(let i=0;i<9;i++){const x=rr()*1024,y=rr()*1024,r=10+rr()*26;
  c.fillStyle='rgba(64,66,70,.30)';c.beginPath();c.arc(x,y,r,0,7);c.fill();
  c.fillStyle='rgba(52,54,58,.34)';c.beginPath();c.arc(x+r*.2,y+r*.15,r*.6,0,7);c.fill();}
 c.strokeStyle='rgba(88,93,100,.6)';c.lineWidth=2;
 for(let i=0;i<30;i++){let x=rr()*1024,y=rr()*1024;c.beginPath();c.moveTo(x,y);
  for(let k=0;k<7;k++){x+=(rr()-.5)*110;y+=(rr()-.5)*110;c.lineTo(x,y);}c.stroke();}
 tex.update(true);tex.wrapU=tex.wrapV=B.Texture.WRAP_ADDRESSMODE;tex.anisotropicFilteringLevel=8;
 stage42.cementoBase67=tex;
 return tex;
}
