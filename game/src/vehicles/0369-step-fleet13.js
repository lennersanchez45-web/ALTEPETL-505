// Circulación por la derecha: cada sentido tiene su propio carril.
function trafficLaneV4(axis,center,direction){
 return center+(axis==='z'?-direction:direction)*2.8;
}

// Memorias reutilizadas: el tráfico corre cada cuadro en teléfonos, así que
// no conviene crear arrays, closures ni objetos nuevos en el camino caliente.
const obstacleCarsV4=[],obstaclePeopleV4=[],crossingHoldersV4=[];
const obstacleHitV4={gap:0,speed:0,margin:0,person:false};
const obstacleMissV4={gap:Infinity,speed:0,margin:0,person:false};
const crossingResultV4={gap:Infinity,limit:Infinity};
const pointScratchV4={x:0,z:0,fx:0,fz:0};
const aheadScratchV4={x:0,z:0};

// El vehículo del jugador ya no atraviesa a los peatones ni a los NPC: reciben
// daño según la velocidad, caen si es fuerte y, si siguen de pie, se apartan.
function clearPedestriansV4(v){
 if(Math.abs(state.speed)<.3)return;
 const c=Math.cos(state.heading),s=Math.sin(state.heading),width=v.width/2+.35,length=v.length/2+.45,speed=Math.abs(state.speed);
 for(let pass=0;pass<2;pass++){
  const list=pass?((typeof city!=='undefined'&&city.actors)||[]):pedestrians;
  for(let i=0;i<list.length;i++){
   const q=list[i];
   if(q.downUntil||q.trafficRider26||!q.root?.isEnabled?.())continue;
   const p=q.root.position,dx=p.x-state.x,dz=p.z-state.z;
   const side=c*dx-s*dz,front=s*dx+c*dz;
   if(Math.abs(side)>=width||Math.abs(front)>=length||Math.abs((p.y||0)-v.root.position.y)>2)continue;
   if(typeof runOver31==='function')runOver31(v,q,speed);
   if(q.downUntil)continue;
   for(let k=0;k<2;k++){
    const direction=side<0?(k?1:-1):(k?-1:1);
    const out=direction*(width+.1),x=state.x+c*out+s*front,z=state.z-s*out+c*front;
    if(blocked(x,z,.25,v,false))continue;
    p.x=x;p.z=z;q.fleeUntil=gameplayTime+5;break;
   }
  }
 }
}

// Tráfico V4: un número fijo de GLB sigue al jugador por las calles reales.
// Reutilizar las 18 instancias conserva texturas, animaciones y RAM en Android.
let trafficStreamClockV4=0;
const trafficRoadsV4=[-111,-37,37,111];
const trafficLaneCandidatesV4=trafficRoadsV4.map(center=>({axis:'z',center,metric:0}))
 .concat(trafficRoadsV4.map(center=>({axis:'x',center,metric:0})));
