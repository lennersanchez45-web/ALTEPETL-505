// Pelea con las acciones que trae Mateo, sin interpolar huesos del rig eliminado.
function installCombat38(){
 const basePose=updateEquipmentPose;
 // El bucle de dibujo la llama a pie; true = el combate controla el esqueleto.
 updateEquipmentPose=function(person,dt){
  // Con armas o herramientas la pose base sigue mandando: brazo de empuñadura,
  // apoyo del rifle, recarga y retroceso. Antes se perdía al entrar en combate.
  if(equipped!=='hands')return basePose(person,dt);
  const punching=actionTimer>0;
  actionTimer=Math.max(0,actionTimer-dt);
  if(city.state.block){
   originalV4.setClip(person,'Guard',true);
   return true;
  }
  if(!punching)return false;
  const progress=clamp(1-actionTimer/.50,0,1);
  const clip=expansion29.combat.lastHand==='l'?'Punch_L':'Punch_R';
  originalV4.stopLoop(person);
  originalV4.seekClip(person,clip,progress);
  const strike=stage38.strike;
  if(strike&&!strike.hit&&progress>=.40){
   strike.hit=true;
   const dir=V(-Math.sin(person.root.rotation.y),0,-Math.cos(person.root.rotation.y));
   const hitPunch=cityHitActor(person.root.position,dir,false,1.65,28);
   stage38.hitEvents++;
   if(typeof effectAt31==='function')effectAt31(person.root.position.add(V(0,1.15,0)).add(dir.scale(.55)),'#fff1c9',hitPunch?.10:.07,.09);
   if(typeof gunSound31==='function'){gunSound31('body',person.root.position);if(hitPunch)gunSound31('hit',person.root.position);}
  }
  return true;
 };
 cityPunch=function(){
  if(!playing||driving||gameplayTime-(city.lastPunch||-10)<.55)return;
  if(!Combat29.strike(expansion29.combat,gameplayTime,'hands')){
   toast('Recuperá resistencia antes de golpear.');return;
  }
  city.lastPunch=gameplayTime;actionTimer=.50;lastAction=time;
  stage38.strike={start:gameplayTime,hit:false};
 };
}
