// Etapa 66: negocios nuevos de barrio estilo Managua (pulpería, fritanga,
// ferretería, farmacia, panadería, barbería, taller, refresquería,
// carnicería, lavandería, papelería, comedor), colores vivos por rubro y
// limpieza de calzada. Nombres ficticios propios, sin marcas ni logos.
// Cada local se verifica contra las colisiones existentes (data.boxes):
// si el candidato choca con un edificio, se busca otro. El frente y todo
// lo de la acera (toldo, caballete, maceteras, mesas) quedan a >=8.2 m
// del eje de la avenida: nada en la calzada. Ver docs/IDENTIDAD_MANAGUA.md.
function installNegocios66(){
 if(stage42.negocios66)return;
 const st=stage42.negocios66={creados:0,lista:[],saltados:0,enCalzada:0,auditMovidos:null,err:null};
 const avenues=[-185,-111,-37,37,111,185];
 // ---- Definiciones: nombre propio, rubro, colores de fachada/acento ----
 const defs=[
  {name:'PULPERÍA LA CEIBA',sub:'abarrotes · frescos',kind:'pulperia',zone:'centro',facade:'#1d6fb8',accent:'#f4f1e6',awning:'#d63a2f',type:'food'},
  {name:'FRITANGA EL FOGÓN',sub:'carne asada · maduro',kind:'fritanga',zone:'centro',facade:'#f2b705',accent:'#c1272d',awning:'#c1272d',type:'food'},
  {name:'FERRETERÍA EL MARTILLO',sub:'herramientas · pintura',kind:'ferreteria',zone:'centro',facade:'#f7c117',accent:'#263238',awning:'#263238',type:'tools'},
  {name:'FARMACIA LA SALUD',sub:'medicina · sueros',kind:'farmacia',zone:'centro',facade:'#f4f7f2',accent:'#1e8a4c',awning:'#1e8a4c',type:'pharmacy'},
  {name:'PANADERÍA EL TRIGO',sub:'pan dulce · café',kind:'panaderia',zone:'centro',facade:'#f3e2c2',accent:'#d97b29',awning:'#d97b29',type:'food'},
  {name:'BARBERÍA CORTE FINO',sub:'cortes · barba',kind:'barberia',zone:'centro',facade:'#12808a',accent:'#e8e3d5',awning:'#c1272d',type:'clothes'},
  {name:'TALLER DE MOTOS EL RAYO',sub:'reparación · repuestos',kind:'taller',zone:'centro',facade:'#8d99a6',accent:'#c1272d',awning:'#37474f',type:'tools'},
  {name:'REFRESQUERÍA LA FRUTA',sub:'batidos · jugos',kind:'refresqueria',zone:'centro',facade:'#7ac74f',accent:'#e84393',awning:'#e84393',type:'food'},
  {name:'CARNICERÍA BUEN CORTE',sub:'res · cerdo · pollo',kind:'carniceria',zone:'centro',facade:'#f6f0e8',accent:'#b02a30',awning:'#b02a30',type:'food'},
  {name:'COMEDOR SABOR NICA',sub:'almuerzos · sopas',kind:'comedor',zone:'centro',facade:'#e67e22',accent:'#1e7a3c',awning:'#1e7a3c',type:'food'},
  {name:'PULPERÍA EL BARRIO',sub:'abarrotes · recargas',kind:'pulperia',zone:'sandino',facade:'#c1272d',accent:'#f4f1e6',awning:'#1d6fb8',type:'food'},
  {name:'FRITANGA DOÑA CARMEN',sub:'queso frito · tajadas',kind:'fritanga',zone:'sandino',facade:'#e8433a',accent:'#f7c117',awning:'#f7c117',type:'food'},
  {name:'LAVANDERÍA BURBUJAS',sub:'lavado · planchado',kind:'lavanderia',zone:'centro',facade:'#a8d8ea',accent:'#1565c0',awning:'#1565c0',type:'clothes'},
  {name:'PAPELERÍA EL LÁPIZ',sub:'útiles · copias',kind:'papeleria',zone:'centro',facade:'#7e57c2',accent:'#f7c117',awning:'#f7c117',type:'tools'}
 ];
 // ---- Candidatos: frente a avenida, centro a 11.7 m del eje (frente a
 // 9.1 m, acera hasta 8.2 m). Sandino: centro a 9.2 m del eje de tierra.
 const candidates=[];
 const zSeq=[58,69,80,91,102,47,-58,-69,-80,-91,-102,124,135,-124,25,-25,146,-146,157,-157];
 for(const ax of[-37,37,-111,111,-185,185])for(const side of[1,-1])for(const z of zSeq)
  candidates.push({zone:'centro',cx:ax+side*11.7,cz:z,ry:side>0?-Math.PI/2:Math.PI/2,axis:ax,off:11.7});
 for(const az of[37,-37,111,-111])for(const side of[1,-1])for(const x of zSeq)
  candidates.push({zone:'centro',cx:x,cz:az+side*11.7,ry:side>0?Math.PI:0,axis:az,off:11.7});
 const sandino=[];
 for(const rz of[64,81,37,102])for(const side of[1,-1])
  for(let x=-268;x>=-398;x-=11)sandino.push({zone:'sandino',cx:x,cz:rz+side*9.2,ry:side>0?Math.PI:0,axis:rz,off:9.2});
 // ---- Verificación contra colisiones existentes y locales ya puestos ----
 const placed=[];
 const footprint=c=>{ // huella del local (9.2 de frente x 6.4 de fondo)
  const alongX=Math.abs(Math.sin(c.ry))<.5; // frente hacia ±z
  const bcx=c.cx-Math.sin(c.ry)*.4,bcz=c.cz-Math.cos(c.ry)*.4;
  const hw=alongX?4.6:3.2,hd=alongX?3.2:4.6;
  return[bcx-hw,bcz-hd,bcx+hw,bcz+hd,bcx,bcz,hw*2,hd*2];};
 const clash=(f,pad)=>data.boxes.some(b=>f[0]-pad<b[2]&&f[2]+pad>b[0]&&f[1]-pad<b[3]&&f[3]+pad>b[1])
  ||placed.some(p=>{const g=p.f;return f[0]-pad<g[2]&&f[2]+pad>g[0]&&f[1]-pad<g[3]&&f[3]+pad>g[1];});
 const nearShop=(cx,cz)=>city.shops.some(s=>Math.hypot(s.x-cx,s.z-cz)<7);
 for(const def of defs){
  const list=def.zone==='sandino'?sandino:candidates;
  let spot=null;
  for(const c of list){
   if(c.used)continue;
   if(def.zone==='centro'&&avenues.some(a=>Math.abs(c.cx-a)<15&&Math.abs(c.cz-a)<15))continue; // no en cruces
   const f=footprint(c);
   if(clash(f,.7)||nearShop(c.cx,c.cz)){st.saltados++;continue;}
   const g0=groundAt(c.cx,c.cz);
   if([[-4,-3],[4,-3],[-4,3],[4,3]].some(([dx,dz])=>Math.abs(groundAt(c.cx+dx,c.cz+dz)-g0)>.4))continue;
   spot={...c,f,g:g0};c.used=true;break;
  }
  if(!spot){st.lista.push({name:def.name,sinSitio:true});continue;}
  placed.push({def,...spot});
 }
 // ---- Materiales compartidos (sin luces nuevas) ----
 const M={
  concrete:pbr('Acera negocio66','#cfc8b8',.95),zinc:pbr('Zinc negocio66','#b9c0c2',.55,.45),
  wood:pbr('Madera negocio66','#7a5230',.9),dark:pbr('Metal oscuro66','#333a40',.6,.4),
  steel:pbr('Acero negocio66','#9aa4ab',.4,.6),white:pbr('Blanco negocio66','#f5f2ea',.8),
  black:pbr('Negro negocio66','#232323',.7),soil:pbr('Tierra maceta66','#5d4630',1),
  leaf:pbr('Hoja maceta66','#3e7d32',.95),leaf2:pbr('Hoja clara66','#5da24a',.95),
  bread:pbr('Pan66','#d9a45b',.85),meat:pbr('Carne66','#a83a44',.7),
  rubber:pbr('Llanta66','#26262a',.95)
 };
 M.glass=pbr('Vidrio negocio66','#bfe3ea',.08,.15);M.glass.alpha=.38;
 const prodCols=['#d63a2f','#f2b705','#1d6fb8','#1e8a4c','#e84393','#e67e22','#7e57c2','#17a2b8']
  .map((c,i)=>pbr('Producto66 '+i,c,.65));
 const crossMat=pbr('Cruz farmacia66','#1e8a4c',.5);
 crossMat.emissiveColor=B.Color3.FromHexString('#1e8a4c').scale(.55);
 // ---- Atlas único de rótulos: una fila por negocio ----
 const atlas=new B.DynamicTexture('Rótulos negocios66',{width:1024,height:1024},scene,false);
 const ctx=atlas.getContext();
 placed.forEach((p,i)=>{
  const y=i*64,d=p.def;
  ctx.fillStyle=d.accent;ctx.fillRect(0,y,1024,64);
  ctx.fillStyle=d.facade;ctx.fillRect(0,y+52,1024,12);
  ctx.fillStyle='#ffffff';ctx.textAlign='center';ctx.textBaseline='middle';
  let size=40;ctx.font='bold '+size+'px Arial';
  const label=d.name+'  ·  '+d.sub;
  while(ctx.measureText(label).width>980&&size>20){size-=2;ctx.font='bold '+size+'px Arial';}
  ctx.shadowColor='rgba(0,0,0,.45)';ctx.shadowOffsetY=2;
  ctx.fillText(label,512,y+27);
  ctx.shadowOffsetY=0;
 });
 atlas.update(false);
 const signMat=new B.StandardMaterial('Rótulos66',scene);
 signMat.diffuseTexture=atlas;signMat.backFaceCulling=true;
 signMat.specularColor=new B.Color3(.05,.05,.05);
 signMat.emissiveColor=new B.Color3(.22,.22,.22);
 const signPlane=(add,row,u,y,v,w,h,ry,P,tilt=0)=>{
  const m=B.MeshBuilder.CreatePlane('Rótulo66 '+row,{width:w,height:h},scene);
  const uv=m.getVerticesData(B.VertexBuffer.UVKind);
  for(let i=0;i<uv.length;i+=2){uv[i]=1-uv[i];uv[i+1]=(15-row)/16+uv[i+1]/16;}
  m.setVerticesData(B.VertexBuffer.UVKind,uv);
  const p=P(u,y,v);m.position.set(p[0],p[1],p[2]);
  m.rotationQuaternion=B.Quaternion.RotationYawPitchRoll(ry,tilt,0);
  add(m,signMat);return m;};
 // ---- Constructor de un local en coordenadas locales (u frente, v fondo;
 // frente en v=2.6, acera hasta v=3.5, fondo v=-3.4) ----
 function buildShop(p,H){
  const{box,cylinder,tube,add}=H,d=p.def,ry=p.ry;
  const sy=Math.sin(ry),cy=Math.cos(ry);
  const P=(u,y,v)=>[p.cx+u*cy+v*sy,p.g+y,p.cz-u*sy+v*cy];
  const facade=pbr('Fachada66 '+d.name,d.facade,.88);
  const accent=pbr('Acento66 '+d.name,d.accent,.8);
  const awn=pbr('Toldo66 '+d.name,d.awning,.9);
  const q=(tilt=0,roll=0)=>B.Quaternion.RotationYawPitchRoll(ry,tilt,roll);
  const bx=(name,u,y,v,w,h,dep,mat,tilt=0)=>{const m=box(name,...P(u,y,v),w,h,dep,mat);
   m.rotationQuaternion=q(tilt);return m;};
  const cyL=(name,u,y,v,r,h,mat,roll=0)=>{const m=cylinder(name,...P(u,y,v),r,h,mat);
   m.rotationQuaternion=q(0,roll);return m;};
  const tubeL=(name,pts,r,mat)=>tube(name,pts.map(([u,y,v])=>{const a=P(u,y,v);return V(a[0],a[1],a[2]);}),r,mat);
  // losa y acera propia
  bx('Losa negocio66',0,.07,-.25,9.6,.14,7.4,M.concrete);
  bx('Bordillo negocio66',0,.1,3.42,9.6,.2,.18,accent);
  // paredes: fondo, lados, frente con vitrina y puerta
  bx('Pared fondo66',0,1.7,-3.4,9.2,3.4,.22,facade);
  bx('Pared lado66',-4.55,1.7,-.4,.22,3.4,6.2,facade);
  bx('Pared lado66',4.55,1.7,-.4,.22,3.4,6.2,facade);
  bx('Frente izquierdo66',-4.05,1.7,2.6,1.1,3.4,.22,facade);
  bx('Frente derecho66',4.05,1.7,2.6,1.1,3.4,.22,facade);
  bx('Dintel66',0,3.05,2.6,7.2,.7,.22,facade);
  bx('Zócalo66',0,.32,2.62,9.2,.64,.26,accent);
  // parapeto con cornisa y banda de rótulo
  bx('Parapeto66',0,3.78,2.55,9.4,.78,.3,facade);
  bx('Cornisa66',0,4.22,2.55,9.7,.14,.48,accent);
  bx('Banda rótulo66',0,3.78,2.74,9.0,.66,.1,accent);
  signPlane(add,p.row,0,3.78,2.81,8.9,.6,ry,P);
  // techo de zinc a dos aguas tras el parapeto, con cumbrera y canaleta
  bx('Techo zinc66',0,3.95,-1.15,9.5,.09,3.1,M.zinc,.34);
  bx('Techo zinc66',0,3.95,-2.75,9.5,.09,2.2,M.zinc,-.34);
  cyL('Cumbrera66',0,4.42,-1.95,.11,9.5,M.steel,Math.PI/2);
  cyL('Canaleta66',0,3.32,2.78,.07,9.2,M.steel,Math.PI/2);
  // vitrina con marcos y vidrio (la pulpería lleva ventana con rejas)
  const winU=d.kind==='pulperia'?-1.4:-1.55,winW=d.kind==='pulperia'?4.4:4.7;
  bx('Vidrio vitrina66',winU,1.72,2.58,winW,1.95,.06,M.glass);
  for(const du of[-winW/2,0,winW/2])bx('Marco vitrina66',winU+du,1.72,2.62,.09,2.0,.1,accent);
  bx('Marco vitrina66',winU,2.72,2.62,winW,.09,.1,accent);
  bx('Marco vitrina66',winU,.72,2.62,winW,.09,.1,accent);
  if(d.kind==='pulperia')for(let i=0;i<9;i++)
   cyL('Reja pulpería66',winU-winW/2+.3+i*(winW-.6)/8,1.72,2.72,.022,1.95,M.dark);
  // puerta con marco, manija y grada
  bx('Puerta66',2.85,1.32,2.58,1.15,2.55,.1,accent);
  bx('Vidrio puerta66',2.85,1.95,2.64,.8,.95,.05,M.glass);
  cyL('Manija66',2.42,1.25,2.72,.03,.34,M.steel);
  bx('Grada66',2.85,.1,2.95,1.5,.2,.6,M.concrete);
  // toldo inclinado a rayas sobre vitrina y puerta, con tirantes
  for(let i=0;i<8;i++)
   bx('Toldo a rayas66',-3.85+i*1.1,2.92,2.92,1.08,.06,1.15,i%2?M.white:awn,.42);
  for(const du of[-4.2,4.2])tubeL('Tirante toldo66',[[du,3.35,2.6],[du,2.72,3.5]],.025,M.dark);
  // interior: estantería al fondo con productos de colores y mostrador
  for(let s=0;s<3;s++){
   bx('Estante66',-1.2,.75+s*.72,-3.05,6.4,.07,.5,M.wood);
   for(let i=0;i<11;i++){
    const u=-4.1+i*.58,mat=prodCols[(i+s*3)%8];
    if((i+s)%3===0)cyL('Producto66',u,1.02+s*.72,-3.05,.11,.48,mat);
    else bx('Producto66',u,1.0+s*.72,-3.05,.34,.44,.34,mat);
   }
  }
  bx('Mostrador66',-.6,.55,1.55,5.6,1.1,.8,M.wood);
  bx('Tapa mostrador66',-.6,1.14,1.55,5.85,.09,.95,accent);
  for(let i=0;i<7;i++)cyL('Producto mostrador66',-3+i*.8,1.36,1.55,.09,.36,prodCols[(i*2+1)%8]);
  // acera: maceteras con planta, cajas y caballete fuera de la calzada
  for(const du of[-4.15,4.15]){
   bx('Macetera66',du,.3,3.15,.85,.6,.7,accent);
   bx('Tierra maceta66',du,.62,3.15,.75,.06,.6,M.soil);
   for(let i=0;i<3;i++){
    const cone=B.MeshBuilder.CreateCylinder('Planta maceta66',
     {height:.75,diameterTop:.08,diameterBottom:.5,tessellation:10},scene);
    const a=P(du+(i-1)*.22,1.0,3.15);cone.position.set(a[0],a[1],a[2]);
    cone.rotationQuaternion=q((i-1)*.16);add(cone,i%2?M.leaf2:M.leaf);
   }
  }
  bx('Caja acera66',-3.6,.32,2.95,.8,.64,.65,M.wood);
  bx('Caja acera66',-3.55,.92,2.95,.7,.55,.58,prodCols[1]);
  cyL('Barril66',3.95,.48,2.9,.3,.96,prodCols[2]);
  cyL('Aro barril66',3.95,.78,2.9,.315,.07,M.dark);
  // rótulo caballete en la acera (v=3.3 => 8.4 m del eje en el centro)
  const cabU=d.kind==='fritanga'||d.kind==='comedor'?-2.2:1.1;
  bx('Caballete66',cabU,.62,3.22,1.05,1.15,.06,accent,-.22);
  bx('Caballete66',cabU,.62,3.42,1.05,1.15,.06,accent,.22);
  signPlane(add,p.row,cabU,.68,3.47,1.0,.5,ry,P,.22);
  // ---- Detalle propio de cada rubro ----
  const kind=d.kind;
  if(kind==='pulperia'){
   for(let i=0;i<6;i++)cyL('Botella pulpería66',-3.4+i*.42,1.42,2.2,.09,.42,prodCols[i%8]);
   for(const du of[-2.6,-1.8]){const sack=B.MeshBuilder.CreateCylinder('Saco66',
    {height:.85,diameterTop:.42,diameterBottom:.62,tessellation:12},scene);
    const a=P(du,.55,2.95);sack.position.set(a[0],a[1],a[2]);add(sack,M.white);}
  }else if(kind==='fritanga'||kind==='comedor'){
   bx('Comal66',-3.3,1.0,2.95,1.5,.85,.8,M.black);
   bx('Plancha comal66',-3.3,1.47,2.95,1.6,.08,.9,M.dark);
   cyL('Olla66',-2.25,1.35,2.95,.34,.5,M.steel);
   cyL('Tapa olla66',-2.25,1.63,2.95,.36,.07,M.dark);
   for(let i=0;i<4;i++)tubeL('Pincho66',[[-3.75+i*.3,1.56,2.72],[-3.75+i*.3,1.56,3.18]],.02,M.steel);
   for(const[du,mat]of[[.2,prodCols[0]],[2.0,prodCols[3]]]){
    bx('Mesa plástica66',du,.74,2.98,1.05,.07,.85,M.white);
    bx('Mantel66',du,.8,2.98,1.12,.04,.92,mat);
    cyL('Pata mesa66',du,.37,2.98,.05,.74,M.dark);
    bx('Silla plástica66',du-.75,.46,2.98,.44,.06,.42,mat);
    bx('Silla plástica66',du+.75,.46,2.98,.44,.06,.42,mat);
   }
  }else if(kind==='ferreteria'){
   for(let i=0;i<3;i++){
    tubeL('Mango pala66',[[-3.9+i*.5,.15,3.05],[-3.75+i*.5,1.55,2.72]],.035,M.wood);
    bx('Pala66',-3.93+i*.5,.28,3.1,.3,.5,.06,M.steel);
   }
   for(let i=0;i<4;i++)tubeL('Tubo PVC66',[[-1.6+i*.24,.12,3.2],[-1.45+i*.24,2.2,2.75]],.07,M.white);
   for(let i=0;i<4;i++){cyL('Cubeta pintura66',.6+i*.55,.3,3.1,.24,.6,prodCols[i*2%8]);
    cyL('Tapa cubeta66',.6+i*.55,.62,3.1,.25,.05,M.white);}
   for(const du of[3.1,3.75])tubeL('Escalera66',[[du,.1,3.25],[du,2.6,2.7]],.04,M.steel);
   for(let i=0;i<5;i++)bx('Peldaño66',3.42,.45+i*.5,3.14-i*.09,.65,.05,.08,M.steel);
  }else if(kind==='farmacia'){
   bx('Cruz farmacia66',-3.9,4.75,2.55,.95,.3,.16,M.white);
   bx('Cruz farmacia66',-3.9,4.75,2.55,.3,.95,.16,M.white);
   bx('Cruz verde66',-3.9,4.75,2.66,.8,.2,.06,crossMat);
   bx('Cruz verde66',-3.9,4.75,2.66,.2,.8,.06,crossMat);
   cyL('Poste cruz66',-3.9,4.3,2.55,.05,.5,M.dark);
   for(let i=0;i<5;i++)bx('Caja medicina66',-3.2+i*.55,1.38,2.25,.4,.3,.3,i%2?M.white:prodCols[3]);
  }else if(kind==='panaderia'){
   for(let r=0;r<3;r++)for(let i=0;i<5;i++){
    const pan=B.MeshBuilder.CreateCapsule('Pan alargado66',{radius:.11,height:.42,capSubdivisions:4,tessellation:10},scene);
    const a=P(-3.3+i*.62,.95+r*.42,2.3);pan.position.set(a[0],a[1],a[2]);
    pan.rotationQuaternion=q(0,Math.PI/2);add(pan,M.bread);
   }
   bx('Vitrina pan66',-2.05,.62,2.3,3.6,.1,.7,M.wood);
  }else if(kind==='barberia'){
   cyL('Poste barbería66',4.0,1.55,3.15,.14,1.7,M.white);
   cyL('Tapa poste66',4.0,2.46,3.15,.17,.12,M.dark);
   cyL('Base poste66',4.0,.62,3.15,.17,.12,M.dark);
   for(const[mat,phase]of[[prodCols[0],0],[prodCols[2],Math.PI]]){
    const pts=[];for(let i=0;i<=22;i++){const a=phase+i/22*Math.PI*5;
     pts.push([4.0+Math.cos(a)*.145,.75+i/22*1.6,3.15+Math.sin(a)*.145]);}
    tubeL('Espiral barbería66',pts,.045,mat);
   }
   bx('Espejo barbería66',-2.2,1.9,-3.2,2.6,1.5,.06,M.glass);
   bx('Silla barbero66',-2.2,.62,-1.9,.7,.14,.65,M.black);
   cyL('Pie silla66',-2.2,.3,-1.9,.07,.6,M.steel);
  }else if(kind==='taller'){
   for(let i=0;i<3;i++){
    const tire=B.MeshBuilder.CreateTorus('Llanta taller66',{diameter:.72,thickness:.24,tessellation:20},scene);
    const a=P(-3.7,.24+i*.27,3.0);tire.position.set(a[0],a[1],a[2]);
    tire.rotationQuaternion=q(Math.PI/2);add(tire,M.rubber);
   }
   const lean=B.MeshBuilder.CreateTorus('Llanta apoyada66',{diameter:.78,thickness:.26,tessellation:20},scene);
   const la=P(-2.5,.55,3.05);lean.position.set(la[0],la[1],la[2]);
   lean.rotationQuaternion=q(-.18);add(lean,M.rubber);
   bx('Banco herramientas66',.4,.8,2.95,2.2,.12,.7,M.wood);
   for(const du of[-.5,1.3])bx('Pata banco66',du,.4,2.95,.1,.8,.6,M.dark);
   for(let i=0;i<4;i++)bx('Herramienta66',-.3+i*.45,.95,2.95,.3,.12,.18,prodCols[i*2%8]);
   cyL('Bidón66',2.2,.42,3.05,.26,.84,prodCols[0]);
  }else if(kind==='refresqueria'){
   for(let i=0;i<6;i++)cyL('Vaso batido66',-3.3+i*.5,1.42,2.25,.11,.4,prodCols[i%8]);
   bx('Licuadora66',.6,1.32,2.2,.34,.34,.34,M.dark);
   cyL('Vaso licuadora66',.6,1.72,2.2,.16,.46,M.glass);
   for(const[du,mat]of[[-2.8,prodCols[5]],[-1.8,prodCols[1]]]){
    bx('Caja fruta66',du,.3,3.1,.85,.6,.65,M.wood);
    for(let i=0;i<5;i++)cyL('Fruta66',du-.28+(i%3)*.28,.68,2.95+Math.floor(i/3)*.3,.12,.16,mat);
   }
  }else if(kind==='carniceria'){
   tubeL('Barra ganchos66',[[-3.8,2.45,2.35],[-.4,2.45,2.35]],.035,M.steel);
   for(let i=0;i<4;i++){
    tubeL('Gancho66',[[-3.4+i*.85,2.45,2.35],[-3.4+i*.85,2.18,2.35]],.02,M.steel);
    const cut=B.MeshBuilder.CreateCapsule('Pieza carne66',{radius:.17,height:.5,capSubdivisions:4,tessellation:10},scene);
    const a=P(-3.4+i*.85,1.72,2.35);cut.position.set(a[0],a[1],a[2]);add(cut,M.meat);
   }
   bx('Vitrina fría66',1.2,.75,2.2,2.4,1.1,.8,M.white);
   bx('Vidrio frío66',1.2,1.42,2.2,2.4,.28,.8,M.glass);
  }else if(kind==='lavanderia'){
   for(let i=0;i<3;i++){
    bx('Lavadora66',-3.1+i*1.15,.62,2.15,.95,1.24,.85,M.white);
    const door=cyL('Puerta lavadora66',-3.1+i*1.15,.62,2.6,.3,.08,M.glass);
    door.rotationQuaternion=q(Math.PI/2);
    bx('Panel lavadora66',-3.1+i*1.15,1.12,2.6,.8,.16,.05,prodCols[2]);
   }
   tubeL('Tendedero66',[[-4.2,2.5,3.2],[.4,2.5,3.2]],.02,M.dark);
   for(let i=0;i<5;i++)bx('Ropa tendida66',-3.8+i*.95,2.12,3.2,.62,.72,.04,prodCols[(i*3)%8]);
  }else if(kind==='papeleria'){
   for(let r=0;r<3;r++)for(let i=0;i<7;i++)
    bx('Cuaderno66',-3.6+i*.42,.95+r*.5,2.3,.3,.42,.08,prodCols[(i+r*2)%8]);
   cyL('Lapicero66',.8,1.4,2.25,.16,.4,prodCols[1]);
   for(let i=0;i<6;i++)tubeL('Lápiz66',[[.72+(i%3)*.09,1.55,2.2+Math.floor(i/3)*.1],
    [.68+(i%3)*.12,2.05,2.18+Math.floor(i/3)*.1]],.022,prodCols[i%8]);
  }
  // colisión solo del local y punto de compra en la acera
  addWorldBox(p.f[4],p.f[5],p.f[6],p.f[7]);
  const front=P(0,0,3.9);
  const goods=d.kind==='taller'
   ?[{label:'Reparación completa · traé tu vehículo',type:'repair',price:140},...cityGoods.tools]
   :cityGoods[d.type];
  city.shops.push({name:d.name.charAt(0)+d.name.slice(1).toLowerCase(),type:d.type,
   x:front[0],z:front[2],goods,negocio66:true});
  // distancia del frente a la calzada (verificación de limpieza)
  const frontDist=p.off-3.55;
  // Umbral por zona: calzada centro 6.3 m del eje, tierra Sandino 3.3 m.
  if(frontDist<(p.zone==='sandino'?3.3:6.3))st.enCalzada++;
  st.lista.push({name:d.name,kind:d.kind,zone:d.zone,x:Math.round(p.cx),z:Math.round(p.cz),
   frente:+frontDist.toFixed(1),color:d.facade});
  st.creados++;
 }
 // Agrupar por cercanía para fusionar materiales y streaming por cluster.
 placed.forEach((p,i)=>p.row=i);
 const clusters=[];
 for(const p of placed){
  const c=clusters.find(c=>c.length<4&&c.some(q=>Math.hypot(q.cx-p.cx,q.cz-p.cz)<48));
  if(c)c.push(p);else clusters.push([p]);
 }
 for(const cluster of clusters){
  const root=makeDetailGroup('Negocios66 '+cluster[0].def.name,H=>{
   for(const p of cluster)buildShop(p,H);});
  const cx=cluster.reduce((s,p)=>s+p.cx,0)/cluster.length;
  const cz=cluster.reduce((s,p)=>s+p.cz,0)/cluster.length;
  registerDetail31(root,cx,cz,135);
 }
 st.clusters=clusters.length;
 // ---- Colores: afinado leve sobre la etapa 65, sin quemar ----
 const grade66=()=>{
  try{
   const ipc=scene.imageProcessingConfiguration;
   ipc.exposure=1.10;ipc.contrast=1.10;
   if(ipc.colorCurves){ipc.colorCurves.globalSaturation=20;
    ipc.colorCurves.highlightsSaturation=12;ipc.colorCurves.shadowsSaturation=8;
    ipc.colorCurvesEnabled=true;}
  }catch(e){st.gradeErr=String(e&&e.stack||e);}
 };
 st.grade=grade66;grade66();
 const prevSettings=settings;settings=function(){prevSettings();grade66();};
 // ---- Limpieza: correr la auditoría de la etapa 65 ya con los negocios
 // puestos y verificar que ningún negocio quede en la calzada. ----
 setTimeout(()=>{
  try{
   const af=stage42.afinado65;
   if(af&&af.audit)st.auditMovidos=af.audit().moved;
  }catch(e){st.auditErr=String(e&&e.stack||e);}
 },1500);
}
