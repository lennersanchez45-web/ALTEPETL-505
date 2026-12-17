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
  const key=(m.material?m.material.uniqueId:'none')+':'+m.overrideMaterialSideOrientation+':'+m.getVerticesDataKinds().join();
  const list=groups.get(key)||[];list.push(m);groups.set(key,list);
 }
 for(const list of groups.values()){
  let joined=null;try{joined=list.length===1?list[0]:B.Mesh.MergeMeshes(list,true,true,undefined,false,false);}catch(e){joined=null;}
  if(!joined)continue;
  if(list.length>1){joined.parent=root;joined.material=list[0].material;}
  joined.isPickable=false;joined.receiveShadows=true;
 }
}
