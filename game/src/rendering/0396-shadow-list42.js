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
let probando89=false,simple95=null,cambiados95=[];
async function prueba89(){
 if(probando89||!playing)return;probando89=true;
 const caja=document.createElement('div');caja.style.cssText='position:fixed;left:50%;top:26px;transform:translateX(-50%);z-index:99999;font:600 12px system-ui;color:#fff;background:#000d;border-radius:10px;padding:8px 14px;white-space:pre;text-align:left';document.body.appendChild(caja);
 const fps=ms=>new Promise(fin=>{let n=0,t0=0;const paso=t=>{if(!t0)t0=t;else n++;if(t-t0<ms)requestAnimationFrame(paso);else fin(n*1000/(t-t0));};requestAnimationFrame(paso);});
 const escala=engine.getHardwareScalingLevel(),modo=stage35.settings.mode,mascara=camera.layerMask,lejos=camera.maxZ;
 const casos=[
  ['Juego tal cual',()=>{},()=>{}],
  ['Media resolución',()=>engine.setHardwareScalingLevel(escala*2),()=>engine.setHardwareScalingLevel(escala)],
  ['Solo lo cercano (70 m)',()=>{camera.maxZ=70;},()=>{camera.maxZ=lejos;}],
  ['Pintado simple',()=>{simple95=simple95||new B.StandardMaterial('prueba simple95',scene);simple95.disableLighting=true;simple95.emissiveColor=new B.Color3(.55,.55,.55);simple95.backFaceCulling=false;
    cambiados95=scene.meshes.filter(m=>{if(!m.material||!m.isEnabled()||m.infiniteDistance)return false;if(m.name==='Bloque93'||/_unida/.test(m.name))return true;let q=m;while(q.parent)q=q.parent;return q.metadata?.r31!==undefined;}).map(m=>[m,m.material]);/* solo lo fijo: otro código usa el material de luces y semáforos */for(const[m]of cambiados95)m.material=simple95;},
   ()=>{for(const[m,mat]of cambiados95)if(!m.isDisposed())m.material=mat;cambiados95=[];}],
  ['Sin carros',()=>{cambiados95=scene.meshes.filter(m=>{let q=m;while(q.parent)q=q.parent;return /^vehiculo/.test(q.name)&&m.isVisible;});for(const m of cambiados95)m.isVisible=false;},
   ()=>{for(const m of cambiados95)m.isVisible=true;cambiados95=[];}],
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
 if(!m){m=mat.clone('color93 '+mats93.size);m.unfreeze?.();m.albedoColor=new B.Color3(1,1,1);m.albedoTexture=m.bumpTexture=null;mats93.set(k,m);}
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
// Ciudad: después de las fusiones anteriores, une todo lo que no se mueve.
// 1) Color liso y texturas pequeñas: un material común (color en los vértices y,
//    para las texturas, una sola hoja compartida o "atlas").
// 2) Lo demás: por zona, entre materiales que se ven iguales.
const quieto94=/puerta|door|arma|weapon|jugador|player|vehiculo|vehicle|carro|moto|(?<!ar)bus(?!t)|peaton|pedestrian|animal|gallo|gallina|perro|vaca|cerdo|agua|water|espuma|fumarola|cielo|sky|neon|pantalla|screen|freno|brake|sem[aá]foro|item|recog|pieza80|zona80|sombra/i;
function firma94(mat){
 if(mat.getClassName?.()!=='PBRMaterial'||mat.pluginManager?._plugins?.some(p=>/SurfaceVariation|LeafWind/.test(p.name)))return 'm'+mat.uniqueId;
 const t=x=>x?[x.url||x.name||x.uniqueId,x.uScale,x.vScale,x.uOffset,x.vOffset,x.level,x.hasAlpha].join():'';
 const c=v=>v?v.toHexString():'';
 return [t(mat.albedoTexture),t(mat.bumpTexture),t(mat.opacityTexture),t(mat.emissiveTexture),t(mat.metallicTexture),t(mat.ambientTexture),c(mat.albedoColor),c(mat.emissiveColor),mat.roughness,mat.metallic,mat.alpha,mat.backFaceCulling,mat.transparencyMode,mat.environmentIntensity,mat.directIntensity,mat.specularIntensity,mat.unlit,mat.twoSidedLighting,mat.zOffset].join('|');
}
function rango94(m){
 const u=m.getVerticesData('uv'),t=m.material.albedoTexture;if(!u)return null;
 let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;
 for(let i=0;i<u.length;i+=2){const x=u[i]*t.uScale+t.uOffset,y=u[i+1]*t.vScale+t.vOffset;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;}
 const fx=Math.floor(x0+.02),fy=Math.floor(y0+.02),kx=Math.max(1,Math.ceil(x1-.02)-fx),ky=Math.max(1,Math.ceil(y1-.02)-fy);
 return kx<=4&&ky<=4?{fx,fy,kx,ky}:null;
}
function atlasApto94(mat){
 const t=mat.albedoTexture;
 if(mat.getClassName?.()!=='PBRMaterial'||!t||mat.alpha<1||mat.needAlphaBlending()||mat.needAlphaTesting?.()||t.hasAlpha||t.wAng||t.coordinatesIndex)return false;
 if(mat.bumpTexture||mat.emissiveTexture||mat.opacityTexture||mat.metallicTexture||mat.reflectivityTexture||mat.ambientTexture||mat.lightmapTexture||t.getSize().width>1024)return false;
 const e=mat.emissiveColor;if(e&&Math.max(e.r,e.g,e.b)>.001)return false;
 return !mat.pluginManager?._plugins?.some(p=>/SurfaceVariation|LeafWind/.test(p.name));
}
const atlas94={hoja:null,huecos:new Map(),mats:new Map()};
const LADO94=2048,HUECO94=256,BORDE94=8;
async function hueco94(tex,r){
 const k=tex.uniqueId+':'+r.kx+'x'+r.ky;if(atlas94.huecos.has(k))return atlas94.huecos.get(k);
 const n=atlas94.huecos.size;if(n>=(LADO94/HUECO94)**2||!tex.isReady())return null;
 const {width:w,height:h}=tex.getSize(),datos=await tex.readPixels();if(!datos||datos.length<w*h*4)return null;
 if(atlas94.huecos.has(k))return atlas94.huecos.get(k);
 const origen=document.createElement('canvas');origen.width=w;origen.height=h;
 origen.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(datos.buffer,datos.byteOffset,w*h*4),w,h),0,0);
 if(!atlas94.hoja)atlas94.hoja=new B.DynamicTexture('atlas94',{width:LADO94,height:LADO94},scene,true);
 const g=atlas94.hoja.getContext(),util=HUECO94-BORDE94*2,px=(n%(LADO94/HUECO94))*HUECO94,py=Math.floor(n/(LADO94/HUECO94))*HUECO94,aw=util/r.kx,ah=util/r.ky;
 g.save();g.beginPath();g.rect(px,py,HUECO94,HUECO94);g.clip();
 for(let i=-1;i<=r.kx;i++)for(let j=-1;j<=r.ky;j++)g.drawImage(origen,px+BORDE94+i*aw,py+BORDE94+j*ah,aw+.5,ah+.5);
 g.restore();
 const h94={u:(px+BORDE94)/LADO94,v:(py+BORDE94)/LADO94,l:util/LADO94};atlas94.huecos.set(k,h94);return h94;
}
function matAtlas94(mat){
 const k=grupo93(mat);let m=atlas94.mats.get(k);
 if(!m){m=mat.clone('atlas94 '+atlas94.mats.size);m.unfreeze?.();m.albedoColor=new B.Color3(1,1,1);m.albedoTexture=atlas94.hoja;atlas94.mats.set(k,m);}
 return m;
}
// Texturas de puro grano (paredes, techos, madera): de lejos se ven como un color.
// Calles, tierra y rótulos no entran en la lista.
const promedios94=new Map();
function plano94(mat){
 const t=mat.albedoTexture,n=mat.name||'';
 if(mat.getClassName?.()!=='PBRMaterial'||!t||mat.alpha<1||mat.needAlphaBlending()||mat.needAlphaTesting?.()||t.hasAlpha||mat.emissiveTexture||mat.opacityTexture)return false;
 if(mat.pluginManager?._plugins?.some(p=>/SurfaceVariation|LeafWind/.test(p.name)))return false;
 return /pared|z[oó]calo|moldura|zinc|madera|tabl|piedra|hormig|concreto|teja|l[aá]mina|barro|estuco|corteza|blanco|rubber|seat|metal|steel/i.test(n)&&!/asfalto|tierra|acera|calle|arena|r[oó]tulo|señal/i.test(n);
}
async function promedio94(tex){
 if(promedios94.has(tex.uniqueId))return promedios94.get(tex.uniqueId);
 if(!tex.isReady())return null;
 const d=await tex.readPixels();if(!d)return null;
 let r=0,g=0,b=0,n=0;for(let i=0;i<d.length;i+=4*7){r+=d[i];g+=d[i+1];b+=d[i+2];n++;}
 const lin=v=>Math.pow(v/n/255,tex.gammaSpace?2.2:1),c={r:lin(r),g:lin(g),b:lin(b)};promedios94.set(tex.uniqueId,c);return c;
}
async function bloques93(){
 if(!ligero88())return;
 const st=stage42.bloques93={antes:0,despues:0,atlas:0};
 const sueltos=[];
 for(const m of scene.meshes){
  if(m.isDisposed()||!m.getTotalVertices||!m.getTotalVertices()||m.isAnInstance||m.skeleton||m.morphTargetManager||m.billboardMode||m.thinInstanceCount>0||(m.instances&&m.instances.length))continue;
  if((m.isPickable&&!/Grieta|L[ií]nea gastada|Polvo de borde|Bache|Parche de asfalto|Marca de llanta/i.test(m.name||''))||m.checkCollisions||!m.isVisible||m.visibility<1||m.subMeshes?.length!==1||m.getChildren().length||m.infiniteDistance||m.alwaysSelectAsActiveMesh)continue;
  const mat=m.material;if(!mat||(B.MultiMaterial&&mat instanceof B.MultiMaterial)||quieto94.test(m.name||'')||quieto94.test(mat.name||''))continue;
  let a=m,radio=0,ok=true,arriba=m;
  while(a){const d=a.metadata?.r31;if(d!==undefined)radio=Math.max(radio,d);
   else if(!a.isEnabled(false)){ok=false;break;}
   if((a.animations&&a.animations.length)||quieto94.test(a.name||'')){ok=false;break;}arriba=a;a=a.parent;}
  // Casas y pórticos no congelados: se unen solo dentro de su mismo padre.
  const propio=!radio&&!m.isWorldMatrixFrozen;
  if(!ok||(propio&&!(m.parent&&/^(Casa |P[oó]rtico vial)/.test(arriba.name||''))))continue;
  sueltos.push({m,radio,propio});
 }
 const grupos=new Map();let turno=performance.now();
 for(const it of sueltos){
  const m=it.m;let mat=m.material,modo='igual',rango=null,hueco=null,color=null;
  if(performance.now()-turno>10){await new Promise(z=>setTimeout(z,20));turno=performance.now();}
  if(m.isDisposed())continue;
  try{
   if(liso93(mat)){modo='liso';mat=matComun93(mat);}
   else if(atlasApto94(mat)&&(rango=rango94(m))&&(hueco=await hueco94(mat.albedoTexture,rango))){modo='atlas';}
   else if(plano94(mat)&&(color=await promedio94(mat.albedoTexture))){const a=mat.albedoColor;color=new B.Color3(a.r*color.r,a.g*color.g,a.b*color.b);modo='liso';mat=matComun93(mat);}
  }catch(e){st.error=String(e);modo='igual';mat=m.material;}
  m.computeWorldMatrix(true);
  const c=m.getBoundingInfo().boundingSphere.centerWorld;
  if(!(Math.abs(c.x)<=900&&Math.abs(c.z)<=900))continue;
  const cx=Math.floor(c.x/100),cz=Math.floor(c.z/100),zona=it.propio?'p'+m.parent.uniqueId:cx+','+cz;
  const clave=modo==='atlas'?'a'+grupo93(mat):modo==='liso'?'l'+mat.uniqueId:firma94(mat)+':'+m.getVerticesDataKinds().sort().join();
  const key=zona+':'+clave+':'+m.sideOrientation+':'+m.overrideMaterialSideOrientation+':'+m.renderingGroupId+':'+m.alphaIndex;
  let g=grupos.get(key);if(!g)grupos.set(key,g={cx,cz,modo,mat,radio:170,padre:it.propio?m.parent:null,list:[]});
  g.radio=Math.max(g.radio,it.radio?it.radio+50:0);g.list.push({m,rango,hueco,color});
 }
 if(atlas94.hoja){atlas94.hoja.update(false);atlas94.hoja.anisotropicFilteringLevel=4;st.atlas=atlas94.huecos.size;}
 const cola=[...grupos.values()].filter(g=>g.list.length>1);
 const preparar=(g,{m,rango,hueco,color:plano})=>{
  if(g.modo==='igual'){m.makeGeometryUnique();return;}
  m.makeGeometryUnique();
  const color=plano||m.material.albedoColor,previos=m.getVerticesData('color'),t=m.material.albedoTexture;
  let uv=null;
  if(g.modo==='atlas'){uv=Float32Array.from(m.getVerticesData('uv'));
   for(let i=0;i<uv.length;i+=2){uv[i]=hueco.u+hueco.l*Math.min(1,Math.max(0,(uv[i]*t.uScale+t.uOffset-rango.fx)/rango.kx));uv[i+1]=hueco.v+hueco.l*Math.min(1,Math.max(0,(uv[i+1]*t.vScale+t.vOffset-rango.fy)/rango.ky));}}
  const nv=m.getTotalVertices();
  for(const k of m.getVerticesDataKinds())if(k!=='position'&&k!=='normal')m.removeVerticesData(k);
  m.setVerticesData('color',colores93(nv,color,previos),false);
  if(uv)m.setVerticesData('uv',uv,false);
 };
 const paso=()=>{
  const desde=performance.now();
  while(cola.length&&performance.now()-desde<12){
   const g=cola.pop();
   try{
    const list=g.list.filter(x=>!x.m.isDisposed()&&x.m.getVerticesData('normal'));if(list.length<2)continue;
    const mat=g.modo==='atlas'?matAtlas94(g.mat):g.mat;
    for(const x of list)preparar(g,x);
    const unida=B.Mesh.MergeMeshes(list.map(x=>x.m),true,true,undefined,false,false);if(!unida)continue;
    unida.name='Bloque93';unida.material=mat;unida.isPickable=false;unida.receiveShadows=true;
    lejos85.hechos.add(unida);
    if(g.padre){unida.setParent(g.padre);}
    else{const root=new B.TransformNode('Bloque93 '+g.cx+','+g.cz,scene);unida.parent=root;
     unida.doNotSyncBoundingInfo=true;unida.freezeWorldMatrix();
     root.metadata={x31:g.cx*100+50,z31:g.cz*100+50,r31:g.radio};district31.roots.push(root);}
    st.antes+=list.length;st.despues++;
   }catch(e){st.error=String(e);}
  }
  if(cola.length)setTimeout(paso,60);else window.__bloques94=st;
 };
 paso();
}

