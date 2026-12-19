// Etapa 77: 12 vehículos aprobados por Lenner en foto, integrados.
// Modelos CC0 de Mint preparados en Blender (scripts/blender_vehiculos77.py):
// escala real, ruedas separadas que ruedan y delanteras que giran con la
// dirección, placa propia sobre emblemas de marca. Cada modelo aparece
// estacionado en acera (conducible) y seis entran al tráfico reutilizando
// el pool con streaming existente. La moto delivery activa repartos:
// al subirte te marca un destino y al llegar cobrás en córdobas.
// Culling por distancia del sistema de flota (70 m estacionado, 110 m
// tráfico); instancias compartidas por modelo, sin crear mallas por cuadro.
function installVehiculos77(){
 if(stage42.vehiculos77)return;
 const st=stage42.vehiculos77={total:0,trafico:0,estacionados:0,modelos:0,
  repartos:0,err:null};
 const base77=()=>location.pathname.replace(/[^/]*$/,'')+'assets/vehiculos77/';
 // nombre: [etiqueta, tipo, ancho, largo, wheelbase, radioRueda, velMax]
 const CAT77={
  'moto-delivery':['Moto delivery Nagua','moto',.75,2.05,1.35,.31,26],
  'moto-roja':['Moto de trabajo roja','moto',.72,2.0,1.32,.30,27],
  'scooter':['Scooter plateada','moto',.70,1.9,1.25,.28,24],
  'moto-cross':['Moto cross naranja','moto',.80,2.1,1.42,.34,28],
  'pickup-azul':['Pickup azul doble cabina','carro',1.95,5.1,3.1,.41,34],
  'pickup-campo':['Pickup de campo con pacas','carro',1.9,5.0,3.0,.40,32],
  'taxi':['Taxi blanco','carro',1.75,4.5,2.7,.34,33],
  'sedan':['Sedán verde','carro',1.78,4.6,2.75,.34,33],
  'hatchback':['Hatchback azul','carro',1.75,4.1,2.55,.34,33],
  'suv':['SUV compacta','carro',1.85,4.4,2.7,.36,34],
  'van-reparto':['Van de reparto','carro',1.9,4.8,2.95,.37,31],
  'microbus':['Microbús blanco','carro',1.95,5.2,3.2,.38,30]};
 const contenedores={};
 async function modelo77(nombre){
  if(!contenedores[nombre])contenedores[nombre]=(async()=>{
   const r=await fetch(base77()+nombre+'-opt.glb');
   if(!r.ok)throw Error(nombre+' '+r.status);
   const data=new Uint8Array(await r.arrayBuffer());
   return B.SceneLoader.LoadAssetContainerAsync('',data,scene,null,'.glb');
  })().catch(e=>{contenedores[nombre]=null;
   console.warn('Vehiculos77 sin modelo',nombre,e);return null;});
  return contenedores[nombre];
 }
 let id77=7700;
 async function crear77(nombre,x,z,heading,op={}){
  const [label,tipo,width,length,wheelbase,radius,maxSpeed]=CAT77[nombre];
  const cont=await modelo77(nombre);
  if(!cont)return null;
  const inst=cont.instantiateModelsToScene(n=>n+'77',false);
  const root=new B.TransformNode('vehiculo77_'+nombre+'_'+id77,scene);
  const visual=new B.TransformNode('carroceria77',scene);
  visual.parent=root;
  // El GLB trae el frente hacia +Z; el juego conduce con frente -Z.
  visual.rotation.y=Math.PI;
  for(const nodo of inst.rootNodes)nodo.parent=visual;
  const ruedas=[];
  for(const m of root.getChildMeshes()){
   m.isPickable=false;m.receiveShadows=true;
   if(/rueda_/.test(m.name)){
    // Pivote de dirección para las delanteras; la rueda rueda sobre X.
    const pivote=new B.TransformNode('pivote77',scene);
    pivote.parent=m.parent;
    pivote.position.copyFrom(m.position);
    m.parent=pivote;m.position.set(0,0,0);
    ruedas.push({mesh:m,pivote,delantera:/rueda_del/.test(m.name)});
   }
  }
  root.position.set(x,groundAt(x,z),z);
  root.rotation.y=heading;
  const moto=tipo==='moto';
  descriptions[nombre]=[label,'Vehículo nuevo de Nagua City',
   moto?'Motocicleta':'Carro'];
  VEHICLE_PROFILES[nombre]={label,variant:moto?'Motocicleta':'Carro',
   source:null,runningMassKg:moto?150:1600,hp:moto?16:130,
   torqueNm:moto?14:280,peakRpm:moto?8000:4500,maxSpeed,brake:8.5,grip:.85};
  const steering=new B.TransformNode('steering77',scene);
  steering.parent=root;
  const v={name:nombre,id:id77++,root,visual,mount:visual,heading,
   meta:{radius,width,length,wheelbase,mass:moto?150:1600,
    seat:[0,1,0],steeringPivot:[0,1,0],hands:[.4,1,0]},
   radius,wheelbase,width,length,maxSpeed,bike:moto,caponera:false,
   bus:nombre==='microbus',bicycle:false,
   parts:{steering,body:visual},traffic:false,garage:false,
   spin:0,phase:0,distance:0,profile:{...VEHICLE_PROFILES[nombre]},
   veh77:{ruedas,giro:0},
   // animateWheels de la flota V4 no debe tocar estos: sin clips de rueda.
   v4:{id:nombre,info:{wheels:[]},groups:new Map(),roll:0,
    lastPosition:root.position.clone(),lastDirection:null}};
  v.contact=contactShadow('Sombra vehiculo77 '+v.id,width*1.12,length*.85);
  fleet.push(v);
  st.total++;
  if(op.trafico)st.trafico++;else st.estacionados++;
  return v;
 }
 // Estacionado en acera: buscar hueco libre junto a la avenida sin
 // bloquear la calzada (desplazamientos laterales crecientes).
 function huecoAcera77(x,z,heading,width){
  for(const d of [0,3,-3,6,-6,10,-10,14,-14]){
   const nx=x+Math.cos(heading)*d,nz=z-Math.sin(heading)*d;
   if(inWorld(nx,nz)&&!blocked(nx,nz,width*.55,null,true))return[nx,nz];
  }
  return null;
 }
 // Un ejemplar de cada modelo estacionado en acera por la ciudad y los
 // barrios; la pickup de campo junto a la hacienda, la delivery en el centro.
 const ESTACIONADOS77=[
  ['moto-delivery',-29.5,86,0],['moto-roja',-340,30,Math.PI/2],
  ['scooter',44.5,64,0],['moto-cross',-315,150,Math.PI/2],
  ['pickup-azul',118.5,-40,0],['pickup-campo',-330,205,Math.PI/2],
  ['taxi',-36,30,0],['sedan',-102.5,-96,Math.PI],
  ['hatchback',36,150,0],['suv',-176.5,60,Math.PI],
  ['van-reparto',110.5,120,0],['microbus',-110.5,-150,Math.PI]];
 // Seis al tráfico con el mismo pool/streaming de la flota V4.
 const TRAFICO77=['taxi','sedan','hatchback','suv','microbus','moto-delivery'];
 (async()=>{
  try{
   for(const [nombre,x,z,heading] of ESTACIONADOS77){
    const hueco=huecoAcera77(x,z,heading,CAT77[nombre][2]);
    if(hueco)await crear77(nombre,hueco[0],hueco[1],heading);
   }
   const centers=[-111,-37,37,111],levels=[-148,-74,0,74,148,222];
   for(let i=0;i<TRAFICO77.length;i++){
    const nombre=TRAFICO77[i],axis=i%2?'x':'z';
    const center=centers[i%centers.length];
    const target=i%2?1:-1,lane=trafficLaneV4(axis,center,target);
    const along=levels[(i*2+1)%levels.length];
    const x=axis==='x'?along:lane,z=axis==='z'?along:lane;
    const heading=axis==='x'?-target*Math.PI/2:(target>0?Math.PI:0);
    const v=await crear77(nombre,x,z,heading,{trafico:true});
    if(!v)continue;
    v.traffic=true;v.streamV4=true;v.retired28=false;v.trafficSpeed=0;
    v.route={axis,lane,min:-210,max:230,target};
    if(!inWorld(x,z)||blocked(x,z,v.width*.52,v,true)){
     v.root.position.set(1900+i*7,0,1900);
     v.streamV4NeedsPlace=true;
    }
   }
   st.modelos=Object.values(contenedores).filter(Boolean).length;
  }catch(e){st.err=String(e&&e.stack||e);console.error('V77',e);}
 })();
 // ---- Ruedas: ruedan con la velocidad y las delanteras giran ----
 // ---- Reparto delivery: destino marcado y cobro al llegar ----
 const DESTINOS77=[[-340,37,'Ciudad Sandino'],[-29,90,'el centro'],
  [45,140,'la avenida sur'],[-111,-60,'el barrio oeste'],
  [119,60,'el barrio este'],[-338,152,'Barrio La Quebrada'],
  [37,-148,'la avenida norte'],[-176,20,'el malecón']];
 let reparto77=null,ultimo77=0,eraDelivery77=false;
 scene.onBeforeRenderObservable.add(()=>{
  if(!playing)return;
  const dt=Math.min(.05,Math.max(0,time-ultimo77));ultimo77=time;
  if(dt<=0)return;
  const hero=driving&&current?current.root.position:player.root.position;
  for(const v of fleet){
   if(!v.veh77||!v.root.isEnabled())continue;
   if(Math.hypot(v.root.position.x-hero.x,v.root.position.z-hero.z)>120)
    continue;
   const vel=v===current&&driving?state.speed:(v.traffic?v.trafficSpeed||0:0);
   if(Math.abs(vel)<.01&&v!==current)continue;
   v.veh77.giro+=vel*dt/v.radius;
   const dir=v===current&&driving?state.steer||0:0;
   for(const r of v.veh77.ruedas){
    r.mesh.rotation.x=v.veh77.giro;
    if(r.delantera)r.pivote.rotation.y+=
     ((dir*.45)-r.pivote.rotation.y)*Math.min(1,dt*8);
   }
  }
  // Reparto en moto delivery
  const enDelivery=driving&&current&&current.name==='moto-delivery';
  if(enDelivery&&!eraDelivery77&&!reparto77){
   const d=DESTINOS77[Math.floor(Math.random()*DESTINOS77.length)];
   reparto77={x:d[0],z:d[1],nombre:d[2],
    paga:80+Math.round(Math.random()*7)*10};
   waypoint={x:d[0],z:d[1],label:'Reparto · '+d[2],reparto77:true};
   toast('Reparto Nagua Delivery: llevá el pedido a '+d[2]+
    ' · pagan C$'+reparto77.paga);
  }
  eraDelivery77=enDelivery;
  if(reparto77&&enDelivery){
   const p=current.root.position;
   if(Math.hypot(p.x-reparto77.x,p.z-reparto77.z)<9){
    city.state.cash+=reparto77.paga;st.repartos++;
    if(typeof saveCity==='function')saveCity();
    toast('Pedido entregado · +C$'+reparto77.paga);
    reparto77=null;
    if(waypoint&&waypoint.reparto77)waypoint=null;
   }
  }
 });
}
