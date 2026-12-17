// Orilla del lago: volcanes al fondo, tierra y muro bajo los edificios, rocas,
// y la vida del Puerto Salvador Allende (ranchos, lanchas, faro, gaviotas).
const lakeshore={birds:[],floating:[],near:false,nextWave:0,rocks:0,reeds:0,shoreMeshes:[],shoreOn:null};

function installLakeshore(){
 lakeHorizon();lakeGround();lakePort();
 scene.onBeforeRenderObservable.add(updateLakeshore);
}

// Momotombo, Momotombito y las sierras: siempre a la misma distancia de la cámara.
function lakeHorizon(){
 const peak=(angle,center,half,height)=>{const d=Math.abs(Math.atan2(Math.sin(angle-center),Math.cos(angle-center)));return d<half?height*Math.pow(1-d/half,1.25):0;};
 const rolling=(a,k)=>Math.sin(a*7+k)*.45+Math.sin(a*17+k*2.3)*.30+Math.sin(a*41+k*4.1)*.18;
 // El ángulo 0 mira al norte (hacia -z); los negativos, al noroeste.
 function ring(name,radius,height){
  const positions=[],indices=[],segments=360;
  for(let i=0;i<=segments;i++){const a=i/segments*Math.PI*2-Math.PI,x=Math.sin(a)*radius,z=-Math.cos(a)*radius;positions.push(x,-110,z,x,height(a),z);}
  for(let i=0;i<segments;i++){const q=i*2;indices.push(q,q+1,q+3,q,q+3,q+2);}
  const mesh=new B.Mesh(name,scene),data=new B.VertexData();data.positions=positions;data.indices=indices;data.applyToMesh(mesh);
  const material=new B.StandardMaterial(name,scene);material.disableLighting=true;material.backFaceCulling=false;material.fogEnabled=false;
  mesh.material=material;mesh.infiniteDistance=true;mesh.isPickable=false;mesh.alwaysSelectAsActiveMesh=true;return material;
 }
 const volcano=ring('Volcanes del lago',760,a=>{
  const cone=Math.max(0,peak(a,-.50,.27,112)-peak(a,-.50,.028,30));
  return Math.max(-2,5+rolling(a,1.7)*4+cone+peak(a,-.27,.085,36)+peak(a,.62,.5,24));
 });
 const hills=ring('Orilla lejana',720,a=>{const north=Math.cos(a)>0;return (north?5:17)+rolling(a,4.2)*(north?3:9)+peak(a,Math.PI,1.2,26);});
 scene.onBeforeRenderObservable.add(()=>{
  const fog=scene.fogColor;
  B.Color3.LerpToRef(fog,new B.Color3(.20,.29,.38),.52,volcano.emissiveColor);
  B.Color3.LerpToRef(fog,new B.Color3(.17,.27,.25),.50,hills.emissiveColor);
 });
 const smoke=new B.StandardMaterial('Fumarola del volcán',scene);smoke.disableLighting=true;smoke.fogEnabled=false;smoke.disableDepthWrite=true;
 smoke.emissiveColor=new B.Color3(.80,.80,.80);puffMaterial31(false);smoke.opacityTexture=assetMats.soft31;smoke.alpha=.55;
 for(let i=0;i<5;i++){const m=B.MeshBuilder.CreatePlane('Fumarola',{size:13+i*6},scene),a=-.50-i*.018,r=745;
  m.position.set(Math.sin(a)*r,94+i*7,-Math.cos(a)*r);m.billboardMode=7;m.material=smoke;m.infiniteDistance=true;m.isPickable=false;m.alwaysSelectAsActiveMesh=true;}
}

