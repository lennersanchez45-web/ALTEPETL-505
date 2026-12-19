// Pool de snapshots: se consulta como máximo una vez por frame desde
// trafficFrame25. Reutilizar registros evita los filter/map y objetos nuevos
// en cada paso de simulación de tráfico.
const fleetSnapshots25=[];
function fleetSnapshot25(){
 let count=0;
 for(const o of fleet){
  if(o.retired28||o.garage&&o!==current)continue;
  let snapshot=fleetSnapshots25[count];
  if(!snapshot)snapshot=fleetSnapshots25[count]={};
  snapshot.id=o.id;
  snapshot.x=o.root.position.x;snapshot.z=o.root.position.z;snapshot.y=o.root.position.y;
  snapshot.width=o.width;snapshot.length=o.length;snapshot.heading=o.heading;
  snapshot.axis=o.traffic?o.route?.axis:undefined;
  snapshot.dir=o.traffic?o.route?.dir:undefined;
  snapshot.active=!!o.traffic;
  snapshot.speed=o===current&&driving?state.speed:o.traffic?o.trafficSpeed||0:0;
  count++;
 }
 fleetSnapshots25.length=count;
 return fleetSnapshots25;
}
