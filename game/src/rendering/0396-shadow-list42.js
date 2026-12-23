function shadowList42(){
 if(!shadow||!sun.shadowEnabled)return;const p=homeMode?(current?.root.position||spawn):driving?current.root.position:player.root.position,list=[],detail=[];
 const distance=quality==='low'?22:quality==='high'?56:30,ligero=quality!=='high';
 for(const m of scene.meshes){
  if(!m.isEnabled()||!m.isVisible||m.visibility<.4||m.isDisposed())continue;
  const vertices=m.getTotalVertices();if(!vertices||vertices>170000)continue;
  if(/contact|shadow|Fuente|fuente|sky|Xolotlan|Espuma|Partícula|Disparo|trace|flash|distant_|Suelo|Terreno|Zacate|Trayectoria|Grama|Solar con tierra|Parche de tierra53|Parche de asfalto|Charco53|Arena mojada53|Playa (oeste|este)53|Orilla de arena|Monte57|Junco57|Bache57|Parche de asfalto57|Polvo de borde57|Gravilla de calle57|Desgaste de asfalto54/i.test(m.name))continue; // Bloque 15: suelo plano no proyecta sombra visible
  if(ligero&&/hoja|tallo|grama|arbusto|Producto|Halo|R[oó]tulo/i.test(m.name))continue; // etapa85: follaje y detalle fino no proyectan sombra en teléfono
  const b=m.getBoundingInfo().boundingSphere,c=b.centerWorld;if(m.smallDetail||b.radiusWorld<(ligero?.7:.2))continue;if(!Number.isFinite(c.x+c.y+c.z)||Math.hypot(c.x-p.x,c.z-p.z)>distance+Math.min(b.radiusWorld,28))continue;
  list.push(m);if(/42|Sapling|Guineo|Casa con muros|Portal con|Vivienda|Detalles de vivienda/i.test(m.name))detail.push(m);
 }
 shadow.getShadowMap().renderList=list;// Con la resolución ya reducida por carga, la sombra se redibuja cuadro por medio.
 const moving=driving&&Math.abs(state.speed)>10;
 shadow.getShadowMap().refreshRate=(stage35.controller?.ratio<.78||quality!=='high')&&!moving?2:1;stage42.shadowCasters=list.length;stage42.detailCasters=detail.length;
}

// Etapa 85: lo pequeño que está lejos no se dibuja (LOD nativo sin malla). Menos objetos por cuadro.
const lejos85={hechos:new WeakSet(),n:0};
function cullLejos85(){
 try{const k=quality==='low'?.75:quality==='high'?1.5:1;
  for(const m of scene.meshes){
   if(lejos85.hechos.has(m)||!m.addLODLevel||m.isAnInstance||m.skeleton||m.billboardMode||m.infiniteDistance||m.alwaysSelectAsActiveMesh||m.thinInstanceCount>0||(m.instances&&m.instances.length)||!m.getTotalVertices())continue;
   if(/originalV4|sky|cielo|Xolotlan|Halo|Espuma|Disparo|flash|distant_|Suelo|Terreno/i.test(m.name)||(m.hasLODLevels))continue;
   const r=m.getBoundingInfo().boundingSphere.radiusWorld;if(!(r>0))continue;
   const grava=/Gravilla|Bache|Polvo de borde|Desgaste de asfalto/i.test(m.name);
   if(ligero88()&&!grava&&r<=22){
    if(r>6&&/calle|road|asfalto|acera|piso|tierra|pista|avenida|anden|muelle|arena|puente/i.test(m.name))continue;
    lejos85.hechos.add(m);m.addLODLevel(r<=6?30+r*9:120+r*3,null);lejos85.n++;continue;
   }
   if(!grava&&r>6){
    // Bloques grandes (casas unidas): en modo ligero se cortan lejos; calles, suelo y paisaje no.
    if(ligero88()&&r>22&&r<=110&&!/calle|road|asfalto|acera|piso|tierra|pista|avenida|anden|muelle|arena|puente|monta|volc|lago|loma|cerro|horizonte/i.test(m.name+' '+(m.material?.name||''))){lejos85.hechos.add(m);m.addLODLevel(r+125,null);lejos85.n++;}
    continue;}
   lejos85.hechos.add(m);m.addLODLevel(grava?r+24*k:(32+r*14)*k,null);lejos85.n++;
  }
 }catch(e){}
}
setInterval(()=>{if(playing&&!document.hidden)cullLejos85();},4000);

