// Mira, puntería sobre el hombro, brazos al apuntar y botón derecho del ratón.
function installWeapons31(){
 const reticle=document.createElement('div');reticle.id='reticle31';reticle.hidden=true;
 reticle.style.cssText='position:fixed;left:50%;top:50%;width:18px;height:18px;margin:-10px 0 0 -10px;border:2px solid #fff;border-radius:50%;box-shadow:0 0 4px #000,inset 0 0 3px #0008;pointer-events:none;z-index:6;transition:border-color .08s linear';
 reticle.innerHTML='<i style="position:absolute;left:7px;top:7px;width:2px;height:2px;background:#fff;border-radius:50%"></i>';
 for(const [l,t,w,h] of [['50%',-8,2,5],['50%','calc(100% + 3px)',2,5],[-8,'50%',5,2],['calc(100% + 3px)','50%',5,2]]){
  const tick=document.createElement('b');tick.style.cssText='position:absolute;background:#fff;box-shadow:0 0 2px #000;opacity:.85;left:'+(typeof l==='number'?l+'px':l)+';top:'+(typeof t==='number'?t+'px':t)+';width:'+w+'px;height:'+h+'px;margin-left:'+(w===5?'-2px':'-1px')+';margin-top:'+(h===5?'-2px':'-1px');reticle.append(tick);
 }
 $('hud').append(reticle);
 const look=$('look');
 look.addEventListener('contextmenu',e=>e.preventDefault());
 look.addEventListener('pointerdown',e=>{if(e.button===2)gunplay31.rightMouse=true;});
 look.addEventListener('pointermove',e=>{if(!gunplay31.rightMouse)return;const left=!!(e.buttons&1);if(left&&!gunplay31.mouse)firearm31();gunplay31.mouse=left;});
 window.addEventListener('pointerup',e=>{if(e.button===2||!(e.buttons&2))gunplay31.rightMouse=gunplay31.mouse=false;});
 const clear=clearInput;clearInput=function(){clear();gunplay31.rightMouse=gunplay31.mouse=false;};
 const before=follow;follow=function(dt){
  before(dt);
  const aiming=playing&&!driving&&expansion29.combat.aim;
  gunplay31.blend+=((aiming?1:0)-gunplay31.blend)*(1-Math.exp(-Math.min(dt,.1)*12));
  if(driving)gunplay31.blend=0;
  if(gunplay31.blend<.01)return;
  const yaw=cameraRig.yaw,pitch=(.19-cameraRig.pitch)*.9;
  const forward=V(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch));
  const head=player.root.position.add(V(Math.cos(yaw)*.62,1.62,Math.sin(yaw)*.62));
  let back=2.5;for(let d=.5;d<=back;d+=.25)if(blocked(head.x-forward.x*d,head.z-forward.z*d,.15,null,false)){back=Math.max(.6,d-.35);break;}
  const aim=B.Vector3.Lerp(camera.getTarget(),head.add(forward.scale(20)),gunplay31.blend);
  camera.position.copyFrom(B.Vector3.Lerp(camera.position,head.subtract(forward.scale(back)),gunplay31.blend));camera.setTarget(aim);
  if(aiming)player.root.rotation.y=-yaw;
 };
 scene.onAfterAnimationsObservable.add(()=>{if(playing&&gunReady31())originalV4.aimArms(player,gunDirection31(),equipped!=='pistol');});
 scene.onBeforeRenderObservable.add(()=>{
  const show=playing&&!driving&&equipped in GUNS31&&(expansion29.combat.aim||gunReady31());
  if(reticle.hidden===show)reticle.hidden=!show;
  if(show){
   const hit=arsenal31.hitUntil>time,kill=arsenal31.killUntil>time,reloading=!!reloadWeapon;
   const color=kill?'#ff2d1f':hit?'#ff7a5c':'#fff';
   if(reticle.style.borderColor!==color)reticle.style.borderColor=color;
   const spread=1+(reloading?.18:0)+((expansion29.combat.aim?0:.08))+(arsenal31.recoil||0)*5+(hit?.12:0);
   reticle.style.transform='scale('+spread.toFixed(3)+')';
   reticle.style.opacity=reloading?'.45':'1';
  }
 });
}
