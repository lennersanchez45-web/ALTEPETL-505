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
  registerDetail31(root,g.cx*cell+cell/2,g.cz*cell+cell/2,175);
  despues++;celdas.add(g.cx+','+g.cz);
 }
 for(const it of items)if(it&&it.root)it.root.setEnabled(false);
 return{antes,despues,celdas:celdas.size};
}