// Etapa 88: contador visible en el teléfono (FPS y el peor cuadro del último segundo).
(function hud88(){
 let caja=null,cuadros=0,peor=0,antes=performance.now(),desde=antes;
 const paso=t=>{const ms=t-antes;antes=t;cuadros++;if(ms>peor)peor=ms;
  if(t-desde>=1000){
   if(!caja){caja=document.createElement('button');caja.type='button';caja.id='hud88';
    caja.style.cssText='position:fixed;left:50%;top:2px;transform:translateX(-50%);z-index:99999;font:600 11px system-ui;color:#fff;background:#000a;border:0;border-radius:999px;padding:3px 10px';
    caja.onclick=()=>{const on=ligero88();if(!confirm(on?'¿Quitar el modo ligero? El juego se reinicia.':'¿Activar el modo ligero? El juego se reinicia.'))return;try{localStorage.setItem('nagua_ligero88',on?'0':'1');}catch(e){}location.reload();};
    document.body.appendChild(caja);
    const b=document.createElement('button');b.type='button';b.id='probar89';b.textContent='Probar';b.style.cssText='position:fixed;left:calc(50% + 120px);top:2px;z-index:99999;font:700 11px system-ui;color:#111;background:#f4c542;border:0;border-radius:999px;padding:3px 12px';b.onclick=()=>prueba89();document.body.appendChild(b);}
   const bp=document.getElementById('probar89');if(bp)bp.hidden=!playing;
   caja.hidden=!playing;caja.textContent=Math.round(cuadros*1000/(t-desde))+' FPS · pegón '+Math.round(peor)+' ms · '+(ligero88()?'Ligero':'Normal');
   cuadros=0;peor=0;desde=t;
  }
  requestAnimationFrame(paso);};
 requestAnimationFrame(paso);
})();

// Etapa 89: prueba de rendimiento en el propio teléfono. Apaga una cosa a la vez,
// mide los FPS de cada caso y restaura todo; con eso se sabe qué pesa de verdad.
let probando89=false;
async function prueba89(){
 if(probando89||!playing)return;probando89=true;
 const caja=document.createElement('div');caja.style.cssText='position:fixed;left:50%;top:26px;transform:translateX(-50%);z-index:99999;font:600 12px system-ui;color:#fff;background:#000d;border-radius:10px;padding:8px 14px;white-space:pre;text-align:left';document.body.appendChild(caja);
 const fps=ms=>new Promise(fin=>{let n=0,t0=0;const paso=t=>{if(!t0)t0=t;else n++;if(t-t0<ms)requestAnimationFrame(paso);else fin(n*1000/(t-t0));};requestAnimationFrame(paso);});
 const escala=engine.getHardwareScalingLevel(),modo=stage35.settings.mode,mascara=camera.layerMask,lejos=camera.maxZ;
 const casos=[
  ['Juego tal cual',()=>{},()=>{}],
  ['Media resolución',()=>engine.setHardwareScalingLevel(escala*2),()=>engine.setHardwareScalingLevel(escala)],
  ['Solo lo cercano (70 m)',()=>{camera.maxZ=70;},()=>{camera.maxZ=lejos;}],
  ['Sin animaciones',()=>{scene.skeletonsEnabled=false;scene.animationsEnabled=false;},()=>{scene.skeletonsEnabled=true;scene.animationsEnabled=true;}],
  ['Lista de objetos fija',()=>scene.freezeActiveMeshes(),()=>scene.unfreezeActiveMeshes()],
  ['Sin dibujar la ciudad',()=>{camera.layerMask=0;},()=>{camera.layerMask=mascara;}]
 ];
 const lineas=[];
 try{stage35.settings.mode='manual';
  for(let i=0;i<casos.length;i++){const[nombre,poner,quitar]=casos[i];caja.textContent='Probando '+(i+1)+'/'+casos.length+': no toques nada\n'+lineas.join('\n');
   try{poner();await fps(1500);lineas.push(nombre+': '+(await fps(5000)).toFixed(1)+' FPS');}finally{quitar();}}
  await fps(1500);
  const info=(engine.getGlInfo?.().renderer||'')+'';
  caja.textContent='RESULTADO (toma captura y toca para cerrar)\n'+lineas.join('\n')+'\nPantalla '+engine.getRenderWidth()+'x'+engine.getRenderHeight()+' · objetos '+scene.getActiveMeshes().length+' de '+scene.meshes.length+'\n'+info.slice(0,48);
  caja.onclick=()=>caja.remove();
 }catch(e){caja.textContent='La prueba falló: '+e.message;caja.onclick=()=>caja.remove();}
 finally{stage35.settings.mode=modo;probando89=false;}
}

