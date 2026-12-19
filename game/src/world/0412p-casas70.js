// Etapa 70: casas y vegetación de todo el mapa. Props Blender propios
// (scripts/blender_casas70.py): porche de teja, ventana con rejas y
// jardinera, puerta de tablón con farol, cerca de patio con portón,
// arbusto con flores, árbol de patio, enredadera y hamaca. Se colocan
// en casas de todo el mapa (frente hacia la calle horizontal cercana,
// vegetación a los lados/atrás en tierra, sin tapar fachadas) y junto
// a los negocios66. Nada dentro de la carretera: guardia enCalle70 +
// blocked(). Instancias compartidas con culling por distancia.
function installCasas70(){
 if(stage42.casas70)return;
 const st=stage42.casas70={casas:0,props:0,vegetacion:0,enCalle:0,
  rechazados:0,modelos:0,fallback:0,activos:0,err:null};
 const roads=[-185,-111,-37,37,111,185];
 const enCalle70=(x,z)=>roads.some(r=>Math.abs(x-r)<7.6||Math.abs(z-r)<7.6);
 let seed=7007;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
 const base70=()=>location.pathname.replace(/[^/]*$/,'')+'assets/casas70/';
 const contenedores={};
 async function modelo70(nombre){
  if(!contenedores[nombre])contenedores[nombre]=(async()=>{
   const r=await fetch(base70()+nombre+'-opt.glb');if(!r.ok)throw Error(nombre+' '+r.status);
   const data=new Uint8Array(await r.arrayBuffer());
   return B.SceneLoader.LoadAssetContainerAsync('',data,scene,null,'.glb');
  })().catch(e=>{contenedores[nombre]=null;console.warn('Casas70 sin modelo',nombre,e);return null;});
  return contenedores[nombre];
 }
 const raiz70=new B.TransformNode('Casas70 modelos',scene);
 const colocados=[]; // {root,x,z} para culling por distancia
 // pared=true: pieza pegada a la fachada (no se exige blocked, la casa
 // misma es colisionador); suelo: exige sitio libre en tierra/acera.
 async function poner70(nombre,x,z,ry=0,s=1,op={}){
  if(enCalle70(x,z)){st.rechazados++;return null;} // nada en la carretera
  if(!op.pared&&blocked(x,z,op.r||.45,null,true)){st.rechazados++;return null;}
  const cont=await modelo70(nombre);
  if(!cont){st.fallback++;return null;}
  const inst=cont.instantiateModelsToScene(n=>n+'70',false);
  const root=new B.TransformNode('Prop70 '+nombre,scene);
  root.parent=raiz70;
  root.position.set(x,(op.y!==undefined?op.y:groundAt(x,z)),z);
  root.rotation.y=ry;root.scaling.setAll(s);
  for(const nodo of inst.rootNodes)nodo.parent=root;
  for(const m of root.getChildMeshes()){m.isPickable=false;m.receiveShadows=true;m.freezeWorldMatrix();}
  root.setEnabled(false);
  colocados.push({root,x,z});
  st.props++;if(op.veg)st.vegetacion++;
  return root;
 }
 // Culling: solo se dibuja lo que está cerca del jugador (medido en st).
 let ultimoCull=-9;
 scene.onBeforeRenderObservable.add(()=>{
  if(time-ultimoCull<.7)return;ultimoCull=time;
  const p=driving&&current?current.root.position:player.root.position;
  const rango=quality==='high'?135:quality==='low'?75:110;
  let activos=0;
  for(const c of colocados){
   const on=Math.hypot(c.x-p.x,c.z-p.z)<rango;
   if(c.root.isEnabled()!==on)c.root.setEnabled(on);
   if(on)activos++;
  }
  st.activos=activos;
 });
 (async()=>{
  try{
   // Casas de todo el mapa, repartidas por cuadrícula para cubrirlo
   // entero sin concentrar todo junto al spawn.
   const casas=data.buildings.filter(b=>(b.type==='casa'||/^vivienda/i.test(String(b.type||'')))
    &&b.w>=5&&b.w<=17&&b.d>=5&&b.d<=17&&(b.h||3)<9.5&&Number.isFinite(b.x)&&Number.isFinite(b.y));
   casas.sort((a,b)=>((Math.round(a.x/37)*73856093)^(Math.round(a.y/37)*19349663))
    -((Math.round(b.x/37)*73856093)^(Math.round(b.y/37)*19349663)));
   const elegidas=casas.slice(0,150);
   for(const b of elegidas){
    const nearZ=roads.reduce((a,r)=>Math.abs(r-b.y)<Math.abs(a-b.y)?r:a,roads[0]);
    const f=nearZ<b.y?-1:1;              // frente hacia la calle cercana
    const ry=f>0?0:Math.PI;              // frente del modelo = +Z
    const paredZ=b.y+f*(b.d/2+.07);
    const gy=groundAt(b.x,b.y);
    const dxPuerta=-b.w*.22,dxVentana=b.w*.24;
    // Puerta y ventana en la fachada
    await poner70('puerta-tablon',b.x+dxPuerta,paredZ,ry,1,{pared:true,y:gy+1.14});
    await poner70('ventana-rejas',b.x+dxVentana,paredZ,ry,1,{pared:true,y:gy+1.72});
    if(b.w>=9)await poner70('ventana-rejas',b.x-b.w*.02,paredZ,ry,.92,{pared:true,y:gy+1.72});
    // Porche de teja frente a la puerta (en acera/tierra, no en calzada)
    const porcheZ=b.y+f*(b.d/2+.98);
    if(b.w>=6.4)await poner70('porche-teja',b.x+dxPuerta,porcheZ,ry,
     Math.min(1,b.w/7.2),{r:.35});
    // Cerca de patio en la línea del frente, con portón libre al centro
    const cercaZ=b.y+f*(b.d/2+3.5);
    if(b.w>=8.4){
     await poner70('cerca-patio',b.x-2.25,cercaZ,ry,1,{r:.3});
     await poner70('cerca-patio',b.x+2.25,cercaZ,ry,1,{r:.3});
    }
    // Vegetación a los lados y atrás, en tierra, sin tapar la fachada
    const lado=rnd()<.5?-1:1;
    await poner70('arbol-patio70',b.x+lado*(b.w/2+2.3),b.y-f*b.d*.16,
     rnd()*6.28,.9+rnd()*.3,{r:.8,veg:true});
    await poner70('arbusto-flores70',b.x-lado*(b.w/2+1.25),b.y+f*(b.d/2-.7),
     rnd()*6.28,.85+rnd()*.3,{r:.55,veg:true});
    if(rnd()<.6)await poner70('enredadera70',b.x-lado*(b.w/2+.09),b.y,
     lado>0?-Math.PI/2:Math.PI/2,1,{pared:true,y:gy+1.3,veg:true});
    if(rnd()<.45)await poner70('hamaca-patio',b.x-lado*b.w*.18,
     b.y-f*(b.d/2+2.7),rnd()*.8-.4,1,{r:.7});
    st.casas++;
   }
   // Negocios66: arbusto con flores y enredadera a los lados
   const lista=(stage42.negocios66&&stage42.negocios66.lista)||[];
   for(const neg of lista){
    if(!Number.isFinite(neg.x)||!Number.isFinite(neg.z))continue;
    await poner70('arbusto-flores70',neg.x+6.1,neg.z+3.4,rnd()*6.28,.95,{r:.55,veg:true});
    await poner70('arbusto-flores70',neg.x-6.1,neg.z+3.4,rnd()*6.28,.95,{r:.55,veg:true});
   }
   st.modelos=Object.values(contenedores).filter(Boolean).length;
   // Etapa 75: fusionar los props sueltos por celda/material (menos
   // llamadas de dibujo, misma apariencia); el culling pasa a district31.
   try{st.fusion75=fusionarInstancias75(colocados,74,'Casas70 fusion75');colocados.length=0;}
   catch(e){st.fusionErr75=String(e&&e.stack||e);console.error('C70F75',e);}
  }catch(e){st.err=String(e&&e.stack||e);console.error('C70',e);}
 })();
}
