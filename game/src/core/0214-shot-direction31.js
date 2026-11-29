function shotDirection31(origin){
 const heading=player.root.rotation.y,facing=V(-Math.sin(heading),0,-Math.cos(heading));
 if(expansion29.combat.aim){
  const ray=camera.getForwardRay(1),skip=Math.max(0,B.Vector3.Dot(player.root.position.add(V(0,1.4,0)).subtract(ray.origin),ray.direction));
  const from=ray.origin.add(ray.direction.scale(skip)),hit=traceShot31(from,ray.direction,90);
  return from.add(ray.direction.scale(hit.distance)).subtract(origin).normalize();
 }
 // Ayuda para pantalla táctil: la persona más centrada delante del jugador.
 let best=null,score=.94;
 for(const a of [...city.actors,...pedestrians]){
  if(a.downUntil||!a.root.isEnabled())continue;
  const d=a.root.position.subtract(player.root.position),flat=Math.hypot(d.x,d.z);if(flat<.8||flat>30)continue;
  const dot=(d.x*facing.x+d.z*facing.z)/flat;if(dot<=score)continue;
  const aim=a.root.position.add(V(0,1.1*a.root.scaling.y,0)).subtract(origin),distance=aim.length(),dir=aim.normalize();
  if(solidRay31(origin,dir,distance-.5)?.hit)continue;
  best=dir;score=dot;
 }
 return best||facing;
}
