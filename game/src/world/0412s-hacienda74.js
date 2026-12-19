// Etapa 74: Hacienda La Quebrada, bien hecha con amor, junto al Barrio
// La Quebrada (al este, tierra vacía). Modelada en Blender
// (scripts/blender_hacienda74.py): casa hacienda con porche corrido y
// techo de teja, cocina con horno de barro, establo abierto, dos
// corrales con cerca de madera y portones, ramada, bebederos, pozo,
// gallinero, carreta, rótulo propio y vegetación paramétrica.
// Herramienta buscada/descargada: tree-gen (GPL-3.0) como add-on de
// Blender; BagaPie/Sapling oficiales no descargaron en el entorno (403)
// y Biomewright se descartó por reporte de troyano. Ver LICENCIAS.md.
// El frente (portón/rótulo) mira al oeste, hacia el barrio.
function installHacienda74(){
 if(stage42.hacienda74)return;
 const st=stage42.hacienda74={cargada:false,animales:0,err:null};
 const CX=-234,CZ=152; // centro del predio; x -265..-203, z 120..184
 const R74={x0:-268,x1:-200,z0:116,z1:188};
 const enRect74=(x,z)=>x>=R74.x0&&x<=R74.x1&&z>=R74.z0&&z<=R74.z1;
 const baseGround74=groundAt,baseWorld74=inWorld;
 groundAt=function(x,z){return enRect74(x,z)?0.003:baseGround74(x,z);};
 inWorld=function(x,z){return baseWorld74(x,z)||enRect74(x,z);};
 // Materiales de terreno
 const pasto74=pbr('Pasto hacienda74','#6d8f43',.98);surface42(pasto74,'aerial_grass_rock',2.6,'#b9cf9a');
 const tierra74=pbr('Tierra hacienda74','#9a7a52',1);surface42(tierra74,'brown_mud_dry',3.0,'#cbb28a');
 const terreno74=makeDetailGroup('Terreno hacienda74',({box,add})=>{
  box('Pasto hacienda',CX,-.06,CZ,68,.1,72,pasto74);
  box('Camino entrada hacienda',-269,.02,152,10,.06,5.4,tierra74);
  box('Patio tierra hacienda',CX-2,.015,CZ,44,.05,58,tierra74);
 });
 registerDetail31(terreno74,CX,CZ,150);
 // Colisiones pegadas a lo visible (casa, cocina, establo, corrales).
 // Local Blender (lx, frente -Y) -> Babylon local (lx, lz=-y) -> mundo
 // con rotY=-90°: mundo=(CX-lz, CZ+lx), tamaños intercambiados.
 const cajaLocal74=(lx,lz,w,d)=>addWorldBox(CX-lz,CZ+lx,d,w);
 cajaLocal74(-14,-14,17,8.6);      // casa hacienda
 cajaLocal74(-2.5,-15,6.4,6.8);    // cocina anexa
 cajaLocal74(16,-16,15,8);         // establo
 cajaLocal74(-24,-6,3.4,2.6);      // gallinero
 cajaLocal74(-2,-8,2.4,2.4);       // pozo
 // Cercas de corral: segmentos con hueco en portones
 const cerca74=(lx0,lz0,lx1,lz1)=>{
  const w=Math.abs(lx1-lx0)||.4,d=Math.abs(lz1-lz0)||.4;
  cajaLocal74((lx0+lx1)/2,(lz0+lz1)/2,w,d);};
 // Corral grande local x -2..26, zBabylon 2..24 (yBlender -24..-2)
 cerca74(-2,2,8,2);cerca74(12,2,26,2);cerca74(26,2,26,24);
 cerca74(26,24,-2,24);cerca74(-2,24,-2,2);cerca74(12,2,12,11.5);cerca74(12,14.5,12,24);
 // Corral chico local x -28..-6, zBabylon 6..22
 cerca74(-28,6,-19,6);cerca74(-15,6,-6,6);cerca74(-6,6,-6,22);
 cerca74(-6,22,-28,22);cerca74(-28,22,-28,6);
 data.places.push(['Hacienda La Quebrada',CX,CZ]);
 data.buildings.push({x:CX+14,y:CZ-14,w:8.6,d:17,h:6.4,type:'Casa hacienda74'});
 // Carga del modelo Blender (descarga al acercarse el jugador)
 const base74=()=>location.pathname.replace(/[^/]*$/,'')+'assets/hacienda74/';
 let cargando74=false;
 async function cargar74(){
  if(cargando74||st.cargada)return;cargando74=true;
  try{
   const r=await fetch(base74()+'hacienda74-opt.glb');if(!r.ok)throw Error('hacienda '+r.status);
   const data74=new Uint8Array(await r.arrayBuffer());
   const cont=await B.SceneLoader.LoadAssetContainerAsync('',data74,scene,null,'.glb');
   const inst=cont.instantiateModelsToScene(n=>n+'74',false);
   const root=new B.TransformNode('Hacienda74',scene);
   root.position.set(CX,0,CZ);root.rotation.y=-Math.PI/2;
   for(const nodo of inst.rootNodes)nodo.parent=root;
   for(const m of root.getChildMeshes()){m.isPickable=false;m.receiveShadows=true;m.freezeWorldMatrix();}
   st.cargada=true;st.root=root;
   ganado74();
  }catch(e){st.err=String(e&&e.stack||e);console.error('H74',e);}
  cargando74=false;
 }
 // Ganado en los corrales con los animales aprobados de la etapa 73
 async function ganado74(){
  const base73=()=>location.pathname.replace(/[^/]*$/,'')+'assets/animales73/';
  const puestos=[['vaca',18,12],['vaca',21,17],['vaca',5,16],['cerdo',18,20],
                 ['cerdo',-16,14],['cerdo',-20,17],['gallina',-22,9],['gallina',-13,19]];
  const conts={};
  for(const[nombre,lx,lz]of puestos){
   try{
    if(!conts[nombre]){
     const r=await fetch(base73()+nombre+'-opt.glb');if(!r.ok)continue;
     conts[nombre]=await B.SceneLoader.LoadAssetContainerAsync(
      '',new Uint8Array(await r.arrayBuffer()),scene,null,'.glb');
    }
    const inst=conts[nombre].instantiateModelsToScene(n=>n+'74',false);
    const root=new B.TransformNode('Ganado74 '+nombre,scene);
    root.position.set(CX-lz,0,CZ+lx);root.rotation.y=Math.random()*6.28;
    for(const nodo of inst.rootNodes)nodo.parent=root;
    for(const m of root.getChildMeshes())m.isPickable=false;
    st.animales++;
   }catch(e){console.warn('Ganado74',nombre,e);}
  }
 }
 scene.onBeforeRenderObservable.add(()=>{
  if(st.cargada||cargando74||!player||!player.root)return;
  const p=player.root.position;
  if(Math.hypot(p.x-CX,p.z-CZ)<190)cargar74();
 });
 st.nombre='Hacienda La Quebrada';
}
