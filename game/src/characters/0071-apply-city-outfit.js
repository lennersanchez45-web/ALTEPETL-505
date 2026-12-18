// Etapa 57: la ropa comprada sí se ve. Mateo trae camisa y pantalón como
// mallas propias en su GLB; se clonan solo esos dos materiales (una vez) y
// se tiñen según el conjunto, sin tocar piel, pelo ni calzado.
function applyCityOutfit(){
 const outfit=city?.state?.outfit||0;
 const tints=[null,['#7fd4c1','#5b7fa6'],['#4a4f57','#33373d'],['#f2e3c2','#b8a888']];
 const tint=tints[outfit]||tints[0];
 for(const m of player.root.getChildMeshes()){
  const kind=/shirt/i.test(m.material?.name||'')?0:/trousers/i.test(m.material?.name||'')?1:-1;
  if(kind<0)continue;
  if(!m.metadata?.outfit57){m.material=m.material.clone(m.material.name+'57');m.metadata={...(m.metadata||{}),outfit57:true};}
  m.material.albedoColor=tint?B.Color3.FromHexString(tint[kind]):B.Color3.White();
 }
 stage42.outfit57=outfit;
}
