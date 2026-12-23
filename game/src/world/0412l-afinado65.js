// Etapa 65 (afinado): nada en medio de la calle, colores diurnos naturales,
// tierra de Sandino variada y fluidez sin bajar calidad. La auditoría de
// colocación corre en el juego (también sobre zonas que cargan por streaming)
// y empuja cada objeto estático infractor a la acera/tierra, sin borrarlo.
function installAfinado65(){
 if(stage42.afinado65)return;
 const st=stage42.afinado65={auditados:0,movidos:0,detalle:[],err:null};
 const avenues=[-185,-111,-37,37,111,185];
 const dirtRoads=[37,64,81,102]; // calles de tierra de Sandino (eje z)
 // Objetos que sí van en la calzada o son superficie, no estorbo.
 const exempt=/calle|avenida|asfalto|cemento|adoqu|bordillo|l[ií]nea|reductor|alcantarilla|bache|grieta|parche|polvo|gravilla|huella|pista|rodaje|plataforma|muelle|pasarela|tabl[oó]n|arena|duna|junco|agua|lago|orilla|escollera|camino de tierra|tierra de|techo|pared|casa|edificio|muro|cerca|sem[aá]foro|puente|paso a desnivel|rotonda|isleta|mediana/i;
 const staticObj=/[aá]rbol|tree|sapling|palma|monte|arbusto|poste|se[ñn]al|r[oó]tulo|caja|barril|basurero|banca|parada|fritanga|mesa|silla|roca|piedra|puesto|toldo|comal|olla|transformador|luminaria|hidrante|maceta|jardinera|quiosco|kiosco|carreta|triciclo/i;
 const distAxis=(v)=>{let best=1e9,axis=0;for(const a of avenues){const d=Math.abs(v-a);if(d<best){best=d;axis=a;}}return[best,axis];};
 function audit65(){
  let moved=0,checked=0;
  const nodes=[];
  for(const nd of scene.transformNodes)nodes.push(nd);
  for(const m of scene.meshes)if(!m.parent||m.parent===scene)nodes.push(m);
  for(const nd of nodes){
   try{
    if(!nd||nd.isDisposed()||!staticObj.test(nd.name||'')||exempt.test(nd.name||''))continue;
    if(nd.metadata&&nd.metadata.r31!==undefined&&nd.getChildMeshes&&nd.getChildMeshes().length>3)continue; // grupo fusionado: ya ubicado por diseño
    const p=nd.getAbsolutePosition?nd.getAbsolutePosition():nd.position;
    if(!p)continue;
    checked++;
    let nx=null,nz=null,why='';
    if(Math.abs(p.x)<222&&Math.abs(p.z)<222){ // retícula del centro
     const[dx,ax]=distAxis(p.x),[dz,az]=distAxis(p.z);
     if(dx<6.3&&dz>=dx){nx=ax+(p.x>=ax?7.6:-7.6);why='calzada x='+ax;}
     else if(dz<6.3){nz=az+(p.z>=az?7.6:-7.6);why='calzada z='+az;}
    }else if(p.x<-235&&p.x>-420&&p.z>20&&p.z<120){ // Sandino, tierra
     for(const r of dirtRoads)if(Math.abs(p.z-r)<3.3){nz=r+(p.z>=r?4.7:-4.7);why='tierra z='+r;break;}
    }
    if(nx===null&&nz===null&&Math.abs(p.x+222)<3.1&&p.z<-262&&p.z>-290){ // entrada al puerto
     nx=-222+(p.x>=-222?3.9:-3.9);why='camino puerto';
    }
    if(nx===null&&nz===null)continue;
    const parent=nd.parent;
    const local=(wx,wz)=>{
     if(!parent||!parent.getWorldMatrix)return{x:wx,z:wz};
     parent.computeWorldMatrix(true);
     const inv=B.Matrix.Invert(parent.getWorldMatrix());
     const v=B.Vector3.TransformCoordinates(V(wx,p.y,wz),inv);
     return{x:v.x,z:v.z};
    };
    const target=local(nx===null?p.x:nx,nz===null?p.z:nz);
    nd.position.x=target.x;nd.position.z=target.z;
    if(nd.metadata&&nd.metadata.x31!==undefined){nd.metadata.x31=nx===null?p.x:nx;nd.metadata.z31=nz===null?p.z:nz;}
    if(nd.unfreezeWorldMatrix)nd.unfreezeWorldMatrix();
    moved++;st.movidos++;
    if(st.detalle.length<40)st.detalle.push(nd.name+' @'+Math.round(p.x)+','+Math.round(p.z)+' -> '+why);
   }catch(e){}
  }
  st.auditados+=checked;
  return{moved,checked};
 }
 st.audit=audit65;
 setTimeout(()=>{try{audit65();}catch(e){st.err=String(e&&e.stack||e);}},7000);
 setTimeout(()=>{try{audit65();}catch(e){}},16000);
 // ---- Color diurno natural: brillo, contraste, saturación y sombras suaves
 // sin pases nuevos. Se reaplica tras cada cambio de ajustes (light42). ----
 const grade65=()=>{
  try{
   sun.intensity=2.45;sun.diffuse=B.Color3.FromHexString('#fff3df');
   const ambient=scene.lights.find(l=>l instanceof B.HemisphericLight);
   if(ambient){ambient.intensity=.66;ambient.diffuse=B.Color3.FromHexString('#d3e6f4');
    ambient.groundColor=B.Color3.FromHexString('#a08d6c');}
   scene.environmentIntensity=.82;
   const ipc=scene.imageProcessingConfiguration;
   ipc.exposure=1.08;ipc.contrast=1.09;
   if(ipc.colorCurves){ipc.colorCurves.globalSaturation=16;
    ipc.colorCurves.highlightsSaturation=10;ipc.colorCurves.shadowsSaturation=6;
    ipc.colorCurvesEnabled=true;}
   ipc.vignetteWeight=.45; // menos viñeta: esquinas vivas como la foto
   if(shadow){shadow.setDarkness(.09);shadow.normalBias=.02;shadow.bias=.00012;}
   const radius=quality==='low'?22:quality==='high'?36:29; // sombra más nítida y barata
   sun.orthoLeft=-radius;sun.orthoRight=radius;sun.orthoTop=radius;sun.orthoBottom=-radius;
  }catch(e){st.gradeErr=String(e&&e.stack||e);}
 };
 st.grade=grade65;grade65();
 const prevSettings=settings;settings=function(){prevSettings();grade65();};
 // ---- Conductor que se echa para atrás en el caballito (y adelante en
 // stoppie): la pirueta se lee en el cuerpo, no solo en la moto. ----
 try{
  const origRider=riderPose;
  riderPose=function(){origRider();
   if(driving&&current&&current.bike&&!current.bicycle&&player&&player.root){
    const w=state.wheelie||0;
    player.root.rotation.x+=w*.45;
    player.root.position.z+=w*.16;
    // Etapa 67: el piloto se inclina con la moto (extra sobre el lean que ya
    // hereda del chasis), sincronizado con state.lean y atenuado durante
    // caballito/stoppie para no pelear con la pirueta de la etapa 65.
    const lean67=Math.max(-.17,Math.min(.17,(state.lean||0)*.35))*(1-Math.min(1,Math.abs(w)*2.2));
    player.root.rotation.z+=-lean67;
   }};
 }catch(e){st.riderErr=String(e&&e.stack||e);}
 // ---- Tierra de Sandino variada: manchas grandes claras/oscuras, polvo y
 // piedritas junto a las calles de tierra, fusionado por material. ----
 setTimeout(()=>{
  try{
   let seed=6565;const r=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
   const mk=(n,c,a)=>{const m=pbr(n,c,1);m.alpha=a;m.zOffset=-2;m.environmentIntensity=.2;return m;};
   const light=mk('Tierra clara65','#b28a5c',.5),dark=mk('Tierra oscura65','#6e4f33',.5),
    dust=mk('Polvo Sandino65','#c4a87c',.42),stone=pbr('Piedrita65','#8d8578',.97);
   const root=makeDetailGroup('Tierra variada Sandino65',({box,cylinder})=>{
    for(const z0 of dirtRoads)for(let x=-404;x<-262;x+=9){
     const z=z0+(r()-.5)*5.4,y=groundAt(x,z);
     box('Mancha tierra65',x,y+.055,z,5+r()*7,.012,2.4+r()*3.4,r()<.5?light:dark).rotation.y=(r()-.5)*.5;
     if(r()<.6)box('Polvo65',x+3,groundAt(x+3,z0+3.9)+.05,z0+(r()<.5?-3.9:3.9),3+r()*4,.012,1.1+r(),dust);
     if(r()<.7)for(let k=0;k<4;k++){const sx=x+(r()-.5)*7,sz=z0+(r()<.5?-1:1)*(3.8+r()*1.6);
      cylinder('Piedrita65',sx,groundAt(sx,sz)+.05,sz,.05+r()*.09,.07,stone);}
    }
    // variación también en los patios entre calles
    for(let i=0;i<70;i++){const x=-404+r()*142,z=44+r()*58,y=groundAt(x,z);
     box('Mancha patio65',x,y+.045,z,3+r()*6,.012,2+r()*4,r()<.5?light:dust).rotation.y=r()*3;}
   });
   registerDetail31(root,-333,70,150);
   st.tierra65=1;
  }catch(e){st.tierraErr=String(e&&e.stack||e);}
 },900);
 // ---- Fluidez: no resincronizar bounding info de lo estático fusionado y
 // descartar por frustum lo que ya tiene culling por distancia. ----
 setTimeout(()=>{
  try{
   let frozen=0;
   for(const root of district31.roots||[])for(const m of root.getChildMeshes?root.getChildMeshes():[]){
    m.doNotSyncBoundingInfo=true;m.isPickable=false;frozen++;}
   st.frozen65=frozen;
   /* Lo demás que hacía ese modo y sí conviene: sin selección por toque de mallas. */
   for(const m of scene.meshes)m.isPickable=false;
   scene.onNewMeshAddedObservable.add(m=>{m.isPickable=false;});
   scene.skipPointerMovePicking=true;
   /* etapa94: sin ScenePerformancePriority.Intermediate. Marcaba cada malla como
      "dibujar siempre" y se dibujaba también lo que está detrás de la cámara. */
  }catch(e){st.perfErr=String(e&&e.stack||e);}
 },2500);
}
