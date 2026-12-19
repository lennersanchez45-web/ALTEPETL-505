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
 for(const it of items)if(it&&it.root)it.root.setEnabled(false);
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
