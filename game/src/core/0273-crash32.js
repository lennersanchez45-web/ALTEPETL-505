// Choques: daño real por velocidad de cierre y masas, para ambos vehículos.
// También controla el daño visible (puertas/compuerta abiertas, luces,
// espejos y piezas que se arrancan y caen al suelo) y su reparación.
const DAMAGE32={rest:.15,minSpeed:1.1,cooldown:.45,maxLoss:86};
const PARTS32={
 hilux:[
  {key:'tail',match:['Hilux_SRV_rojo'],dangle:28,detach:46},
  {key:'faro',match:['Hilux_SRV_faro'],hide:66},
  {key:'skid',match:['Protector_inferior'],dangle:44,detach:64}
 ],
 landcruiser:[
  {key:'bumper',match:['LandCruiser79_2026_Grafito_parachoques'],dangle:26,detach:44},
  {key:'tail',match:['LandCruiser79_2026_rojo'],dangle:34,detach:54},
  {key:'faro',match:['LandCruiser79_2026_faro'],hide:68},
  {key:'led',match:['LandCruiser79_2026_Luz_diurna_LED'],hide:72}
 ],
 'mototaxi-roja':[
  {key:'flag',match:['Bandera_Nicaragua'],dangle:12,detach:26},
  {key:'fender',match:['Guardafango_delantero'],dangle:32,detach:52},
  {key:'glass',match:['Parabrisas'],hide:60}
 ],
 'canonera-abierta':[
  {key:'canopy',match:['Toldo_azul'],dangle:18,detach:36}
 ],
 pulsar:[
  {key:'tail',match:['Faro_trasero'],dangle:26,detach:44},
  {key:'head',match:['Direccion_faro'],hide:58},
  {key:'headglass',match:['Cristal_NS200'],hide:58}
 ],
 taypan:[
  {key:'tail',match:['Piloto_trasero'],dangle:26,detach:44},
  {key:'head',match:['Direccion_faro'],hide:58},
  {key:'headglass',match:['Cristal_Taypan'],hide:58}
 ]
};
const damage32={falling:[]};

function vehicleMass32(v){return v?.profile?.runningMassKg||v?.profile?.massKg||(v?.bike?160:1500);}
function crashLoss32(v,dv){
 if(!(dv>0))return 0;
 const k=v.bike?1.45:1;
 return clamp((1.05*dv+.038*dv*dv)*k,dv>=1?1.2:0,DAMAGE32.maxLoss);
}
function crash32(v,speed,info){
 const closing=Math.abs(speed||0);
 if(!(closing>=DAMAGE32.minSpeed)||gameplayTime-(v.lastCrash32??-10)<DAMAGE32.cooldown)return;
 v.lastCrash32=gameplayTime;
 const other=info&&info.kind==='vehicle'&&info.other&&info.other!==v?info.other:null;
 const m=vehicleMass32(v),sum=other?m+vehicleMass32(other):m;
 const dvOwn=other?closing*(1+DAMAGE32.rest)*vehicleMass32(other)/sum:closing;
 const dvOther=other?closing*(1+DAMAGE32.rest)*m/sum:0;
 const ownLoss=crashLoss32(v,dvOwn),before=v.condition32??100;
 v.condition32=clamp(before-ownLoss,0,100);
 if(typeof stage32==='object'&&stage32){stage32.collisions=(stage32.collisions||0)+1;stage32.damage=(stage32.damage||0)+ownLoss;}
 let otherLoss=0;
 if(other){
  other.lastCrash32=gameplayTime;
  if(!other.wrecked31){
   otherLoss=crashLoss32(other,dvOther);
   other.condition32=clamp((other.condition32??100)-otherLoss,0,100);
   if(typeof stage32==='object'&&stage32)stage32.damage=(stage32.damage||0)+otherLoss;
   if(other.condition32<=0&&typeof wreckVehicle31==='function')wreckVehicle31(other);
   else if(typeof applyVehicleDamage32==='function')applyVehicleDamage32(other);
  }
  if(other.traffic){
   other.trafficSpeed=Math.max(0,(other.trafficSpeed||0)*(other.panic31>gameplayTime?.6:.25));
   other.panic31=gameplayTime+7;
  }
  other.stuckV4=0;
 }
 if(typeof applyVehicleDamage32==='function')applyVehicleDamage32(v);
 if(v.condition32<=0&&typeof wreckVehicle31==='function')wreckVehicle31(v);
 // Herida al conductor según el cambio brusco de velocidad y el tipo de vehículo.
 let injury=0,down=false;
 if(typeof city!=='undefined'&&city&&city.state&&typeof city.state.health==='number'&&(typeof driving==='undefined'||driving)){
  injury=clamp((dvOwn-(v.bike?4:6))*(v.bike?2.4:1.3),0,55);
  if(injury>0){city.state.health=Math.max(0,city.state.health-injury);if(city.state.health<=0)down=true;}
 }
 if(typeof state!=='undefined'&&state){
  state.longAcceleration=-closing*3;
  state.pitchVelocity=v.bike?-.25:-clamp(closing*.012,.025,.16);
  state.steer*=.65;
 }
 const h=(v===current&&typeof state!=='undefined'&&state)?state.heading:(v.heading||0);
 const heavy=closing>16,pv=v.root.position,ov=other&&other.root?other.root.position:null;
 const impact=V(other?((pv.x+ov.x)*.5):(pv.x-Math.sin(h)*v.length*.43),Math.max(pv.y||0,ov?.y||0)+.65,other?((pv.z+ov.z)*.5):(pv.z-Math.cos(h)*v.length*.43));
 if(typeof effectAt==='function')effectAt(impact,'#c8b69e',heavy?.26:.16,heavy?.34:.22);
 if(typeof impactChips31==='function')impactChips31(impact,dvOwn>16?10:dvOwn>7?6:3);
 if(typeof gunSound31==='function'){gunSound31('crash',impact);if(heavy)gunSound31('metal',impact);}
 if(ownLoss>=2.5||injury>0){
  let msg='Choque · vehículo '+Math.round(v.condition32)+'%';
  if(other&&typeof other.condition32==='number')msg+=' · otro '+Math.round(other.condition32)+'%';
  if(injury>0)msg+=' · salud −'+Math.round(injury);
  if(typeof toast==='function')toast(msg);
 }
 if(down&&typeof hurtPlayer==='function')hurtPlayer(0);
}

