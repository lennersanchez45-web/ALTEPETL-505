// Etapa 74/75: Hacienda La Quebrada, bien hecha con amor, AL LADO del
// Barrio La Quebrada: al sur del barrio, en tierra vacía (etapa 75 la
// movió de la avenida de la ciudad donde quedó en la v74; entrada por
// camino de tierra desde la calle central del barrio). Modelada en Blender
// (scripts/blender_hacienda74.py): casa hacienda con porche corrido y
// techo de teja, cocina con horno de barro, establo abierto, dos
// corrales con cerca de madera y portones, ramada, bebederos, pozo,
// gallinero, carreta, rótulo propio y vegetación paramétrica.
// Herramienta buscada/descargada: tree-gen (GPL-3.0) como add-on de
// Blender; BagaPie/Sapling oficiales no descargaron en el entorno (403)
// y Biomewright se descartó por reporte de troyano. Ver LICENCIAS.md.
// El frente (portón/rótulo) mira al norte, hacia el barrio.
function installHacienda74(){
 if(stage42.hacienda74)return;
 const st=stage42.hacienda74={cargada:false,animales:0,err:null};
 const CX=-338,CZ=228; // centro del predio, al sur del barrio; x -372..-304, z 192..264
 const R74={x0:-374,x1:-302,z0:190,z1:266};
 // Altura del terreno pegada a la del barrio en su salida sur (h69),
 // para que el camino de entrada no tenga escalón.
 const Y74=(stage42.barrio69&&stage42.barrio69.h69)?stage42.barrio69.h69(-338,186):2.8;
 const enRect74=(x,z)=>x>=R74.x0&&x<=R74.x1&&z>=R74.z0&&z<=R74.z1;
 const enEntrada74=(x,z)=>x>=-342&&x<=-334&&z>=178&&z<198; // camino de tierra desde el barrio
 const baseGround74=groundAt,baseWorld74=inWorld;
 groundAt=function(x,z){return enRect74(x,z)||enEntrada74(x,z)?Y74+.003:baseGround74(x,z);};
 inWorld=function(x,z){return baseWorld74(x,z)||enRect74(x,z)||enEntrada74(x,z);};
 st.centro75=[CX,CZ];st.altura75=Y74;
 // Materiales de terreno
 const pasto74=pbr('Pasto hacienda74','#6d8f43',.98);surface42(pasto74,'aerial_grass_rock',2.6,'#b9cf9a');
 const tierra74=pbr('Tierra hacienda74','#9a7a52',1);surface42(tierra74,'brown_mud_dry',3.0,'#cbb28a');
 const terreno74=makeDetailGroup('Terreno hacienda74',({box,add})=>{
  box('Base tierra hacienda',CX,Y74/2-.12,CZ,74,Y74+.24,80,tierra74); // meseta de tierra, no cemento de ciudad
  box('Pasto hacienda',CX,Y74-.06,CZ,68,.1,72,pasto74);
  box('Camino de tierra entrada hacienda',CX,Y74+.02,189,5.4,.06,18,tierra74);
  box('Patio tierra hacienda',CX,Y74+.015,CZ+2,58,.05,44,tierra74);
 });
 registerDetail31(terreno74,CX,CZ,150);
 // Colisiones pegadas a lo visible (casa, cocina, establo, corrales).
 // Local Blender (lx, frente -Y) -> Babylon local (lx, lz=-y) -> mundo
 // con rotY=180° (frente al norte, hacia el barrio): mundo=(CX-lx, CZ-lz).
 const cajaLocal74=(lx,lz,w,d)=>addWorldBox(CX-lx,CZ-lz,w,d);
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
 data.buildings.push({x:CX+14,y:CZ+14,w:17,d:8.6,h:6.4,type:'Casa hacienda74'});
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
   root.position.set(CX,Y74,CZ);root.rotation.y=Math.PI;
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
  const conts={},raicesGanado75=[];
  for(const[nombre,lx,lz]of puestos){
   try{
    if(!conts[nombre]){
     const r=await fetch(base73()+nombre+'-opt.glb');if(!r.ok)continue;
     conts[nombre]=await B.SceneLoader.LoadAssetContainerAsync(
      '',new Uint8Array(await r.arrayBuffer()),scene,null,'.glb');
    }
    const inst=conts[nombre].instantiateModelsToScene(n=>n+'74',false);
    const root=new B.TransformNode('Ganado74 '+nombre,scene);
    root.position.set(CX-lx,Y74,CZ-lz);root.rotation.y=Math.random()*6.28;
    for(const nodo of inst.rootNodes)nodo.parent=root;
    for(const m of root.getChildMeshes())m.isPickable=false;
    raicesGanado75.push({root,x:CX-lx,z:CZ-lz});
    st.animales++;
   }catch(e){console.warn('Ganado74',nombre,e);}
  }
  try{st.fusionGanado75=fusionarInstancias75(raicesGanado75,74,'Ganado fusion75');}
  catch(e){console.warn('GanadoF75',e);}
 }
 // Etapa 75: el ganado de los corrales es estático; fusionarlo por
 // celda/material tras cargarlo (menos llamadas, misma apariencia).
 scene.onBeforeRenderObservable.add(()=>{
  if(st.cargada||cargando74||!player||!player.root)return;
  const p=player.root.position;
  if(Math.hypot(p.x-CX,p.z-CZ)<190)cargar74();
 });
 // Etapa 75: auditoría de vegetación. Nada de árboles/arbustos en la
 // carretera: los de las capturas v74 (sitio viejo sobre la avenida) y
 // cualquiera en el camino de entrada o en calles del barrio se mueven
 // a la tierra del predio de la hacienda, sin borrarlos.
 const veg75=/[aá]rbol|tree|sapling|palma|monte|arbusto|matorral|mata de|zacate/i;
 const destinos75=[[-368,258],[-360,262],[-316,262],[-308,254],[-370,214],[-306,212],[-352,264],[-324,264]];
 let destino75=0;st.movidos75=0;
 const audit75=()=>{
  const dist69=(stage42.barrio69&&stage42.barrio69.distCalle)?stage42.barrio69.distCalle:null;
  const nodes=[];
  for(const nd of scene.transformNodes)nodes.push(nd);
  for(const m of scene.meshes)if(!m.parent||m.parent===scene)nodes.push(m);
  for(const nd of nodes){
   try{
    if(!nd||nd.isDisposed()||!veg75.test(nd.name||''))continue;
    if(st.root&&nd.isDescendantOf&&nd.isDescendantOf(st.root))continue; // vegetación propia del modelo
    const p=nd.getAbsolutePosition?nd.getAbsolutePosition():nd.position;if(!p)continue;
    const sitioViejo=p.x>=-272&&p.x<=-196&&p.z>=110&&p.z<=192; // avenida de la ciudad (v74)
    const enCamino=enEntrada74(p.x,p.z)&&p.z<196;
    const enCalleBarrio=dist69&&p.x>-405&&p.x<-265&&p.z>105&&p.z<195&&dist69(p.x,p.z)<.8;
    if(!sitioViejo&&!enCamino&&!enCalleBarrio)continue;
    const[tx,tz]=destinos75[destino75++%destinos75.length];
    const parent=nd.parent;
    if(parent&&parent.getWorldMatrix){
     parent.computeWorldMatrix(true);
     const v=B.Vector3.TransformCoordinates(V(tx,Y74,tz),B.Matrix.Invert(parent.getWorldMatrix()));
     nd.position.x=v.x;nd.position.y=v.y;nd.position.z=v.z;
    }else{nd.position.x=tx;nd.position.y=Y74;nd.position.z=tz;}
    if(nd.metadata&&nd.metadata.x31!==undefined){nd.metadata.x31=tx;nd.metadata.z31=tz;}
    if(nd.unfreezeWorldMatrix)nd.unfreezeWorldMatrix();
    st.movidos75++;
   }catch(e){}
  }
  return st.movidos75;
 };
 st.audit75=audit75;
 for(const t75 of[2600,9000,17000])setTimeout(()=>{try{audit75();}catch(e){}},t75);
 st.nombre='Hacienda La Quebrada';
}