// Etapa 90: el motor revisaba las ~8000 mallas en cada cuadro (incluso las apagadas).
// Aquí solo se le entregan las encendidas y, en modo ligero, las que no quedan demasiado lejos.
const cand90={lista:{data:[],length:0},n:0,fijas:new WeakMap(),raices:new WeakMap()};
function candidatas90(){
 const todas=scene.meshes,sale=cand90.lista.data,cam=scene.activeCamera,lig=ligero88();let n=0;
 const cx=cam?cam.globalPosition.x:0,cz=cam?cam.globalPosition.z:0;
 for(let i=0;i<todas.length;i++){
  const m=todas[i];
  if(!m.isEnabled()||!m.isVisible||m.visibility<=0||!m.subMeshes||!m.subMeshes.length)continue;
  if(lig&&m.isWorldMatrixFrozen&&!m.skeleton&&!m.infiniteDistance&&!m.alwaysSelectAsActiveMesh&&!m.thinInstanceCount){
   let d=cand90.fijas.get(m);
   if(d===undefined){const b=m.getBoundingInfo().boundingSphere,r=b.radiusWorld,c=b.centerWorld;
    d=r>110||/calle|road|asfalto|acera|piso|suelo|terreno|tierra|pista|avenida|anden|muelle|arena|puente|monta|volc|lago|loma|cerro|horizonte|sky|cielo/i.test(m.name+' '+(m.material?.name||''))?null:{x:c.x,z:c.z,max:r+(r<1?28:r<2?40:r<8?80:170)};
    cand90.fijas.set(m,d);}
   if(d&&Math.abs(d.x-cx)+Math.abs(d.z-cz)>d.max&&(d.x-cx)*(d.x-cx)+(d.z-cz)*(d.z-cz)>d.max*d.max)continue;
  }
  else if(lig&&!m.isWorldMatrixFrozen){ // etapa91: piezas pequeñas de carros lejanos, halos y adornos lejanos
   const veh=!m.skeleton&&m.name.startsWith('originalV4_'),halo=!veh&&m.name.startsWith('Halo');
   if(veh||halo){
    // etapa92: la distancia se mide desde la raíz del objeto. Una malla descartada no
    // actualiza su caja, así que medir con la caja la dejaba escondida para siempre.
    let t=cand90.raices.get(m);if(t===undefined){t=m;while(t.parent)t=t.parent;cand90.raices.set(m,t);}
    if(veh&&/Manija|Insignia|asiento|Protector_inferior|Canal_aro|Reflector|optica|(Delantera|Trasera)_(Der|Izq)_(cromo|metal)/i.test(m.name)&&(!current||t!==current.root)&&!/moto|taypan|pulsar|scooter/i.test(t.name))continue;
    const b=m.getBoundingInfo().boundingSphere,q=t.position,suelto=t===m&&!q.x&&!q.z,c=suelto?b.centerWorld:q,dx=c.x-cx,dz=c.z-cz,d2=dx*dx+dz*dz;
    if(halo){if(d2>1600)continue;}
    else if(!/moto|taypan|pulsar|scooter/i.test(t.name)&&d2>324&&!/wheel|rueda|llanta|rubber|tire/i.test(m.name+' '+(m.material?.name||''))){const r=b.radiusWorld;if(r<.45||(r<.8&&d2>2025))continue;}
   }
  }
  sale[n++]=m;
 }
 cand90.lista.length=n;cand90.n=n;return cand90.lista;
}
let puesto90=false;
setInterval(()=>{if(!puesto90&&playing&&scene){scene.getActiveMeshCandidates=candidatas90;puesto90=true;}},1000);