function streamTrafficV4(dt){
 trafficStreamClockV4+=dt;
 if(trafficStreamClockV4<1)return;
 trafficStreamClockV4=0;
 const hero=driving?current.root.position:player.root.position;
 const roads=trafficRoadsV4,pool=fleet.filter(v=>v.streamV4);
 for(const route of trafficLaneCandidatesV4)route.metric=Math.abs(route.axis==='z'?hero.x-route.center:hero.z-route.center);
 trafficLaneCandidatesV4.sort((a,b)=>a.metric-b.metric);
 for(let i=0;i<pool.length;i++){
  const v=pool[i];
  // Nunca teletransportar el vehículo conducido ni uno a la vista.
  if(v===current&&driving)continue;
  const dxHero=v.root.position.x-hero.x,dzHero=v.root.position.z-hero.z,distance2=dxHero*dxHero+dzHero*dzHero;
  // El vehículo que dejó el jugador se queda donde lo estacionó mientras
  // siga cerca; solo al alejarse vuelve al tráfico.
  if(v.playerHeld){
   if(distance2<130*130)continue;
   v.playerHeld=false;v.streamV4NeedsPlace=true;
  }
  if(!v.streamV4NeedsPlace&&distance2<130*130&&inWorld(v.root.position.x,v.root.position.z)){
   v.traffic=true;v.retired28=false;continue;
  }
  if(distance2<125*125&&!v.streamV4NeedsPlace)continue;
  let found=false;
  for(let j=0;j<trafficLaneCandidatesV4.length&&!found;j++){
   const route=trafficLaneCandidatesV4[(j+i)%trafficLaneCandidatesV4.length];
   if(route.metric>90)continue;
   const dir=(i+j)%3===0?-1:1;
   const lane=trafficLaneV4(route.axis,route.center,dir);
   // Solo reaparecer a 65-113 m; no materializar autos delante de la cámara.
   const step=67+(i%6)*9+(j%3)*5;
   // Aparece viniendo hacia el jugador: así cruza la zona en vez de irse enseguida.
   const along=(route.axis==='z'?hero.z:hero.x)-dir*step;
   const x=route.axis==='x'?along:lane,z=route.axis==='z'?along:lane;
   const angle=route.axis==='x'?(dir>0?-Math.PI/2:Math.PI/2):(dir>0?Math.PI:0);
   // Dentro del tramo de la calle y fuera de los cruces.
   const range=roadRangeV4(route.axis,route.center);
   if(along<range[0]+12||along>range[1]-12)continue;
   let nearIntersection=false;
   for(let k=0;k<roads.length;k++)if(Math.abs(along-roads[k])<15){nearIntersection=true;break;}
   if(nearIntersection)continue;
   if(!inWorld(x,z)||blocked(x,z,v.width*.53,v,true))continue;
   // No aparecer con un obstáculo justo delante.
   if(blocked(x-Math.sin(angle)*8,z-Math.cos(angle)*8,v.width*.5,v,true))continue;
   const localX=x-hero.x,localZ=z-hero.z,localDistance2=localX*localX+localZ*localZ;
   if(localDistance2<56*56||localDistance2>118*118)continue;
   let occupied=false;
   for(let k=0;k<pool.length;k++){
    const other=pool[k];if(other===v)continue;
    const ox=other.root.position.x-x,oz=other.root.position.z-z;
    if(ox*ox+oz*oz<8*8){occupied=true;break;}
   }
   if(occupied)continue;
   v.root.position.set(x,roadSurface50(x,z,false),z);
   v.root.rotation.set(0,angle,0);
   v.heading=angle;v.trafficSpeed=0;resetDriverV4(v);v.route={axis:route.axis,lane,min:range[0],max:range[1],target:dir};
   v.traffic=true;v.retired28=false;v.streamV4NeedsPlace=false;
   v.visibleRender49=undefined;
   found=true;
  }
  if(!found){
   v.streamV4NeedsPlace=true;v.traffic=false;v.retired28=false;
   v.root.position.set(1800+i*8,0,1800);
   v.root.setEnabled(false);
   v.visibleRender49=false;
  }
 }
 // Semáforos/riders usan solo las instancias de la zona actual.
 traffic23.cars=pool.filter(v=>v.traffic);
}

// Calles reales: tramo transitable de cada una, para dar la vuelta al final.
function roadRangeV4(axis,center){
 if(center===37)return axis==='x'?[-382,389]:[-249,500];
 return [-249,249];
}
const trafficForwardV4=(axis,dir)=>axis==='x'?[dir,0]:[0,dir];
const trafficAngleV4=(fx,fz)=>Math.atan2(-fx,-fz);
function bezierV4(p,t){
 const u=1-t,w=[u*u*u,3*u*u*t,3*u*t*t,t*t*t];
 return [0,1].map(i=>w[0]*p[0][i]+w[1]*p[1][i]+w[2]*p[2][i]+w[3]*p[3][i]);
}
// Curva medida en 24 tramos para recorrerla a velocidad uniforme.
function trafficPathV4(points,next){
 const samples=[points[0]],arc=[0];
 for(let i=1;i<=24;i++){
  const q=bezierV4(points,i/24),last=samples[i-1];
  samples.push(q);arc.push(arc[i-1]+Math.hypot(q[0]-last[0],q[1]-last[1]));
 }
 return {samples,arc,length:arc[24],next,done:0};
}
function trafficPointV4(path,distance){
 const d=Math.max(0,Math.min(path.length,distance));
 let i=1;while(i<24&&path.arc[i]<d)i++;
 const a=path.samples[i-1],b=path.samples[i],span=path.arc[i]-path.arc[i-1]||1,t=(d-path.arc[i-1])/span;
 const length=Math.hypot(b[0]-a[0],b[1]-a[1])||1;
 pointScratchV4.x=a[0]+(b[0]-a[0])*t;pointScratchV4.z=a[1]+(b[1]-a[1])*t;
 pointScratchV4.fx=(b[0]-a[0])/length;pointScratchV4.fz=(b[1]-a[1])/length;
 return pointScratchV4;
}
// Punto del recorrido previsto a cierta distancia: la curva en marcha o la recta.
function trafficAheadV4(v,distance){
 const path=v.turnV4,pos=v.root.position;
 if(!path){
  aheadScratchV4.x=pos.x-Math.sin(v.heading)*distance;aheadScratchV4.z=pos.z-Math.cos(v.heading)*distance;
  return aheadScratchV4;
 }
 const along=path.done+distance,q=trafficPointV4(path,along),extra=Math.max(0,along-path.length);
 aheadScratchV4.x=q.x+q.fx*extra;aheadScratchV4.z=q.z+q.fz*extra;
 return aheadScratchV4;
}

