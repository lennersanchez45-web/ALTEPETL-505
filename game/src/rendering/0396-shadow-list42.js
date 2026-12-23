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
    document.body.appendChild(caja);}
   caja.hidden=!playing;caja.textContent=Math.round(cuadros*1000/(t-desde))+' FPS · pegón '+Math.round(peor)+' ms · '+(ligero88()?'Ligero':'Normal');
   cuadros=0;peor=0;desde=t;
  }
  requestAnimationFrame(paso);};
 requestAnimationFrame(paso);
})();
