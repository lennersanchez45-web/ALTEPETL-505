function vehicleAtShop29(){return current&&Math.hypot(current.root.position.x-player.root.position.x,current.root.position.z-player.root.position.z)<15;}
// Vehículo dañado más cercano al jugador (para la reparación del taller).
// Se prioriza el vehículo activo y se ignoran los del tráfico de la calle.
function repairTarget29(){
 if(typeof fleet==='undefined'||typeof player==='undefined'||!player?.root)return null;
 if(typeof current!=='undefined'&&current&&current.root&&!current.retired28){
  const d=Math.hypot(current.root.position.x-player.root.position.x,current.root.position.z-player.root.position.z);
  if(d<15&&((current.condition32??100)<100||current.wrecked31))return current;
 }
 let best=null,bestD=11;
 for(const v of fleet){
  if(!v||!v.root||v.retired28||v.streamV4||v.garage&&v!==current)continue;
  const d=Math.hypot(v.root.position.x-player.root.position.x,v.root.position.z-player.root.position.z);
  if(d>=bestD)continue;
  if((v.condition32??100)<100||v.wrecked31){best=v;bestD=d;}
 }
 return best;
}
