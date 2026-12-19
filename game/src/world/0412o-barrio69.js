// Etapa 69: barrio rústico nuevo al sur de Sandino (tierra vacía junto a
// los barrios), modelado en Blender (scripts/blender_barrio69.py): casas
// rústicas, pozo, tendedero, cercas, bancas, maceteras y vegetación
// detallada (guanacaste, guineo, arbustos) en tierra/orillas, sin tapar
// fachadas ni invadir calles. Solo aquí se toca el nivel de tierra:
// bajadas y subidas suaves transitables vía altura analítica h69 que
// envuelve groundAt/inWorld (precedente playa53). Nombres propios.
function installBarrio69(){
 if(stage42.barrio69)return;
 const st=stage42.barrio69={casas:0,props:0,vegetacion:0,enCalle:0,modelos:0,fallback:0,err:null};
 const R={x0:-398,x1:-272,z0:112,z1:188};
 const enRect=(x,z)=>x>=R.x0&&x<=R.x1&&z>=R.z0&&z<=R.z1;
 const enEntrada=(x,z)=>z>=100&&z<R.z0&&((x>=-404&&x<=-393)||(x>=-286&&x<=-274));
 const ss=t=>{t=clamp(t,0,1);return t*t*(3-2*t);};
 // Altura: sube hacia el sur (+2.6 m), quebrada suave que baja cerca de
 // z=146 en el este, ondulación leve. Pendientes de calle <= ~8%.
 const h69=(x,z)=>{
  let h=2.6*ss((z-112)/58);
  h+=.35*Math.sin(x*.021+1.7)*ss((z-118)/40);
  const q=Math.exp(-Math.pow((z-146-(x+335)*.06)/10,2));
  h-=1.1*q*ss((x+380)/70);
  h+=.18*Math.sin(x*.11)*Math.sin(z*.09)*ss((z-116)/30);
  if(z<118)h*=ss((z-108)/10); // empalme plano con la calle z=103
  return h;
 };
 st.h69=h69;st.rect=R;
 const baseGround=groundAt,baseWorld=inWorld;
 groundAt=function(x,z){return enRect(x,z)||enEntrada(x,z)?h69(x,Math.max(z,108))+.003:baseGround(x,z);};
 inWorld=function(x,z){return baseWorld(x,z)||enRect(x,z)||enEntrada(x,z);};
 // Calles de tierra del barrio (ejes para ubicar todo fuera de ellas)
 const calles=[
  {w:5.2,pts:[[-402,104],[-399,116],[-398,128],[-396,146],[-397,166],[-396,184]]},
  {w:5.2,pts:[[-281,104],[-280,116],[-279,128],[-280,148],[-279,168],[-280,184]]},
  {w:5.4,pts:[[-398,128],[-370,126.5],[-340,128.5],[-310,127],[-279,128]]},
  {w:4.8,pts:[[-396,158],[-368,160],[-338,157],[-308,159.5],[-280,158]]},
  {w:4.6,pts:[[-338,128],[-336,143],[-339,158],[-337,174],[-338,186]]}];
 const distCalle=(x,z)=>{let best=1e9;for(const c of calles)for(let i=0;i<c.pts.length-1;i++){
  const[a,b]=[c.pts[i],c.pts[i+1]],dx=b[0]-a[0],dz=b[1]-a[1],l2=dx*dx+dz*dz;
  const t=clamp(((x-a[0])*dx+(z-a[1])*dz)/l2,0,1);
  best=Math.min(best,Math.hypot(x-(a[0]+dx*t),z-(a[1]+dz*t))-c.w/2);}return best;};
 st.distCalle=distCalle;
 // ---- Materiales ----
 const tierra=pbr('Tierra barrio69','#9a7a52',1);surface42(tierra,'brown_mud_dry',3.2,'#cbb28a');
 const calleM=pbr('Calle tierra69','#b08d5f',1);surface42(calleM,'brown_mud_dry',2.4,'#e2cda6');
 const pasto=pbr('Pasto barrio69','#6d8f43',.98);surface42(pasto,'aerial_grass_rock',2.6,'#b9cf9a');
 const piedra=pbr('Piedra69','#8d8578',.97),madera=pbr('Madera69','#7a5230',.92),
  zinc=pbr('Zinc69','#b9c0c2',.55,.45),adobe=pbr('Adobe69','#c8a878',.95);
 let seed=6907;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
 // ---- Terreno con desniveles (malla desplazada con la misma h69) ----
 const terreno=makeDetailGroup('Terreno barrio69',({add})=>{
  const paso=3.5,pos=[],idx=[],uv=[];
  const xs=[];for(let x=R.x0-6;x<=R.x1+6;x+=paso)xs.push(x);
  const zs=[];for(let z=100;z<=R.z1+8;z+=paso)zs.push(z);
  for(const z of zs)for(const x of xs){
   const dentro=enRect(x,z)||enEntrada(x,z);
   let y=dentro?h69(x,Math.max(z,108)):-.55; // faldón perimetral
   if(z<112&&!enEntrada(x,z))y=-.06; // no tapar la calle z=103
   pos.push(x,y,z);uv.push(x/6,z/6);}
  const nx=xs.length;
  for(let j=0;j<zs.length-1;j++)for(let i=0;i<nx-1;i++){
   const a=j*nx+i;idx.push(a,a+nx,a+1,a+1,a+nx,a+nx+1);}
  const nm=[];B.VertexData.ComputeNormals(pos,idx,nm);
  if(nm[1]<0){for(let i=0;i<idx.length;i+=3){const t=idx[i+1];idx[i+1]=idx[i+2];idx[i+2]=t;}
   B.VertexData.ComputeNormals(pos,idx,nm);}
  const m=new B.Mesh('Tierra de barrio69',scene),vd=new B.VertexData();
  vd.positions=pos;vd.indices=idx;vd.normals=nm;vd.uvs=uv;vd.applyToMesh(m);
  add(m,tierra);
  // Manchas de pasto en solares (discos pegados al desnivel)
  for(let i=0;i<46;i++){
   const x=R.x0+6+rnd()*(R.x1-R.x0-12),z=118+rnd()*64;
   if(distCalle(x,z)<3.4)continue;
   const d=B.MeshBuilder.CreateDisc('Mancha pasto69',{radius:2.2+rnd()*3.4,tessellation:12,sideOrientation:2},scene);
   d.rotation.x=Math.PI/2;d.position.set(x,h69(x,z)+.04,z);d.scaling.set(1,.65+rnd()*.5,1);
   add(d,pasto);}
 });
 registerDetail31(terreno,-335,150,155);
 // ---- Calles cinta siguiendo el desnivel ----
 const ribbon69=(pts,w)=>{
  const P=[];for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1],
   n=Math.max(2,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/2.5));
   for(let q=0;q<n;q++)P.push([a[0]+(b[0]-a[0])*q/n,a[1]+(b[1]-a[1])*q/n]);}
  P.push(pts[pts.length-1]);
  const pos=[],uv=[],idx=[];let len=0;
  for(let i=0;i<P.length;i++){
   const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)];
   let tx=b[0]-a[0],tz=b[1]-a[1];const l=Math.hypot(tx,tz)||1;tx/=l;tz/=l;
   if(i)len+=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);
   for(const sd of[-1,1]){const x=P[i][0]-tz*sd*w/2,z=P[i][1]+tx*sd*w/2;
    pos.push(x,groundAt(x,z)+.055,z);uv.push(sd<0?0:1,len/6);}}
  for(let i=0;i<P.length-1;i++){const q=i*2;idx.push(q,q+1,q+2,q+1,q+3,q+2);}
  const nm=[];B.VertexData.ComputeNormals(pos,idx,nm);
  if(nm[1]<0){for(let i=0;i<idx.length;i+=3){const t=idx[i+1];idx[i+1]=idx[i+2];idx[i+2]=t;}
   B.VertexData.ComputeNormals(pos,idx,nm);}
  const m=new B.Mesh('Calle de tierra69',scene),vd=new B.VertexData();
  vd.positions=pos;vd.indices=idx;vd.normals=nm;vd.uvs=uv;vd.applyToMesh(m);return m;};
 const callesRoot=makeDetailGroup('Calles barrio69',({box,add})=>{
  for(const c of calles)add(ribbon69(c.pts,c.w),calleM);
  // Piedras y montones en orillas, nunca en la calle
  for(let i=0;i<60;i++){
   const x=R.x0+4+rnd()*(R.x1-R.x0-8),z=114+rnd()*70,d=distCalle(x,z);
   if(d<.4||d>2.6)continue;
   box('Piedra orilla69',x,h69(x,z)+.12,z,.3+rnd()*.45,.24,.3+rnd()*.35,piedra).rotation.y=rnd()*3;}
 });
 registerDetail31(callesRoot,-335,150,155);
 // ---- Solares: casas rústicas frente a calle, patio atrás ----
 const solares=[];
 const filas=[
  {z:119.5,ry:0,xs:[-388,-374,-360,-352,-322,-308,-294]},        // frente norte calle128
  {z:136.5,ry:Math.PI,xs:[-388,-374,-360,-352,-322,-308,-294]},  // frente sur calle128
  {z:149.5,ry:0,xs:[-386,-372,-358,-350,-320,-306,-292]},        // frente norte calle158
  {z:166.5,ry:Math.PI,xs:[-386,-372,-358,-350,-320,-306,-292]},  // frente sur calle158
  {z:178,ry:0,xs:[-380,-364,-352,-320,-306,-292]}];
 for(const f of filas)for(const x of f.xs){
  if(Math.abs(x+338)<11)continue; // calle vertical central libre
  solares.push({x:x+(rnd()-.5)*1.6,z:f.z+(rnd()-.5)*1.2,ry:f.ry+(rnd()-.5)*.07,s:.92+rnd()*.18});}
 // ---- Carga de modelos Blender (instancias compartidas) ----
 const base69=()=>location.pathname.replace(/[^/]*$/,'')+'assets/barrio69/';
 const contenedores={};
 async function modelo69(nombre){
  if(!contenedores[nombre])contenedores[nombre]=(async()=>{
   const r=await fetch(base69()+nombre+'-opt.glb');if(!r.ok)throw Error(nombre+' '+r.status);
   const data=new Uint8Array(await r.arrayBuffer());
   return B.SceneLoader.LoadAssetContainerAsync('',data,scene,null,'.glb');
  })().catch(e=>{contenedores[nombre]=null;console.warn('Barrio69 sin modelo',nombre,e);return null;});
  return contenedores[nombre];
 }
 const raiz69=new B.TransformNode('Barrio69 modelos',scene);
 const raices69=[]; // etapa75: para fusionar instancias sueltas por celda
 async function poner69(nombre,x,z,ry=0,s=1,boxW=0,boxD=0){
  if(distCalle(x,z)<.25){st.enCalle++;return null;} // nada dentro de la calle
  const cont=await modelo69(nombre);
  const y=enRect(x,z)||enEntrada(x,z)?h69(x,Math.max(z,108)):groundAt(x,z);
  if(!cont){st.fallback++;return null;}
  const inst=cont.instantiateModelsToScene(n=>n+'69',false);
  const root=new B.TransformNode('Prop69 '+nombre,scene);
  root.parent=raiz69;root.position.set(x,y,z);root.rotation.y=ry;root.scaling.setAll(s);
  for(const nodo of inst.rootNodes)nodo.parent=root;
  for(const m of root.getChildMeshes()){m.isPickable=false;m.receiveShadows=true;m.freezeWorldMatrix();}
  if(boxW)addWorldBox(x,z,boxW,boxD||boxW);
  raices69.push({root,x,z});
  st.props++;return root;
 }
 // Respaldo procedural si un GLB no descarga: casa sencilla detallada
 function casaRespaldo(x,z,ry,s){
  const y=h69(x,z),g=makeDetailGroup('Casa rústica69 respaldo',({box})=>{
   const cy=Math.cos(ry),sy=Math.sin(ry);
   const bx=(lx,ly,lz,w,h,d,m,tilt=0)=>{const b=box('Casa69',x+(lx*cy+lz*sy)*s,y+ly*s,z+(-lx*sy+lz*cy)*s,w*s,h*s,d*s,m);
    b.rotation.y=ry;b.rotation.x=tilt;return b;};
   bx(0,1.35,-2.4,6.4,2.7,.18,adobe);bx(-3.2,1.35,0,.18,2.7,4.8,adobe);bx(3.2,1.35,0,.18,2.7,4.8,adobe);
   bx(-2,1.35,2.4,2.4,2.7,.18,adobe);bx(2.2,1.35,2.4,2,2.7,.18,adobe);bx(.1,2.45,2.4,1.4,.5,.18,adobe);
   bx(.1,1.05,2.42,.95,2.1,.07,madera);bx(-2,1.6,2.5,1.1,.9,.05,zinc);
   bx(0,3.05,-1.25,7.2,.09,3.1,zinc,.32);bx(0,3.05,1.25,7.2,.09,3.1,zinc,-.32);
   bx(0,.12,3.1,6.4,.24,1.4,piedra);
   for(const px of[-2.8,2.8])bx(px,1.1,3.6,.12,2.2,.12,madera);
   bx(0,2.3,3.2,6.6,.07,1.5,zinc,-.18);
  });
  registerDetail31(g,x,z,140);addWorldBox(x,z,6.8*s,6.2*s);st.fallback++;
 }
 (async()=>{
  try{
   // Casas etapa72: 4 arquitecturas de pueblo con curvas, rotando
   const variantes72=['casa-adobe-arco','casa-tablon-zinc','casa-taquezal','casa-bloque-color'];
   let idx72=0;
   for(const sol of solares){
    const variante72=variantes72[idx72++%variantes72.length];
    let root=await poner69(variante72,sol.x,sol.z,sol.ry,sol.s,7.3*sol.s,6.7*sol.s);
    if(!root)root=await poner69('casa-rustica',sol.x,sol.z,sol.ry,sol.s,7.3*sol.s,6.7*sol.s);
    st.variantes72=(st.variantes72||0)+(root?1:0);
    if(!root)casaRespaldo(sol.x,sol.z,sol.ry,sol.s);
    st.casas++;
    data.buildings.push({x:sol.x,y:sol.z,w:7.3*sol.s,d:6.7*sol.s,h:4.3,type:'Casa rústica69'});
    // Patio: tendedero y vegetación atrás/lados, sin tapar la fachada
    const atras=sol.ry===0?-1:1;
    if(rnd()<.75)await poner69('tendedero',sol.x+(rnd()<.5?-4.6:4.6),sol.z+atras*4.6,rnd()*.6-.3,.95);
    if(rnd()<.8){await poner69(rnd()<.5?'mata-guineo':'arbusto',
     sol.x+(rnd()<.5?-5.4:5.4),sol.z+atras*(3.4+rnd()*2),rnd()*6.28,.9+rnd()*.35,.4);st.vegetacion++;}
    if(rnd()<.55)await poner69('planta-patio',sol.x+(rnd()<.5?-3.9:3.9),sol.z-atras*3.9,rnd()*6.28,.9);
   }
   // Cercas de madera en frentes de solar (segmentos de 4 m, con portón)
   for(const sol of solares){
    if(rnd()<.35)continue;
    const frente=sol.ry===0?1:-1,zf=sol.z+frente*4.4;
    for(const dx of[-4.4,4.4])await poner69('cerca-madera',sol.x+dx,zf,0,1);
   }
   // Plaza del pozo junto a la calle central
   await poner69('pozo',-327,143,.4,1,2,2);
   await poner69('banca',-330.5,140.5,2.6,1,.9,.6);
   await poner69('banca',-323.5,140.5,-2.6,1,.9,.6);
   await poner69('macetera-grande',-331,146,0,1,.8);
   await poner69('macetera-grande',-323,146,1.2,1,.8);
   // Vegetación de orillas y fondo: guanacastes y guineos en tierra,
   // lejos de fachadas y fuera de calles (distCalle lo verifica)
   const veg=[['arbol-guanacaste',-392,174],['arbol-guanacaste',-284,120],
    ['arbol-guanacaste',-352,182],['arbol-guanacaste',-310,140],
    ['mata-guineo',-390,140],['mata-guineo',-286,172],['mata-guineo',-366,116],
    ['arbusto',-344,120],['arbusto',-300,150],['arbusto',-384,152],
    ['arbusto',-318,182],['arbusto',-276,138],['planta-patio',-346,134],
    ['planta-patio',-330,164],['macetera-grande',-342,122]];
   for(const[n,x,z]of veg){await poner69(n,x,z,rnd()*6.28,.95+rnd()*.3,.45);st.vegetacion++;}
   // Afinado negocios/casas existentes: maceteras y plantas en acera/tierra
   // junto a los negocios66, verificando que no queden en calzada.
   const lista=(stage42.negocios66&&stage42.negocios66.lista)||[];
   for(const neg of lista){
    for(const[dx,dz]of[[5.6,4.8],[-5.6,4.8],[5.6,-4.8],[-5.6,-4.8]]){
     const x=neg.x+dx,z=neg.z+dz;
     if(Math.abs(x)<222&&[-185,-111,-37,37,111,185].some(a=>Math.abs(x-a)<7.4||Math.abs(z-a)<7.4))continue;
     if(blocked(x,z,.8,null,true))continue;
     await poner69(rnd()<.5?'macetera-grande':'planta-patio',x,z,rnd()*6.28,.92,.7);
     break;
    }
   }
   // Casas de Sandino (filas z=56/88): plantas en el frente de tierra
   for(let x=-378;x<=-302;x+=12){
    if(!blocked(x,50.6,.8,null,true))await poner69('planta-patio',x,50.6,rnd()*6.28,.9,.6);
    if(!blocked(x+5,93.4,.8,null,true))await poner69('arbusto',x+5,93.4,rnd()*6.28,.85,.6);
   }
   st.modelos=Object.values(contenedores).filter(Boolean).length;
   try{st.fusion75=fusionarInstancias75(raices69,74,'Barrio69 fusion75');raices69.length=0;}
   catch(e){st.fusionErr75=String(e&&e.stack||e);console.error('B69F75',e);}
  }catch(e){st.err=String(e&&e.stack||e);console.error('B69',e);}
 })();
 // Pulpería del barrio (nombre propio) + rótulo de entrada + mapa
 const pulperia=makeDetailGroup('Pulpería La Quebrada69',({box,cylinder})=>{
  const x=-345.5,z=120.5,y=h69(x,z);
  box('Local pulpería69',x,y+1.5,z,7,3,5.4,adobe);
  box('Techo pulpería69',x,y+3.25,z,7.8,.12,6.2,zinc).rotation.x=.1;
  box('Mostrador69',x,y+.95,z+3.1,4.6,.14,.8,madera);
  for(const px of[-3,3])cylinder('Poste ramada69',x+px,y+1.25,z+3.9,.07,2.5,madera);
  box('Ramada69',x,y+2.6,z+3.4,7,.07,2,zinc).rotation.x=-.14;
  for(let i=0;i<6;i++)box('Cajón69',x-2.2+i*.9,y+.45,z+2.9,.7,.9,.6,madera);
 });
 registerDetail31(pulperia,-345.5,120.5,140);
 addWorldBox(-345.5,120.5,7,5.4);
 citySign('Pulpería La Quebrada',pulperia,V(-345.5,h69(-345.5,120.5)+2.75,123.25),5.2);
 city.shops.push({name:'Pulpería La Quebrada',type:'food',x:-345.5,z:124.6,goods:cityGoods.food,barrio69:true});
 cityActor('vendor',-343.8,124.2,269);
 const entrada=makeDetailGroup('Entrada barrio69',({box,cylinder})=>{
  for(const px of[-402.5,-393.5])cylinder('Poste entrada69',px,h69(px,114)+1.7,114,.09,3.4,madera);
  box('Travesaño entrada69',-398,h69(-398,114)+3.3,114,9.6,.16,.16,madera);
 });
 registerDetail31(entrada,-398,114,140);
 citySign('Barrio La Quebrada',entrada,V(-398,h69(-398,114)+2.75,114.1),6.4);
 data.places.push(['Barrio La Quebrada',-338,148]);
 // Cierre perimetral sur/este con cerca y monte (sin pared invisible sola)
 // Cierre SOLO donde hay cerca visible y con huecos en cada calle:
 // nada de paredes invisibles tapando salidas (etapa72).
 const cierre=makeDetailGroup('Cierre barrio69',({box,cylinder})=>{
  for(let x=-396;x<=-276;x+=4){
   if(Math.abs(x+338)<5)continue; // salida calle central sur libre
   box('Cerca perimetral69',x,h69(x,186)+.65,186,4,1.3,.14,madera);}
  for(let z=118;z<=186;z+=4){
   if(Math.abs(z-128)<5||Math.abs(z-158)<5)continue; // salidas este libres
   box('Cerca perimetral69',-273.5,h69(-273.5,z)+.65,z,.14,1.3,4,madera);}
  for(let x=-396;x<=-276;x+=12){if(Math.abs(x+338)<5)continue;
   cylinder('Poste cierre69',x,h69(x,186)+.8,186,.09,1.6,madera);}
 });
 registerDetail31(cierre,-335,186,150);
 // Colisión pegada a la cerca visible, en segmentos con los mismos huecos.
 for(const[a,b]of[[-398,-343],[-333,-274]])addWorldBox((a+b)/2,186,b-a,.4);
 for(const[a,b]of[[114,123],[133,153],[163,188]])addWorldBox(-273.5,(a+b)/2,.4,b-a);
 st.salidasLibres72=true;
 st.nombre='Barrio La Quebrada';
}
