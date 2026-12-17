function updateEquipmentPose(p,dt){
 updateReload();
 actionTimer=Math.max(0,actionTimer-dt);
 if(equipped==='hands'){
  const hand=expansion29.combat.lastHand;
  const key=hand==='l'?'combatArmLeft':'combatArmRight';
  const arm=p[key]&&!p[key].isDisposed()?p[key]:(p[key]=p.root.getDescendants().find(n=>n.name.endsWith('upperarm_'+hand)));
  if(arm?.rotationQuaternion&&(actionTimer>0||city.state.block))arm.rotationQuaternion.multiplyInPlace(B.Quaternion.RotationAxis(V(1,0,0),city.state.block?-.85:-Math.sin(actionTimer/.38*Math.PI)*1.20));
  return;
 }
 const arm=p.armRight&&!p.armRight.isDisposed()?p.armRight:(p.armRight=p.root.getDescendants().find(n=>/upperarm_r$/.test(n.name)));
 const lower=p.forearmRight&&!p.forearmRight.isDisposed()?p.forearmRight:(p.forearmRight=p.root.getDescendants().find(n=>/lowerarm_r$/.test(n.name)));
 if(!arm?.rotationQuaternion)return;
 const gun=equipped in ammo;
 const ready=gun&&typeof gunReady31==='function'&&gunReady31();
 const aiming=ready&&!!(typeof expansion29!=='undefined'&&expansion29.combat?.aim);
 const reloading=gun&&typeof reloadWeapon!=='undefined'&&!!reloadWeapon;
 // Postura del brazo que dispara: baja al caminar, firme al apuntar o disparar,
 // recogida durante la recarga; el puño conserva su gancho original.
 const angle=gun?(reloading?-.58:ready?(aiming?-1.24:-1.12):-1.0):(actionTimer>0?-Math.sin(actionTimer/.38*Math.PI)*1.25:-.16);
 arm.rotationQuaternion.multiplyInPlace(B.Quaternion.RotationAxis(V(1,0,0),angle));
 if(lower?.rotationQuaternion)lower.rotationQuaternion.multiplyInPlace(B.Quaternion.RotationAxis(V(1,0,0),gun?(reloading?-.22:ready?(aiming?-.52:-.46):-.4):-.1));
 // El rifle apoya el guardamanos con el brazo izquierdo; la muñeca izquierda
 // se resuelve sola con la pose de animación.
 if(equipped==='rifle'){
  let armL=p.armLeft;
  if(!p.armLeftChecked){
   p.armLeftChecked=true;
   const found=p.root.getDescendants().find(n=>/upperarm_l$/.test(n.name));
   if(found)p.armLeft=found,armL=found;
  }else if(armL?.isDisposed()){
   armL=p.root.getDescendants().find(n=>/upperarm_l$/.test(n.name));
   if(armL)p.armLeft=armL;
  }
  if(armL?.rotationQuaternion)armL.rotationQuaternion.multiplyInPlace(B.Quaternion.RotationAxis(V(1,0,0),reloading?-.25:ready?(aiming?-.92:-.78):-.55));
 }
 if(gun)alignHeldWeapon(p);
}
