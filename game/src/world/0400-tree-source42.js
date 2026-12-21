function treeSource42(variant,bark,leaf){
 // Etapa 83: dos planos cruzados fotograficos (4 triangulos) en vez de
 // tronco + ramas + ~1015 hojas individuales por arbol.
 const root=new B.TransformNode('Fuente árbol tropical42 '+variant,scene);
 crossedTree83(root,variant?2:0,5.4,5.9);
 root.setEnabled(false);stage42.sources.push(root);return root;
}
