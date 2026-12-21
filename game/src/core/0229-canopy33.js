function canopy33(parent,center,size,unused){
 // Etapa 83: copa fotografica de dos planos cruzados, liviana.
 const node=new B.TransformNode('Copa PNG cruzada83',scene);
 node.position.set(center.x,Math.max(0,center.y-size*.85),center.z);node.parent=parent;
 const mesh=crossedTree83(node,Math.abs(Math.floor(center.x+center.z))%2?2:0,size*1.7,size*1.85);
 stage33.crowns=(stage33.crowns||0)+1;return mesh;
}
