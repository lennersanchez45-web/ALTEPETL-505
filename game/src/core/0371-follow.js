let followA25=null,followB25=null,followC25=null;
function follow(dt){
 const riding=driving&&!homeMode;
 // Etapa 76: cámara suavecita — giro y altura con tasas más dulces
 // (antes 9/6, se sentía dura); sin mareo: sigue al jugador sin retraso.
 const k=1-Math.exp(-Math.min(dt,.1)*(riding?5.2:3.8)),d=Math.atan2(Math.sin(yaw-cameraRig.yaw),Math.cos(yaw-cameraRig.yaw));cameraRig.yaw+=d*k;cameraRig.pitch+=(pitch-cameraRig.pitch)*k;cameraRig.zoom+=(cameraRig.zoomTarget-cameraRig.zoom)*(1-Math.exp(-Math.min(dt,.1)*4.5));
 if(firstPersonRide())return;if(camMode===3)camMode=0;
 // La distancia y la apertura de la cámara crecen con una velocidad suavizada:
 // dan sensación de velocidad sin depender de lo que dura cada cuadro.
 camera._speed=smooth41(camera._speed||0,riding?Math.abs(state.speed):0,1.6,dt);camera._fov??=camera.fov;camera._fovKick=smooth41(camera._fovKick||0,riding?clamp((state.acceleration||0)*.0032,-.012,.022):0,2,dt);camera.fov=camera._fov+clamp((camera._speed-6)/24,0,1)*.13+camera._fovKick;
 const p=homeMode?current.root.position:driving?current.root.position:player.root.position;if(!followA25){followA25=V(0,0,0);followB25=V(0,0,0);followC25=V(0,0,0);}let target=followA25.copyFromFloats(p.x,p.y+(homeMode?.85:driving&&current.bus?2.1:driving?1.1:1.42),p.z),desired;
 if(homeMode&&!homeGarage){const a=Math.sin(time*.025)*.20;target.copyFromFloats(-18,1.8,94);desired=followB25.copyFromFloats(-51+a*8,5.2,117+a*6);}
 else if(homeMode){const orbit=-.7+Math.sin(time*.065)*.15,length=(current.bus?11:current.bike?3.4:5.1)*cameraRig.zoom;desired=followB25.copyFromFloats(target.x-Math.cos(orbit)*length,target.y+length*.27+.24,target.z+Math.sin(orbit)*length);}
 else {const dist=(driving?(current.bus?Math.max(12,current.length*1.3):current.bike?5.4+Math.min(1.1,camera._speed*.065):8.2+Math.min(1.2,camera._speed*.07)):5.2)*[1,.77,1.5][camMode]*cameraRig.zoom;
 desired=followB25.copyFromFloats(target.x-Math.sin(cameraRig.yaw)*dist,target.y+1+cameraRig.pitch*dist,target.z+Math.cos(cameraRig.yaw)*dist);if(camMode===2)desired.y+=3.5;const delta=followC25.copyFromFloats(desired.x-target.x,desired.y-target.y,desired.z-target.z),wanted=delta.length();let safe=wanted;
 for(const list of cameraCells39(target,desired))for(const b of list){
 // Al conducir, postes y objetos delgados no acercan la cámara de golpe.
 if(riding&&Math.min(b[2]-b[0],b[3]-b[1])<1.5)continue;let enter=0,leave=1;for(const [o,d,lo,hi] of [[target.x,delta.x,b[0]-.2,b[2]+.2],[target.z,delta.z,b[1]-.2,b[3]+.2]]){if(Math.abs(d)<1e-6){if(o<lo||o>hi){enter=2;break;}}else{let a=(lo-o)/d,c=(hi-o)/d;if(a>c)[a,c]=[c,a];enter=Math.max(enter,a);leave=Math.min(leave,c);}}if(enter<=leave&&enter>0&&enter<1&&target.y+delta.y*enter<5.5)safe=Math.min(safe,Math.max(1.15,wanted*enter-.3));}
 cameraDistance+=(safe-cameraDistance)*(1-Math.exp(-Math.min(dt,.1)*(safe<cameraDistance?(riding?8:14):2.2)));delta.normalize();desired=followB25.copyFromFloats(target.x+delta.x*cameraDistance,target.y+delta.y*cameraDistance,target.z+delta.z*cameraDistance);desired.y=Math.max(desired.y,groundAt(desired.x,desired.z)+.60);}
 if(!camera._track){camera._track=target.clone();camera._offset=desired.subtract(target);camera._lag=null;}
 if(homeMode){const kh=1-Math.exp(-Math.min(dt,.1)*2.8);camera._track.x+=(target.x-camera._track.x)*kh;camera._track.y+=(target.y-camera._track.y)*kh;camera._track.z+=(target.z-camera._track.z)*kh;camera._lag=null;}
 else {
  // En juego la cámara va unida a quien sigue: un retraso que dependiera de la
  // duración de cada cuadro hacía ir el vehículo adelante y atrás. Solo se
  // suaviza el paso entre caminar y conducir, y la altura en los desniveles.
  const key=driving?current:player;
  if(!camera._lag||camera._key!==key){camera._lag=camera._track.subtract(target);if(camera._lag.length()>14)camera._lag.setAll(0);camera._key=key;camera._height=camera._track.y;}
  camera._lag.scaleInPlace(Math.exp(-Math.min(dt,.1)*4.5));
  camera._height=Math.abs(camera._height-target.y)>4?target.y:smooth41(camera._height,target.y,riding?6:8,dt);
  camera._track.copyFromFloats(target.x+camera._lag.x,camera._height,target.z+camera._lag.z);
 }
 const ko=1-Math.exp(-Math.min(dt,.1)*(homeMode?2.2:riding?5.5:4.2)),ox=desired.x-target.x,oy=desired.y-target.y,oz=desired.z-target.z;camera._offset.x+=(ox-camera._offset.x)*ko;camera._offset.y+=(oy-camera._offset.y)*ko;camera._offset.z+=(oz-camera._offset.z)*ko;camera.position.copyFromFloats(camera._track.x+camera._offset.x,camera._track.y+camera._offset.y,camera._track.z+camera._offset.z);
 // Al doblar, la cámara acompaña la inclinación del vehículo con un leve desplazamiento lateral.
 if(riding){const sway=clamp((state.lean||0)*(current.bike?2.4:5.5),-.5,.5)*clamp((camera._speed||0)/8,0,1)*cameraRig.zoom;camera.position.x+=Math.cos(cameraRig.yaw)*sway;camera.position.z+=Math.sin(cameraRig.yaw)*sway;}
 camera.setTarget(camera._track);
 const texel=110/1024;sun.position.set(Math.round(p.x/texel)*texel-65,95,Math.round(p.z/texel)*texel+40);
}

