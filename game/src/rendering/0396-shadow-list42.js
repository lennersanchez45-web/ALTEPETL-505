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

// Etapa 96: probar el juego pieza por pieza en el propio teléfono y anotar qué lo traba.
let probando89=false;
const trabas96=[];let marca96=null,inicio96=0;
function aviso96(texto){
 let c=document.getElementById('traba96');
 if(!c){c=document.createElement('div');c.id='traba96';c.style.cssText='position:fixed;left:50%;top:24px;transform:translateX(-50%);z-index:99998;font:600 11px system-ui;color:#fff;background:#8b1e1ecc;border-radius:8px;padding:3px 10px;max-width:92vw;pointer-events:none';document.body.appendChild(c);}
 c.textContent=texto;
}
function traba96(desde,ms){
 if(!inicio96)return;
 const m=marca96&&marca96.a<desde+ms&&marca96.b>desde?marca96.n:'el juego';
 const t='seg '+Math.round((desde-inicio96)/1000)+': '+(ms/1000).toFixed(1)+' s ('+m+')';
 trabas96.push(t);if(trabas96.length>6)trabas96.shift();aviso96('Trabón '+t);
}
setInterval(()=>{if(!inicio96&&playing)inicio96=performance.now();},500);
try{new PerformanceObserver(l=>{for(const e of l.getEntries())if(e.duration>1200)traba96(e.startTime,e.duration);}).observe({type:'longtask'});}catch(e){}
window.addEventListener('error',e=>aviso96('ERROR: '+String(e.message).slice(0,150)));
window.addEventListener('unhandledrejection',e=>aviso96('ERROR: '+String(e.reason?.message||e.reason).slice(0,150)));
const NOMBRES96={optim76:'juntar piezas 1',optim79:'juntar piezas 2',optim80:'juntar piezas 3',optim81:'juntar piezas 4'};
function pieza96(m){
 let q=m;while(q.parent)q=q.parent;
 if(m.infiniteDistance||/sky|cielo|sombra/i.test(m.name))return -1;
 if(m.skeleton||/^persona/.test(q.name))return 4;
 if(/^vehiculo/.test(q.name))return 3;
 const n=m.name+' '+(m.material?.name||'')+' '+q.name;
 if(/asfalto|acera|calle|road|suelo|terreno|tierra|pista|avenida|arena|solar|zacate|grama|bache|grieta|l[ií]nea|parche|marca de llanta|desgaste|xolotl|water/i.test(n))return 0;
 if(/[aá]rbol|hoja|palm|planta|arbusto|rama|tronco|flor|vegeta|sapling|guineo/i.test(n))return 2;
 return 1;
}
async function prueba89(){
 if(probando89||!playing)return;probando89=true;
 const caja=document.createElement('div');caja.style.cssText='position:fixed;left:50%;top:44px;transform:translateX(-50%);z-index:99999;font:600 12px system-ui;color:#fff;background:#000d;border-radius:10px;padding:8px 14px;white-space:pre;text-align:left';document.body.appendChild(caja);
 const fps=ms=>new Promise(fin=>{let n=0,t0=0;const paso=t=>{if(!t0)t0=t;else n++;if(t-t0<ms)requestAnimationFrame(paso);else fin(n*1000/(t-t0));};requestAnimationFrame(paso);});
 const nombres=['1. Solo cielo','2. + calles y suelo','3. + casas y detalles','4. + árboles y plantas','5. + carros','6. + gente'];
 const lineas=[],piezas=[],ocultas=new Set();
 try{
  for(const m of scene.meshes){const g=pieza96(m);if(g>=0&&m.isVisible){piezas.push([m,g]);m.isVisible=false;ocultas.add(m);}}
  for(let paso=0;paso<nombres.length;paso++){
   if(paso)for(const[m,g]of piezas)if(g===paso-1&&!m.isDisposed()){m.isVisible=true;ocultas.delete(m);}
   caja.textContent='Probando '+(paso+1)+'/6: no toques nada\n'+lineas.join('\n');
   await fps(1500);const v=await fps(4000),a=scene.getActiveMeshes();
   lineas.push(nombres[paso]+': '+v.toFixed(0)+' FPS · '+a.length+' obj');
  }
  caja.textContent='RESULTADO (toma captura y toca para cerrar)\n'+lineas.join('\n')+'\n'+(trabas96.length?'Trabones:\n'+trabas96.join('\n'):'Sin trabones anotados');
  caja.onclick=()=>caja.remove();
 }catch(e){caja.textContent='La prueba falló: '+e.message;caja.onclick=()=>caja.remove();}
 finally{for(const m of ocultas)if(!m.isDisposed())m.isVisible=true;probando89=false;}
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
 cand90.lista.length=n;cand90.n=n;sale.length=n;return cand90.lista;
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

// Etapa 98: sectores. La ciudad fija lejana se quita de la memoria gráfica y de la
// escena; se guardan sus datos y se vuelve a armar antes de que el jugador llegue.
const sectores98={lista:null,guardados:0,cargas:0,descargas:0,antes:null};
function apto98(m){
 return m.getClassName()==='Mesh'&&!m.isDisposed()&&m.geometry&&!m.skeleton&&!m.morphTargetManager&&!m.billboardMode&&!m.thinInstanceCount&&!(m.instances&&m.instances.length)&&
  m.subMeshes?.length===1&&!m.getChildren().length&&m.material&&!m.animations?.length&&!m.isPickable&&!m.checkCollisions&&/^Bloque93|^Fusion|fusion/i.test(m.name);
}
function preparar98(){
 sectores98.lista=[];
 for(const root of district31.roots){
  const meta=root.metadata;if(!meta||root.isDisposed?.()||root.animations?.length)continue;
  const hijos=root.getChildren();if(!hijos.length||!hijos.every(h=>h.getChildren&&apto98(h)))continue;
  sectores98.lista.push({root,x:meta.x31,z:meta.z31,r:meta.r31,piezas:null});
 }
}
function descargar98(sec){
 const piezas=[];
 for(const m of sec.root.getChildren().slice()){
  const lod=m.getLODLevels?.()[0];
  piezas.push({nombre:m.name,material:m.material,datos:m.getVerticesDataKinds().map(k=>guardarDato99(m,k)),indices:m.getIndices(),
   pos:m.position.clone(),rot:m.rotation.clone(),giro:m.rotationQuaternion?.clone()||null,esc:m.scaling.clone(),sombra:m.receiveShadows,lado:m.sideOrientation,encima:m.overrideMaterialSideOrientation,
   grupo:m.renderingGroupId,alfa:m.alphaIndex,visible:m.isVisible,meta:m.metadata,lod:lod?lod.distanceOrScreenCoverage:0});
  m.dispose(false,false);
 }
 sec.piezas=piezas;sectores98.descargas++;sectores98.guardados++;
}
function cargar98(sec){
 for(const p of sec.piezas){
  const m=new B.Mesh(p.nombre,scene);
  for(const dato of p.datos)ponerDato99(m,dato);
  m.setIndices(p.indices,null,false);
  m.material=p.material;m.parent=sec.root;m.position.copyFrom(p.pos);m.rotation.copyFrom(p.rot);m.rotationQuaternion=p.giro;m.scaling.copyFrom(p.esc);
  m.receiveShadows=p.sombra;m.sideOrientation=p.lado;m.overrideMaterialSideOrientation=p.encima;m.renderingGroupId=p.grupo;m.alphaIndex=p.alfa;m.isVisible=p.visible;
  m.isPickable=false;m.computeWorldMatrix(true);m.doNotSyncBoundingInfo=true;m.freezeWorldMatrix();
  /* ya trae su material final: el pintor de fachadas no debe volver a copiarlo */
  m.metadata=Object.assign({},p.meta,{f53:1});
  lejos85.hechos.add(m);if(p.lod)m.addLODLevel(p.lod,null);
 }
 sec.piezas=null;sectores98.cargas++;sectores98.guardados--;
}
let antes98=null;
function sectoresPaso98(){
 if(!ligero88()||!playing||!window.__bloques94||probando89)return;
 if(!sectores98.lista)preparar98();
 const p=driving&&current?current.root.position:player.root.position;
 // Se adelanta hacia donde va el jugador (unos 4 segundos).
 const vx=antes98?(p.x-antes98.x)*4:0,vz=antes98?(p.z-antes98.z)*4:0;antes98={x:p.x,z:p.z};
 const salto=Math.hypot(vx,vz)>600,qx=p.x+(salto?0:vx*4),qz=p.z+(salto?0:vz*4);
 const faltan=[];
 for(const sec of sectores98.lista){
  const d=Math.min(Math.hypot(p.x-sec.x,p.z-sec.z),Math.hypot(qx-sec.x,qz-sec.z));
  if(sec.piezas){if(d<sec.r+30)faltan.push([d-sec.r,sec]);}
  else if(d>sec.r+65)faltan.push([1e6+d,sec]);
 }
 faltan.sort((a,b)=>a[0]-b[0]);
 const desde=performance.now();
 for(const[orden,sec]of faltan){
  /* lo que ya debería verse se carga sin esperar; el resto, poco a poco */
  if(orden>15&&performance.now()-desde>8)break;
  try{sec.piezas?cargar98(sec):descargar98(sec);}catch(e){stage42.errors.push('sector: '+e);}
 }
}
setInterval(sectoresPaso98,250);

/* v99: menos memoria sin cambiar lo que se ve. Guarda normales, colores e
   índices en formatos cortos, suelta los puntos duplicados de disparo y la
   copia en memoria de letreros que ya están en la gráfica. */
const memoria99={geos:new WeakSet(),vistas:new WeakSet(),lienzos:new Map(),puntos:0,compactadas:0,ahorro:0,errores:0,enganchado:false};
function guardarDato99(m,k){
 const b=m.getVertexBuffer(k),corto=b.type!==B.VertexBuffer.FLOAT;
 return[k,corto?b.getData():m.getVerticesData(k),b.byteStride,b.getSize(),b.type,b.normalized];
}
function ponerDato99(m,[k,d,paso,lados,tipo,norm]){
 if(tipo===B.VertexBuffer.FLOAT)m.setVerticesData(k,d,false,lados);
 else m.setVerticesBuffer(new B.VertexBuffer(scene.getEngine(),d,k,{updatable:false,stride:paso,offset:0,size:lados,type:tipo,normalized:norm,useBytes:true}));
}
function apretar99(g){
 if(g.isDisposed?.()||!g.meshes?.length)return;
 if(g.meshes.some(m=>m.morphTargetManager||(m.skeleton&&!m.computeBonesUsingShaders)))return;
 const motor=scene.getEngine(),n=g.getTotalVertices();if(!n)return;
 for(const k of g.getVerticesDataKinds()){
  if(k!=='normal'&&k!=='tangent'&&k!=='color')continue;
  const vb=g.getVertexBuffer(k),lados=vb.getSize(),color=k==='color';
  /* solo buffers propios y sin intercalar: los compartidos no liberarían nada */
  if(vb.isUpdatable()||vb.type!==B.VertexBuffer.FLOAT||vb.byteStride!==lados*4)continue;
  const d=g.getVerticesData(k);if(!d||d.length<n*lados)continue;
  if(color&&d.some(v=>v<0||v>1))continue;
  const out=color?new Uint16Array(n*4):new Int8Array(n*4),tope=color?65535:127;
  for(let i=0;i<n;i++)for(let j=0;j<lados;j++){const v=d[i*lados+j];out[i*4+j]=Math.round((v>1?1:v<-1?-1:v)*tope);}
  g.setVerticesBuffer(new B.VertexBuffer(motor,out,k,{updatable:false,stride:color?8:4,offset:0,size:lados,type:color?B.VertexBuffer.UNSIGNED_SHORT:B.VertexBuffer.BYTE,normalized:true,useBytes:true}));
  memoria99.ahorro+=n*(lados*4-(color?8:4));memoria99.compactadas++;
 }
 const idx=g.getIndices();
 if(idx&&!g._indexBufferIsUpdatable&&(Array.isArray(idx)||(n<=65535&&idx instanceof Uint32Array))){
  g.setIndices(n<=65535?new Uint16Array(idx):new Uint32Array(idx),n,false,true);
 }
}
function soltarPuntos99(){
 for(const g of scene.geometries)if(g._positions||g._positionsCache?.length){g._positions=null;g._positionsCache=[];}
 for(const m of scene.meshes){
  const i=m._internalAbstractMeshDataInfo;
  if(!i?._positions||m.morphTargetManager||(m.skeleton&&!m.computeBonesUsingShaders))continue;
  i._positions=null;memoria99.puntos++;
 }
}
/* El lienzo se guarda como PNG (ocupa muy poco) por si el teléfono reinicia la gráfica. */
function soltarLienzo99(t){
 const c=t._canvas;if(!c?.toBlob||!t.getInternalTexture()?.isReady||c.width*c.height<16384)return;
 const w=c.width,h=c.height;
 c.toBlob(blob=>{if(!blob||t._canvas!==c||c.width!==w)return;memoria99.lienzos.set(t,{blob,w,h});c.width=1;c.height=1;},'image/png');
}
function devolverLienzos99(){
 for(const[t,g]of memoria99.lienzos)createImageBitmap(g.blob).then(img=>{
  const c=t._canvas,inv=t.getInternalTexture().invertY;c.width=g.w;c.height=g.h;
  t.getContext().drawImage(img,0,0);t.update(inv);img.close();memoria99.lienzos.delete(t);
 }).catch(e=>stage42.errors.push('lienzo: '+e));
}
function lienzosPaso99(){
 if(!ligero88()||!playing||!window.__bloques94)return;
 for(const t of scene.textures){
  if(!t._canvas)continue;
  if(!memoria99.vistas.has(t)){memoria99.vistas.add(t);continue;}
  soltarLienzo99(t);
 }
}
function memoriaPaso99(){
 if(!ligero88()||!playing||probando89||document.hidden)return;
 if(!memoria99.enganchado){memoria99.enganchado=true;scene.getEngine().onContextRestoredObservable.add(devolverLienzos99);}
 const desde=performance.now();
 for(const g of scene.geometries){
  if(memoria99.geos.has(g))continue;memoria99.geos.add(g);
  try{apretar99(g);}catch(e){if(memoria99.errores++<5)stage42.errors.push('memoria: '+e);}
  if(performance.now()-desde>8)break;
 }
}
setInterval(memoriaPaso99,150);
setInterval(()=>{if(ligero88()&&playing){soltarPuntos99();lienzosPaso99();}},8000);
