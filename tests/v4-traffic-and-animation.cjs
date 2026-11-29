"use strict";
// Regresiones sin WebGL: carriles, vehículo estacionado, peatón jugador y animaciones ocultas.
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const read=name=>fs.readFileSync(path.join(__dirname,"../game/src/vehicles/",name),"utf8");
const vec=(x=0,z=0)=>({x,y:0,z,set(a,b,c){this.x=a;this.y=b;this.z=c;},clone(){return vec(this.x,this.z);}});
const node=(x,z)=>({position:vec(x,z),rotation:vec(),enabled:true,setEnabled(v){this.enabled=v;},isEnabled(){return this.enabled;}});
const car=(id,x,z)=>({name:"hilux",id,streamV4:true,traffic:true,root:node(x,z),width:1.77,length:5.28,heading:Math.PI,trafficSpeed:0,route:{axis:"z",lane:x,target:1}});
function context(fleet,hero){
 const ctx={fleet,player:{root:node(...hero)},current:null,driving:false,traffic23:{cars:[]},pedestrians:[],
  inWorld:()=>true,blocked:()=>false,roadSurface50:()=>0,updateTrafficSignals23(){},originalV4:{animateWheels(){}},
  clamp:(x,a,b)=>Math.max(a,Math.min(b,x)),phase:"green",trafficPhase28(){return ctx.phase;}};
 vm.createContext(ctx);vm.runInContext(read("0369-step-fleet13.js"),ctx);return ctx;
}
{ // Sentidos opuestos usan carriles distintos, siempre a la derecha.
 const ctx=context([],[0,0]);
 for(const axis of ["x","z"])assert.notEqual(ctx.trafficLaneV4(axis,37,1),ctx.trafficLaneV4(axis,37,-1));
 assert(ctx.trafficLaneV4("z",0,1)<0);assert(ctx.trafficLaneV4("x",0,1)>0);
}
{ // El carro que dejó el jugador no arranca solo; al alejarse sí se recicla.
 const v=car(0,0,20);v.traffic=false;v.playerHeld=true;
 const ctx=context([v],[0,0]);
 for(let i=0;i<300;i++)ctx.stepFleet13(1/30);
 assert.equal(v.traffic,false);assert.equal(v.root.position.z,20);
 ctx.player.root.position.set(0,0,400);ctx.streamTrafficV4(1.1);assert.equal(v.playerHeld,false);
}
{ // No atropella al jugador a pie.
 const v=car(0,0,0),ctx=context([v],[0,4]);v.trafficSpeed=4.8;
 for(let i=0;i<90;i++)ctx.stepFleet13(1/30);
 assert.equal(v.root.position.z,0);
}
{ // Un vehículo detrás no frena al de adelante.
 const rear=car(0,0,0),front=car(1,0,5),ctx=context([rear,front],[50,0]);
 for(let i=0;i<30;i++)ctx.stepFleet13(1/30);
 assert(front.root.position.z>5.5,"El de adelante debe avanzar");
}
{ // Se detiene antes del cruce en rojo y avanza en verde, en ambos sentidos.
 for(const axis of ["x","z"])for(const target of [1,-1]){
  const v=car(0,0,0);v.route={axis,target,lane:0};
  const ctx=context([v],[80,80]);v.route.lane=ctx.trafficLaneV4(axis,37,target);
  v.heading=axis==="x"?-target*Math.PI/2:(target>0?Math.PI:0);
  const start=37-target*30;
  v.root.position.set(axis==="x"?start:v.route.lane,0,axis==="z"?start:v.route.lane);
  const front=()=>(37-v.root.position[axis])*target-v.length/2;
  ctx.phase="red";for(let i=0;i<600;i++)ctx.stepFleet13(1/60);
  assert(front()>7.8&&front()<9.2,"Debe parar en la línea: "+front());
  ctx.phase="green";for(let i=0;i<180;i++)ctx.stepFleet13(1/60);
  assert(front()<4,"Debe cruzar en verde: "+front());
 }
}
{ // Sigue al de adelante sin tocarlo y frena suave hasta detenerse.
 const rear=car(0,0,0),front=car(1,0,22);front.traffic=false;front.streamV4=false;
 const ctx=context([rear,front],[50,0]);let previous=0,hardest=0;
 for(let i=0;i<600;i++){ctx.stepFleet13(1/60);hardest=Math.max(hardest,(previous-rear.trafficSpeed)*60);previous=rear.trafficSpeed;}
 const gap=front.root.position.z-rear.root.position.z-rear.length;
 assert(gap>.3&&gap<2.5,"Distancia final: "+gap);assert(hardest<5,"Frenazo: "+hardest);assert(rear.trafficSpeed<.2);
}
{ // En los cruces a veces dobla: llega a la otra calle, en su carril y sin saltos.
 const turned=new Set();
 for(let id=0;id<24;id++){
  const v=car(id,0,0),ctx=context([v],[80,80]);
  const lane=ctx.trafficLaneV4("z",-111,1);v.route={axis:"z",lane,target:1,min:-249,max:249};v.root.position.set(lane,0,-70);v.streamV4=false;
  let last={x:lane,z:-70};
  for(let i=0;i<900&&v.route.axis==="z"&&v.root.position.z<0;i++){
   ctx.stepFleet13(1/30);
   assert(Math.hypot(v.root.position.x-last.x,v.root.position.z-last.z)<.35,"Salto en la curva");last=v.root.position.clone();
  }
  if(v.route.axis!=="x")continue;
  assert.equal(v.route.lane,ctx.trafficLaneV4("x",-37,v.route.target));
  assert(Math.abs(v.root.position.z-v.route.lane)<.05);turned.add(v.route.target);
 }
 assert.equal(turned.size,2,"Debe doblar a ambos lados");
}
{ // Al volver al mismo cruce por otra calle no reutiliza el giro anterior.
 for(let id=0;id<24;id++){
  const v=car(id,0,0),ctx=context([v],[80,80]);v.streamV4=false;
  const lane=ctx.trafficLaneV4("z",-111,1);v.route={axis:"z",lane,target:1,min:-249,max:249};v.root.position.set(lane,0,-60);
  for(let i=0;i<90;i++)ctx.stepFleet13(1/30);
  const own=ctx.trafficLaneV4("x",-37,-1);v.route={axis:"x",lane:own,target:-1,min:-249,max:249};
  v.root.position.set(-80,0,own);v.heading=Math.PI/2;v.commitV4=null;v.turnV4=null;
  let last=v.root.position.clone();
  for(let i=0;i<600;i++){ctx.stepFleet13(1/30);const q=v.root.position;assert(Math.hypot(q.x-last.x,q.z-last.z)<.35,"Salto por un giro viejo");last=q.clone();}
 }
}
{ // Donde la calle termina da la vuelta y regresa por el otro carril.
 const v=car(0,0,0),ctx=context([v],[80,80]);
 const lane=ctx.trafficLaneV4("z",-111,1);v.route={axis:"z",lane,target:1,min:-249,max:249};v.root.position.set(lane,0,225);v.streamV4=false;
 for(let i=0;i<900;i++)ctx.stepFleet13(1/30);
 assert.equal(v.route.target,-1);assert.equal(v.route.lane,ctx.trafficLaneV4("z",-111,-1));
 assert(v.root.position.z<225&&Math.abs(v.root.position.x-v.route.lane)<.05);
}
{ // Las animaciones de personajes ocultos se detienen y se reanudan.
 let before;
 const group=name=>({name:"originalV4_1_"+name,from:0,to:30,isPlaying:false,start(){this.isPlaying=true;},stop(){this.isPlaying=false;}});
 const groups=["Idle","Walk"].map(group);
 class TransformNode{constructor(){this.rotation={};this.position={};this.on=true;}getChildMeshes(){return [];}isEnabled(){return this.on;}}
 const container={rootNodes:[],animationGroups:[],instantiateModelsToScene:()=>({rootNodes:[],animationGroups:groups}),dispose(){}};
 const ctx={B:{TransformNode,SceneLoader:{LoadAssetContainerAsync:async()=>({...container,animationGroups:["Idle","Walk","Run","Punch_L","Punch_R"].map(name=>({name,stop(){}}))})}},
  scene:{onBeforeAnimationsObservable:{add(f){before=f;return f;}}},contactShadow:()=>({}),loadYield25:async()=>{},inflate:async x=>x,
  bytes:()=>{const b=new Uint8Array(20);b.set([103,108,84,70]);new DataView(b.buffer).setUint32(8,20,true);return b;}};
 const ids=["01_mateo","02_ernesto","03_daniel","04_luis","05_rafael","06_valeria","07_marisol","08_xiomara","09_rosa","10_elena"];
 const cars=["hilux","landcruiser","pulsar","taypan","mototaxi-roja","canonera-abierta"];
 const spec=JSON.stringify({characters:ids.map(id=>({id})),vehicles:cars.map(id=>({id}))});
 ctx.document={readyState:"complete",getElementById:id=>({textContent:id==="v4-original-specifications"?spec:"",dataset:{},remove(){}})};
 vm.createContext(ctx);vm.runInContext(read("0286a-original-v4-runtime.js")+";this.api=originalV4;",ctx);
 (async()=>{
  await ctx.api.prepare("people");
  const p=ctx.api.makePerson(1),[idle,walk]=groups;
  assert(idle.isPlaying);p.root.on=false;before();assert(!idle.isPlaying);
  ctx.api.setClip(p,"Walk");assert(!walk.isPlaying);
  p.root.on=true;before();assert(walk.isPlaying&&!idle.isPlaying);
  console.log("V4_TRAFFIC_AND_ANIMATION_OK");
 })().catch(e=>{console.error(e);process.exit(1);});
}
{ // El golpe avanza, impacta una sola vez (incluso con cuadros lentos) y libera la caminata.
 for(const dt of [1/60,.5]){
  let hits=0,poses=0;
  const ctx={actionTimer:0,equipped:"hands",lastAction:0,time:0,gameplayTime:20,playing:true,driving:false,city:{state:{}},
   expansion29:{combat:{lastHand:"r"}},stage38:{hitEvents:0},Combat29:{strike:()=>true},toast(){},startAudio(){},tone(){},V:()=>({}),
   clamp:(x,a,b)=>Math.max(a,Math.min(b,x)),cityHitActor(){hits++;},originalV4:{setClip(){},stopLoop(){},seekClip(){poses++;}},updateEquipmentPose(){},cityPunch(){}};
  vm.createContext(ctx);vm.runInContext(fs.readFileSync(path.join(__dirname,"../game/src/engine/0264-install-combat38.js"),"utf8"),ctx);
  ctx.installCombat38();ctx.cityPunch();
  const person={root:{rotation:{y:0},position:{}}};
  for(let i=0;i<90;i++)ctx.updateEquipmentPose(person,dt);
  assert.equal(hits,1);assert(poses>0);assert.equal(ctx.updateEquipmentPose(person,dt),false);
 }
}
{ // Las sombras omiten piezas pequeñas y bajan su frecuencia solo con carga.
 const mesh=(name,radius,small)=>({name,smallDetail:small,isEnabled:()=>true,isVisible:true,visibility:1,isDisposed:()=>false,getTotalVertices:()=>10,
  getBoundingInfo:()=>({boundingSphere:{radiusWorld:radius,centerWorld:{x:0,y:0,z:0}}})});
 const map={};
 const ctx={shadow:{getShadowMap:()=>map},homeMode:false,driving:false,state:{speed:0},quality:"medium",stage42:{},stage35:{controller:{ratio:1}},
  player:{root:{position:{x:0,z:0}}},scene:{meshes:[mesh("carro",2),mesh("manija",.1),mesh("ojo",.3,true)]}};
 ctx.current=null;vm.createContext(ctx);vm.runInContext(fs.readFileSync(path.join(__dirname,"../game/src/rendering/0396-shadow-list42.js"),"utf8"),ctx);
 ctx.shadowList42();assert.equal(map.renderList.map(m=>m.name).join(),"carro");assert.equal(map.refreshRate,1);
 ctx.stage35.controller.ratio=.7;ctx.shadowList42();assert.equal(map.refreshRate,2);
 ctx.current={root:ctx.player.root};ctx.driving=true;ctx.state.speed=20;ctx.shadowList42();assert.equal(map.refreshRate,1);
}
{ // Atrapado dentro de un vehículo se puede salir; una pared sigue frenando.
 const ctx={blocked:(x,z,r,ignore,vehicles=true)=>x>=2||vehicles&&Math.abs(x)<1};
 vm.createContext(ctx);vm.runInContext(fs.readFileSync(path.join(__dirname,"../game/src/core/0052-slide.js"),"utf8"),ctx);
 const p={x:0,z:0};ctx.slide(p,1.5,0,.3);assert(p.x>1.4);
 ctx.slide(p,2,0,.3);assert(p.x<2);
 ctx.slide(p,-2,0,.3);assert(p.x>=1,"Desde fuera no se puede volver a entrar");
}
{ // No se baja del otro lado de un muro ni a velocidad.
 const toasts=[],ctx={blocked:(x,z,r)=>x>1.0&&x<1.2,V:(x,y,z)=>({x,y,z}),roadSurface50:()=>0,driving:true,state:{speed:9},toast:m=>toasts.push(m)};
 vm.createContext(ctx);vm.runInContext(read("0346-safe-vehicle-exit.js")+read("0347-change-drive.js"),ctx);
 const v={width:1.8,heading:0,root:{position:{x:0,z:0}}};
 assert(ctx.safeVehicleExit(v).x<0,"Debe usar el lado sin muro");
 ctx.changeDrive();assert.equal(ctx.driving,true);assert.equal(toasts.length,1);
}
{ // Los peatones se apartan del vehículo del jugador.
 const ctx=context([],[0,0]);ctx.state={x:0,z:0,heading:0,speed:6};ctx.gameplayTime=1;
 const q={root:node(.2,-1)};ctx.pedestrians.push(q);
 ctx.clearPedestriansV4({width:1.8,length:5,root:node(0,0)});
 assert(Math.abs(q.root.position.x)>1.2);assert(q.fleeUntil>1);
}