// Qué ocupa un punto concreto del recorrido: una persona o un vehículo.
function trafficObstacleAtV4(v,s,half,pos,cars,carCount,people,peopleCount){
 const q=trafficAheadV4(v,s),gap=Math.max(0,s-half);
 for(let i=0;i<peopleCount;i++){
  const p=people[i];
  if(Math.hypot(p.x-q.x,p.z-q.z)<v.width*.5+.55){
   obstacleHitV4.gap=gap;obstacleHitV4.speed=0;obstacleHitV4.margin=1;obstacleHitV4.person=true;
   return obstacleHitV4;
  }
 }
 for(let i=0;i<carCount;i++){
  const o=cars[i],op=o.root.position;
  const dx=q.x-op.x,dz=q.z-op.z,c=Math.cos(o.heading),n=Math.sin(o.heading);
  // Solo cuenta lo que está delante: un vehículo detrás no debe frenar a este.
  const ahead=(op.x-pos.x)*-Math.sin(v.heading)+(op.z-pos.z)*-Math.cos(v.heading);
  if(ahead<=0||Math.abs(c*dx-n*dz)>o.width*.5+v.width*.5+.15||Math.abs(n*dx+c*dz)>o.length*.5+.2)continue;
  const speed=o===current&&driving?state.speed:o.traffic?o.trafficSpeed||0:0;
  obstacleHitV4.gap=gap;obstacleHitV4.speed=Math.max(0,speed*Math.cos(o.heading-v.heading));
  obstacleHitV4.margin=1.1;obstacleHitV4.person=false;
  return obstacleHitV4;
 }
 return null;
}

// Lo primero que ocupa el recorrido: vehículos y personas del mismo nivel.
function trafficNearV4(p,pos,reach,extra){
 return Math.abs((p.y||0)-(pos.y||0))<2.8&&Math.hypot(p.x-pos.x,p.z-pos.z)<reach+extra;
}
function trafficObstacleV4(v,hero){
 const pos=v.root.position,half=v.length*.5,reach=half+6+v.trafficSpeed*2.2;
 let carCount=0,peopleCount=0;
 for(let i=0;i<fleet.length;i++){
  const o=fleet[i];
  if(o===v||o.retired28||(o.garage&&o!==current)||!(o.traffic||o.root.isEnabled())||!trafficNearV4(o.root.position,pos,reach,o.length))continue;
  obstacleCarsV4[carCount++]=o;
 }
 for(let i=0;i<pedestrians.length;i++){
  const p=pedestrians[i];
  if(p.trafficRider26||!p.root?.isEnabled?.()||!trafficNearV4(p.root.position,pos,reach,2))continue;
  obstaclePeopleV4[peopleCount++]=p.root.position;
 }
 if(typeof city!=='undefined'&&city&&city.actors)for(let i=0;i<city.actors.length;i++){
  const a=city.actors[i];
  if(a.downUntil||a.trafficRider26||!a.root?.isEnabled?.()||!trafficNearV4(a.root.position,pos,reach,2))continue;
  obstaclePeopleV4[peopleCount++]=a.root.position;
 }
 if(!driving&&trafficNearV4(hero,pos,reach,2))obstaclePeopleV4[peopleCount++]=hero;
 const first=Math.max(0,half-.4);
 if(carCount||peopleCount)for(let s=first;s<=reach;s+=.4){
  let found=trafficObstacleAtV4(v,s,half,pos,obstacleCarsV4,carCount,obstaclePeopleV4,peopleCount);
  if(!found)continue;
  // Afinar la distancia para que el frenado no avance a saltos.
  for(let low=Math.max(first,s-.4),high=s,i=0;i<4;i++){
   const middle=(low+high)/2,nearer=trafficObstacleAtV4(v,middle,half,pos,obstacleCarsV4,carCount,obstaclePeopleV4,peopleCount);
   if(nearer){found=nearer;high=middle;}else low=middle;
  }
  return found;
 }
 return obstacleMissV4;
}

