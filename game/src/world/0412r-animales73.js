// Etapa 73: animales aprobados por Lenner en foto (v2), integrados sin
// la hacienda (queda para después). Modelos CC0 de Mint (gallo, gallina,
// perro pastor, vaca brahman, cerdo manchado), optimizados para teléfono
// con gltf-transform (simplify 0.25 + WebP 512 + quantize: ~150-220 KB
// cada uno, ~5 mil triángulos). Animación procedural sobre el cuerpo
// completo (los modelos no traen esqueleto): caminar con balanceo y
// cabeceo, picoteo en gallo/gallina, pastoreo en vaca/cerdo, trote y
// olfateo en perros. Barrios rurales (Sandino y Barrio La Quebrada):
// gallo, gallinas, perros, vaca y cerdo en patios de tierra, nunca en
// la calle. Centro de Managua: solo perros callejeros en acera, que
// cruzan la calle con cuidado cuando no viene vehículo cerca.
// Instancias compartidas + culling por distancia; solo se animan los
// animales cercanos al jugador.
function installAnimales73(){
 if(stage42.animales73)return;
 const st=stage42.animales73={total:0,porTipo:{},centroPerros:0,rural:0,
  activos:0,modelos:0,fallback:0,sonidos:0,err:null};
 let seed=7307;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
 const base73=()=>location.pathname.replace(/[^/]*$/,'')+'assets/animales73/';
 const ESPECIE={
  gallo:{alto:.62,vel:.55,radio:.22,accion:'picoteo'},
  gallina:{alto:.45,vel:.5,radio:.2,accion:'picoteo'},
  perro:{alto:.62,vel:1.15,radio:.3,accion:'olfateo'},
  vaca:{alto:1.45,vel:.45,radio:.75,accion:'pastoreo'},
  cerdo:{alto:.85,vel:.55,radio:.5,accion:'pastoreo'}};
 const contenedores={};
 async function modelo73(nombre){
  if(!contenedores[nombre])contenedores[nombre]=(async()=>{
   const r=await fetch(base73()+nombre+'-opt.glb');if(!r.ok)throw Error(nombre+' '+r.status);
   const data=new Uint8Array(await r.arrayBuffer());
   return B.SceneLoader.LoadAssetContainerAsync('',data,scene,null,'.glb');
  })().catch(e=>{contenedores[nombre]=null;console.warn('Animales73 sin modelo',nombre,e);return null;});
  return contenedores[nombre];
 }
 // ---- Sonidos libres (CC0, ver LICENCIAS.md en assets/animales73) ----
 const sonidos73={};
 function sonido73(nombre){
  if(!(nombre in sonidos73)){
   try{const a=new Audio(base73()+nombre+'.ogg');a.preload='auto';sonidos73[nombre]=a;}
   catch(e){sonidos73[nombre]=null;}
  }
  return sonidos73[nombre];
 }
 function voz73(nombre,x,z){
  const a=sonido73(nombre);if(!a)return;
  const p=player.root.position,d=Math.hypot(x-p.x,z-p.z);
  if(d>42)return;
  try{a.currentTime=0;a.volume=Math.max(.04,.85*(1-d/42));a.play().catch(()=>{});st.sonidos++;}
  catch(e){}
 }
 const raiz73=new B.TransformNode('Animales73',scene);
 const animales=[];
 const distCalle69=(x,z)=>stage42.barrio69&&stage42.barrio69.distCalle
  ?stage42.barrio69.distCalle(x,z):99;
 // Sitio rural válido: en tierra, fuera de calles del barrio y sin
 // colisionador encima (casas, cercas, props).
 function sitioRural73(x,z,r){
  if(blocked(x,z,r,null,true))return false;
  if(x>-405&&x<-265&&z>105&&z<195&&distCalle69(x,z)<.8)return false;
  return true;
 }
 async function crear73(tipo,hogar,op={}){
  const esp=ESPECIE[tipo];
  const cont=await modelo73(tipo);
  if(!cont){st.fallback++;return null;}
  // Punto inicial libre dentro del hogar (patio/acera)
  let x=hogar.x,z=hogar.z;
  for(let i=0;i<24;i++){
   const a=rnd()*6.283,d=Math.sqrt(rnd())*hogar.r;
   const tx=hogar.x+Math.cos(a)*d,tz=hogar.z+Math.sin(a)*d;
   if(op.centro?!blocked(tx,tz,esp.radio,null,true):sitioRural73(tx,tz,esp.radio)){x=tx;z=tz;break;}
  }
  const inst=cont.instantiateModelsToScene(n=>n+'73',false);
  const root=new B.TransformNode('Animal73 '+tipo,scene);
  root.parent=raiz73;
  const cuerpo=new B.TransformNode('Cuerpo73 '+tipo,scene);
  cuerpo.parent=root;
  // El modelo viene centrado en el origen (~1.9 de alto/largo, cabeza
  // hacia +Z): se escala a la altura real y se apoya en el suelo.
  let minY=1e9,maxY=-1e9;
  for(const nodo of inst.rootNodes)nodo.parent=cuerpo;
  for(const m of cuerpo.getChildMeshes()){
   m.isPickable=false;m.receiveShadows=true;
   const bb=m.getBoundingInfo().boundingBox;
   minY=Math.min(minY,bb.minimum.y);maxY=Math.max(maxY,bb.maximum.y);
  }
  const altoModelo=(maxY-minY)||1.9;
  const s=esp.alto/altoModelo;
  cuerpo.scaling.setAll(s);
  cuerpo.position.y=-minY*s;
  root.position.set(x,groundAt(x,z),z);
  root.rotation.y=rnd()*6.283;
  root.setEnabled(false);
  const an={tipo,esp,root,cuerpo,hogar,centro:!!op.centro,
   estado:'quieto',tEstado:rnd()*3,tx:x,tz:z,fase:rnd()*6.28,
   vozT:6+rnd()*26,cruce:op.cruce||null,cruzando:false};
  animales.push(an);
  st.total++;st.porTipo[tipo]=(st.porTipo[tipo]||0)+1;
  if(op.centro)st.centroPerros++;else st.rural++;
  return an;
 }
 // ---- Reparto por zona ----
 const patiosQuebrada=[[-381,143],[-315,143],[-381,173],[-315,173],[-360,120],[-300,150]];
 const patiosSandino=[[-360,47],[-320,47],[-360,96],[-320,96],[-340,72]];
 const repartoRural=[
  ['gallo',3],['gallina',10],['perro',6],['vaca',4],['cerdo',4]];
 // Centro: solo perros, en acera junto a las avenidas de la cuadrícula.
 // cruce: punto al otro lado de la calle para cruzar con cuidado.
 const acerasCentro=[
  {x:-176.5,z:20,cruce:{x:-193.5,z:20}},{x:-102.5,z:-60,cruce:{x:-119.5,z:-60}},
  {x:-28.5,z:80,cruce:{x:-45.5,z:80}},{x:45.5,z:-20,cruce:{x:28.5,z:-20}},
  {x:119.5,z:60,cruce:{x:102.5,z:60}},{x:-176.5,z:-140,cruce:{x:-193.5,z:-140}},
  {x:45.5,z:140,cruce:{x:28.5,z:140}},{x:119.5,z:-120,cruce:{x:102.5,z:-120}}];
 (async()=>{
  try{
   const patios=patiosQuebrada.concat(patiosSandino);
   let pi=0;
   for(const [tipo,n] of repartoRural){
    for(let i=0;i<n;i++){
     const p=patios[pi++%patios.length];
     await crear73(tipo,{x:p[0]+(rnd()-.5)*4,z:p[1]+(rnd()-.5)*4,
      r:tipo==='vaca'?6:4.5});
    }
   }
   for(const a of acerasCentro)
    await crear73('perro',{x:a.x,z:a.z,r:7},{centro:true,cruce:a.cruce});
   st.modelos=Object.values(contenedores).filter(Boolean).length;
  }catch(e){st.err=String(e&&e.stack||e);console.error('A73',e);}
 })();
 // ---- Comportamiento y animación procedural ----
 function vehiculoCerca73(x,z){
  for(const v of fleet){
   if(!v.root||v.retired28)continue;
   if(Math.hypot(v.root.position.x-x,v.root.position.z-z)<20)return true;
  }
  return false;
 }
 function nuevoDestino73(an){
  const h=an.hogar;
  for(let i=0;i<16;i++){
   const a=rnd()*6.283,d=Math.sqrt(rnd())*h.r;
   const tx=h.x+Math.cos(a)*d,tz=h.z+Math.sin(a)*d;
   const ok=an.centro?!blocked(tx,tz,an.esp.radio,null,true)
    :sitioRural73(tx,tz,an.esp.radio);
   if(ok){an.tx=tx;an.tz=tz;return true;}
  }
  return false;
 }
 let ultimo73=0;
 scene.onBeforeRenderObservable.add(()=>{
  if(!playing)return;
  const dt=Math.min(.05,Math.max(0,time-ultimo73));ultimo73=time;
  if(dt<=0)return;
  const p=driving&&current?current.root.position:player.root.position;
  const rango=quality==='high'?120:quality==='low'?70:95;
  let activos=0;
  for(const an of animales){
   const pos=an.root.position;
   const dist=Math.hypot(pos.x-p.x,pos.z-p.z);
   const on=dist<rango;
   if(an.root.isEnabled()!==on)an.root.setEnabled(on);
   if(!on)continue;
   activos++;
   an.tEstado-=dt;
   // Voz ocasional solo si el jugador está cerca
   an.vozT-=dt;
   if(an.vozT<=0){an.vozT=14+rnd()*30;if(dist<40)voz73(an.tipo,pos.x,pos.z);}
   if(an.estado==='quieto'||an.estado==='accion'){
    // Picoteo / pastoreo / olfateo: cabeceo del cuerpo hacia el suelo
    const enAccion=an.estado==='accion';
    const ritmo=an.esp.accion==='picoteo'?7:2.2;
    const cabeceo=enAccion?Math.max(0,Math.sin(time*ritmo+an.fase))*.34:0;
    an.cuerpo.rotation.x+= (cabeceo-an.cuerpo.rotation.x)*Math.min(1,dt*10);
    an.cuerpo.rotation.z*=Math.max(0,1-dt*6);
    if(an.tEstado<=0){
     const r=rnd();
     if(an.centro&&an.cruce&&r<.22&&!vehiculoCerca73(pos.x,pos.z)){
      // Cruza la calle con cuidado, al otro lado y de vuelta al hogar
      an.tx=an.cruce.x;an.tz=an.cruce.z;an.cruzando=true;an.estado='camina';
     }else if(r<.62&&nuevoDestino73(an)){
      an.estado='camina';
     }else{
      an.estado=r<.85?'accion':'quieto';
      an.tEstado=1.6+rnd()*3.4;
     }
    }
   }else if(an.estado==='camina'){
    const dx=an.tx-pos.x,dz=an.tz-pos.z,d=Math.hypot(dx,dz);
    if(d<.35){
     if(an.cruzando){ // llegó al otro lado: su hogar pasa a ser esa acera
      const viejo={x:an.hogar.x,z:an.hogar.z};
      an.hogar={x:an.cruce.x,z:an.cruce.z,r:an.hogar.r};
      an.cruce=viejo;an.cruzando=false;
     }
     an.estado=rnd()<.6?'accion':'quieto';an.tEstado=1.4+rnd()*3;
     an.cuerpo.rotation.x=0;an.cuerpo.rotation.z=0;
    }else{
     // Si viene un vehículo mientras cruza, se apura; si aún no entra
     // a la calzada y viene carro, espera en la acera.
     const vel=an.esp.vel*(an.cruzando?1.7:1);
     const paso=Math.min(d,vel*dt);
     const nx=pos.x+dx/d*paso,nz=pos.z+dz/d*paso;
     if(!an.cruzando&&blocked(nx,nz,an.esp.radio,null,true)){
      an.estado='quieto';an.tEstado=.6+rnd();
     }else{
      pos.x=nx;pos.z=nz;
      const rumbo=Math.atan2(dx,dz);
      let giro=rumbo-an.root.rotation.y;
      while(giro>Math.PI)giro-=6.283;while(giro<-Math.PI)giro+=6.283;
      an.root.rotation.y+=giro*Math.min(1,dt*5);
      // Balanceo de caminar: sube/baja y se mece, cabeceo leve
      an.fase+=dt*(an.tipo==='perro'?9:6);
      an.cuerpo.rotation.z=Math.sin(an.fase)*.045;
      an.cuerpo.rotation.x=Math.sin(an.fase*2)*.03;
      pos.y=groundAt(pos.x,pos.z)+Math.abs(Math.sin(an.fase))*.02;
     }
    }
   }
   if(an.estado!=='camina')pos.y=groundAt(pos.x,pos.z);
  }
  st.activos=activos;
 });
}
