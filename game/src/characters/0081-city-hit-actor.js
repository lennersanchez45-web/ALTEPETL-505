function punchVehicle32(p,dir,range){
 if(typeof fleet==='undefined'||typeof damageVehicle31!=='function'||!p)return null;
 const reach=Math.max(1.05,range*.62),px=p.x+dir.x*reach,pz=p.z+dir.z*reach;
 let best=null,bd=Infinity;
 for(const v of fleet){
  if(!v||!v.root||v.retired28||(typeof current!=='undefined'&&v===current))continue;
  if(typeof v.root.isEnabled==='function'&&!v.root.isEnabled())continue;
  const h=v.heading??v.root.rotation?.y??0,c=Math.cos(h),s=Math.sin(h),dx=px-v.root.position.x,dz=pz-v.root.position.z;
  const lx=c*dx-s*dz,lz=-(s*dx+c*dz);
  if(Math.abs(lx)>(v.width||1.8)*.5+.24||Math.abs(lz)>(v.length||4.2)*.5+.24)continue;
  const d=lx*lx+lz*lz;if(d<bd){bd=d;best=v;}
 }
 if(!best)return null;
 damageVehicle31(best,best.bike?3.2:2.4);
 if(typeof gunSound31==='function')gunSound31('metal',best.root.position);
 if(typeof effectAt31==='function')effectAt31(V(px,(p.y||0)+.95,pz),'#ffd27a',.12,.10);
 if(typeof toast==='function')toast('Golpe al vehículo · '+Math.round(best.condition32??100)+'%');
 return best;
}
function cityHitActor(p,dir,gun,range,damage){
 let hit=null,dist=range;
 for(const a of [...city.actors,...pedestrians]){
  if(a.downUntil||!a.root.isEnabled?.())continue;
  const delta=a.root.position.subtract(p);delta.y=0;
  const along=B.Vector3.Dot(delta,dir),side=delta.subtract(dir.scale(along)).length();
  if(along>.05&&along<dist&&side<.55&&!blockedShot(p,dir,along)){hit=a;dist=along;}
 }
 if(hit){
  hit.hp=(hit.hp??100)-damage;
  hit.fleeUntil=gameplayTime+8;
  hit.impact32=gameplayTime+.45;
  if(hit.role==='gang')for(const a of city.actors)if(a.role==='gang'&&a.zone.id===hit.zone.id)a.provoked25=gameplayTime+12;
  effectAt(hit.root.position.add(V(0,1,0)),'#d8b387',.15,.2);
  if(typeof gunSound31==='function')gunSound31('hit',hit.root.position);
  if(typeof impactChips31==='function')impactChips31(hit.root.position.add(V(0,1.05,0)),2);
  if(hit.hp<=0){
   if(typeof knockDown31==='function')knockDown31(hit,dir);
   else{hit.downUntil=gameplayTime+30;hit.root.setEnabled(false);hit.contact?.setEnabled(false);}
  }else if(!gun){
   // El golpe empuja al NPC un poco hacia atrás si hay espacio libre.
   const push=.30,nx=hit.root.position.x+dir.x*push,nz=hit.root.position.z+dir.z*push;
   if(typeof blocked!=='function'||!blocked(nx,nz,.25,hit,false)){hit.root.position.x=nx;hit.root.position.z=nz;}
  }
  if(hit.role!=='gang')CityRules.report(city.state,hit.role==='police'?3:2,gameplayTime);
  else if(city.state.wanted===0&&city.actors.some(a=>a.role==='police'&&B.Vector3.Distance(a.root.position,p)<30))CityRules.report(city.state,1,gameplayTime);
  toast('Impacto · '+(hit.role==='gang'?'enemigo':hit.role==='police'?'policía':'peatón'));
 }else if(!gun){
  const car=punchVehicle32(p,dir,range);
  if(car)return car;
 }
 if(gun){
  city.shots++;
  for(const a of pedestrians)a.fleeUntil=gameplayTime+5;
  if(!hit&&city.actors.some(a=>a.role!=='gang'&&B.Vector3.Distance(a.root.position,p)<35&&!blockedShot(p,a.root.position.subtract(p).normalize(),B.Vector3.Distance(a.root.position,p))))CityRules.report(city.state,Math.max(1,city.state.wanted),gameplayTime);
 }
 return hit;
}