// Dos recorridos se cruzan si vienen de calles distintas, o si de frente
// alguno dobla a la izquierda. En fila por el mismo carril no hay conflicto.
function trafficConflictV4(a,b){
 if(a.axis!==b.axis)return true;
 return a.dir!==b.dir&&(a.move==='left'||b.move==='left');
}

// Al acercarse a un cruce el conductor decide si sigue o dobla.
function planTurnV4(v,c,center,key){
 const {axis,target}=v.route,other=axis==='x'?'z':'x';
 v.turnCountV4=(v.turnCountV4||0)+1;
 const noise=Math.sin((v.id+1)*12.9898+v.turnCountV4*78.233+c*.37+center*.11)*43758.5453;
 const choice=noise-Math.floor(noise);
 const plan={key,from:axis+target,move:'straight',path:null};
 // El paso a desnivel no tiene giros.
 const bridge=axis==='z'&&center===37&&c===-37||axis==='x'&&center===-37&&c===37;
 if(bridge||v.route.min===undefined||choice<.55)return plan;
 const move=choice<.8?'right':'left';
 const [fx,fz]=trafficForwardV4(axis,target),[gx,gz]=move==='right'?[-fz,fx]:[fz,-fx];
 const dir=gx+gz,[min,max]=roadRangeV4(other,c),exit=center+dir*30;
 if(exit<min||exit>max)return plan;
 const entry=9,lane=trafficLaneV4(other,c,dir),own=v.route.lane;
 const start=c-target*entry,end=center+dir*entry;
 const p0=axis==='x'?[start,own]:[own,start],p3=other==='x'?[end,lane]:[lane,end];
 const corner=axis==='x'?[lane,own]:[own,lane];
 const k0=.55*Math.hypot(corner[0]-p0[0],corner[1]-p0[1]),k3=.55*Math.hypot(p3[0]-corner[0],p3[1]-corner[1]);
 const path=trafficPathV4([p0,[p0[0]+fx*k0,p0[1]+fz*k0],[p3[0]-gx*k3,p3[1]-gz*k3],p3],
  {axis:other,lane,target:dir,min,max});
 for(let i=2;i<=24;i+=2)if(blocked(path.samples[i][0],path.samples[i][1],v.width*.45,v,false))return plan;
 return {...plan,move,path,entry};
}

// Velocidad con la que todavía se puede frenar suave hasta un punto.
// El frenado afloja al final, sin tirón al detenerse.
const trafficBrakeV4=(gap,speed=0)=>Math.sqrt((speed+1)**2+2*2.4*Math.max(0,gap))-1;

