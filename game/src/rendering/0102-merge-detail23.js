function mergeDetail23(root){const meshes=root.getChildMeshes().filter(m=>m.getTotalVertices()>0&&!m.isAnInstance);if(!meshes.length)return;root.computeWorldMatrix(true);for(const m of meshes)m.computeWorldMatrix(true);
 let joined=null;try{joined=B.Mesh.MergeMeshes(meshes,true,true,undefined,false,true);}catch(e){joined=null;}
 if(joined){joined.parent=root;joined.isPickable=false;joined.receiveShadows=true;return;}
 // Babylon devuelve null al mezclar materiales u orientaciones distintas: se fusiona por grupo (menos llamadas de dibujo).
 const groups=new Map();for(const m of meshes){const key=(m.material?.uniqueId||0)+'|'+(m.overrideMaterialSideOrientation??'d')+'|'+m.getVerticesDataKinds().join();(groups.get(key)||groups.set(key,[]).get(key)).push(m);}
 for(const group of groups.values()){if(group.length<2)continue;let part=null;try{part=B.Mesh.MergeMeshes(group,true,true,undefined,false,false);}catch(e){part=null;}
  if(part){part.parent=root;part.isPickable=false;part.receiveShadows=true;part.overrideMaterialSideOrientation=group[0].overrideMaterialSideOrientation;}}
}
