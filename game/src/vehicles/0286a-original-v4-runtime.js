/* Integración sobre el motor original de Nagua City.
 * No crea otra escena, luz, material urbano, cámara ni suelo.
 * Solo activa los modelos V4 cuando la build ORIGINAL incorpora el manifiesto.
 */
const originalV4=(()=>{
 "use strict";
 const CAST=["01_mateo","02_ernesto","03_daniel","04_luis","05_rafael",
 "06_valeria","07_marisol","08_xiomara","09_rosa","10_elena"];
 const FLEET=["hilux","landcruiser","pulsar","taypan","mototaxi-roja","canonera-abierta"];
 const SIZES={
  hilux:[1.77,5.28,3.08,2150,35],landcruiser:[1.79,5.18,3.18,2650,33],
  pulsar:[.76,2.02,1.37,160,31],taypan:[.76,2,1.33,135,25],
  "mototaxi-roja":[1.42,2.45,1.83,440,15],"canonera-abierta":[1.42,2.52,1.83,460,15]
 };
 // Instancias humanas creadas. Las ocultas no deben seguir evaluando huesos.
 const actors=new Set(),aiming=new Set();let animationSync=null;
 function startClip(p){const q=p.v4,g=q.playing;g.start(q.repeat,q.speed,g.from,g.to,false);q.suspended=false;}
 // Lejos, las mallas cercanas se apagan y no hay LOD humano: animar huesos
 // invisibles es trabajo por cuadro sin ningún píxel que lo aproveche.
 function personVisible(p){
  return p.root?.isEnabled?.()!==false&&(!p.far||p.lodMeshes?.some(m=>m.isEnabled()));
 }
 function syncAnimations(){
  // Antes de animar, devolver los brazos que se movieron para apuntar.
  for(const p of aiming){const q=p.v4;for(const [node,rotation] of q.aimRest)node.rotationQuaternion.copyFrom(rotation);q.aimRest=null;}
  aiming.clear();
  for(const p of actors){
   const q=p.v4;if(!q.playing)continue;
   const visible=personVisible(p);
   if(!visible&&!q.suspended){q.playing.stop();q.suspended=true;}
   else if(visible&&q.suspended)startClip(p);
  }
 }
 let metadata=null,people=new Map(),cars=new Map(),loadedPeople=false,loadedCars=false;
 const exists=()=>!!document.getElementById("v4-original-specifications");
 function requireModels(){if(!exists())throw Error("Faltan los 16 modelos V4 en la compilación: generar HTML con scripts/build_full_original_v4.py");}
 function spec(){
  if(!exists())return null;
  if(!metadata){
   metadata=JSON.parse(document.getElementById("v4-original-specifications").textContent);
   if(metadata.characters?.length!==10||metadata.vehicles?.length!==6||
     metadata.characters.some((v,i)=>v.id!==CAST[i])||
     metadata.vehicles.some((v,i)=>v.id!==FLEET[i]))
    throw Error("La integración necesita exactamente 10 personas y 6 vehículos nuevos");
  }
  return metadata;
 }
 // Android puede ejecutar el arranque asíncrono antes de que el analizador
 // termine de recibir el HTML. Los modelos V4 se insertan después del motor:
 // nunca tratar un nodo aún no analizado como un archivo perdido.
 async function waitForDocumentV4(){
  if(document.readyState==="loading")
   await new Promise(resolve=>document.addEventListener("DOMContentLoaded",resolve,{once:true}));
 }
 async function bytesFor(id){
  const tag=document.getElementById("v4-original-"+id);
  if(!tag)throw Error("Falta modelo V4 después de cargar el documento: "+id);
  let value;
  if(tag.dataset.src){
   // La PWA entrega cada GLB comprimido por separado. El HTML portátil
   // permanece con los mismos modelos integrados y usa la ruta siguiente.
   if(tag.dataset.format!=="glb-gzip")throw Error("Formato V4 desconocido: "+id);
   const url=new URL(tag.dataset.src,document.baseURI);
   if(url.origin!==location.origin)throw Error("Origen V4 no permitido: "+id);
   // Etapa 63: en 4G una descarga puede cortarse; reintentar antes de rendirse.
   let gzip=null,lastError=null;
   // Etapa 64: secundarios no deben colgar el arranque minutos reintentando.
   const critical=id===CAST[0],maxAttempts=critical?4:2,timeoutMs=critical?45000:25000;
   for(let attempt=0;attempt<maxAttempts&&!gzip;attempt++){
    try{
     const ctl=typeof AbortController!=="undefined"?new AbortController():null;
     const timer=ctl?setTimeout(()=>ctl.abort(),timeoutMs):null;
     const response=await fetch(url.href+(attempt?"?r="+attempt:""),
      {cache:attempt?"reload":"force-cache",signal:ctl?.signal});
     if(timer)clearTimeout(timer);
     if(!response.ok)throw Error("HTTP "+response.status);
     gzip=await response.arrayBuffer();
    }catch(error){lastError=error;await new Promise(r=>setTimeout(r,600*(attempt+1)));}
   }
   if(!gzip)throw Error("No se pudo descargar modelo V4 "+id+": "+(lastError?.message||lastError));
   const raw=await new Response(new Blob([gzip]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
   value=new Uint8Array(raw);
  }else{
   value=new Uint8Array(await inflate(bytes(tag.textContent)));
  }
  if(value.length<20||String.fromCharCode(...value.subarray(0,4))!=="glTF"||
    new DataView(value.buffer,value.byteOffset,value.byteLength).getUint32(8,true)!==value.length)
   throw Error("Archivo 3D no válido: "+id);
  tag.remove();
  return value;
 }
 async function prepare(kind){
  await waitForDocumentV4();
  requireModels();
  const targets=kind==="people"?people:cars,items=kind==="people"?spec().characters:spec().vehicles;
  const done=kind==="people"?loadedPeople:loadedCars;
  if(done)return true;
  const skipped=[];
  try{
   // Etapa 64: descargar en paralelo (límite 4) en vez de uno por uno;
   // el parseo Babylon sigue secuencial para no saturar CPU/memoria.
   const downloads=new Array(items.length);let nextDownload=0;
   await Promise.all(Array.from({length:Math.min(4,items.length)},async()=>{
    while(nextDownload<items.length){const i=nextDownload++;
     downloads[i]=await bytesFor(items[i].id).then(data=>({data}),error=>({error}));}
   }));
   for(let itemIndex=0;itemIndex<items.length;itemIndex++){
    const v=items[itemIndex];let data;
    if(downloads[itemIndex].error){
     const error=downloads[itemIndex].error;
     // Un personaje/vehículo secundario no debe bloquear todo el juego.
     if(kind==="people"&&v.id===CAST[0])throw error;
     console.warn("Modelo omitido, el juego sigue sin él:",v.id,error);
     skipped.push(v.id);continue;
    }
    data=downloads[itemIndex].data;
    const container=await B.SceneLoader.LoadAssetContainerAsync("",data,scene,null,".glb");
    const names=new Set(container.animationGroups.map(g=>g.name));
    const required=kind==="people"?["Idle","Walk","Run","Punch_L","Punch_R"]:["Direccion_Izquierda","Direccion_Derecha",...v.wheels.map(w=>"Rodar_"+w)];
    if(required.some(n=>!names.has(n))){container.dispose();throw Error("Animaciones V4 incompletas: "+v.id);}
    for(const g of container.animationGroups)g.stop();
    if(kind==="people"){dropStillTracks(container.animationGroups);shareSkeleton(container);}
    else joinStillParts(container,required);
    shareImages(container);
    targets.set(v.id,{container,info:v});
    await loadYield25();
   }
   if(!targets.size)throw Error("No cargó ningún modelo V4 de "+kind);
   if(skipped.length)console.warn("Modelos V4 omitidos:",skipped.join(", "));
   if(kind==="people")loadedPeople=true;else loadedCars=true;
   return true;
  }catch(error){
   for(const p of targets.values())p.container.dispose();
   targets.clear();
   throw error;
  }
 }
 // Varios modelos repiten la misma imagen byte por byte (pelo, ojos, tela,
 // piel). Cada copia ocupaba memoria de video aparte: ahora comparten una.
 const sharedImages=new Map();
 function shareImages(container){
  for(const texture of container.textures||[]){
   const own=texture.getInternalTexture?.(),data=own?._buffer;
   if(!own?.isReady||!ArrayBuffer.isView(data))continue;
   // Mismos bytes y mismo modo de carga; si algo difiere, queda aparte.
   const key=[data.byteLength,own.width,own.height,own.samplingMode,own.invertY,own.generateMipMaps,own._useSRGBBuffer].join();
   let list=sharedImages.get(key);if(!list)sharedImages.set(key,list=[]);
   // Se descartan las copias de un contenedor ya liberado.
   const twin=list.find(other=>other===own||other._references>0&&other._buffer.byteLength===data.byteLength&&
     data.every((byte,i)=>byte===other._buffer[i]));
   if(!twin)list.push(own);
   else if(twin!==own){twin.incrementReferences();texture.releaseInternalTexture();texture._texture=twin;}
  }
 }
 // Los GLB traen una pista por cada posición, giro y escala de cada hueso,
 // aunque no se mueva. Si un valor es el mismo en TODOS los clips, se fija una
 // vez en el hueso y deja de recalcularse en cada cuadro.
 function dropStillTracks(groups){
  const same=(a,b)=>typeof a==="number"?Math.abs(a-b)<1e-5:!!a?.equalsWithEpsilon?.(b,1e-5);
  const seen=new Map();
  for(const group of groups)for(const {target,animation} of group.targetedAnimations||[]){
   let byProperty=seen.get(target);if(!byProperty)seen.set(target,byProperty=new Map());
   const keys=animation.getKeys(),property=animation.targetProperty;
   let track=byProperty.get(property);
   if(!track)byProperty.set(property,track={value:keys[0].value,still:true,clips:0});
   track.clips++;
   if(track.still&&!keys.every(key=>same(key.value,track.value)))track.still=false;
  }
  // Un clip sin esa pista deja el hueso como estaba: entonces no es redundante.
  const still=(target,property)=>{const track=seen.get(target).get(property);return track.still&&track.clips===groups.length;};
  for(const [target,byProperty] of seen)for(const [property,track] of byProperty)
   if(still(target,property))target[property]=track.value.clone?track.value.clone():track.value;
  for(const group of groups){
   const list=group.targetedAnimations||[];
   for(let i=list.length-1;i>=0;i--)if(still(list[i].target,list[i].animation.targetProperty))list.splice(i,1);
  }
 }
 // Cada pieza de un personaje (cuerpo, pelo, ojos, ropa…) trae su propia copia
 // del esqueleto, calculada aparte en cada cuadro. Las copias solo difieren en
 // la escala y el origen de los vértices: se pasa ese ajuste a los vértices y
 // todas las piezas usan el esqueleto del cuerpo.
 function shareSkeleton(container){
  const parts=(container.meshes||[]).filter(mesh=>mesh.skeleton&&mesh.getTotalVertices?.());
  if(parts.length<2)return;
  const body=parts.reduce((a,b)=>b.getTotalVertices()>a.getTotalVertices()?b:a),shared=body.skeleton;
  const bind=bone=>bone.getAbsoluteInverseBindMatrix?.();
  for(const mesh of parts){
   const own=mesh.skeleton;
   if(own===shared||mesh.morphTargetManager||mesh.geometry?.meshes?.length!==1||own.bones.length!==shared.bones.length||
     !own.bones.every((bone,i)=>bind(bone)&&bone.getTransformNode()===shared.bones[i].getTransformNode()))continue;
   const adjust=i=>bind(own.bones[i]).multiply(bind(shared.bones[i]).clone().invert());
   const fit=adjust(0),m=fit.m;
   // Solo escala uniforme y traslado: así normales y tangentes no cambian.
   const simple=m[0]>0&&Math.abs(m[0]-m[5])<1e-4&&Math.abs(m[0]-m[10])<1e-4&&[1,2,4,6,8,9].every(k=>Math.abs(m[k])<1e-4);
   if(!simple||!own.bones.every((_,i)=>adjust(i).m.every((value,k)=>Math.abs(value-m[k])<1e-4)))continue;
   const source=mesh.getVerticesData(B.VertexBuffer.PositionKind),positions=new Float32Array(source.length);
   for(let k=0;k<source.length;k+=3){
    positions[k]=source[k]*m[0]+m[12];positions[k+1]=source[k+1]*m[5]+m[13];positions[k+2]=source[k+2]*m[10]+m[14];
   }
   mesh.setVerticesData(B.VertexBuffer.PositionKind,positions,false);
   mesh.skeleton=shared;
  }
  for(const skeleton of container.skeletons.slice())if(!container.meshes.some(mesh=>mesh.skeleton===skeleton)){
   container.skeletons.splice(container.skeletons.indexOf(skeleton),1);skeleton.dispose();
  }
 }
 // Une las piezas de un vehículo que comparten material y se mueven juntas, para
 // dibujarlas de una vez. Solo quedan sueltas las que mueven los clips que el
 // juego usa (ruedas y dirección). Las puertas no se abren en el juego: si algún
 // día se abren, hay que sumar sus clips "Mover_*" a esa lista.
 // Piezas que el sistema de daños necesita separadas para abrir/desprender:
 // puertas/compuerta (animadas por Mover_*) y luces, toldo, bandera y faros.
 const keepParts32=/^(?:Hilux_SRV_(?:rojo|faro)|Protector_inferior|LandCruiser79_2026_(?:Grafito_parachoques|rojo|Luz_diurna_LED|faro)|Bandera_Nicaragua|Guardafango_delantero|Parabrisas|Toldo_azul|Faro_trasero|Piloto_trasero|Direccion_faro|Cristal_(?:NS200|Taypan))/;
 function joinStillParts(container,usedClips){
  if(!B.VertexData)return;
  const moving=new Set();
  for(const group of container.animationGroups)if(usedClips.includes(group.name)||/^Mover_/.test(group.name))
   for(const {target} of group.targetedAnimations||[])moving.add(target);
  const world=node=>{if(node.parent)world(node.parent);return node.computeWorldMatrix(true);};
  const batches=new Map();
  for(const mesh of container.meshes){
   if(!mesh.getTotalVertices?.()||!mesh.material||mesh.skeleton||mesh.morphTargetManager||moving.has(mesh)||
     keepParts32.test(mesh.name||'')||
     mesh.getChildren().length||mesh.subMeshes?.length!==1||mesh.material.needAlphaBlending?.())continue;
   let anchor=mesh.parent;
   while(anchor?.parent&&!moving.has(anchor))anchor=anchor.parent;
   if(!anchor)continue;
   // Etapa 93: en modo ligero el color liso va en los vértices y se une aunque cambie de color.
   const liso=ligero88()&&liso93(mesh.material)&&mesh.isVerticesDataPresent("normal");
   const key=[anchor.uniqueId,liso?grupo93(mesh.material):mesh.material.uniqueId,mesh.sideOrientation,mesh.overrideMaterialSideOrientation,
     liso?"liso":mesh.getVerticesDataKinds().sort().join()].join("|");
   let batch=batches.get(key);if(!batch)batches.set(key,batch={anchor,meshes:[],liso});
   batch.meshes.push(mesh);
  }
  for(const {anchor,meshes,liso} of batches.values()){
   if(meshes.length<2)continue;
   const toAnchor=world(anchor).clone().invert();
   const parts=meshes.map(mesh=>{const d=B.VertexData.ExtractFromMesh(mesh,true,true).transform(world(mesh).multiply(toAnchor));return liso?vertices93(d,mesh.material.albedoColor):d;});
   const first=meshes[0],joined=new B.Mesh(anchor.name+"_"+first.material.name+"_unida",scene);
   parts[0].merge(parts.slice(1),true).applyToMesh(joined);
   joined.material=liso?matComun93(first.material):first.material;
   if(liso)joined.name=anchor.name+"_color_unida";
   joined.sideOrientation=first.sideOrientation;
   joined.overrideMaterialSideOrientation=first.overrideMaterialSideOrientation;
   scene.removeMesh(joined);joined.parent=anchor;container.meshes.push(joined);
   for(const mesh of meshes){container.meshes.splice(container.meshes.indexOf(mesh),1);mesh.dispose(false,false);}
  }
 }
 function instantiate(container,index){
  const saved=container.rootNodes.map(n=>[n,n.parent]);
  let instance;
  try{
   for(const [n] of saved)n.parent=null;
   instance=container.instantiateModelsToScene(n=>"originalV4_"+index+"_"+n,false,{doNotInstantiate:true});
  }finally{for(const [n,parent] of saved)n.parent=parent;}
  const groups=new Map(instance.animationGroups.map(g=>{
   const name=g.name.replace(/^originalV4_\d+_/,"");
   g.stop();return [name,g];
  }));
  return {instance,groups};
 }
 // Postura de manejo en coordenadas del vehículo (frente -Z): altura y avance de
 // la cadera; mano y pie derechos (el izquierdo se refleja en X).
 const RIDE={
  pulsar:{hip:[.96,.22],grip:[.32,.95,-.49],foot:[.22,.40,-.02]},
  taypan:{hip:[.88,.22],grip:[.31,.93,-.45],foot:[.20,.37,-.08]},
  "mototaxi-roja":{hip:[.86,-.28],grip:[.31,1.07,-.73],foot:[.17,.42,-.66]},
  "canonera-abierta":{hip:[1.06,.74],grip:[.31,1.16,.45],foot:[.20,.46,.34]}
 };
 const RIG=["root","spine05","neck01",...["L","R"].flatMap(s=>["upperarm01.","lowerarm01.","wrist.","upperleg01.","lowerleg01.","foot."].map(n=>n+s))];
 function standUp(p){
  const q=p.v4;if(!q.rest)return;
  for(const [node,rotation] of q.rest)node.rotationQuaternion.copyFrom(rotation);
  q.rest=null;q.seat=null;
 }
 // Gira un hueso en el espacio del mundo conservando su posición.
 function turnBone(node,rotation){
  const at=node.getAbsolutePosition().clone(),spin=new B.Matrix();rotation.toRotationMatrix(spin);
  const world=node.getWorldMatrix().multiply(B.Matrix.Translation(-at.x,-at.y,-at.z)).multiply(spin).multiply(B.Matrix.Translation(at.x,at.y,at.z));
  const local=world.multiply(node.parent.getWorldMatrix().clone().invert()),result=new B.Quaternion();
  local.decompose(new B.Vector3(),result,new B.Vector3());node.rotationQuaternion=result;
 }
 // Una sola pose fija por asiento: sin clip en bucle ni trabajo por cuadro.
 function sit(p,v){
  const spot=RIDE[v?.v4?.id];if(!p?.v4||!spot)return false;
  const q=p.v4;
  if(q.seat===v){p.root.position.copyFrom(q.seatPosition);return true;}
  const all=p.root.getDescendants(false),bones={};
  for(const name of RIG)bones[name]=all.find(n=>n.name.endsWith("_"+name)&&!n.name.endsWith("__"+name));
  const idle=q.groups.get("Idle");
  if(!idle||RIG.some(name=>!bones[name]))return false;
  standUp(p);stopLoop(p);
  idle.start(false,1,idle.from,idle.to);idle.pause();idle.goToFrame(idle.from);idle.stop();idle._v4Ready=false;
  const refresh=()=>{v.root.computeWorldMatrix(true);p.root.computeWorldMatrix(true);for(const n of all)n.computeWorldMatrix?.(true);};
  q.rest=RIG.map(name=>[bones[name],(bones[name].rotationQuaternion||B.Quaternion.FromEulerVector(bones[name].rotation)).clone()]);
  for(const [node,rotation] of q.rest)node.rotationQuaternion=rotation.clone();
  p.root.position.set(0,0,0);refresh();
  const inverse=v.root.getWorldMatrix().clone().invert(),hip=B.Vector3.TransformCoordinates(bones.root.getAbsolutePosition(),inverse);
  p.root.position.set(-hip.x,spot.hip[0]-hip.y,spot.hip[1]-hip.z);refresh();
  q.seatPosition=p.root.position.clone();q.seat=v;
  const world=(x,y,z)=>B.Vector3.TransformCoordinates(new B.Vector3(x,y,z),v.root.getWorldMatrix());
  const direction=(x,y,z)=>B.Vector3.TransformNormal(new B.Vector3(x,y,z),v.root.getWorldMatrix()).normalize();
  const at=name=>bones[name].getAbsolutePosition().clone(),length=(a,b)=>B.Vector3.Distance(at(a),at(b));
  const aim=(name,child,target)=>{
   const from=at(child).subtract(at(name)).normalize(),to=target.subtract(at(name)).normalize();
   turnBone(bones[name],B.Quaternion.FromUnitVectorsToRef(from,to,new B.Quaternion()));refresh();
  };
  // Inclinar el torso lo justo para que las manos alcancen el manubrio.
  const grip=side=>world(side*spot.grip[0],spot.grip[1]+.03,spot.grip[2]+.06);
  const reach=(length("upperarm01.R","lowerarm01.R")+length("lowerarm01.R","wrist.R"))*.96;
  let lean=0;
  while(lean<.85&&(lean<.12||B.Vector3.Distance(at("upperarm01.R"),grip(1))>reach)){
   turnBone(bones.spine05,B.Quaternion.RotationAxis(direction(1,0,0),-.06));refresh();lean+=.06;
  }
  turnBone(bones.neck01,B.Quaternion.RotationAxis(direction(1,0,0),lean*.75));refresh();
  for(const [letter,side] of [["L",-1],["R",1]]){
   for(const [upper,lower,end,target,bend] of [
    ["upperarm01.","lowerarm01.","wrist.",grip(side),direction(side*.6,-1,.2)],
    ["upperleg01.","lowerleg01.","foot.",world(side*spot.foot[0],spot.foot[1],spot.foot[2]),direction(side*.25,.5,-1)]]){
    const a=upper+letter,b=lower+letter,c=end+letter,flat=new B.Quaternion();
    bones[c].getWorldMatrix().decompose(new B.Vector3(),flat,new B.Vector3());
    aim(a,b,limbIK(at(a),target,length(a,b),length(b,c),bend));
    aim(b,c,target);
    if(end==="foot."){const now=new B.Quaternion();bones[c].getWorldMatrix().decompose(new B.Vector3(),now,new B.Vector3());turnBone(bones[c],flat.multiply(B.Quaternion.Inverse(now)));refresh();}
   }
  }
  return true;
 }
 // Brazos apuntando: se aplica después de animar, hacia un punto del mundo.
 const ARMS=["upperarm01.","lowerarm01.","wrist."];
 function aimArms(p,direction,long){
  const q=p?.v4;if(!q||q.rest||q.aimRest)return false;
  if(!q.arms){
   const all=p.root.getDescendants(false);q.arms={};
   for(const side of ["L","R"])q.arms[side]=ARMS.map(name=>all.find(n=>n.name.endsWith("_"+name+side)&&!n.name.endsWith("__"+name+side)));
  }
  if(Object.values(q.arms).some(list=>list.some(n=>!n)))return false;
  const nodes=[...q.arms.R.slice(0,2),...q.arms.L.slice(0,2)];
  q.aimRest=nodes.map(n=>[n,(n.rotationQuaternion||B.Quaternion.FromEulerVector(n.rotation)).clone()]);
  for(const [node,rotation] of q.aimRest)node.rotationQuaternion=rotation.clone();
  aiming.add(p);
  const refresh=()=>{p.root.computeWorldMatrix(true);for(const n of p.root.getDescendants(false))n.computeWorldMatrix?.(true);};
  refresh();
  const forward=direction.normalizeToNew(),right=B.Vector3.Cross(forward,B.Vector3.Up()).normalize(),down=new B.Vector3(0,-1,0);
  const chest=q.arms.R[0].getAbsolutePosition().add(q.arms.L[0].getAbsolutePosition()).scale(.5);
  // La mano que dispara queda frente al pecho; la otra la acompaña o sostiene el cañón.
  const grip=chest.add(forward.scale(long?.24:.46)).add(right.scale(long?.09:.04)).add(down.scale(long?.10:.02));
  const targets={R:grip,L:long?grip.add(forward.scale(.27)).add(right.scale(-.05)):grip.add(right.scale(-.05)).add(down.scale(.03))};
  for(const side of ["R","L"]){
   const [upper,lower,wrist]=q.arms[side],at=n=>n.getAbsolutePosition().clone();
   const aim=(node,child,target)=>{
    const from=at(child).subtract(at(node)).normalize(),to=target.subtract(at(node)).normalize();
    turnBone(node,B.Quaternion.FromUnitVectorsToRef(from,to,new B.Quaternion()));refresh();
   };
   const bend=down.add(right.scale(side==="R"?.6:-.6)).normalize();
   aim(upper,lower,limbIK(at(upper),targets[side],B.Vector3.Distance(at(upper),at(lower)),B.Vector3.Distance(at(lower),at(wrist)),bend));
   aim(lower,wrist,targets[side]);
  }
  return true;
 }
 function setClip(p,name,repeat=true,speed=1){
  if(!p?.v4)return false;
  const group=p.v4.groups.get(name);if(!group)return false;
  standUp(p);
  if(p.v4.active===name)return true;
  if(p.v4.playing)p.v4.playing.stop();
  p.v4.active=name;p.v4.playing=group;p.mode=name;
  p.v4.repeat=repeat;p.v4.speed=speed;
  // Un personaje oculto o lejano sin LOD solo recuerda el clip; arranca al verse.
  if(!personVisible(p))p.v4.suspended=true;else startClip(p);
  return true;
 }
 function seekClip(p,name,phase){
  if(!p?.v4)return false;
  const g=p.v4.groups.get(name);if(!g)return false;
  if(!g._v4Ready){g.start(false,1,g.from,g.to);g.pause();g._v4Ready=true;}
  g.goToFrame(g.from+(g.to-g.from)*Math.max(0,Math.min(1,phase)));return true;
 }

 // Antes de fijar una pose, detener el clip en bucle para que no compitan.
 function stopLoop(p){
  const q=p?.v4;if(!q?.playing)return;
  q.playing.stop();q.playing=null;q.active=null;
 }
 function makePerson(index,hero=false){
  const id=hero?CAST[0]:CAST[1+((Math.max(1,index)-1)%9)];
  const pack=people.get(id)||people.values().next().value;
  if(!pack)throw Error("Personajes V4 sin preparar");
  const {instance,groups}=instantiate(pack.container,index);
  const root=new B.TransformNode("persona_v4_"+index,scene),visual=new B.TransformNode("personaje_original_v4",scene);
  visual.parent=root;
  // Los GLB humanos V4 miran en dirección contraria al avance (-Z) del
  // controlador. Rotar solo el visual mantiene intactas cámaras y colisiones.
  visual.rotation.y=Math.PI;
  for(const node of instance.rootNodes)node.parent=visual;
  const nearMeshes=root.getChildMeshes();
  // La caja del cuerpo cubre todas las piezas, también al sentarse o agacharse.
  const skinned=nearMeshes.filter(mesh=>mesh.skeleton&&mesh.getTotalVertices?.());
  const body=skinned.reduce((a,b)=>!a||b.getTotalVertices()>a.getTotalVertices()?b:a,null);
  const box=body?.getBoundingInfo?.().boundingBox;
  if(box)for(const mesh of skinned)if(mesh!==body&&mesh.skeleton===body.skeleton)
   mesh.setBoundingInfo(new B.BoundingInfo(box.minimum.clone(),box.maximum.clone(),mesh.getWorldMatrix()));
  for(const mesh of nearMeshes){
   mesh.isPickable=false;mesh.receiveShadows=true;
   if(/eyes|eyebrows|tira_/i.test(mesh.name))cullDetail(mesh,18);
  }
  const helmet={setEnabled(){},isEnabled(){return false;}};
  const p={index,hero,human:true,bodyType:hero?0:1,root,visual,hips:visual,helmet,
    nearMeshes,lodMeshes:[],streetProps:[],clips:{},bindTracks:[],phase:0,blend:0,speed:0,wait:0,
    direction:1,mode:"Idle",transition:0,animClock:0,hp:100,far:false,
    v4:{id,groups,instance,active:null,playing:null}};
  for(const [name,g] of groups)p.clips[name]={from:g.from,to:g.to,duration:(g.to-g.from)/30||1,tracks:[]};
  p.contact=contactShadow("Sombra persona V4 "+index,.65,.55);
  setClip(p,"Idle");
  actors.add(p);
  if(!animationSync)animationSync=scene.onBeforeAnimationsObservable.add(syncAnimations);
  return p;
 }
 // Una pieza pequeña ocupa pocos píxeles de lejos y su sombra casi no se ve,
 // pero cuesta una orden de dibujo en cada pasada.
 function cullDetail(mesh,distance){
  mesh.smallDetail=true;
  mesh.addLODLevel?.(distance,null);
 }
 function makeCar(requested,x,z,heading=0,id=0){
  const name=requested;
  if(!FLEET.includes(name))throw Error('Modelo antiguo no permitido: '+name);
  let pack=cars.get(name);
  if(!pack){const type=SIZES[name]&&name.includes("mototaxi")||name.includes("canonera")?"caponera":name==="pulsar"||name==="taypan"?"moto":"carro";
   pack=[...cars.values()].find(c=>(c.info.type||"carro")===type)||cars.values().next().value;}
  if(!pack)throw Error("Vehículo V4 no autorizado o sin preparar: "+requested);
  const {instance,groups}=instantiate(pack.container,id+1000),info=pack.info;
  const root=new B.TransformNode("vehiculo_v4_"+name+"_"+id,scene);
  const visual=new B.TransformNode("carroceria_v4",scene);visual.parent=root;
  visual.rotation.y=-Math.PI/2;
  for(const node of instance.rootNodes)node.parent=visual;
  // Los añadidos del juego (luces, patrulla) usan los ejes del vehículo, con el
  // frente en -Z; este soporte deshace el giro del modelo y sigue su suspensión.
  const mount=new B.TransformNode("accesorios_v4_"+id,scene);mount.parent=visual;mount.rotation.y=Math.PI/2;
  for(const mesh of root.getChildMeshes()){mesh.isPickable=false;mesh.receiveShadows=true;}
  root.position.set(x,groundAt(x,z),z);root.rotation.y=heading;
  for(const mesh of root.getChildMeshes()){
   if(!mesh.getTotalVertices?.())continue;
   mesh.computeWorldMatrix(true);
   const radius=mesh.getBoundingInfo().boundingSphere.radiusWorld;
   if(radius<.6)cullDetail(mesh,Math.max(18,radius*170));
  }
  const [width,length,wheelbase,mass,maxSpeed]=SIZES[name],bike=info.type==="moto";
  const steering=new B.TransformNode("steering_v4_"+id,scene);
  steering.parent=root;
  const meta={radius:info.radius,width,length,wheelbase,mass,seat:[0,1,0],
    steeringPivot:[0,1,0],hands:[.4,1,0]};
  const v={name,id,root,visual,mount,heading,meta,radius:info.radius,wheelbase,width,length,
    maxSpeed,bike,caponera:info.type==="caponera",bus:false,bicycle:false,parts:{steering,body:visual},traffic:false,garage:false,
    spin:0,phase:0,distance:0,profile:{runningMassKg:mass},
    v4:{id:name,info,groups,instance,roll:0,lastPosition:root.position.clone(),lastDirection:null}};
  v.contact=contactShadow("Sombra vehículo V4 "+id,width*1.12,length*.85);
  fleet.push(v);return v;
 }
 function animateWheels(v,speed,steer,dt){
  if(!v?.v4)return false;
  const q=v.v4,delta=Math.max(0,Math.min(.10,dt||0)),actual=Number.isFinite(speed)?speed:0;
  q.roll+=actual*delta/v.radius;
  const phase=((q.roll/(Math.PI*2))%1+1)%1;
  for(const wheel of q.info.wheels)seekClip(v,"Rodar_"+wheel,phase);
  const side=steer>=0?"Direccion_Derecha":"Direccion_Izquierda";
  if(q.lastDirection&&q.lastDirection!==side)seekClip(v,q.lastDirection,0);
  q.lastDirection=side;
  seekClip(v,side,.5*Math.min(1,Math.pow(Math.min(1,Math.abs(steer||0)*1.9),.8)));
  return true;
 }
 function restorePerson(p){
  if(!p?.v4)return false;
  standUp(p);
  p.root.parent=null;p.root.rotation.set(0,0,0);
  p.visual.position.y=0;p.visual.rotation.x=p.visual.rotation.z=0;
  p.v4.active=null;setClip(p,"Idle");
  return true;
 }
 return Object.freeze({exists,spec,prepare,makePerson,makeCar,aimArms,setClip,seekClip,stopLoop,sit,animateWheels,restorePerson,
  inspect(){return {enabled:exists(),people:people.size,vehicles:cars.size,legacyLoaded:0,
   originalWorldPreserved:true};}});
})();