function lakeGround(){
 const earth=pbr('Suelo de fondo del lago','#6c6446',.98);earth.albedoTexture=fabric('Tierra de fondo','#8a7f5a','stone');earth.albedoTexture.uScale=earth.albedoTexture.vScale=260;earth.albedoColor=B.Color3.White();
 const wall=pbr('Muro de piedra del malecón','#9a9186',.95);wall.albedoTexture=fabric('Piedra del muro','#aaa092','stone');wall.albedoTexture.uScale=24;wall.albedoColor=B.Color3.White();
 const shore=pbr('Orilla de arena oscura','#8d7a55',.98);shore.albedoTexture=fabric('Arena de orilla','#a08c63','stone');shore.albedoTexture.uScale=40;shore.albedoTexture.vScale=10;shore.albedoColor=B.Color3.White();
 const slab=(name,x1,x2,z1,z2,top,depth,material)=>{const m=B.MeshBuilder.CreateBox(name,{width:x2-x1,height:depth,depth:z2-z1},scene);m.position.set((x1+x2)/2,top-depth/2,(z1+z2)/2);m.material=material;m.isPickable=false;m.receiveShadows=true;m.freezeWorldMatrix();return m;};
 // Fondo continuo bajo la ciudad: ya no se ven huecos grises en las afueras.
 slab('Suelo de fondo',-900,900,-286,900,-.36,.1,earth);
 // Terreno firme bajo el Teatro, el Palacio y la Antigua Catedral.
 slab('Relleno del malecón',-181,108,-296.6,-283.8,-.012,1.4,wall);
 slab('Pretil del malecón',-181,108,-297,-296.4,.34,1.5,wall);
 slab('Orilla oeste',-405,-262.8,-296,-259.5,-.07,.9,shore);
 slab('Orilla este',108,345,-296,-266,-.07,.9,shore);
 let seed=2203;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 // Rocas de la orilla y del rompeolas: una sola malla repetida.
 const rock=B.MeshBuilder.CreateIcoSphere('Rocas de la orilla',{radius:.5,subdivisions:1,flat:true},scene),matrices=[];
 rock.material=pbr('Roca volcánica','#514b45',.97);rock.isPickable=false;rock.receiveShadows=true;
 const stone=(x,y,z,size)=>matrices.push(B.Matrix.Compose(V(size*(.8+random()*.7),size*(.45+random()*.4),size*(.8+random()*.6)),B.Quaternion.FromEulerAngles(random()*.6,random()*6.28,random()*.6),V(x,y,z)));
 for(let x=-404;x<344;x+=1.5){if(x>-262&&x<-181.5)continue;const base=x>=-181&&x<108?-297.2:-296.1;for(let n=0;n<2;n++)stone(x+random(),-.1-n*.07+random()*.1,base-n*.55-random()*.35,.65+random()*.8);}
 // Rompeolas que protege el embarcadero por el este.
 for(let i=0;i<=22;i++){const t=i/22,x=-180+13*t,z=-296-22*t;for(let n=0;n<7;n++)stone(x+(random()-.5)*3.4,-.18+(n<2?.25:0)+random()*.12,z+(random()-.5)*2.4,.8+random()*.9);}
 lakeshore.rocks=matrices.length;const buffer=new Float32Array(matrices.length*16);matrices.forEach((m,i)=>m.copyToArray(buffer,i*16));
 rock.thinInstanceSetBuffer('matrix',buffer,16,true);
 // Juncos en las orillas naturales.
 const blades=[];for(let i=0;i<9;i++){const a=i*2.4,r=.06+(i%3)*.09,h=.8+(i%4)*.22;const blade=B.MeshBuilder.CreateCylinder('Junco',{diameterTop:0,diameterBottom:.055,height:h,tessellation:4},scene);blade.position.set(Math.cos(a)*r,h/2,Math.sin(a)*r);blade.rotation.set(Math.sin(a)*.18,0,Math.cos(a)*.18);blades.push(blade);}
 const reed=B.Mesh.MergeMeshes(blades,true,true),reeds=[];reed.name='Juncos del lago';reed.material=pbr('Juncos','#667a38',.92);reed.isPickable=false;
 for(const [from,to] of [[-400,-264],[112,340]])for(let x=from;x<to;x+=1.9){if(random()<.42)continue;const scale=.7+random()*.8;reeds.push(B.Matrix.Compose(V(scale,scale,scale),B.Quaternion.FromEulerAngles(0,random()*6.28,0),V(x+random(),-.09,-293.4-random()*2.4)));}
 lakeshore.reeds=reeds.length;const green=new Float32Array(reeds.length*16);reeds.forEach((m,i)=>m.copyToArray(green,i*16));reed.thinInstanceSetBuffer('matrix',green,16,true);
 // Bloque 17: rocas y juncos son instancias finas con esfera envolvente de
 // toda la orilla, así que se dibujaban también tierra adentro, ya tapadas
 // por la niebla (fin a 280 m). Residen solo cerca del lago; misma geometría.
 lakeshore.shoreMeshes=[rock,reed];lakeshore.shoreOn=null;
}

