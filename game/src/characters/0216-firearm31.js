// Armas: disparo con impacto en personas, motoristas, vehículos y paredes;
// caídas, averías, humo, puntería sobre el hombro y mira en pantalla.
const GUNS31={
 pistol:{name:'Pistola',delay:.32,range:70,damage:34,spread:.010,kick:.016,vehicle:7,auto:false,mag:12,reload:1.25,falloffStart:22,falloffEnd:70,falloffMin:.55},
 rifle:{name:'Rifle',delay:.13,range:100,damage:30,spread:.016,kick:.012,vehicle:8,auto:true,mag:30,reload:1.65,falloffStart:45,falloffEnd:100,falloffMin:.7}
};
const GUN_GOODS31=[
 {label:'Balas de pistola · 24',type:'ammo',weapon:'pistol',amount:24,price:60},
 {label:'Rifle',type:'weapon',weapon:'rifle',price:600},
 {label:'Balas de rifle · 60',type:'ammo',weapon:'rifle',amount:60,price:110}
];
const gunplay31={mouse:false,rightMouse:false,blend:0,ready31:0,clock:0,puffs:[],next:0,kills:0,vehicleHits:0,runOver:0,warned:-10};

function gunMag31(weapon){return GUNS31[weapon]?.mag||(weapon==='pistol'?12:30);}
function gunReloadTime31(weapon){return GUNS31[weapon]?.reload||(weapon==='pistol'?1.25:1.65);}
// La bala pierde fuerza con la distancia: el cuerpo a cuerpo pega todo y el
// blanco lejano recibe un porcentaje decreciente hasta el mínimo del arma.
function damageFalloff31(spec,distance){
 const start=spec.falloffStart??spec.range*.35,end=spec.falloffEnd??spec.range,min=spec.falloffMin??.6;
 if(distance<=start)return 1;
 const k=clamp((distance-start)/Math.max(1,end-start),0,1);
 return 1-k*(1-min);
}

function firearm31(){
 const spec=GUNS31[equipped];if(!spec)return;
 if(!playing||driving||reloadWeapon||city.state.health<=0||gameplayTime-(arsenal31.lastFire??-10)<spec.delay)return;
 if(!(ammo[equipped]>0)){
  arsenal31.lastFire=gameplayTime;gunSound31('empty');
  if(city.state.reserve[equipped]>0)reloadItem();else toast('Sin balas. Comprá en la Ferretería El Camino.');
  return;
 }
 arsenal31.lastFire=gameplayTime;lastAction=time;actionTimer=.20;
 const facing=V(-Math.sin(player.root.rotation.y),0,-Math.cos(player.root.rotation.y)),origin=muzzle31(facing);
 const dir=spreadShot31(shotDirection31(origin),spec);
 if(!expansion29.combat.aim)player.root.rotation.y=Math.atan2(-dir.x,-dir.z);
 const hit=traceShot31(origin,dir,spec.range),end=origin.add(dir.scale(hit.distance));
 ammo[equipped]--;arsenal31.shots++;city.shots++;arsenal31.recoil=Math.min(.05,arsenal31.recoil+spec.kick);
 arsenal31.last={weapon:equipped,origin:origin.asArray(),direction:dir.asArray(),end:end.asArray(),distance:hit.distance,region:hit.region??null,obstructed:hit.kind==='wall',kind:hit.kind,damage:0,killed:false};
 refreshEquipmentUI();gunSound31(equipped);
 effectAt31(origin,'#ffdf89',.11,.045);effectAt31(origin,'#ffb347',.24,.03);
 if(typeof tracer31==='function')tracer31(origin,end,.07);
 else{const beam=B.MeshBuilder.CreateLines('trace31',{points:[origin,end]},scene);beam.color=new B.Color3(1,.83,.48);beam.isPickable=false;effects.push({m:beam,until:time+.055});}
 if(hit.kind==='person'){
  const factor=hit.region==='head'?3:hit.region==='legs'?.65:1;
  const damage=spec.damage*factor*damageFalloff31(spec,hit.distance);
  const killed=damageActor31(hit.actor,damage,dir);
  arsenal31.last.damage=damage;arsenal31.last.killed=!!killed;
  arsenal31.hits++;arsenal31.hitUntil=time+.22;if(killed)arsenal31.killUntil=time+.45;
  gunSound31('body',end);gunSound31(killed?'kill':'hit',end);
  effectAt(end,'#c7ad87',.10,.12);effectAt31(end,killed?'#ff6b4a':'#ffd27a',killed?.20:.12,killed?.16:.10);
 }else if(hit.kind==='vehicle'){
  const damage=spec.vehicle*Math.max(.45,damageFalloff31(spec,hit.distance)),wrecked=damageVehicle31(hit.vehicle,damage);
  arsenal31.last.damage=damage;arsenal31.last.killed=!!wrecked;
  arsenal31.hits++;arsenal31.hitUntil=time+.22;if(wrecked)arsenal31.killUntil=time+.45;
  gunSound31(wrecked?'crash':'metal',end);gunSound31(wrecked?'kill':'hit',end);
  effectAt(end,'#ffc96b',.09,.10);effectAt31(end,'#ffd27a',.14,.10);
 }else if(hit.kind==='wall'){
  arsenal31.blocked++;gunSound31('wall',end);effectAt(end,'#cabda4',.07,.18);effectAt31(end,'#ffd27a',.10,.08);
  if(arsenal31.shots%3===0)gunSound31('ricochet',end);
 }
 alarmShot31(origin,hit.kind==='person');
 for(const t of targets){if(!t.root.isEnabled())continue;const d=t.root.position.add(V(0,.65,0)).subtract(origin),along=B.Vector3.Dot(d,dir);if(along>0&&along<hit.distance+.7&&d.subtract(dir.scale(along)).length()<.65){t.hp--;arsenal31.hitUntil=time+.22;gunSound31('hit',end);if(t.hp<=0){t.root.setEnabled(false);t.respawn=time+12;arsenal31.killUntil=time+.45;gunSound31('kill',end);}}}
}

