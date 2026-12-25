// Fusiona detalles estáticos agrupando por material: una malla (una llamada
// de dibujo) por material en vez de una submesh por pieza. La geometría, los
// materiales y la apariencia se conservan; solo desaparecen llamadas
// innecesarias. Piezas animadas o instanciadas quedan intactas.
function mergeDetail23(root){
 const meshes=root.getChildMeshes().filter(m=>m.getTotalVertices()>0&&!m.isAnInstance&&!m.skeleton&&!m.morphTargetManager&&!(B.MultiMaterial&&m.material instanceof B.MultiMaterial)&&!(m.subMeshes&&m.subMeshes.length>1));
 if(!meshes.length)return;
 root.computeWorldMatrix(true);
 const groups=new Map();
 for(const m of meshes){
  m.computeWorldMatrix(true);
  const c75=m.metadata&&m.metadata.cx75!==undefined?[m.metadata.cx75,m.metadata.cz75]
   :(m.getBoundingInfo?(()=>{const c=m.getBoundingInfo().boundingSphere.centerWorld;return[c.x,c.z];})():[0,0]);
  const key=Math.floor(c75[0]/111)+','+Math.floor(c75[1]/111)+':'+(m.material?m.material.uniqueId:'none')+':'+m.overrideMaterialSideOrientation+':'+m.getVerticesDataKinds().join();
  const list=groups.get(key)||[];list.push(m);groups.set(key,list);
 }
 for(const list of groups.values()){
  let joined=null;try{joined=list.length===1?list[0]:B.Mesh.MergeMeshes(list,true,true,undefined,false,false);}catch(e){joined=null;}
  if(!joined)continue;
  if(list.length>1){joined.parent=root;joined.material=list[0].material;
   if(list[0].metadata&&list[0].metadata.cx75!==undefined)joined.metadata={cx75:list[0].metadata.cx75,cz75:list[0].metadata.cz75};}
  joined.isPickable=false;joined.receiveShadows=true;
 }
}
// Etapa 75 (optimización): fusiona instancias sueltas ya colocadas
// (props GLB de casas70/barrio69, ganado de la hacienda) en mallas por
// celda de 74 m y material. En Babylon cada InstancedMesh es una llamada
// de dibujo; fusionadas por celda quedan unas pocas por material y zona,
// con la misma geometría/materiales (sin bajar calidad) y culling por
// distancia vía registerDetail31. Devuelve {antes,despues,celdas}.
function fusionarInstancias75(items,cell,label){
 const groups=new Map();let antes=0;
 for(const it of items){
  if(!it||!it.root)continue;
  it.root.computeWorldMatrix(true);
  for(const m of it.root.getChildMeshes()){
   if(!m.getTotalVertices||!m.getTotalVertices()||m.skeleton||m.morphTargetManager)continue;
   if(m.subMeshes&&m.subMeshes.length>1)continue;
   m.computeWorldMatrix(true);antes++;
   const cx=Math.floor(it.x/cell),cz=Math.floor(it.z/cell);
   const key=cx+','+cz+':'+(m.material?m.material.uniqueId:'none')+':'+m.overrideMaterialSideOrientation+':'+m.getVerticesDataKinds().join();
   const g=groups.get(key)||{cx,cz,list:[]};g.list.push(m);groups.set(key,g);
  }
 }
 let despues=0;const celdas=new Set();
 for(const g of groups.values()){
  let joined=null;
  try{joined=B.Mesh.MergeMeshes(g.list,true,true,undefined,false,false);}catch(e){joined=null;}
  if(!joined)continue;
  const root=new B.TransformNode((label||'Fusion75')+' '+g.cx+','+g.cz,scene);
  joined.parent=root;joined.isPickable=false;joined.receiveShadows=true;
  registerDetail31(root,g.cx*cell+cell/2,g.cz*cell+cell/2,155); // etapa76: culling más justo
  despues++;celdas.add(g.cx+','+g.cz);
 }
 // Etapa 98: las copias ya unidas se borran (antes quedaban apagadas en memoria).
 for(const it of items)if(it&&it.root){it.root.setEnabled(false);if(ligero88())it.root.dispose(false,false);}
 return{antes,despues,celdas:celdas.size};
}
// Etapa 76 (optimización): pasada tardía que fusiona mallas estáticas
// sueltas que quedaron fuera de las fusiones anteriores (props, vegetación
// instanciada, detalle de zonas) por celda de 74 m y material, y congela
// los materiales que solo usa geometría estática fusionada. Herramientas
// de identificación usadas: instrumentación Babylon (SceneInstrumentation
// ya presente), Spector.js/Lighthouse instalados y medición Playwright
// SwiftShader por zonas. Misma geometría/materiales: sin bajar calidad.
// Excluye todo lo que se mueve o cambia: esqueletos, animaciones, morphs,
// billboards, transparentes, recogibles y nombres de gameplay.
function optim76(){
 const st=stage42.optim76=stage42.optim76||{pasadas:0,antes:0,despues:0,materialesCongelados:0};
 const excluir=/puerta|door|arma|weapon|jugador|player|vehiculo|vehicle|carro|moto|bus|peaton|pedestrian|animal|gallo|gallina|perro|vaca|cerdo|agua|water|cielo|sky|sol |sun|luz|light|neon|pantalla|screen|freno|brake|semaforo|señal|senal|tienda|shop|item|recog/i;
 const grupos=new Map();let candidatas=0;
 for(const m of scene.meshes.slice()){
  if(!m||m.isDisposed()||!m.getTotalVertices||!m.getTotalVertices())continue;
  if(m.skeleton||m.morphTargetManager||m.billboardMode||m.isPickable)continue;
  if(m.subMeshes&&m.subMeshes.length>1)continue;
  if(m.metadata&&m.metadata.cx75!==undefined)continue;
  const mat=m.material;
  if(!mat||(B.MultiMaterial&&mat instanceof B.MultiMaterial))continue;
  if(mat.alpha!==undefined&&mat.alpha<1)continue;
  if(mat.needAlphaBlending&&mat.needAlphaBlending())continue;
  if(excluir.test(m.name||'')||excluir.test(mat.name||''))continue;
  let a=m,ok=true,estatico=m.isWorldMatrixFrozen;
  while(a){if(a.animations&&a.animations.length){ok=false;break;}
   if(excluir.test(a.name||'')){ok=false;break;}a=a.parent;}
  if(!ok)continue;
  // Estática de verdad: matriz congelada, o instancia bajo raíz de distrito
  // (vegetación/props con culling por distancia, nunca se mueven).
  if(!estatico){
   if(!m.isAnInstance)continue;
   let r=m.parent,distrito=false;
   while(r){if(r.metadata&&r.metadata.r31!==undefined){distrito=true;break;}r=r.parent;}
   if(!distrito)continue;
  }
  m.computeWorldMatrix(true);
  const c=m.getBoundingInfo().boundingSphere.centerWorld;
  if(Math.abs(c.x)>900||Math.abs(c.z)>900)continue;
  const cx=Math.floor(c.x/74),cz=Math.floor(c.z/74);
  const kinds76=m.getVerticesDataKinds?m.getVerticesDataKinds().join():(m.sourceMesh&&m.sourceMesh.getVerticesDataKinds?m.sourceMesh.getVerticesDataKinds().join():'inst');
  const key=cx+','+cz+':'+mat.uniqueId+':'+m.overrideMaterialSideOrientation+':'+(m.castShadow?1:0)+':'+kinds76;
  const g=grupos.get(key)||{cx,cz,mat,list:[],cast:!!m.castShadow,recv:false};
  g.recv=g.recv||!!m.receiveShadows;g.list.push(m);grupos.set(key,g);candidatas++;
 }
 let fusionadas=0,nuevas=0;const matsFusionados=new Set();
 for(const g of grupos.values()){
  if(g.list.length<2)continue;
  let joined=null;
  try{joined=B.Mesh.MergeMeshes(g.list,true,true,undefined,false,false);}catch(e){joined=null;}
  if(!joined)continue;
  const root=new B.TransformNode('Fusion76 '+g.cx+','+g.cz,scene);
  joined.name='Fusion76 '+(g.mat.name||'');
  joined.parent=root;joined.material=g.mat;joined.isPickable=false;
  joined.castShadow=g.cast;joined.receiveShadows=g.recv;
  joined.doNotSyncBoundingInfo=true;joined.freezeWorldMatrix();
  registerDetail31(root,g.cx*74+37,g.cz*74+37,140);
  fusionadas+=g.list.length;nuevas++;matsFusionados.add(g.mat);
 }
 // Congelar materiales que ya solo usa geometría estática: Babylon deja de
 // reevaluar sus shaders cada cuadro (docs Optimizing Your Scene).
 if(matsFusionados.size){
  const enUsoDinamico=new Set();
  for(const m of scene.meshes){
   if(!m.material||!matsFusionados.has(m.material))continue;
   if(m.skeleton||m.animations&&m.animations.length||excluir.test(m.name||''))enUsoDinamico.add(m.material);
  }
  for(const mat of matsFusionados){
   if(enUsoDinamico.has(mat)||mat.isFrozen)continue;
   try{mat.freeze();st.materialesCongelados++;}catch(e){}
  }
 }
 st.pasadas++;st.antes+=fusionadas;st.despues+=nuevas;
 st.candidatas=candidatas;st.mallas=scene.meshes.length;st.materiales=scene.materials.length;
 return st;
}
// Etapa 79: segunda pasada sobre el cuello real. Fusiona estáticos que
// optim76 dejó fuera por ser pickables (casas/señales/detalle fijo),
// deduplica materiales idénticos usados solo por geometría estática y
// congela materiales estáticos. Misma geometría y apariencia.
function optim79(){
 const st=stage42.optim79=stage42.optim79||{pasadas:0,fusionadas:0,nuevas:0,materialesDedup:0,materialesCongelados:0};
 const excluir=/puerta|door|arma|weapon|jugador|player|vehiculo|vehicle|carro|moto|bus|peaton|pedestrian|animal|gallo|gallina|perro|vaca|cerdo|agua|water|cielo|sky|sol |sun|neon|pantalla|screen|freno|brake|item|recog|planta79|jardín46|jardin46/i;
 const esEstatica=m=>{
  if(!m||m.isDisposed()||!m.getTotalVertices||!m.getTotalVertices())return false;
  if(m.skeleton||m.morphTargetManager||m.billboardMode||m.thinInstanceCount>0)return false;
  if(m.subMeshes&&m.subMeshes.length>1)return false;
  const mat=m.material;
  if(!mat||(B.MultiMaterial&&mat instanceof B.MultiMaterial))return false;
  if(mat.alpha!==undefined&&mat.alpha<1)return false;
  if(mat.needAlphaBlending&&mat.needAlphaBlending())return false;
  if(excluir.test(m.name||'')||excluir.test(mat.name||''))return false;
  let a=m,distrito=false;
  while(a){if(a.animations&&a.animations.length)return false;
   if(excluir.test(a.name||''))return false;
   if(a.metadata&&a.metadata.r31!==undefined)distrito=true;a=a.parent;}
  return m.isWorldMatrixFrozen||distrito;
 };
 // 1) Fusionar por celda/material, incluyendo pickables fijos.
 const grupos=new Map();let candidatas=0;
 for(const m of scene.meshes.slice()){
  if(!esEstatica(m))continue;
  if(m.metadata&&m.metadata.cx75!==undefined)continue;
  if(/^Fusion7[569]/.test(m.name||''))continue;
  m.computeWorldMatrix(true);
  const c=m.getBoundingInfo().boundingSphere.centerWorld;
  if(Math.abs(c.x)>900||Math.abs(c.z)>900)continue;
  const cx=Math.floor(c.x/74),cz=Math.floor(c.z/74);
  const kinds=m.getVerticesDataKinds?m.getVerticesDataKinds().join():'inst';
  const key=cx+','+cz+':'+m.material.uniqueId+':'+m.overrideMaterialSideOrientation+':'+(m.castShadow?1:0)+':'+kinds;
  const g=grupos.get(key)||{cx,cz,mat:m.material,list:[],cast:!!m.castShadow,recv:false};
  g.recv=g.recv||!!m.receiveShadows;g.list.push(m);grupos.set(key,g);candidatas++;
 }
 let fusionadas=0,nuevas=0;
 for(const g of grupos.values()){
  if(g.list.length<2)continue;
  let joined=null;
  try{joined=B.Mesh.MergeMeshes(g.list,true,true,undefined,false,false);}catch(e){joined=null;}
  if(!joined)continue;
  const root=new B.TransformNode('Fusion79 '+g.cx+','+g.cz,scene);
  joined.name='Fusion79 '+(g.mat.name||'');
  joined.parent=root;joined.material=g.mat;joined.isPickable=false;
  joined.castShadow=g.cast;joined.receiveShadows=g.recv;
  joined.doNotSyncBoundingInfo=true;joined.freezeWorldMatrix();
  registerDetail31(root,g.cx*74+37,g.cz*74+37,140);
  fusionadas+=g.list.length;nuevas++;
 }
 // 2) Deduplicar materiales idénticos solo-estáticos y congelar estáticos.
 const usoDinamico=new Set(),usoEstatico=new Map();
 for(const m of scene.meshes){
  if(!m.material||(B.MultiMaterial&&m.material instanceof B.MultiMaterial))continue;
  if(esEstatica(m)||/^Fusion7[569]/.test(m.name||'')){
   const l=usoEstatico.get(m.material)||[];l.push(m);usoEstatico.set(m.material,l);
  }else usoDinamico.add(m.material);
 }
 const texKey=t=>t?(t.uniqueId+':'+(t.uScale??1)+':'+(t.vScale??1)+':'+(t.uOffset??0)+':'+(t.vOffset??0)+':'+(t.level??1)):'-';
 const colKey=c=>c?[c.r,c.g,c.b].map(v=>Math.round(v*1000)).join(','):'-';
 const canon=new Map();let dedup=0;
 for(const [mat,meshes] of usoEstatico){
  if(usoDinamico.has(mat))continue;
  if(mat.getClassName&&!/^(PBRMaterial|StandardMaterial)$/.test(mat.getClassName()))continue;
  if(mat.pluginManager&&mat.pluginManager._plugins&&mat.pluginManager._plugins.length)continue;
  const key=[mat.getClassName?mat.getClassName():'',colKey(mat.albedoColor||mat.diffuseColor),colKey(mat.emissiveColor),
   mat.roughness??'',mat.metallic??'',mat.alpha??1,mat.backFaceCulling,mat.transparencyMode??'',
   texKey(mat.albedoTexture||mat.diffuseTexture),texKey(mat.bumpTexture),texKey(mat.emissiveTexture),
   texKey(mat.metallicTexture),texKey(mat.roughnessTexture)].join('|');
  const first=canon.get(key);
  if(!first){canon.set(key,mat);continue;}
  for(const m of meshes)m.material=first;
  try{mat.dispose();dedup++;}catch(e){}
 }
 let congelados=0;
 for(const mat of canon.values()){
  if(mat.isFrozen||usoDinamico.has(mat))continue;
  try{mat.freeze();congelados++;}catch(e){}
 }
 st.pasadas++;st.fusionadas+=fusionadas;st.nuevas+=nuevas;
 st.materialesDedup+=dedup;st.materialesCongelados+=congelados;
 st.candidatas=candidatas;st.mallas=scene.meshes.length;st.materiales=scene.materials.length;
 return st;
}
// Etapa 80 (técnica Corn Island): la ciudad como datos compactos y piezas
// reutilizadas. Cada colocación repetida se guarda como tupla corta
// [x,z,rotY,escala,tipo] (como los homes [x,z,w,d,rot] de Corn Island) y
// se dibuja con thin instances: un host por pieza+material+celda de zona,
// en vez de una llamada por instancia/malla clonada. Detalle fino cerca:
// hosts con culling por distancia (district31, 150 m), misma geometría,
// mismos materiales y mismas matrices: sin bajar calidad donde se mira.
function optim80(){
 const st=stage42.optim80=stage42.optim80||{pasadas:0,antes:0,hosts:0,datos:[],celdas:0};
 const excluir=/puerta|door|arma|weapon|jugador|player|vehiculo|vehicle|carro|moto|bus|peaton|pedestrian|animal|gallo|gallina|perro|vaca|cerdo|agua|water|cielo|sky|sol |sun|neon|pantalla|screen|freno|brake|semaforo|item|recog|planta79|jardín46|jardin46|fusion7|fusion8/i;
 const grupos=new Map();let candidatas=0;
 for(const m of scene.meshes.slice()){
  if(!m||m.isDisposed()||!m.getTotalVertices||!m.getTotalVertices())continue;
  if(m.skeleton||m.morphTargetManager||m.billboardMode||m.thinInstanceCount>0)continue;
  if(m.subMeshes&&m.subMeshes.length>1)continue;
  const mat=m.material;
  if(!mat||(B.MultiMaterial&&mat instanceof B.MultiMaterial))continue;
  if(mat.alpha!==undefined&&mat.alpha<1)continue;
  if(mat.needAlphaBlending&&mat.needAlphaBlending())continue;
  if(excluir.test(m.name||'')||excluir.test(mat.name||''))continue;
  // Pieza reutilizada: instancia de una fuente, o clon que comparte geometría.
  const geo=m.isAnInstance?(m.sourceMesh&&m.sourceMesh.geometry):m.geometry;
  if(!geo)continue;
  let a=m,distrito=false,ok=true;
  while(a){if(a.animations&&a.animations.length){ok=false;break;}
   if(excluir.test(a.name||'')){ok=false;break;}
   if(a.metadata&&a.metadata.r31!==undefined)distrito=true;a=a.parent;}
  if(!ok)continue;
  if(!m.isWorldMatrixFrozen&&!distrito&&!m.isAnInstance)continue;
  m.computeWorldMatrix(true);
  const c=m.getBoundingInfo().boundingSphere.centerWorld;
  if(Math.abs(c.x)>900||Math.abs(c.z)>900)continue;
  const cx=Math.floor(c.x/74),cz=Math.floor(c.z/74);
  const key=cx+','+cz+':g'+geo.uniqueId+':m'+mat.uniqueId+':'+m.overrideMaterialSideOrientation+':'+(m.castShadow?1:0);
  const g=grupos.get(key)||{cx,cz,mat,geo,list:[],cast:!!m.castShadow,recv:false};
  g.recv=g.recv||!!m.receiveShadows;g.list.push(m);grupos.set(key,g);candidatas++;
 }
 let antes=0,hosts=0;const celdas=new Set();let tipo=0;
 for(const g of grupos.values()){
  if(g.list.length<3)continue; // solo donde reutilizar ahorra llamadas de verdad
  const first=g.list[0];
  let host=null;
  try{
   host=new B.Mesh('Pieza80 t'+tipo+' '+(g.mat.name||''),scene);
   host.geometry=g.geo;host.material=g.mat;
  }catch(e){host=null;}
  if(!host)continue;
  const buffer=new Float32Array(g.list.length*16);
  g.list.forEach((m,i)=>{
   m.computeWorldMatrix(true);
   m.getWorldMatrix().copyToArray(buffer,i*16);
   const p=m.getAbsolutePosition();
   st.datos.push([Math.round(p.x*10)/10,Math.round(p.z*10)/10,Math.round((m.rotation?m.rotation.y:0)*1000)/1000,Math.round((m.scaling?m.scaling.x:1)*1000)/1000,tipo]);
  });
  host.thinInstanceSetBuffer('matrix',buffer,16,false);
  host.thinInstanceCount=g.list.length;
  host.isPickable=false;host.castShadow=g.cast;host.receiveShadows=g.recv;
  host.alwaysSelectAsActiveMesh=true;host.doNotSyncBoundingInfo=true;
  const root=new B.TransformNode('Zona80 '+g.cx+','+g.cz,scene);
  host.parent=root;
  root.metadata={x31:g.cx*74+37,z31:g.cz*74+37,r31:140};
  district31.roots.push(root);
  for(const m of g.list){try{m.dispose();}catch(e){try{m.setEnabled(false);}catch(_){}}}
  antes+=g.list.length;hosts++;celdas.add(g.cx+','+g.cz);tipo++;
 }
 // Fase 2 Corn Island: piezas primitivas repetidas (cajas/cilindros de
 // casas y detalle) con la misma firma y material en la zona pasan a un
 // host thin-instance; el tamaño de cada una viaja en su matriz (escala
 // local), como las tuplas [x,z,w,d,rot] de las casas de Corn Island.
 const grupos2=new Map();
 for(const m of scene.meshes.slice()){
  if(!m||m.isDisposed()||m.isAnInstance||!m.getTotalVertices)continue;
  const verts=m.getTotalVertices();
  if(!verts||verts>64||m.skeleton||m.morphTargetManager||m.billboardMode||m.thinInstanceCount>0||m.isPickable)continue;
  if(m.subMeshes&&m.subMeshes.length>1)continue;
  const mat=m.material;
  if(!mat||(B.MultiMaterial&&mat instanceof B.MultiMaterial))continue;
  if(mat.alpha!==undefined&&mat.alpha<1)continue;
  if(mat.needAlphaBlending&&mat.needAlphaBlending())continue;
  if(excluir.test(m.name||'')||excluir.test(mat.name||''))continue;
  const kinds=m.getVerticesDataKinds?m.getVerticesDataKinds():[];
  if(kinds.includes('color'))continue;
  let a=m,distrito=false,ok=true;
  while(a){if(a.animations&&a.animations.length){ok=false;break;}
   if(excluir.test(a.name||'')){ok=false;break;}
   if(a.metadata&&a.metadata.r31!==undefined)distrito=true;a=a.parent;}
  if(!ok||(!m.isWorldMatrixFrozen&&!distrito))continue;
  m.computeWorldMatrix(true);
  const c=m.getBoundingInfo().boundingSphere.centerWorld;
  if(Math.abs(c.x)>900||Math.abs(c.z)>900)continue;
  const cx=Math.floor(c.x/74),cz=Math.floor(c.z/74);
  const key=cx+','+cz+':v'+verts+'i'+m.getTotalIndices()+':'+kinds.join()+':m'+mat.uniqueId+':'+m.overrideMaterialSideOrientation+':'+(m.castShadow?1:0);
  const g=grupos2.get(key)||{cx,cz,mat,list:[],cast:!!m.castShadow,recv:false};
  g.recv=g.recv||!!m.receiveShadows;g.list.push(m);grupos2.set(key,g);
 }
 for(const g of grupos2.values()){
  if(g.list.length<4)continue;
  const first=g.list[0],hostExt=first.getBoundingInfo().boundingBox.extendSize;
  if(!hostExt.x||!hostExt.y||!hostExt.z)continue;
  let host=null;
  try{host=new B.Mesh('Pieza80 primitiva t'+tipo+' '+(g.mat.name||''),scene);host.geometry=first.geometry;host.material=g.mat;}catch(e){host=null;}
  if(!host)continue;
  const buffer=new Float32Array(g.list.length*16);
  g.list.forEach((m,i)=>{
   m.computeWorldMatrix(true);
   const ext=m.getBoundingInfo().boundingBox.extendSize;
   const ratio=B.Matrix.Scaling(ext.x/hostExt.x,ext.y/hostExt.y,ext.z/hostExt.z);
   ratio.multiply(m.getWorldMatrix()).copyToArray(buffer,i*16);
   const p=m.getAbsolutePosition();
   st.datos.push([Math.round(p.x*10)/10,Math.round(p.z*10)/10,Math.round((m.rotation?m.rotation.y:0)*1000)/1000,Math.round(ext.x*200)/100,tipo]);
  });
  host.thinInstanceSetBuffer('matrix',buffer,16,false);
  host.thinInstanceCount=g.list.length;
  host.isPickable=false;host.castShadow=g.cast;host.receiveShadows=g.recv;
  host.alwaysSelectAsActiveMesh=true;host.doNotSyncBoundingInfo=true;
  const root=new B.TransformNode('Zona80 primitiva '+g.cx+','+g.cz,scene);
  host.parent=root;root.metadata={x31:g.cx*74+37,z31:g.cz*74+37,r31:140};
  district31.roots.push(root);
  for(const m of g.list){try{m.dispose();}catch(e){try{m.setEnabled(false);}catch(_){}}}
  antes+=g.list.length;hosts++;celdas.add(g.cx+','+g.cz);tipo++;
 }
 st.pasadas++;st.antes+=antes;st.hosts+=hosts;st.celdas=(st.celdas||0)+celdas.size;
 st.candidatas=candidatas;st.mallas=scene.meshes.length;st.materiales=scene.materials.length;
 st.datosBytes=st.datos.length*5*4; // 5 números por colocación, como Corn Island
 return st;
}
// Etapa 81 (optimización brutal, teléfono): el juego seguía trabado en el
// ZTE con ~1.400 llamadas de dibujo. Tres frentes sin bajar calidad visible:
// 1) Superceldas de 148 m: las fusiones 76/79 (celda 74 m) y estáticos
//    congelados restantes se refusionan por material en supercelda 2x2,
//    mitad de llamadas por zona visible, misma geometría/materiales.
// 2) Congelado total estático: matrices y materiales solo-estáticos se
//    congelan y se bloquea el mecanismo de materiales sucios de Babylon.
// 3) Sombras con criterio: piezas estáticas diminutas (<0,6 m) dejan de
//    proyectar sombra (invisible a esa escala) y salen del pase de sombra.
function optim81(){
 const st=stage42.optim81=stage42.optim81||{pasadas:0,fusionadas:0,nuevas:0,matricesCongeladas:0,materialesCongelados:0,sombrasQuitadas:0};
 const excluir=/puerta|door|arma|weapon|jugador|player|vehiculo|vehicle|carro|moto|bus|peaton|pedestrian|animal|gallo|gallina|perro|vaca|cerdo|agua|water|cielo|sky|sol |sun|neon|pantalla|screen|freno|brake|semaforo|item|recog|pieza80|zona80/i;
 const esEstatica=m=>{
  if(!m||m.isDisposed()||!m.getTotalVertices||!m.getTotalVertices())return false;
  if(m.skeleton||m.morphTargetManager||m.billboardMode||m.thinInstanceCount>0)return false;
  if(m.subMeshes&&m.subMeshes.length>1)return false;
  const mat=m.material;
  if(!mat||(B.MultiMaterial&&mat instanceof B.MultiMaterial))return false;
  if(mat.alpha!==undefined&&mat.alpha<1)return false;
  if(mat.needAlphaBlending&&mat.needAlphaBlending())return false;
  if(excluir.test(m.name||'')||excluir.test(mat.name||''))return false;
  let a=m,distrito=false;
  while(a){if(a.animations&&a.animations.length)return false;
   if(excluir.test(a.name||''))return false;
   if(a.metadata&&a.metadata.r31!==undefined)distrito=true;a=a.parent;}
  return m.isWorldMatrixFrozen||distrito||/^Fusion7[69]/.test(m.name||'');
 };
 // 1) Refusión en superceldas de 148 m por material.
 const grupos=new Map();let candidatas=0;
 for(const m of scene.meshes.slice()){
  if(!esEstatica(m))continue;
  m.computeWorldMatrix(true);
  const c=m.getBoundingInfo().boundingSphere.centerWorld;
  if(Math.abs(c.x)>900||Math.abs(c.z)>900)continue;
  const cx=Math.floor(c.x/148),cz=Math.floor(c.z/148);
  const kinds=m.getVerticesDataKinds?m.getVerticesDataKinds().join():'inst';
  const key=cx+','+cz+':'+m.material.uniqueId+':'+m.overrideMaterialSideOrientation+':'+(m.castShadow?1:0)+':'+kinds;
  const g=grupos.get(key)||{cx,cz,mat:m.material,list:[],cast:!!m.castShadow,recv:false};
  g.recv=g.recv||!!m.receiveShadows;g.list.push(m);grupos.set(key,g);candidatas++;
 }
 let fusionadas=0,nuevas=0;
 for(const g of grupos.values()){
  if(g.list.length<2)continue;
  let joined=null;
  try{joined=B.Mesh.MergeMeshes(g.list,true,true,undefined,false,false);}catch(e){joined=null;}
  if(!joined)continue;
  const root=new B.TransformNode('Fusion81 '+g.cx+','+g.cz,scene);
  joined.name='Fusion81 '+(g.mat.name||'');
  joined.parent=root;joined.material=g.mat;joined.isPickable=false;
  joined.castShadow=g.cast;joined.receiveShadows=g.recv;
  joined.doNotSyncBoundingInfo=true;joined.freezeWorldMatrix();
  root.metadata={x31:g.cx*148+74,z31:g.cz*148+74,r31:185};
  district31.roots.push(root);
  fusionadas+=g.list.length;nuevas++;
 }
 // 2) Congelar matrices estáticas y materiales solo-estáticos.
 const usoDinamico=new Set(),usoEstatico=new Set();let matrices=0;
 for(const m of scene.meshes){
  if(!m.material||(B.MultiMaterial&&m.material instanceof B.MultiMaterial))continue;
  if(esEstatica(m)||/^Fusion81/.test(m.name||'')){
   usoEstatico.add(m.material);
   if(!m.isWorldMatrixFrozen){try{m.freezeWorldMatrix();matrices++;}catch(e){}}
  }else usoDinamico.add(m.material);
 }
 let congelados=0;
 for(const mat of usoEstatico){
  if(usoDinamico.has(mat)||mat.isFrozen)continue;
  try{mat.freeze();congelados++;}catch(e){}
 }
 try{scene.blockMaterialDirtyMechanism=true;}catch(e){}
 // 3) Sombras: piezas estáticas diminutas no proyectan.
 let sombras=0;
 for(const m of scene.meshes){
  if(!m.castShadow||!esEstatica(m))continue;
  const s=m.getBoundingInfo().boundingSphere.radiusWorld;
  if(s<0.6){m.castShadow=false;sombras++;}
 }
 st.pasadas++;st.fusionadas+=fusionadas;st.nuevas+=nuevas;
 st.matricesCongeladas+=matrices;st.materialesCongelados+=congelados;
 st.sombrasQuitadas+=sombras;st.candidatas=candidatas;
 st.mallas=scene.meshes.length;st.materiales=scene.materials.length;
 return st;
}