// Semáforo y paso por el cruce: distancia libre hasta la línea de alto.
function trafficCrossingV4(v){
 const {axis,lane,target}=v.route,center=lane-trafficLaneV4(axis,0,target);
 const coord=axis==='x'?v.root.position.x:v.root.position.z;
 const result=crossingResultV4;result.gap=Infinity;result.limit=Infinity;
 let next=null,distance=Infinity;
 for(const c of [-111,-37,37,111]){
  const d=(c-coord)*target;
  if(d>-1&&d<distance){distance=d;next=c;}
 }
 if(next===null||distance>34)return result;
 const road=Math.round(center),key=axis==='x'?next+','+road:road+','+next;
 // El paso a desnivel no se cruza a nivel.
 if(typeof overpass50!=='undefined'&&overpass50.installed&&
  (axis==='z'&&road===37&&next===-37||axis==='x'&&road===-37&&next===37))return result;
 // La decisión vale para una sola pasada: cruce, calle y sentido.
 if(v.planV4?.key!==key||v.planV4.from!==axis+target)v.planV4=planTurnV4(v,next,road,key);
 const plan=v.planV4,turnSpeed=v.bike?3.4:v.caponera?2.6:3;
 if(plan.path)result.limit=trafficBrakeV4(distance-plan.entry,turnSpeed);
 // 8,5 m antes del centro del cruce, medidos desde el frente.
 const gap=distance-v.length*.5-8.5;
 if(v.commitV4?.key!==key&&gap>-.6){
  const phase=trafficPhase28(axis,next,road);
  // En amarillo, quien ya no puede frenar suave termina de cruzar.
  const signal=phase==='green'||phase==='yellow'&&gap<Math.max(2,v.trafficSpeed*v.trafficSpeed/6);
  const want={key,x:axis==='x'?next:road,z:axis==='x'?road:next,axis,dir:target,move:plan.move};
  let holderCount=0;
  for(let i=0;i<fleet.length;i++){
   const o=fleet[i];
   if(o!==v&&o.traffic&&!o.retired28&&o.commitV4?.key===key&&trafficConflictV4(want,o.commitV4))crossingHoldersV4[holderCount++]=o;
  }
  // Si quienes ocupan el cruce están trabados, tras una espera larga se pasa con cuidado.
  let free=holderCount===0;
  if(!free&&v.waitV4>10){
   free=true;
   for(let i=0;i<holderCount;i++)if(!(crossingHoldersV4[i].trafficSpeed<.1)){free=false;break;}
  }
  const braking=v.trafficSpeed*v.trafficSpeed/4.8+1.2;
  if(signal&&free&&gap<=braking)v.commitV4=want;
  else if(!signal||!free)result.gap=Math.max(0,gap);
 }
 if(plan.path&&v.commitV4?.key===key&&distance<=plan.entry){
  v.turnV4=plan.path;v.turnV4.done=Math.max(0,plan.entry-distance);
 }
 return result;
}

// Donde la calle termina, dar la vuelta hacia el otro carril.
function trafficDeadEndV4(v){
 const {axis,lane,target,min}=v.route;
 if(min===undefined)return Infinity;
 const center=Math.round(lane-trafficLaneV4(axis,0,target)),range=roadRangeV4(axis,center);
 const pos=v.root.position,coord=axis==='x'?pos.x:pos.z,left=((target>0?range[1]:range[0])-coord)*target;
 const start=v.length*.5+6;
 if(left<=start){
  const [fx,fz]=trafficForwardV4(axis,target),other=trafficLaneV4(axis,center,-target);
  const p0=axis==='x'?[coord,lane]:[lane,coord],p3=axis==='x'?[coord,other]:[other,coord];
  v.turnV4=trafficPathV4([p0,[p0[0]+fx*6.5,p0[1]+fz*6.5],[p3[0]+fx*6.5,p3[1]+fz*6.5],p3],
   {axis,lane:other,target:-target,min:range[0],max:range[1]});
 }
 return trafficBrakeV4(left-start,2.2);
}

function resetDriverV4(v){v.turnV4=null;v.planV4=null;v.commitV4=null;v.waitV4=0;v.stuckV4=0;}