// Lo primero que toca la bala entre paredes, personas, motoristas y vehículos.
function traceShot31(origin,dir,range){
 const solid=solidRay31(origin,dir,range);
 let best={kind:solid?.hit?'wall':'air',distance:solid?.hit?solid.distance:range};
 const person=actorRay31(origin,dir,best.distance);
 if(person)best={kind:'person',distance:person.distance,actor:person.actor,region:person.region};
 const rider=riderRay31(origin,dir,best.distance);if(rider)best=rider;
 const car=vehicleRay31(origin,dir,best.distance);if(car)best=car;
 return best;
}
function sphereRay31(origin,dir,center,radius,max){
 const offset=center.subtract(origin),along=B.Vector3.Dot(offset,dir),side=offset.lengthSquared()-along*along;
 if(along<0||side>radius*radius)return null;
 const distance=Math.max(0,along-Math.sqrt(radius*radius-side));return distance<max?distance:null;
}
function riderRay31(origin,dir,max){
 let result=null;
 for(const {v,p} of polish26.riders){
  if(p.downUntil||!p.root.isEnabled()||v.retired28)continue;
  for(const [height,radius,region] of [[1.68,.17,'head'],[1.34,.28,'body']]){
   const distance=sphereRay31(origin,dir,v.root.position.add(V(0,height,0)),radius,result?.distance??max);
   if(distance!==null)result={kind:'person',distance,actor:p,region};
  }
 }
 return result;
}
// Cada vehículo se trata como una caja orientada: barato y preciso a la vez.
function vehicleRay31(origin,dir,max){
 let result=null;
 for(const v of fleet){
  if(v.retired28||!v.root.isEnabled())continue;
  const rel=origin.subtract(v.root.position);if(Math.hypot(rel.x,rel.z)>max+6)continue;
  const h=v.root.rotation.y,s=Math.sin(h),c=Math.cos(h);
  const o=[rel.x*c-rel.z*s,rel.y,-rel.x*s-rel.z*c],d=[dir.x*c-dir.z*s,dir.y,-dir.x*s-dir.z*c];
  const top=v.bike?1.12:1.75,box=[[-v.width/2,v.width/2],[.2,top],[-v.length/2,v.length/2]];
  let enter=0,leave=result?.distance??max;
  for(let i=0;i<3;i++){
   if(Math.abs(d[i])<1e-7){if(o[i]<box[i][0]||o[i]>box[i][1])leave=-1;continue;}
   const a=(box[i][0]-o[i])/d[i],b=(box[i][1]-o[i])/d[i];enter=Math.max(enter,Math.min(a,b));leave=Math.min(leave,Math.max(a,b));
  }
  if(enter<=leave&&enter>0)result={kind:'vehicle',distance:enter,vehicle:v};
 }
 return result;
}

