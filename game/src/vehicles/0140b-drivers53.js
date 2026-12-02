// Etapa 53: conductores visibles dentro de los autos del tráfico cercano (un NPC por auto, máx. 14).
function installDrivers53(){
 if(stage42.drivers53)return;
 const pool=(typeof fleet!=='undefined'?fleet:traffic23.cars).filter(v=>!v.garage&&!v.bike&&!v.caponera&&v.traffic!==false).slice(0,14),list=[];
 for(const v of pool){try{const p=createPerson(500+v.id);p.trafficDriver53=true;p.root.scaling.setAll(.95);humanRide(p,v);p.root.position.y=-.2;p.root.position.z=-.28;for(const prop of p.streetProps||[])prop.setEnabled(false);p.root.setEnabled(false);list.push({v,p});}catch(e){}}
 stage42.drivers53={n:list.length};
 scene.onBeforeRenderObservable.add(()=>{
  const hero=driving?current.root.position:player.root.position;
  for(const o of list){const {v,p}=o,dx=v.root.position.x-hero.x,dz=v.root.position.z-hero.z,d=dx*dx+dz*dz;
   const active=!!v.traffic&&!(driving&&v===current)&&(v.root.isEnabled?.()??true),vis=active&&d<(o.on?46:40)**2;
   if(vis!==o.on){p.root.setEnabled(vis);if(p.nearMeshes)for(const m of p.nearMeshes)m.setEnabled(vis);if(p.lodMeshes)for(const m of p.lodMeshes)m.setEnabled(false);o.on=vis;}}
 });
}
