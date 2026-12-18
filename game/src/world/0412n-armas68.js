// Etapa 68: sistema de armas completo. Modelos propios modelados en Blender
// (scripts/blender_armas68.py), exportados GLB y comprimidos con gltfpack;
// se descargan solo al equipar y quedan en caché del service worker.
// Sonidos libres: disparos/bazooka Michel Baradari CC BY 3.0 (OpenGameArt),
// explosión qubodup CC0, recargas SpringySpringo CC0, cuchillo/impactos
// Kenney CC0. Crédito visible en el inventario.
const ARMAS68={
 modelos:{pistol:'pistola',rifle:'fusil',shotgun:'escopeta',knife:'machete',bazooka:'bazooka',backpack:'mochila'},
 sonidos:{pistol:'pistola',rifle:'fusil',shotgun:'escopeta',bazooka:'bazooka',explosion:'explosion',reload:'recarga',reloadRifle:'recarga-fusil',reloadShotgun:'recarga-escopeta',knife:'cuchillo',knife2:'cuchillo2',metal:'impacto-metal',wall:'impacto'},
 contenedores:{},buffers:{},proyectiles:[],casquillos:[],flash:null,flashHasta:0,
 mochilaPuesta:false,mochilaNodo:null,disparos68:0,explosiones:0,cortes:0,err:null
};
function armas68Base(){return location.pathname.replace(/[^/]*$/,'')+'assets/armas68/';}
async function armas68Modelo(nombre){
 const archivo=ARMAS68.modelos[nombre];if(!archivo)return null;
 if(!ARMAS68.contenedores[archivo]){
  ARMAS68.contenedores[archivo]=(async()=>{
   const r=await fetch(armas68Base()+archivo+'-opt.glb');if(!r.ok)throw Error('modelo '+archivo+' '+r.status);
   const data=new Uint8Array(await r.arrayBuffer());
   return B.SceneLoader.LoadAssetContainerAsync('',data,scene,null,'.glb');
  })().catch(e=>{ARMAS68.contenedores[archivo]=null;console.warn('Arma68 sin modelo Blender:',archivo,e);return null;});
 }
 const contenedor=await ARMAS68.contenedores[archivo];if(!contenedor)return null;
 const inst=contenedor.instantiateModelsToScene(n=>n+'68',false,{doNotInstantiate:true});
 const root=new B.TransformNode('Arma68 '+nombre,scene);
 for(const nodo of inst.rootNodes)nodo.parent=root;
 for(const m of root.getChildMeshes()){m.isPickable=false;m.receiveShadows=false;}
 return root;
}
async function armas68Sonido(clave,volumen=1,posicion=null){
 try{
  startAudio();if(!audio?.ctx)return false;
  const archivo=ARMAS68.sonidos[clave];if(!archivo)return false;
  if(!ARMAS68.buffers[archivo]){
   ARMAS68.buffers[archivo]=(async()=>{
    const r=await fetch(armas68Base()+archivo+'.ogg');if(!r.ok)throw Error('sonido '+archivo);
    return audio.ctx.decodeAudioData(await r.arrayBuffer());
   })().catch(()=>null);
  }
  const buffer=await ARMAS68.buffers[archivo];if(!buffer)return false;
  let nivel=volumen,pan=0;
  if(posicion&&camera){
   const d=posicion.subtract(camera.position),dist=d.length();
   nivel*=1/(1+(dist/18)**2);if(nivel<.015)return true;
   pan=clamp(B.Vector3.Dot(d,camera.getDirection(B.Axis.X))/Math.max(1,dist),-.85,.85);
  }
  const src=audio.ctx.createBufferSource(),g=audio.ctx.createGain(),p=audio.ctx.createStereoPanner();
  src.buffer=buffer;g.gain.value=Math.min(1,nivel);p.pan.value=pan;
  src.connect(g);g.connect(p);p.connect(audio.master);src.start();
  src.onended=()=>{src.disconnect();g.disconnect();p.disconnect();};
  return true;
 }catch(e){return false;}
}
// Respaldo procedural detallado si el GLB no descarga (HTML suelto sin assets).
function armas68Respaldo(nombre,parent){
 const root=new B.TransformNode('Equipo68 '+nombre,scene);root.parent=parent;
 const acero=assetMats.weaponSteel||assetMats.toolMetal,madera=assetMats.toolWood,goma=assetMats.weaponGrip||assetMats.rubber;
 const caja=(w,h,d,x,y,z,mat,rx=0)=>{const m=B.MeshBuilder.CreateBox('pieza68',{width:w,height:h,depth:d},scene);m.parent=root;m.position.set(x,y,z);m.rotation.x=rx;m.material=mat;m.isPickable=false;return m;};
 const tubo=(r,l,x,y,z,mat)=>{const m=B.MeshBuilder.CreateCylinder('tubo68',{height:l,diameter:r*2,tessellation:18},scene);m.parent=root;m.position.set(x,y,z);m.rotation.x=Math.PI/2;m.material=mat;m.isPickable=false;return m;};
 if(nombre==='shotgun'){tubo(.021,.62,0,.055,-.30,acero);tubo(.016,.5,0,.018,-.26,acero);caja(.05,.055,.16,0,.01,-.20,madera);caja(.055,.09,.30,0,.02,.12,madera);caja(.04,.13,.06,0,-.06,.02,goma,.3);}
 else if(nombre==='bazooka'){tubo(.055,1.05,0,.06,-.25,acero);tubo(.07,.16,0,.06,-.74,goma);tubo(.075,.14,0,.06,.24,goma);caja(.035,.12,.05,0,-.05,-.05,goma,.25);caja(.03,.09,.04,0,.16,-.35,acero);caja(.05,.05,.18,0,-.02,.08,madera);}
 else if(nombre==='knife'){caja(.012,.055,.34,0,.02,-.22,acero);caja(.03,.04,.13,0,0,.03,madera);caja(.055,.018,.02,0,0,-.045,acero);}
 else if(nombre==='backpack'){caja(.34,.46,.20,0,0,0,goma);caja(.26,.20,.07,0,-.08,-.13,madera);caja(.30,.10,.22,0,.24,0,goma);}
 return root;
}
function armas68Fogonazo(origen,dir,grande){
 if(!ARMAS68.flash){
  const mat=new B.StandardMaterial('Fogonazo68',scene);mat.disableLighting=true;
  mat.emissiveColor=B.Color3.FromHexString('#ffc23d');mat.alpha=.92;mat.backFaceCulling=false;mat.disableDepthWrite=true;
  const cono=B.MeshBuilder.CreateCylinder('flash68',{height:.34,diameterTop:.015,diameterBottom:.17,tessellation:12},scene);
  cono.material=mat;cono.isPickable=false;cono.setEnabled(false);
  const luz=new B.PointLight('Luz fogonazo68',V(),scene);luz.diffuse=B.Color3.FromHexString('#ffb347');luz.intensity=0;luz.range=9;
  ARMAS68.flash={cono,luz};
 }
 const f=ARMAS68.flash,escala=grande?2.1:1;
 f.cono.setEnabled(true);f.cono.scaling.setAll(escala);
 f.cono.position.copyFrom(origen).addInPlace(dir.scale(.16*escala));
 f.cono.rotationQuaternion=B.Quaternion.FromLookDirectionLH(dir,V(0,1,0)).multiply(B.Quaternion.RotationAxis(V(1,0,0),Math.PI/2));
 f.luz.position.copyFrom(origen);f.luz.intensity=grande?26:11;
 ARMAS68.flashHasta=time+(grande?.11:.055);
 effectAt31(origen,'#fff3b0',grande?.34:.17,grande?.10:.05);
 puff31(origen.add(dir.scale(.25)),false);
}
function armas68Casquillo(origen,dir){
 const m=B.MeshBuilder.CreateCylinder('Casquillo68',{height:.028,diameter:.011,tessellation:8},scene);
 m.material=assetMats.weaponSteel||assetMats.toolMetal;m.isPickable=false;m.position.copyFrom(origen);
 const lado=V(dir.z,0,-dir.x).normalize();
 ARMAS68.casquillos.push({m,v:lado.scale(1.15+Math.random()*.5).add(V(0,1.7,0)),giro:9+Math.random()*7,hasta:time+1.15});
 if(ARMAS68.casquillos.length>14){const viejo=ARMAS68.casquillos.shift();viejo.m.dispose();}
}
function armas68Explosion(centro,radio=7,potencia=150){
 ARMAS68.explosiones++;
 armas68Sonido('explosion',1,centro);gunSound31('crash',centro);
 for(let i=0;i<9;i++){
  const a=i/9*Math.PI*2;
  puff31(centro.add(V(Math.cos(a)*radio*.22,.35,Math.sin(a)*radio*.22)),i%2===0);
  effectAt31(centro.add(V(Math.cos(a)*radio*.3,.5,Math.sin(a)*radio*.3)),i%2?'#ff8a2a':'#ffd27a',.85,.28);
 }
 effectAt31(centro.add(V(0,.7,0)),'#fff3b0',1.7,.20);
 const dirEmpuje=p=>{const d=p.subtract(centro);d.y=0;return d.lengthSquared()<.01?V(1,0,0):d.normalize();};
 for(const actor of [...city.actors,...pedestrians]){
  if(actor.downUntil||!actor.root.isEnabled())continue;
  const d=B.Vector3.Distance(actor.root.position,centro);if(d>radio)continue;
  damageActor31(actor,potencia*(1-d/radio)+18,dirEmpuje(actor.root.position));
 }
 for(const v of fleet){
  if(v.retired28||!v.root.isEnabled())continue;
  const d=B.Vector3.Distance(v.root.position,centro);if(d>radio+2)continue;
  damageVehicle31(v,62*(1-d/(radio+2))+10);
 }
 const dp=B.Vector3.Distance(player.root.position,centro);
 if(dp<radio&&typeof hurtPlayer==='function')hurtPlayer(Math.round(46*(1-dp/radio)+6));
 alarmShot31(centro,true);
}
function armas68DispararEspecial(){
 const spec=GUNS31[equipped];if(!spec?.especial68)return false;
 if(!playing||driving||reloadWeapon||city.state.health<=0||gameplayTime-(arsenal31.lastFire??-10)<spec.delay)return true;
 if(!(ammo[equipped]>0)){
  arsenal31.lastFire=gameplayTime;gunSound31('empty');
  if(city.state.reserve[equipped]>0)reloadItem();else toast('Sin munición. Comprá en la Ferretería El Camino.');
  return true;
 }
 arsenal31.lastFire=gameplayTime;lastAction=time;actionTimer=.24;ARMAS68.disparos68++;
 const facing=V(-Math.sin(player.root.rotation.y),0,-Math.cos(player.root.rotation.y)),origin=muzzle31(facing);
 const base=shotDirection31(origin);
 if(!expansion29.combat.aim)player.root.rotation.y=Math.atan2(-base.x,-base.z);
 ammo[equipped]--;arsenal31.shots++;city.shots++;
 arsenal31.recoil=Math.min(.09,arsenal31.recoil+spec.kick);refreshEquipmentUI();
 armas68Fogonazo(origin,base,equipped==='bazooka');
 armas68Casquillo(origin,base);
 if(equipped==='bazooka'){
  armas68Sonido('bazooka',1);gunSound31('rifle');
  const cohete=B.MeshBuilder.CreateCylinder('Cohete68',{height:.42,diameter:.09,tessellation:14},scene);
  cohete.material=assetMats.weaponSteel||assetMats.toolMetal;cohete.isPickable=false;cohete.position.copyFrom(origin);
  cohete.rotationQuaternion=B.Quaternion.FromLookDirectionLH(base,V(0,1,0)).multiply(B.Quaternion.RotationAxis(V(1,0,0),Math.PI/2));
  ARMAS68.proyectiles.push({m:cohete,v:base.scale(40),hasta:time+4,humo:0});
  alarmShot31(origin,false);return true;
 }
 // Escopeta: 8 perdigones con dispersión, daño fuerte de cerca y caída lejos.
 armas68Sonido('shotgun',1);gunSound31('rifle');
 setTimeout(()=>armas68Sonido('reloadShotgun',.55),420);
 let impacto=false,muerte=false,danioTotal=0;
 for(let i=0;i<8;i++){
  const dir=spreadShot31(base,{...spec,spread:.052});
  const hit=traceShot31(origin,dir,spec.range),end=origin.add(dir.scale(hit.distance));
  if(typeof tracer31==='function')tracer31(origin,end,.05);
  if(hit.kind==='person'){
   const factor=hit.region==='head'?2.2:hit.region==='legs'?.65:1;
   const danio=spec.damage*factor*damageFalloff31(spec,hit.distance);
   danioTotal+=danio;impacto=true;if(damageActor31(hit.actor,danio,dir))muerte=true;
   effectAt31(end,'#ffd27a',.13,.10);
  }else if(hit.kind==='vehicle'){
   const danio=spec.vehicle*damageFalloff31(spec,hit.distance);danioTotal+=danio;impacto=true;
   if(damageVehicle31(hit.vehicle,danio))muerte=true;effectAt31(end,'#ffc96b',.12,.09);
  }else if(hit.kind==='wall'){
   arsenal31.blocked++;effectAt(end,'#cabda4',.07,.16);
  }
 }
 if(impacto){arsenal31.hits++;arsenal31.hitUntil=time+.22;if(muerte)arsenal31.killUntil=time+.45;gunSound31(muerte?'kill':'hit',origin);}
 arsenal31.last={weapon:equipped,origin:origin.asArray(),direction:base.asArray(),distance:spec.range,kind:impacto?'person':'air',damage:danioTotal,killed:muerte,perdigones:8};
 alarmShot31(origin,impacto);
 return true;
}
function armas68Cuchillo(){
 if(!playing||driving||time-lastAction<.42)return;
 lastAction=time;actionTimer=.38;ARMAS68.cortes++;
 armas68Sonido(ARMAS68.cortes%2?'knife':'knife2',.8);
 const dir=V(-Math.sin(player.root.rotation.y),0,-Math.cos(player.root.rotation.y));
 const golpe=cityHitActor(player.root.position,dir,false,1.9,58);
 if(golpe){arsenal31.hitUntil=time+.22;gunSound31('body',player.root.position);effectAt31(player.root.position.add(dir.scale(.8)).add(V(0,1.15,0)),'#ffe9a8',.16,.10);}
}
function armas68Mochila(){
 if(ARMAS68.mochilaPuesta){
  ARMAS68.mochilaPuesta=false;ARMAS68.mochilaNodo?.dispose();ARMAS68.mochilaNodo=null;
  toast('Mochila quitada.');return;
 }
 const pecho=player.root.getDescendants().find(n=>/spine_03|spine05|chest|spine/i.test(n.name))||player.root;
 const nodo=armas68Respaldo('backpack',pecho);
 nodo.position.set(0,.12,.24);nodo.rotation.y=Math.PI;
 ARMAS68.mochilaNodo=nodo;ARMAS68.mochilaPuesta=true;
 armas68Modelo('backpack').then(modelo=>{
  if(!modelo||!ARMAS68.mochilaPuesta)return;
  modelo.parent=pecho;modelo.position.set(0,.12,.24);modelo.rotation.y=Math.PI;
  ARMAS68.mochilaNodo?.dispose();ARMAS68.mochilaNodo=modelo;
 });
 toast('Mochila puesta: más espacio para munición.');
}
function installArmas68(){
 if(stage42.armas68)return;
 const st=stage42.armas68={modelos:Object.keys(ARMAS68.modelos),err:null};
 try{
  GUNS31.shotgun={name:'Escopeta',delay:.95,range:42,damage:17,spread:.052,kick:.045,vehicle:5,auto:false,mag:6,reload:2.2,falloffStart:9,falloffEnd:42,falloffMin:.18,especial68:true};
  GUNS31.bazooka={name:'Bazooka',delay:1.6,range:120,damage:150,spread:.004,kick:.06,vehicle:62,auto:false,mag:1,reload:2.8,falloffStart:60,falloffEnd:120,falloffMin:.8,especial68:true};
  Object.assign(itemDefinitions,{
   shotgun:{name:'Escopeta',desc:'8 perdigones por disparo. Devastadora de cerca, débil de lejos. Cargador de 6.',action:'DISPARAR'},
   knife:{name:'Machete',desc:'Corte rápido y silencioso, 58 de daño cuerpo a cuerpo.',action:'CORTAR'},
   bazooka:{name:'Bazooka',desc:'Cohete explosivo con daño en área. Cuidado con la onda cerca de vos.',action:'DISPARAR'},
   backpack:{name:'Mochila',desc:'Mochila de repartidor: se pone en la espalda y amplía la reserva de munición.',action:'PONER / QUITAR'}
  });
  const s=city.state;
  s.owned=s.owned||{};s.reserve=s.reserve||{};s.magazines=s.magazines||{};
  for(const [k,v] of Object.entries({shotgun:false,knife:true,bazooka:false,backpack:false}))if(s.owned[k]===undefined)s.owned[k]=v;
  for(const [k,v] of Object.entries({shotgun:18,bazooka:3}))if(s.reserve[k]===undefined)s.reserve[k]=v;
  for(const [k,v] of Object.entries({shotgun:6,bazooka:1}))if(s.magazines[k]===undefined)s.magazines[k]=v;
  ammo.shotgun=ammo.shotgun??s.magazines.shotgun;ammo.bazooka=ammo.bazooka??s.magazines.bazooka;
  // Tienda: Ferretería El Camino vende el arsenal nuevo.
  const tienda=city.shops.find(x=>/Ferretería El Camino/.test(x.name||''));
  if(tienda&&!tienda.goods.some(g=>g.weapon==='bazooka'))tienda.goods.push(
   {label:'Escopeta',type:'weapon',weapon:'shotgun',price:850},
   {label:'Cartuchos de escopeta · 18',type:'ammo',weapon:'shotgun',amount:18,price:90},
   {label:'Bazooka',type:'weapon',weapon:'bazooka',price:2400},
   {label:'Cohetes · 3',type:'ammo',weapon:'bazooka',amount:3,price:300},
   {label:'Mochila de repartidor',type:'weapon',weapon:'backpack',price:350}
  );
  // Botones de inventario para lo nuevo + crédito de sonidos CC BY.
  const caja=$('inventoryChoices');
  if(caja)for(const [id,etiqueta] of [['shotgun','Escopeta'],['knife','Machete'],['bazooka','Bazooka'],['backpack','Mochila']]){
   if(caja.querySelector('[data-item="'+id+'"]'))continue;
   const b=document.createElement('button');b.dataset.item=id;b.textContent=etiqueta;
   b.onclick=()=>equipItem(id);caja.append(b);
  }
  const inv=$('inventory');
  if(inv&&!inv.querySelector('.credito68')){
   const c=document.createElement('p');c.className='credito68';c.style.cssText='font-size:11px;opacity:.75;margin:8px 0 0';
   c.textContent='Sonidos de armas: Michel Baradari (CC BY 3.0, OpenGameArt); explosión qubodup, recargas SpringySpringo y cuchillo Kenney (CC0).';
   inv.append(c);
  }
  // Botón rápido para cambiar de arma sin abrir inventario.
  const hud=$('hud');
  if(hud&&!$('cambiarArma68')){
   const b=document.createElement('button');b.id='cambiarArma68';b.textContent='🔫 Cambiar';
   b.style.cssText='position:fixed;right:10px;bottom:196px;z-index:7;padding:10px 12px;border-radius:999px;border:1px solid #fff6;background:#101820cc;color:#fff;font:600 13px system-ui';
   b.onclick=()=>{
    const orden=['hands','knife','pistol','rifle','shotgun','bazooka'].filter(k=>k==='hands'||city.state.owned?.[k]);
    const i=orden.indexOf(equipped);equipItem(orden[(i+1)%orden.length]);
    toast(itemDefinitions[equipped]?.name||equipped);
   };
   hud.append(b);
  }
  // Modelos Blender en mano; respaldo procedural mientras descarga o si falla.
  const modeloOriginal=equipmentModel;
  equipmentModel=function(nombre,parent){
   if(!(nombre in ARMAS68.modelos))return modeloOriginal(nombre,parent);
   const root=armas68Respaldo(nombre,parent);
   armas68Modelo(nombre).then(modelo=>{
    if(!modelo||!root.parent)return;
    for(const hijo of [...root.getChildMeshes()])hijo.dispose();
    modelo.parent=root;
   });
   return root;
  };
  const dispararOriginal=firearm31;
  firearm31=function(){if(!armas68DispararEspecial())dispararOriginal();};
  const usarOriginal=useEquipment;
  useEquipment=function(){
   if(equipped==='knife'){armas68Cuchillo();return;}
   if(equipped==='backpack'){armas68Mochila();return;}
   usarOriginal();
  };
  // Sonidos reales descargados; si no cargan, el sintetizado de siempre.
  const sonidoOriginal=gunSound31;
  gunSound31=function(kind,posicion){
   const mapa={pistol:'pistol',rifle:'rifle',reload:equipped==='shotgun'?'reloadShotgun':equipped==='rifle'?'reloadRifle':'reload',metal:'metal',wall:'wall'};
   if(mapa[kind])armas68Sonido(mapa[kind],kind==='reload'?.8:1,posicion).then(ok=>{if(!ok)sonidoOriginal(kind,posicion);});
   else sonidoOriginal(kind,posicion);
  };
  // Proyectiles, casquillos y fogonazo por cuadro.
  scene.onBeforeRenderObservable.add(()=>{
   const dt=Math.min(.05,engine.getDeltaTime()/1000);
   if(ARMAS68.flash&&time>ARMAS68.flashHasta){ARMAS68.flash.cono.setEnabled(false);ARMAS68.flash.luz.intensity=0;}
   for(let i=ARMAS68.casquillos.length-1;i>=0;i--){
    const c=ARMAS68.casquillos[i];c.v.y-=7.5*dt;c.m.position.addInPlace(c.v.scale(dt));
    c.m.rotation.x+=c.giro*dt;c.m.rotation.z+=c.giro*.7*dt;
    if(time>c.hasta){c.m.dispose();ARMAS68.casquillos.splice(i,1);}
   }
   for(let i=ARMAS68.proyectiles.length-1;i>=0;i--){
    const p=ARMAS68.proyectiles[i],paso=p.v.scale(dt),dist=paso.length();
    const dir=p.v.clone().normalize(),hit=traceShot31(p.m.position,dir,dist+.4);
    p.humo-=dt;if(p.humo<=0){p.humo=.035;puff31(p.m.position,false);}
    if(hit.kind!=='air'||time>p.hasta){
     const centro=p.m.position.add(dir.scale(Math.min(hit.distance,dist)));
     p.m.dispose();ARMAS68.proyectiles.splice(i,1);
     armas68Explosion(centro,7,150);
    }else p.m.position.addInPlace(paso);
   }
  });
  refreshEquipmentUI();
  // Precarga tranquila: al equipar, el modelo Blender ya está en caché.
  setTimeout(()=>{for(const n of Object.keys(ARMAS68.modelos))armas68Modelo(n).then(m=>m?.dispose());},6000);
 }catch(e){st.err=String(e&&e.stack||e);ARMAS68.err=st.err;console.error('ARMAS68',e);}
}