function spreadShot31(dir,spec){
 const amount=spec.spread*(expansion29.combat.aim?.35:1)*((player.speed||frameMoveSpeed||0)>.4?1.9:1)+arsenal31.recoil*.22;
 const noise=k=>{const v=Math.sin((arsenal31.shots+1)*k)*43758.5453;return (v-Math.floor(v))*2-1;};
 return dir.add(V(noise(12.9898)*amount,noise(78.233)*amount,noise(39.425)*amount)).normalize();
}

function damageActor31(a,amount,dir){
 if(a.downUntil)return false;
 a.hp=(a.hp??(a.role==='gang'?80:100))-amount;a.fleeUntil=gameplayTime+8;a.impact32=gameplayTime+.45;
 if(a.role==='gang'){for(const other of city.actors)if(other.role==='gang'&&other.zone.id===a.zone.id)other.provoked25=gameplayTime+12;}
 else if(gameplayTime-gunplay31.warned>1.2){gunplay31.warned=gameplayTime;CityRules.report(city.state,a.role==='police'?3:2,gameplayTime);}
 if(a.hp<=0){knockDown31(a,dir);gunplay31.kills++;return true;}
 return false;
}
// Cae hacia donde lo empuja el golpe y queda en el suelo antes de desaparecer.
function knockDown31(a,dir){
 a.hp=Math.min(0,a.hp??0);a.downUntil=gameplayTime+30;a.contact?.setEnabled(false);
 const front=-Math.sin(a.root.rotation.y)*dir.x-Math.cos(a.root.rotation.y)*dir.z;
 a.fall31={start:gameplayTime,side:front<0?1:-1};
 originalV4.setClip(a,'HitReaction',false);
 const ride=polish26.riders.find(r=>r.p===a);if(ride)ride.v.stalled31=a.downUntil;
}
// Devuelve verdadero mientras el cuerpo debe seguir visible.
function fallen31(a){
 const fall=a.fall31;if(!fall)return false;
 if(gameplayTime>=a.downUntil){a.fall31=null;a.root.rotation.x=0;return false;}
 const t=gameplayTime-fall.start;if(t>10)return false;
 const e=Math.min(1,t/.6),ease=e*e;
 a.root.setEnabled(true);a.root.rotation.x=fall.side*1.5*ease;
 a.root.position.y=groundAt(a.root.position.x,a.root.position.z)+.13*ease;
 return true;
}

function damageVehicle31(v,amount){
 const before=v.condition32??100;
 v.condition32=clamp(before-amount*(v.bike?1.6:1),0,100);gunplay31.vehicleHits++;
 if(v.traffic)v.panic31=gameplayTime+7;
 if(v.condition32<=0){const wrecked=!v.wrecked31;wreckVehicle31(v);return wrecked;}
 if(typeof applyVehicleDamage32==='function')applyVehicleDamage32(v);
 if(before>=40&&v.condition32<40)toast('El vehículo está echando humo.');
 return false;
}
function wreckVehicle31(v){
 if(v.wrecked31)return;
 v.wrecked31=gameplayTime;v.condition32=0;v.trafficSpeed=0;
 if(typeof applyVehicleDamage32==='function')applyVehicleDamage32(v);
 gunSound31('crash',v.root.position);toast('Vehículo averiado.');
}
function runOver31(v,q,speed){
 if(speed<4||q.downUntil||gameplayTime-(q.ranOver31??-10)<1.5)return;
 q.ranOver31=gameplayTime;gunplay31.runOver++;
 const dir=V(-Math.sin(state.heading),0,-Math.cos(state.heading)).scale(Math.sign(state.speed)||1);
 damageActor31(q,speed*11,dir);gunSound31('body',q.root.position);
 v.condition32=clamp((v.condition32??100)-speed*.35*(v.bike?1.3:1),0,100);
 if(typeof applyVehicleDamage32==='function')applyVehicleDamage32(v);
 if(v.condition32<=0&&typeof wreckVehicle31==='function')wreckVehicle31(v);
}
function alarmShot31(origin,hitSomeone){
 for(const p of pedestrians)if(B.Vector3.DistanceSquared(p.root.position,origin)<45*45)p.fleeUntil=gameplayTime+5;
 for(const v of fleet)if(v.traffic&&B.Vector3.DistanceSquared(v.root.position,origin)<22*22)v.panic31=Math.max(v.panic31||0,gameplayTime+3);
 if(!hitSomeone&&gameplayTime-gunplay31.warned>1.2&&city.actors.some(a=>a.role==='police'&&!a.downUntil&&B.Vector3.Distance(a.root.position,origin)<40)){gunplay31.warned=gameplayTime;CityRules.report(city.state,1,gameplayTime);}
}