// Etapa 93: piezas de color liso (sin textura) se unen guardando el color en los
// vértices; así muchos materiales distintos se dibujan de una sola vez.
var mats93=null;
function liso93(mat){
 if(!mat||mat.getClassName?.()!=='PBRMaterial'||mat.alpha<1||mat.needAlphaBlending())return false;
 if(mat.albedoTexture||mat.bumpTexture||mat.emissiveTexture||mat.opacityTexture||mat.metallicTexture||mat.reflectivityTexture||mat.ambientTexture||mat.lightmapTexture)return false;
 // Babylon pone sus propios complementos a todos los materiales; solo se excluyen los del juego.
 if(mat.pluginManager?._plugins?.some(p=>/SurfaceVariation|LeafWind/.test(p.name))||mat.detailMap?.isEnabled||mat.sheen?.isEnabled||mat.subSurface?.isRefractionEnabled)return false;
 return !/glass|cristal|faro|luz|piloto|farol|lamp|l[aá]mpara|led|baliza|bombillo|freno|tail|estrob|lente|sem[aá]foro|neon|agua|water/i.test(mat.name||'');
}
function grupo93(mat){
 const r=v=>Math.round((v??1)*2)/2;
 const e=mat.emissiveColor||{r:0,g:0,b:0};
 return [e.r.toFixed(2),e.g.toFixed(2),e.b.toFixed(2),r(mat.metallic),r(mat.roughness),mat.backFaceCulling,mat.twoSidedLighting,mat.unlit,r(mat.environmentIntensity),r(mat.directIntensity),r(mat.specularIntensity),mat.clearCoat?.isEnabled?1:0].join(',');
}
function matComun93(mat){
 mats93=mats93||new Map();const k=grupo93(mat);let m=mats93.get(k);
 if(!m){m=mat.clone('color93 '+mats93.size);m.unfreeze?.();m.albedoColor=new B.Color3(1,1,1);mats93.set(k,m);}
 return m;
}
function colores93(n,c,previos){
 const out=new Float32Array(n*4),paso=previos?previos.length/n:0;
 for(let i=0;i<n;i++){const p=paso?[previos[i*paso],previos[i*paso+1],previos[i*paso+2]]:[1,1,1];
  out[i*4]=c.r*p[0];out[i*4+1]=c.g*p[1];out[i*4+2]=c.b*p[2];out[i*4+3]=1;}
 return out;
}
function vertices93(data,color){
 data.colors=colores93(data.positions.length/3,color,data.colors);
 data.uvs=data.uvs2=data.uvs3=data.uvs4=data.uvs5=data.uvs6=data.tangents=null;
 return data;
}
// Ciudad: después de las fusiones anteriores, une por zona de 74 m lo fijo de color liso.
function bloques93(){
 if(!ligero88())return;
 const st=stage42.bloques93={antes:0,despues:0};
 const excluir=/puerta|door|arma|weapon|jugador|player|vehiculo|vehicle|carro|moto|bus|peaton|pedestrian|animal|gallo|gallina|perro|vaca|cerdo|agua|water|cielo|sky|sol |sun|neon|pantalla|screen|freno|brake|semaforo|sem[aá]foro|item|recog|pieza80|zona80|sombra/i;
 const grupos=new Map();
 for(const m of scene.meshes){
  if(m.isDisposed()||!m.getTotalVertices||!m.getTotalVertices()||m.isAnInstance||m.skeleton||m.morphTargetManager||m.billboardMode||m.thinInstanceCount>0||(m.instances&&m.instances.length))continue;
  if(m.isPickable||m.checkCollisions||!m.isVisible||m.visibility<1||m.subMeshes?.length!==1||m.getChildren().length)continue;
  if(!liso93(m.material)||excluir.test(m.name||''))continue;
  let a=m,radio=0,ok=true;
  while(a){const d=a.metadata?.r31;if(d!==undefined)radio=Math.max(radio,d);
   else if(!a.isEnabled(false)){ok=false;break;}
   if((a.animations&&a.animations.length)||excluir.test(a.name||'')){ok=false;break;}a=a.parent;}
  if(!ok||(!radio&&!m.isWorldMatrixFrozen))continue;
  m.computeWorldMatrix(true);
  const c=m.getBoundingInfo().boundingSphere.centerWorld;
  if(!(Math.abs(c.x)<=900&&Math.abs(c.z)<=900))continue;
  const cx=Math.floor(c.x/74),cz=Math.floor(c.z/74),mat=matComun93(m.material);
  const key=cx+','+cz+':'+mat.uniqueId+':'+m.sideOrientation+':'+m.overrideMaterialSideOrientation;
  let g=grupos.get(key);if(!g)grupos.set(key,g={cx,cz,mat,radio:140,list:[]});
  g.radio=Math.max(g.radio,radio);g.list.push(m);
 }
 const cola=[...grupos.values()].filter(g=>g.list.length>1);
 const paso=()=>{
  const desde=performance.now();
  while(cola.length&&performance.now()-desde<12){
   const g=cola.pop();
   try{
    const list=g.list.filter(m=>!m.isDisposed());if(list.length<2)continue;
    for(const m of list){
     m.makeGeometryUnique();
     const n=m.getTotalVertices(),color=m.material.albedoColor,previos=m.getVerticesData('color');
     for(const k of m.getVerticesDataKinds())if(k!=='position'&&k!=='normal')m.removeVerticesData(k);
     m.setVerticesData('color',colores93(n,color,previos),false);
    }
    const unida=B.Mesh.MergeMeshes(list,true,true,undefined,false,false);if(!unida)continue;
    const root=new B.TransformNode('Bloque93 '+g.cx+','+g.cz,scene);
    unida.name='Bloque93';unida.parent=root;unida.material=g.mat;unida.isPickable=false;unida.receiveShadows=true;
    unida.doNotSyncBoundingInfo=true;unida.freezeWorldMatrix();
    root.metadata={x31:g.cx*74+37,z31:g.cz*74+37,r31:g.radio};district31.roots.push(root);
    st.antes+=list.length;st.despues++;
   }catch(e){st.error=String(e);}
  }
  if(cola.length)setTimeout(paso,60);
 };
 paso();
}