function driveTrafficV4(v,dt,hero){
 const pos=v.root.position;
 // En la avenida norte-sur el tráfico sube por el paso a desnivel.
 if(typeof overpassLayer50==='function')overpassLayer50(v,pos.x,pos.z,v.heading);
 let limit=Infinity,line=Infinity;
 if(!v.turnV4){
  const crossing=trafficCrossingV4(v);
  line=crossing.gap;
  limit=Math.min(crossing.limit,line<Infinity?trafficBrakeV4(line-.1):Infinity);
  if(!v.turnV4)limit=Math.min(limit,trafficDeadEndV4(v));
 }
 // Cada conductor tiene su propio ritmo.
 const pace=.9+((v.id*7)%11)/50;
 let cruise=(v.bike?6.4:v.caponera?4.3:5.8)*pace;
 if(v.turnV4)cruise=Math.min(cruise,v.bike?3.4:v.caponera?2.6:3);
 // Un vehículo averiado o con el conductor herido se detiene; si le disparan, huye.
 const now=typeof gameplayTime==='number'?gameplayTime:0,halted=!!v.wrecked31||v.stalled31>now;
 if(halted)cruise=0;else if(v.panic31>now)cruise*=1.45;
 const obstacle=trafficObstacleV4(v,hero);
 if(obstacle.gap<Infinity)limit=Math.min(limit,obstacle.gap<=obstacle.margin?0:trafficBrakeV4(obstacle.gap-obstacle.margin,obstacle.speed));
 const target=Math.min(cruise,limit),accel=v.bike?2.4:v.caponera?1.3:1.7;
 v.trafficSpeed=target<v.trafficSpeed?Math.max(target,v.trafficSpeed-7*dt):Math.min(target,v.trafficSpeed+accel*dt);
 // Luz de freno: al reducir o quedar detenido esperando el cruce.
 v.brakeV4=target<v.trafficSpeed-.01||(v.trafficSpeed<.1&&target<.1);
 // Nunca avanzar sobre lo que está delante ni pasar la línea de alto.
 const room=Math.max(0,Math.min(obstacle.gap-(obstacle.person?.6:.35),line+.15));
 if(room<=0)v.trafficSpeed=0;
 const step=Math.min(v.trafficSpeed*dt,room),before=v.heading,path=v.turnV4,route=v.route;
 let nx,nz,heading;
 if(path){
  const q=trafficPointV4(path,path.done+step);
  nx=q.x;nz=q.z;heading=trafficAngleV4(q.fx,q.fz);
 }else{
  const fx=route.axis==='x'?route.target:0,fz=route.axis==='z'?route.target:0,angle=trafficAngleV4(fx,fz);
  const turn=Math.atan2(Math.sin(angle-v.heading),Math.cos(angle-v.heading));
  heading=v.heading+clamp(turn,-dt*2,dt*2);
  // Avanza por la calle y vuelve con suavidad al centro de su carril.
  const side=Math.min(1,step*.35);
  nx=route.axis==='x'?pos.x+fx*step:pos.x+(route.lane-pos.x)*side;
  nz=route.axis==='z'?pos.z+fz*step:pos.z+(route.lane-pos.z)*side;
 }
 if(step>0&&(!inWorld(nx,nz)||blocked(nx,nz,v.width*.45,v,true)))v.trafficSpeed=0;
 else{
  pos.x=nx;pos.z=nz;v.heading=heading;
  if(path){
   path.done+=step;
   if(path.done>=path.length-.01){v.route=path.next;v.turnV4=null;v.planV4=null;}
  }
 }
 const held=v.commitV4;
 if(held){
  const dx=pos.x-held.x,dz=pos.z-held.z;
  if(Math.hypot(dx,dz)>9.5+v.length*.5&&-Math.sin(v.heading)*dx-Math.cos(v.heading)*dz>0)v.commitV4=null;
 }
 v.waitV4=v.trafficSpeed<.15&&!halted?(v.waitV4||0)+dt:0;
 pos.y=roadSurface50(pos.x,pos.z,!!v.overpass50);
 // Un atasco sin salida se recicla, pero solo lejos del jugador.
 v.stuckV4=v.trafficSpeed<.15&&!halted&&!obstacle.person&&line===Infinity?(v.stuckV4||0)+dt:0;
 if(v.streamV4&&(v.stuckV4>20||v.waitV4>75)&&Math.hypot(pos.x-hero.x,pos.z-hero.z)>60){v.streamV4NeedsPlace=true;v.stuckV4=0;}
 v.root.rotation.y=v.heading;
 const turned=Math.atan2(Math.sin(v.heading-before),Math.cos(v.heading-before));
 const steer=step>.001?clamp(Math.atan((v.wheelbase||v.length*.6)*turned/step),-.5,.5):0;
 originalV4.animateWheels(v,v.trafficSpeed,steer,dt);
}

function stepFleet13(dt){
 if(driving&&current)clearPedestriansV4(current);
 updateTrafficSignals23(dt);
 if(!(dt>0))return;
 streamTrafficV4(dt);
 const hero=driving?current.root.position:player.root.position;
 for(const v of fleet){
  if(!v.traffic||v.retired28||v===current&&driving||v.garage){if(v.commitV4||v.turnV4)resetDriverV4(v);continue;}
  if(v.route)driveTrafficV4(v,dt,hero);
 }
}
