function tickCity(dt){
 city.state.block=!driving&&(keys.KeyB||buttons.cityBlock);
 updateCombat29(dt);
 const pos=driving?current.root.position:player.root.position;
 let territory=null;
 for(const z of city.territories){const dx=pos.x-z.x,dz=pos.z-z.z;if(dx*dx+dz*dz<z.r*z.r){territory=z;break;}}
 let seen=false;
 for(const a of city.actors){
  if(a.role!=='police'||a.downUntil)continue;
  const q=a.root.position,dx=pos.x-q.x,dy=pos.y-q.y,dz=pos.z-q.z,d2=dx*dx+dy*dy+dz*dz;
  if(d2>=35*35)continue;
  if(d2===0){seen=true;break;}
  const distance=Math.sqrt(d2);
  if(!blockedShot(q,V(dx/distance,dy/distance,dz/distance),distance)){seen=true;break;}
 }
 if((territory?.id||null)!==city.state.territory)city.territoryVisit25=(city.territoryVisit25||0)+1;
 CityRules.advance(city.state,dt,seen,territory?.id||null,gameplayTime);
 for(const a of city.actors)cityActorTick25(a,dt);
 const wanted=city.state.wanted,blink=Math.floor(gameplayTime*4);
 for(const v of city.patrols)for(let n=0;n<v.beacons.length;n++){
  const material=v.beacons[n].material,color=material.albedoColor;if(!color)continue;
  color.scaleToRef(wanted&&blink%2===n?2:.12,material.emissiveColor);
 }
 let nearestShop=null,nearestShopDistance=3.2*3.2;
 if(!driving)for(const s of city.shops){
  const dx=pos.x-s.x,dz=pos.z-s.z,d2=dx*dx+dz*dz;
  if(d2<nearestShopDistance){nearestShop=s;nearestShopDistance=d2;}
 }
 city.nearestShop=nearestShop;
 const job=city.state.job;
 let jobDistance=Infinity;
 if(job){const dx=pos.x-job.x,dz=pos.z-job.z;jobDistance=dx*dx+dz*dz;if(!driving&&jobDistance<9){
  const reward=Number.isFinite(job.reward)?job.reward:140,title=job.title||'Repuesto';
  city.nearestShop={name:'Entrega · '+title,type:'delivery',goods:[{label:'Entregar '+title.toLowerCase()+' · cobrar C$ '+reward,type:'delivery',price:0,reward}]};
 }}
 if(gameplayTime-city.lastUI>.2){
  city.lastUI=gameplayTime;
  $('cityHealth').textContent='Salud '+Math.ceil(city.state.health)+(city.state.block?' · BLOQUEO':'');
  $('cityCurrency').textContent='C$ '+city.state.cash;
  $('cityWanted').textContent=wanted?'Búsqueda '+'★'.repeat(wanted):territory?'Territorio ficticio · '+(city.state.territoryTime>5?'hostilidad':'salí para evitar pelea'):job?'Comisión: '+(job.title||'Repuesto')+' · '+Math.round(Math.sqrt(jobDistance))+' m':'Exploración libre';
  $('interactCity').hidden=!city.nearestShop;
  $('interactCity').textContent=city.nearestShop?'Comprar · '+city.nearestShop.name:'COMPRAR';
  $('fightCity').hidden=driving;$('cityBlock').hidden=driving;
 }
 if(wanted&&audio&&gameplayTime-(city.lastSiren||-10)>.6){
  let patrolNear=false;
  for(const v of city.patrols){const q=v.root.position,dx=q.x-pos.x,dy=q.y-pos.y,dz=q.z-pos.z;if(dx*dx+dy*dy+dz*dz<55*55){patrolNear=true;break;}}
  if(patrolNear){city.lastSiren=gameplayTime;tone(650,1200,.58,.055,'sine');}
 }
 if(gameplayTime-city.lastSave>30){city.lastSave=gameplayTime;saveCity();}
}