// Casco sencillo de panga o lancha, con la proa hacia +z local.
function lakeHull(name,length,width,height,material,parent){
 const positions=[],indices=[],normals=[],sections=12,cross=[[-1,1],[-.9,.38],[-.45,0],[.45,0],[.9,.38],[1,1]];
 for(let i=0;i<=sections;i++){const t=i/sections,beam=Math.max(.05,t<.62?.82+t*.29:Math.cos((t-.62)/.38*Math.PI/2))*width/2;for(const [sx,sy] of cross)positions.push(sx*beam,(sy+(t>.7?(t-.7)*.9*sy:0))*height,length*(t-.5));}
 for(let i=0;i<sections;i++)for(let n=0;n<5;n++){const q=i*6+n;indices.push(q,q+6,q+7,q,q+7,q+1);}
 for(let n=1;n<5;n++)indices.push(0,n,n+1);
 B.VertexData.ComputeNormals(positions,indices,normals);
 const hull=meshData(name,positions,normals,null,indices,null,material,parent);hull.material.backFaceCulling=false;return hull;
}

function lakePort(){
 const a=assetMats,white=pbr('Pintura blanca del puerto','#e9e6da',.82),red=pbr('Pintura roja del puerto','#a8382f',.74),blue=pbr('Pintura azul del puerto','#1f5f8f',.72),
  yellow=pbr('Pintura amarilla del puerto','#d9a62f',.76),green=pbr('Pintura verde del puerto','#2f7a5c',.76),wood=pbr('Madera curtida del puerto','#7a5a3a',.93),tire=pbr('Llanta de defensa','#17191a',.96),
  thatch=pbr('Palma seca de rancho','#9a7b45',.98);
 thatch.albedoTexture=fabric('Hebras de palma','#b3925a','fabric');thatch.albedoTexture.uScale=14;thatch.albedoTexture.vScale=3;
 const shapes=({box,add})=>({
  cone(name,x,y,z,bottom,top,height,material,sides=16){const m=B.MeshBuilder.CreateCylinder(name,{diameterBottom:bottom,diameterTop:top,height,tessellation:sides},scene);m.position.set(x,y,z);return add(m,material);},
  ring(name,x,y,z,diameter,thickness,material,turn=0){const m=B.MeshBuilder.CreateTorus(name,{diameter,thickness,tessellation:12},scene);m.position.set(x,y,z);m.rotation.set(0,turn,Math.PI/2);return add(m,material);},
  tilted(name,x,y,z,w,h,d,rx,material){const m=box(name,x,y,z,w,h,d,material);m.rotation.x=rx;return m;}
 });
 // Ranchos para comer frente al lago.
 const ranchos=makeDetailGroup('Ranchos del puerto',tools=>{const {box,cylinder}=tools,{cone}=shapes(tools);
  for(const [x,z,paint] of [[-241.7,-272.4,red],[-208.4,-272.8,green]]){
   for(const sx of [-1,1])for(const sz of [-1,1]){cylinder('Horcón',x+sx*2,1.35,z+sz*1.6,.085,2.7,wood);addWorldBox(x+sx*2,z+sz*1.6,.2,.2);}
   box('Solera',x,2.66,z-1.6,4.3,.11,.12,wood);box('Solera',x,2.66,z+1.6,4.3,.11,.12,wood);
   cone('Techo de palma',x,3.22,z,6.4,2.2,1.05,thatch);cone('Cumbrera de palma',x,4.2,z,2.45,.08,.95,thatch);
   for(const side of [-1,1]){const tx=x+side*1.05;cylinder('Pata de mesa',tx,.52,z,.05,.62,a.steel);cylinder('Mesa',tx,.86,z,.55,.07,paint);cylinder('Vaso',tx+.15,.97,z+.1,.05,.15,white);
    for(const sz of [-1,1]){box('Silla',tx,.56,z+sz*.82,.46,.07,.44,white);box('Respaldo',tx,.86,z+sz*1.02,.46,.55,.06,white);box('Pata de silla',tx,.37,z+sz*.82,.34,.34,.32,a.steel);}
    addWorldBox(tx,z,.75,2.1);}
   box('Mostrador',x,.72,z-1.52,2.2,.9,.4,paint);
  }
  // Respaldos de las sillas de playa y hieleras junto a las sombrillas.
  const {tilted}=shapes(tools);for(const x of [-239,-233,-211,-199]){tilted('Respaldo playero',x,.55,-277.52,.62,.09,.72,-.75,white);box('Hielera',x+1.1,.36,-278.9,.55,.34,.38,x%2?blue:red);}
 });registerDetail31(ranchos,-225,-274,200);
 signPanel31('MARISCOS EL XOLOTLÁN',ranchos,-241.7,2.34,-270.74,4.2,.36);
 signPanel31('FRITANGA DEL PUERTO',ranchos,-208.4,2.34,-271.14,4.2,.36);
 // Embarcadero: postes, defensas, cañas de pescar y salvavidas.
 const pier=makeDetailGroup('Aperos del embarcadero',tools=>{const {box,cylinder,tube}=tools,{ring}=shapes(tools);
  for(const side of [-1,1]){const x=-222+side*2;
   for(let z=-295;z>=-306;z-=2.75)cylinder('Poste de pasamanos',x,.72,z,.035,.82,white);
   for(let z=-295.5;z>=-307;z-=2.8)ring('Defensa de llanta',x+side*.17,.07,z,.52,.15,tire);
   cylinder('Bita de amarre',-222+side*4.1,.5,-309.6,.11,.42,tire);
   const bx=-222+side*3.1;box('Cubeta',bx,.5,-309.2,.34,.3,.34,side>0?yellow:blue);
   tube('Caña de pescar',[V(bx-side*.35,.36,-309.4),V(bx+side*.1,1.25,-310.4),V(bx+side*.45,1.75,-311.5)],.013,a.toolWood);
   tube('Sedal',[V(bx+side*.45,1.75,-311.5),V(bx+side*.55,-.15,-312.6)],.003,white);
   cylinder('Poste de salvavidas',x,1.05,-297.2,.045,1.5,wood);ring('Salvavidas',x-side*.09,1.45,-297.2,.62,.14,red);
  }
  tube('Cabo de amarre',[V(-226.4,.55,-309.6),V(-228.6,.2,-308.6),V(-230.4,.5,-306.6)],.022,wood);
 });registerDetail31(pier,-222,-303,200);
 // Banderas en la entrada.
 const flags=makeDetailGroup('Banderas del puerto',({box,cylinder})=>{for(const x of [-233.2,-210.8]){cylinder('Asta',x,3.3,-268,.055,6.6,a.steel);for(const [y,paint] of [[6.35,blue],[5.99,white],[5.63,blue]])box('Franja de bandera',x+.82,y,-268,1.55,.36,.045,paint);}});registerDetail31(flags,-222,-268,230);
 // Faro al final del rompeolas.
 const lighthouse=makeDetailGroup('Faro del rompeolas',tools=>{const {box,cylinder}=tools,{cone}=shapes(tools),x=-167,z=-318;
  cylinder('Base del faro',x,.15,z,2.1,.9,a.steel);
  for(let n=0;n<5;n++)cone('Franja del faro',x,1.2+n*1.35,z,2.5-n*.26,2.24-n*.26,1.35,n%2?red:white);
  cylinder('Balcón del faro',x,7.35,z,.92,.14,a.steel);cylinder('Linterna del faro',x,7.9,z,.5,.95,a.lamp);cone('Cúpula del faro',x,8.7,z,1.35,.06,.65,red);
  box('Puerta del faro',x,1.25,z+1.22,.62,1.25,.09,wood);
 });registerDetail31(lighthouse,-167,-318,260);
 // Barco de paseo y pangas de pesca, mecidos por el oleaje.
 const cruise=makeDetailGroup('La Novia del Xolotlán',({box,cylinder,tube})=>{
  box('Casco',0,.38,0,15,.85,4.4,white);box('Franja del casco',0,.12,0,15.08,.28,4.48,blue);box('Proa',8,.42,0,1.2,.75,2.6,white);box('Proa fina',8.9,.46,0,.8,.65,1.1,white);
  box('Cubierta',0,.84,0,14.8,.09,4.3,wood);box('Cabina',-3.4,1.75,0,5.4,1.75,3.1,white);for(const side of [-1,1])for(let n=0;n<5;n++)box('Ventana',-5.4+n*1.0,1.95,side*1.57,.68,.72,.05,a.glass);
  box('Cubierta alta',-1.2,2.72,0,10.4,.12,4.0,blue);box('Puente de mando',-4.5,3.45,0,2.4,1.3,2.4,white);box('Vidrio del puente',-3.27,3.62,0,.05,.62,2.1,a.glass);box('Techo alto',-.6,4.35,0,10,.1,3.8,red);
  for(const side of [-1,1]){for(let x=-6;x<=3.6;x+=1.6)cylinder('Columna',x,3.55,side*1.8,.035,1.6,a.steel);for(const [y,x1,x2] of [[1.55,-.5,7.2],[3.4,-3,4]])tube('Baranda de cubierta',[V(x1,y,side*2.05),V(x2,y,side*2.05)],.03,a.steel);for(let x=0;x<=7;x+=1.4)cylinder('Candelero',x,1.2,side*2.05,.022,.7,a.steel);for(let x=-.2;x<=3.6;x+=.95)box('Banca de paseo',x,3.05,side*1.15,.5,.45,1.0,wood);}
  cylinder('Chimenea',-5.6,4.85,0,.34,1.0,yellow);cylinder('Mástil',5.6,2.4,0,.05,3.2,a.steel);box('Banderín azul',6.1,3.8,0,.9,.22,.04,blue);box('Banderín blanco',6.1,3.57,0,.9,.22,.04,white);
 });
 // Se une en el origen y después se coloca en su sitio.
 mergeDetail23(cruise);cruise.position.set(-204,-.1,-319);cruise.metadata={x31:-204,z31:-319,r31:260};district31.roots.push(cruise);
 for(const side of [-1,1]){const name=signPanel31('LA NOVIA DEL XOLOTLÁN',cruise,-2.2,.62,side*2.27,5.6,.42);name.rotation.y=side>0?0:Math.PI;}
 lakeshore.floating.push({root:cruise,phase:.4,roll:0});
 for(const [i,[x,z,turn,paint]] of [[-240,-301,.5,yellow],[-252,-304.5,-.9,green],[-190,-299.5,1.9,red],[-263,-312,.2,blue],[-122,-309,1.2,green],[-58,-316,-.4,yellow],[48,-306,2.4,red]].entries()){
  const panga=new B.TransformNode('Panga de pesca '+i,scene);
  lakeHull('Casco de panga',5.2,1.7,.62,paint,panga);
  for(const [name,y,zz,w,h,d,material] of [['Fondo',.12,-.3,.95,.07,3.2,wood],['Banca',.42,-1.2,1.45,.07,.35,wood],['Banca',.42,.4,1.45,.07,.35,wood],['Motor',.62,-2.75,.34,.5,.4,tire],['Red de pesca',.28,1.15,.8,.22,.9,thatch]]){primitive('CreateBox',{width:w,height:h,depth:d},material,panga,V(0,y,zz));}
  mergeDetail23(panga);panga.position.set(x,-.12,z);panga.rotation.y=turn;panga.metadata={x31:x,z31:z,r31:190};district31.roots.push(panga);lakeshore.floating.push({root:panga,phase:i*1.9,roll:turn});
 }
 // Boyas que marcan el canal.
 const buoyMesh=B.MeshBuilder.CreateSphere('Boya del canal',{diameter:.75,segments:8},scene);buoyMesh.material=red;buoyMesh.isPickable=false;buoyMesh.position.set(-256,-.02,-334);
 lakeshore.floating.push({root:buoyMesh,phase:0,roll:0,buoy:true});
 for(let i=1;i<9;i++){const copy=buoyMesh.createInstance('Boya del canal '+i);copy.position.set(-256+i*10,-.02,-334-Math.sin(i*.8)*3);copy.isPickable=false;lakeshore.floating.push({root:copy,phase:i*.9,roll:0,buoy:true});}
 // Gaviotas.
 const bird=new B.Mesh('Gaviota',scene),shape=new B.VertexData();
 shape.positions=[0,0,.22, -.72,.2,-.08, 0,0,-.14, .72,.2,-.08, -.05,0,-.34, .05,0,-.34];shape.indices=[0,1,2,0,2,3,2,4,5];shape.applyToMesh(bird);
 const feather=new B.StandardMaterial('Plumas de gaviota',scene);feather.diffuseColor=new B.Color3(.9,.9,.86);feather.emissiveColor=new B.Color3(.30,.30,.29);feather.backFaceCulling=false;bird.material=feather;bird.isPickable=false;
 for(let i=0;i<9;i++){const m=i?bird.createInstance('Gaviota '+i):bird;lakeshore.birds.push({m,x:-232+(i%3)*24,z:-312-(i%4)*9,radius:7+(i%5)*2.6,height:6+(i%4)*1.7,speed:(.22+(i%3)*.07)*(i%2?1:-1),phase:i*2.1});}
 vendorCart(-228.6,-270.2,3,'Raspados');
 const cart=city.groups.at(-1),bounds=cart.getHierarchyBoundingVectors(true);cart.metadata={center:bounds.min.add(bounds.max).scale(.5)};
}