// --- Daño visible -----------------------------------------------------------
function captureHome32(m){return {parent:m.parent,pos:m.position.clone(),rot:m.rotation?.clone?m.rotation.clone():{x:0,y:0,z:0},quat:m.rotationQuaternion?m.rotationQuaternion.clone():null,scale:m.scaling?.clone?m.scaling.clone():null};}
function setupVehicleDamage32(v){
 if(!v||v.dmgSetup32)return;
 v.dmgSetup32=true;
 const d=v.dmg32={side:(v.id%2===0?1:-1),applied:-1,pieces:[],doorPhase:{},doors:false};
 if(!v.v4)return;
 d.doors=!!(v.v4.groups&&(v.v4.groups.has('Mover_Puerta_Delantera_Izq')||v.v4.groups.has('Mover_Compuerta_trasera')));
 const cfg=PARTS32[v.name];if(!cfg||!v.root?.getChildMeshes)return;
 const meshes=v.root.getChildMeshes(false);
 for(const def of cfg)for(const mesh of meshes){
  if(!def.match.some(token=>mesh.name.includes(token)))continue;
  if(d.pieces.some(p=>p.mesh===mesh))continue;
  const piece={key:def.key,mesh,home:captureHome32(mesh),stage:0};
  if(def.hide!==undefined){piece.mode='hide';piece.hide=def.hide;}
  else{piece.mode='part';piece.dangle=def.dangle;piece.detach=def.detach;piece.index=d.pieces.length;piece.tilt=(d.pieces.length%2?-1:1)*(def.tilt??.6);}
  d.pieces.push(piece);
 }
}
function restorePart32(p){
 const m=p.mesh;if(!m)return;
 const list=damage32.falling;
 for(let i=list.length-1;i>=0;i--)if(list[i].p===p)list.splice(i,1);
 const home=p.home;
 m.parent=home.parent;
 m.position.copyFrom(home.pos);
 if(home.scale)m.scaling.copyFrom(home.scale);
 if(home.quat)m.rotationQuaternion=home.quat.clone();
 else{m.rotationQuaternion=null;m.rotation.copyFrom(home.rot);}
 m.setEnabled(true);m.computeWorldMatrix(true);
}
function danglePart32(v,p){
 const mesh=p.mesh;if(!mesh)return;
 mesh.setEnabled(true);mesh.computeWorldMatrix(true);
 const world=mesh.getWorldMatrix().clone(),parent=mesh.parent;
 const info=mesh.getBoundingInfo?.(),localCenter=info?.boundingBox?.center||new B.Vector3();
 const center=B.Vector3.TransformCoordinates(localCenter,world);
 const h=(v.heading||v.root?.rotation?.y||0),axis=new B.Vector3(Math.cos(h),0,-Math.sin(h));
 const R=B.Matrix.RotationAxis(axis,p.tilt);
 const T1=B.Matrix.Translation(-center.x,-center.y,-center.z),T2=B.Matrix.Translation(center.x,center.y-.075,center.z);
 const after=T1.multiply(R).multiply(T2).multiply(world);
 const wp=new B.Vector3(),wq=new B.Quaternion(),ws=new B.Vector3();after.decompose(ws,wq,wp);
 mesh.setParent(null);mesh.position.copyFrom(wp);mesh.rotationQuaternion=wq;mesh.scaling.copyFrom(ws);mesh.setParent(parent);
}
function detachPart32(v,p){
 const mesh=p.mesh;if(!mesh)return;
 mesh.setEnabled(true);mesh.computeWorldMatrix(true);
 const world=mesh.getWorldMatrix().clone();
 const wp=new B.Vector3(),wq=new B.Quaternion(),ws=new B.Vector3();world.decompose(ws,wq,wp);
 mesh.setParent(null);mesh.position.copyFrom(wp);mesh.rotationQuaternion=wq;mesh.scaling.copyFrom(ws);
 const h=(v.heading||v.root?.rotation?.y||0),spd=v===current&&typeof driving!=='undefined'&&driving&&typeof state!=='undefined'?state.speed:v.traffic?v.trafficSpeed||0:0;
 const k=p.index??0,sign=p.tilt<0?-1:1,front=/^(bumper|head|headglass|fender|glass|faro)$/.test(p.key)?-1:1;
 const fvx=-Math.sin(h)*spd*.75,fvz=-Math.cos(h)*spd*.75,side=sign*(.55+(k%3)*.22);
 let f=null;for(const e of damage32.falling)if(e.p===p){f=e;break;}
 if(!f){f={p,v};damage32.falling.push(f);}
 f.mesh=mesh;f.rest=false;
 f.vx=fvx+Math.cos(h)*side+(-Math.sin(h))*front*.7;
 f.vz=fvz-Math.sin(h)*side+(-Math.cos(h))*front*.7;
 f.vy=1.15+((k*37)%10)*.07;
 f.rx=sign*2.3;f.ry=((k%3)-1)*1.6;f.rz=1.9*sign;
}
function updateDamage32(dt){
 const list=damage32.falling;if(!list.length||!(dt>0))return;
 for(let i=0;i<list.length;i++){
  const f=list[i],m=f.mesh;if(!m||f.rest)continue;
  f.vy-=9.81*dt;
  m.position.x+=f.vx*dt;m.position.y+=f.vy*dt;m.position.z+=f.vz*dt;
  if(m.rotationQuaternion)m.rotationQuaternion=B.Quaternion.RotationYawPitchRoll(f.ry*dt,f.rx*dt,f.rz*dt).multiply(m.rotationQuaternion);
  m.computeWorldMatrix(true);
  const center=m.getBoundingInfo?.().boundingBox?.centerWorld,cy=center?center.y:m.position.y;
  const g=(typeof groundAt==='function'?groundAt(m.position.x,m.position.z):0)+.03;
  if(cy<=g){
   m.position.y+=g-cy;m.computeWorldMatrix(true);f.rest=true;
   if(typeof impactChips31==='function'&&f.vy<-3)impactChips31(m.position.clone(),3);
  }
 }
}
function applyVehicleDamage32(v){
 if(!v||!v.v4)return;
 if(!v.dmgSetup32)setupVehicleDamage32(v);
 const d=v.dmg32;if(!d)return;
 const dmg=clamp(100-(v.condition32??100),0,100);
 if(Math.abs(dmg-d.applied)<.05)return;
 d.applied=dmg;
 if(d.doors&&typeof originalV4!=='undefined'&&originalV4.seekClip){
  const ph=d.doorPhase,sd=d.side>0?'Der':'Izq',otherSide=d.side>0?'Izq':'Der';
  const setPhase=(key,name,phase)=>{
   phase=clamp(phase,0,1);if(Math.abs((ph[key]??0)-phase)<.008)return;
   ph[key]=phase;if(v.v4.groups&&v.v4.groups.has(name))originalV4.seekClip(v,name,phase);
  };
  setPhase('f','Mover_Puerta_Delantera_'+sd,clamp((dmg-16)/84,0,1)*.95);
  setPhase('r','Mover_Puerta_Trasera_'+sd,clamp((dmg-40)/60,0,1)*.7);
  setPhase('o','Mover_Puerta_Delantera_'+otherSide,clamp((dmg-62)/38,0,1)*.6);
  setPhase('t','Mover_Compuerta_trasera',clamp((dmg-50)/50,0,1)*.85);
 }
 for(const p of d.pieces){
  if(p.mode==='hide'){
   const st=dmg>=p.hide?1:0;
   if(st!==p.stage){p.stage=st;p.mesh.setEnabled(st===0);}
   continue;
  }
  const st=dmg>=p.detach?2:dmg>=p.dangle?1:0;
  if(st===p.stage)continue;
  if(st===2){p.stage=2;detachPart32(v,p);}
  else if(st===1){p.stage=1;danglePart32(v,p);}
  else{p.stage=0;restorePart32(p);}
 }
}
// Deja el vehículo como nuevo (taller, auto-reparación o cambio de garaje).
function repairVehicle32(v){
 if(!v)return;
 v.condition32=100;v.wrecked31=null;v.lastCrash32=-10;
 if(!v.dmgSetup32)setupVehicleDamage32(v);
 const d=v.dmg32;
 if(d&&d.applied!==0){
  d.applied=-1;
  for(const p of d.pieces){
   p.stage=0;
   if(p.mode==='hide')p.mesh.setEnabled(true);
   else restorePart32(p);
  }
  applyVehicleDamage32(v);
 }else if(d)d.applied=-1;
}
