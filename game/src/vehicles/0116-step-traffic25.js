// Bloque 16: el snapshot de flota y la lista de peatones se construían una
// vez por vehículo y frame (filter/map de toda la flota y de todos los
// peatones, ~18 veces). Ahora se comparten por frame: todos los vehículos
// planifican desde el mismo estado de inicio de frame, sin bajar calidad.
let trafficFrameCache25=null;
function trafficFrame25(){
 const frame=typeof scene!=='undefined'&&scene.getFrameId?scene.getFrameId():-1;
 if(trafficFrameCache25&&trafficFrameCache25.frame===frame&&trafficFrameCache25.time===gameplayTime)return trafficFrameCache25;
 const snapshots=fleetSnapshot25(),byId=new Map();
 // Bloque 19: extents por snapshot una vez por frame; plan() los reutiliza
 // en vez de recalcular seno/coseno por vehículo, cruce y vecino.
 for(const o of snapshots){o.extX=Logic25.extent(o,'x');o.extZ=Logic25.extent(o,'z');byId.set(o.id,o);}
 const peopleRefs=[...pedestrians,...city.actors,...(!homeMode&&!driving?[player]:[])].filter(p=>!p.downUntil);
 const people=peopleRefs.map(p=>({x:p.root.position.x,z:p.root.position.z,y:p.root.position.y}));
 trafficFrameCache25={frame,time:gameplayTime,snapshots,byId,peopleRefs,people,levels:new Map()};
 return trafficFrameCache25;
}
function trafficPeopleRefs25(){return trafficFrame25().peopleRefs;}
function trafficLevel25(frame,y){
 let level=frame.levels.get(y);
 if(!level){
  const vehicles=frame.snapshots.filter(o=>Math.abs(o.y-y)<2.8);
  level={
   vehicles,
   byId:new Map(vehicles.map(o=>[o.id,o])),
   people:frame.people.filter(p=>Math.abs(p.y-y)<2.8)
  };
  frame.levels.set(y,level);
 }
 return level;
}
function stepTraffic25(v,dt){
 const r=v.route,frame=trafficFrame25(),base=frame.byId.get(v.id);
 const snap={...base,...r,x:v.root.position.x,z:v.root.position.z,y:v.root.position.y,speed:v.trafficSpeed,cruise:v.bike?5.4:6.2};
 const level=trafficLevel25(frame,v.root.position.y);
 const sameLevel=level.vehicles.some(o=>o.id===v.id)?level.vehicles:[...level.vehicles,snap];
 if(overpass50.installed)simulation25.traffic.locks.delete('37,-37');
 const bridgePhase=(axis,c,center)=>overpass50.installed&&(axis==='z'&&center===37&&c===-37||axis==='x'&&center===-37&&c===37)?'green':trafficPhase28(axis,c,center);
 const plan=simulation25.traffic.plan(snap,sameLevel,level.people,bridgePhase,level.byId);
 const acc=plan.speed<v.trafficSpeed?3:1.15;
 v.trafficSpeed+=clamp(plan.speed-v.trafficSpeed,-acc*dt,acc*dt);
 let delta=Math.min(v.trafficSpeed*dt,plan.moveLimit);
 const half=v.length/2,x=v.root.position.x+(r.axis==='x'?r.dir*delta:0),z=v.root.position.z+(r.axis==='z'?r.dir*delta:0);
 const hit=[-half,0,half].some(o=>blocked(x+(r.axis==='x'?r.dir*o:0),z+(r.axis==='z'?r.dir*o:0),v.width/2+.04,v,true));
 if(!hit){v.root.position.x=x;v.root.position.z=z;v.spin-=delta/v.radius;}
 else{v.trafficSpeed=0;plan.reason='obstacle';}
 v.reason=plan.reason;v.waitTime=v.trafficSpeed<.15?(v.waitTime||0)+dt:0;
 const coord=r.axis==='x'?v.root.position.x:v.root.position.z;
 if(coord>r.max||coord<r.min){
  const entry=r.dir>0?r.min:r.max,ex=r.axis==='x'?entry:r.lane,ez=r.axis==='z'?entry:r.lane,p=driving?current.root.position:player.root.position;
  if(Math.hypot(ex-p.x,ez-p.z)>75&&!blocked(ex,ez,v.width/2+.2,v,true)){v.root.position.set(ex,groundAt(ex,ez),ez);v.trafficSpeed=0;traffic23.respawns++;}
  else v.trafficSpeed=0;
 }
 for(const [k,p] of Object.entries(v.parts))if(k.startsWith('wheel'))p.rotation.x=v.spin;
}