function updateLakeshore(){
 const hero=driving?current.root.position:player.root.position,near=!homeMode&&hero.z<-170&&hero.x>-340&&hero.x<0;
 // Orilla a z≈-294: a más de ~264 m la niebla ya la tapa por completo.
 const shoreOn=lakeshore.shoreOn===null?hero.z<-30:lakeshore.shoreOn?hero.z<-15:hero.z<-30;
 if(shoreOn!==lakeshore.shoreOn){lakeshore.shoreOn=shoreOn;for(const m of lakeshore.shoreMeshes)m.setEnabled(shoreOn);}
 if(near!==lakeshore.near){lakeshore.near=near;for(const b of lakeshore.birds)b.m.setEnabled(near);for(const f of lakeshore.floating)if(f.buoy)f.root.setEnabled(near);}
 if(near){
  for(const b of lakeshore.birds){const t=time*b.speed+b.phase,flap=Math.sin(time*6.5+b.phase*3),glide=Math.sin(time*.7+b.phase)>.35;
   b.m.position.set(b.x+Math.cos(t)*b.radius,b.height+Math.sin(time*.9+b.phase)*.6,b.z+Math.sin(t)*b.radius*.7);
   const dx=-Math.sin(t)*b.speed,dz=Math.cos(t)*b.speed*.7;b.m.rotation.set(0,Math.atan2(dx,dz),b.speed>0?-.18:.18);b.m.scaling.y=glide?.55:flap;}
  for(const f of lakeshore.floating){if(!f.root.isEnabled())continue;if(stage42.boats53?.boat?.root===f.root){f.root.position.y=.03+Math.sin(time*.85+f.phase)*.05;continue;}f.root.position.y=(f.buoy?-.02:.03)+Math.sin(time*.85+f.phase)*.05;if(!f.buoy){f.root.rotation.z=Math.sin(time*.67+f.phase)*.014;f.root.rotation.x=Math.sin(time*.51+f.phase*2)*.008;}}
 }
 // Oleaje contra la orilla, más fuerte cuanto más cerca del agua.
 if(audio&&playing&&!homeMode&&hero.z<-245&&gameplayTime>=lakeshore.nextWave){
  const k=clamp((-245-hero.z)/45,0,1),n=Math.sin(gameplayTime*12.9);
  lakeshore.nextWave=gameplayTime+1.7+Math.abs(n)*1.3;noise31(750+n*200,180,1.25,.018+k*.060,n*.5);
 }
}