function gunAiming31(){return !driving&&equipped in GUNS31&&!!(stage32.controls?.aiming?.()||keys.KeyQ||gunplay31.rightMouse);}
// El arma está levantada al apuntar, al disparar y un momento después.
function gunReady31(){return equipped in GUNS31&&!driving&&(expansion29.combat.aim||arsenal31.held||gameplayTime-(arsenal31.lastFire??-10)<1.4);}
function gunDirection31(){
 if(expansion29.combat.aim)return camera.getForwardRay(1).direction;
 return V(-Math.sin(player.root.rotation.y),-.03,-Math.cos(player.root.rotation.y)).normalize();
}
function gunHold31(item,hand){
 const ready=gunReady31(),forward=V(-Math.sin(player.root.rotation.y),0,-Math.cos(player.root.rotation.y));
 const dt=typeof engine!=='undefined'&&engine?.getDeltaTime?Math.min(.05,engine.getDeltaTime()/1000):.016;
 gunplay31.ready31=(gunplay31.ready31||0)+((ready?1:0)-(gunplay31.ready31||0))*(1-Math.exp(-dt*14));
 const blend=clamp(gunplay31.ready31,0,1),low=forward.scale(.45).add(V(0,-.9,0)).normalize();
 const readyDir=ready?gunDirection31():low;
 const dir=readyDir.scale(blend).add(low.scale(1-blend));if(dir.lengthSquared()<1e-6)dir.copyFrom(low);dir.normalize();
 const reloading=typeof reloadWeapon!=='undefined'&&!!reloadWeapon&&reloadWeapon===equipped;
 const reloadDuration=reloading?gunReloadTime31(reloadWeapon):1,reloadPhase=reloading?clamp(1-(reloadUntil-gameplayTime)/reloadDuration,0,1):0,reloadDip=reloading?Math.sin(reloadPhase*Math.PI):0;
 const moving=Math.min(1,Math.max(0,player.speed||frameMoveSpeed||0));
 const bob=Math.sin(time*7.4)*.006*moving*(1-blend*.7),breathe=Math.sin(time*1.7)*.0035*(1-blend*.5);
 hand.computeWorldMatrix(true);
 const kick=arsenal31.recoil||0,rotation=B.Quaternion.FromLookDirectionLH(dir.scale(-1),B.Vector3.Up());
 const at=hand.getAbsolutePosition().add(dir.scale(.07-kick*1.5-reloadDip*.05)).add(V(0,.035+kick*.9-reloadDip*.10+bob+breathe,0));
 const local=B.Matrix.Compose(V(1,1,1),rotation,at).multiply(hand.getWorldMatrix().clone().invert()),scale=V(),turn=new B.Quaternion(),position=V();
 local.decompose(scale,turn,position);
 if(reloading)turn=B.Quaternion.RotationAxis(V(0,0,1),-.5*reloadDip).multiply(turn);
 item.scaling.copyFrom(scale);item.position.copyFrom(position);item.rotationQuaternion=turn;
}

