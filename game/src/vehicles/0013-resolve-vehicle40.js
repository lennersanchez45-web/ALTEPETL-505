function resolveVehicle40(v,oldX,oldZ,r,dt){
 const vx0=dt>0?(state.x-oldX)/dt:0,vz0=dt>0?(state.z-oldZ)/dt:0;
 const result=Physics40.sweep(oldX,oldZ,vx0,vz0,dt,(x,z)=>vehicleContact40(x,z,v,r));
 state.x=result.x;state.z=result.z;
 if(result.hits){
  stage40.contacts+=result.hits;stage40.lastImpact=result.normalSpeed;
  state.speed=-Math.sin(state.heading)*result.vx-Math.cos(state.heading)*result.vz;
  state.sideSpeed40=Math.cos(state.heading)*result.vx-Math.sin(state.heading)*result.vz;
  if(result.normalSpeed>0){
   // Velocidad de cierre real: si el otro vehículo se mueve, suma su avance
   // sobre la normal del contacto. Así un choque de frente daña más.
   const c=result.contact,other=c&&c.kind==='vehicle'&&c.other&&c.other!==v&&c.other!==undefined?c.other:null;
   let closing=result.normalSpeed,info={kind:c?.kind||'wall',nx:c?.nx||0,nz:c?.nz||0};
   if(other){
    const spd=other.traffic?Math.abs(other.trafficSpeed||0):0;
    const ovx=-Math.sin(other.heading||0)*spd,ovz=-Math.cos(other.heading||0)*spd;
    closing=Math.max(0,-(vx0-ovx)*c.nx-(vz0-ovz)*c.nz);
    info.other=other;info.kind='vehicle';
   }
   crash32(v,closing,info);
  }
 }
}