// Etapa 95: pintar más barato sin que se note. Sin capa de barniz, sin relieve en lo
// que no es suelo, y primero lo cercano para no pintar dos veces lo tapado.
const suaves95=new WeakSet();
function suavizar95(){
 if(!ligero88()||!scene)return;
 const bloqueado=scene.blockMaterialDirtyMechanism;scene.blockMaterialDirtyMechanism=false;
 for(const mat of scene.materials){
  if(suaves95.has(mat)||mat.getClassName?.()!=='PBRMaterial')continue;suaves95.add(mat);
  const barniz=mat.clearCoat?.isEnabled,relieve=mat.bumpTexture&&!/asfalto|tierra|calle|road|acera|suelo|adoqu|pista|arena|agua|water/i.test(mat.name||'');
  if(!barniz&&!relieve)continue;
  const congelado=mat.isFrozen;if(congelado)mat.unfreeze();
  if(barniz)mat.clearCoat.isEnabled=false;
  if(relieve)mat.bumpTexture=null;
  mat.markAsDirty?.(B.Constants.MATERIAL_AllDirtyFlag);
  if(congelado)mat.freeze();
 }
 scene.blockMaterialDirtyMechanism=bloqueado;
}
// Las piezas muy grandes (suelo, calles) van al final; el cielo sigue primero.
function orden95(a,b){return clave95(a)-clave95(b);}
function clave95(sub){
 const m=sub.getMesh(),c=scene.activeCamera;if(m.infiniteDistance)return -1e9;
 const e=sub.getBoundingInfo().boundingSphere,d=B.Vector3.Distance(e.centerWorld,c.globalPosition);
 return e.radiusWorld>90?1e6+d:d;
}
let orden95puesto=false;
setInterval(()=>{if(!playing||!scene||probando89||!ligero88())return;
 try{suavizar95();if(!orden95puesto){scene.setRenderingOrder(0,orden95,orden95,null);orden95puesto=true;}}catch(e){stage42.errors.push('suave95: '+e);}},3000);