// Humo y fuego: láminas suaves que miran a la cámara y se reutilizan.
function puffMaterial31(flame){
 const key=flame?'fire31':'smoke31';if(assetMats[key])return assetMats[key];
 if(!assetMats.soft31){
  const texture=new B.DynamicTexture('Mancha suave',64,scene,true),c=texture.getContext(),g=c.createRadialGradient(32,32,3,32,32,31);
  g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.6,'rgba(255,255,255,.6)');g.addColorStop(1,'rgba(255,255,255,0)');
  c.fillStyle=g;c.fillRect(0,0,64,64);texture.update();texture.hasAlpha=true;assetMats.soft31=texture;
 }
 const mat=new B.StandardMaterial(flame?'Fuego de avería':'Humo de avería',scene);
 mat.disableLighting=true;mat.emissiveColor=B.Color3.FromHexString(flame?'#ff8a2a':'#a29b92');mat.opacityTexture=assetMats.soft31;mat.backFaceCulling=false;mat.disableDepthWrite=true;
 return assetMats[key]=mat;
}
function puff31(position,flame){
 if(gunplay31.puffs.length<28){
  const m=B.MeshBuilder.CreatePlane('humo31',{size:1},scene);m.isPickable=false;m.billboardMode=7;m.setEnabled(false);
  gunplay31.puffs.push({m,life:0});
 }
 const q=gunplay31.puffs[gunplay31.next++%gunplay31.puffs.length];
 q.m.material=puffMaterial31(flame);q.life=q.total=flame?.5:2;q.rise=flame?.6:1.1;q.size=flame?.75:1.3;q.m.setEnabled(true);
 q.m.position.copyFrom(position).addInPlace(V(Math.sin(gunplay31.next*2.4)*.18,0,Math.cos(gunplay31.next*1.7)*.18));
}
function updateGunplay31(dt){
 updateReload();
 arsenal31.recoil*=Math.exp(-dt*(typeof gunAiming31==='function'&&gunAiming31()?12:8));
 gunplay31.ready31=(gunplay31.ready31||0)+((typeof gunReady31==='function'&&gunReady31()?1:0)-(gunplay31.ready31||0))*(1-Math.exp(-Math.min(.05,dt||.016)*14));
 if(typeof updateFlash31==='function')updateFlash31(dt);
 if(typeof updateDamage32==='function')updateDamage32(dt);
 if(GUNS31[equipped]?.auto&&(arsenal31.held||keys.KeyF||gunplay31.mouse))firearm31();
 if(equipped in GUNS31&&!driving&&!reloadWeapon&&!(ammo[equipped]>0)&&city.state.reserve[equipped]>0&&gameplayTime-(arsenal31.lastFire??-10)>.35)reloadItem();
 for(const q of gunplay31.puffs){
  if(q.life<=0)continue;q.life-=dt;
  if(q.life<=0){q.m.setEnabled(false);continue;}
  const k=1-q.life/q.total;q.m.position.y+=q.rise*dt;q.m.scaling.setAll(q.size*(.6+k));q.m.visibility=.95*(1-k*k);
 }
 // Motoristas heridos: se desploman sobre el manubrio y luego se recuperan.
 for(const {p} of polish26.riders){
  if(!p.fall31)continue;
  if(gameplayTime>=p.downUntil){p.fall31=null;p.downUntil=0;p.hp=100;p.root.rotation.x=0;continue;}
  p.root.rotation.x=-.55*Math.min(1,(gameplayTime-p.fall31.start)/.5);
 }
 gunplay31.clock+=dt;if(gunplay31.clock<.22)return;gunplay31.clock=0;
 const hero=driving?current.root.position:player.root.position;
 for(const v of fleet){
  const condition=v.condition32??100;if(condition>=40&&!v.wrecked31)continue;
  if(condition<=0&&!v.wrecked31)wreckVehicle31(v);
  const far=Math.hypot(v.root.position.x-hero.x,v.root.position.z-hero.z);
  // Pasado un rato, y fuera del alcance del jugador, el vehículo se repara.
  if(v.wrecked31&&gameplayTime-v.wrecked31>45&&far>45&&!(driving&&v===current)){
   if(typeof repairVehicle32==='function')repairVehicle32(v);else{v.wrecked31=null;v.condition32=100;}
   if(v.streamV4)v.streamV4NeedsPlace=true;continue;
  }
  if(far>90||!v.root.isEnabled())continue;
  const h=v.root.rotation.y,at=v.root.position.add(V(-Math.sin(h)*v.length*.32,v.bike?.75:1.05,-Math.cos(h)*v.length*.32));
  puff31(at,false);if(v.wrecked31&&gameplayTime-v.wrecked31<14)puff31(at,true);
 }
}
