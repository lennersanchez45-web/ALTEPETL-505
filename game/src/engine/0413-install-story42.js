// Etapa estudio: historia jugable + policía vehicular sobre sistemas existentes.
// Reactiva "Cuando vuelve la luz" (6 capítulos) con HUD, marcador, recompensa y guardado;
// las patrullas persiguen con búsqueda activa y detienen con multa.
function installStory42(){
 try{story42.state=StoryRules42.load(JSON.parse(localStorage.getItem('managua-historia42')));}catch(e){story42.state=StoryRules42.fresh();}
 const hud=document.createElement('div');hud.id='storyHUD42';
 hud.innerHTML='<small>HISTORIA · CUANDO VUELVE LA LUZ</small><b id="storyGoal42"></b><span id="storyDist42"></span><button id="storyAct42" hidden>Hablar / Entregar</button>';
 hud.style.cssText='position:fixed;left:12px;top:118px;z-index:40;max-width:300px;padding:10px 12px;color:#f2ead8;display:none;flex-direction:column;gap:4px;font-family:Arial';
 document.body.append(hud);
 const dlg=document.createElement('div');dlg.id='storyDialogue42';dlg.hidden=true;
 dlg.innerHTML='<div class="sheet"><div class="kicker">CUANDO VUELVE LA LUZ</div><h2 id="storyHeading42"></h2><div id="storyLines42"></div><button id="storyContinue42">Seguir</button></div>';
 dlg.style.cssText='position:fixed;inset:0;z-index:60;display:flex;align-items:flex-end;padding:0 4vw 4vh;pointer-events:auto';
 document.body.append(dlg);
 $('storyContinue42').onclick=()=>{dlg.hidden=true;story42.dialogue=false;playing=story42.previousPlaying!==false;};
 $('storyAct42').onclick=()=>storyAction42();
 // Botón de historia en el menú principal
 const intro=$('home')?.querySelector('.intro');
 if(intro){const b=document.createElement('button');b.className='route-story42';b.id='storyStart42';
  b.innerHTML='<span>HISTORIA · 6 CAPÍTULOS</span><b>Cuando vuelve la luz</b><small id="storyStartSub42"></small>';
  b.onclick=()=>{const s=$('start');if(s)s.click();setTimeout(()=>startStory42(),600);};
  intro.append(b);}
 const sub=()=>{const el=$('storyStartSub42');if(el)el.textContent=story42.state.completed?'Terminada · gracias por jugar':story42.state.active?('Capítulo '+(story42.state.chapter+1)+' de 6 · continuar'):'Empezar con Beto en el taller';};
 sub();
 const marker=B.MeshBuilder.CreateCylinder('Marcador historia56',{height:7,diameterTop:.15,diameterBottom:1.6,tessellation:16},scene);
 const mm=new B.StandardMaterial('Marcador historia56',scene);mm.diffuseColor=new B.Color3(1,.72,.2);mm.emissiveColor=new B.Color3(.9,.55,.1);mm.alpha=.55;mm.disableLighting=true;
 marker.material=mm;marker.isPickable=false;marker.setEnabled(false);story42.marker=marker;
 let arrestHold=0,lastT=0;
 scene.onBeforeRenderObservable.add(()=>{
  const now=performance.now()/1000,dt=Math.min(.25,Math.max(0,now-(lastT||now)));lastT=now;
  if(!playing||story42.dialogue)return;
  const goal=StoryRules42.goal(story42.state);
  hud.style.display=goal?'flex':'none';
  if(goal){const p=driving?current.root.position:player.root.position;
   $('storyGoal42').textContent=StoryRules42.missions[story42.state.chapter].title+' · '+goal.label;
   $('storyDist42').textContent=Math.round(Math.hypot(p.x-goal.x,p.z-goal.z))+' m'+(goal.vehicle?' · en vehículo':goal.onFoot?' · a pie':'');
   marker.setEnabled(true);marker.position.set(goal.x,groundAt(goal.x,goal.z)+3.5,goal.z);marker.rotation.y+=dt*1.6;
   story42.canAct=StoryRules42.tick(story42.state,storyContext42(),dt);
   $('storyAct42').hidden=!story42.canAct;
  }else marker.setEnabled(false);
  // Policía vehicular: la patrulla más cercana persigue si hay búsqueda.
  const wanted=city.state.wanted;
  if(wanted>0&&city.patrols.length){
   const p=driving?current.root.position:player.root.position;
   let best=null,bd=1e9;for(const v of city.patrols){const d=Math.hypot(v.root.position.x-p.x,v.root.position.z-p.z);if(d<bd){bd=d;best=v;}}
   if(best&&bd>7&&bd<260){const dx=p.x-best.root.position.x,dz=p.z-best.root.position.z;
    const sp=(9+wanted*3.6)*dt;best.root.position.x+=dx/bd*sp;best.root.position.z+=dz/bd*sp;
    best.root.position.y=groundAt(best.root.position.x,best.root.position.z);
    best.heading=Math.atan2(dx,dz);best.root.rotation.y=best.heading;}
   const speed=driving?Math.abs(state.speed||0):Math.hypot(player.moveX||0,player.moveZ||0);
   if(best&&bd<12&&(!driving||speed<4)){arrestHold+=dt;
    if(arrestHold>.8){const fine=Math.min(city.state.cash,100*wanted);city.state.cash-=fine;city.state.wanted=0;city.state.hiddenTime=0;arrestHold=0;
     city.arrest56={fine,at:gameplayTime};saveCity();
     toast('Policía: detenido. Multa C$'+fine+'. Quedás libre, sin búsqueda.');}
   }else arrestHold=Math.max(0,arrestHold-dt);
  }else arrestHold=0;
 });
 storyRoute42();
 stage42.story56={installed:true,chapters:StoryRules42.missions.length};
}
