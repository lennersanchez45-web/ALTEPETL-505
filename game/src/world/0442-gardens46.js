// Composición de jardineras y copas tropicales sobre posiciones ya existentes.
// La selección no genera plantas, materiales, objetos o consultas adicionales.
function gardenSpecies46(o,index,palmAvailable){
 const seed=(Math.abs(Math.round(o.x*7))+Math.abs(Math.round(o.z*3))+index*11)%19;
 if(o.zone==='avenida'){
  // Las copas siguen dominando las avenidas. Algunas esquinas usan
  // jardineras ornamentales para romper la repetición de árboles.
  if(seed===3)return 2;
  if(seed===9)return 3;
  if(palmAvailable&&index%11===0)return 4;
 }
 return o.type;
}

function gardens46(){
 const bark=pbr('Corteza de jardines46','#84765d',.95);surface42(bark,'bark_brown_02',1.4,'#a6a08c');const leaf=pbr('Hoja fotográfica jardines46','#d0ddb6',.78);leaf.albedoTexture=art46.leafTexture;leaf.backFaceCulling=false;leaf.twoSidedLighting=true;leaf.transparencyMode=B.PBRMaterial.PBRMATERIAL_ALPHATEST;leaf.alphaCutOff=.35;leaf.subSurface.isTranslucencyEnabled=true;leaf.subSurface.translucencyIntensity=.16;leaf.subSurface.tintColor=B.Color3.FromHexString('#a6bd7c');new LeafWind36(leaf).strength=.28;const pot=pbr('Terracota de macetas46','#986e4d',.94);pot.bumpTexture=stage42.textures.concrete_pavement.normal;pot.bumpTexture.level=.18;
 const prototypes=[];for(let type=0;type<4;type++){const root=new B.TransformNode('Fuente jardín46 '+type,scene),parts=[];
  if(type<2){const h=type?4.5:5.8;parts.push(shape46('CreateCylinder',{diameterTop:.10,diameterBottom:.24,height:h*.65,tessellation:12},bark,V(0,h*.325,0)));const positions=[],uv=[],indices=[];
   for(let branch=0;branch<13;branch++){const angle=branch*2.399,r=.5+(branch%4)*.31,center=V(Math.cos(angle)*r,h*.59+(branch%4)*.32,Math.sin(angle)*r);const twig=B.MeshBuilder.CreateTube('Rama de jardín46',{path:[V(0,h*.36,0),B.Vector3.Lerp(V(0,h*.44,0),center,.55),center],radius:.023,tessellation:6},scene);twig.material=bark;parts.push(twig);
    for(let k=0;k<33;k++){const a=k*2.399+branch,rad=.25+(k%6)*.12,base=center.add(V(Math.cos(a)*rad,(k%7-3)*.10,Math.sin(a)*rad)),axis=V(Math.cos(a)*.25,.07,Math.sin(a)*.25),side=V(-Math.sin(a)*.06,.01,Math.cos(a)*.06),mid=base.add(axis.scale(.5)).add(V(0,.025,0)),tip=base.add(axis),verts=[base,mid.add(side),tip,mid.subtract(side)],o=positions.length/3;for(const v of verts)positions.push(...v.asArray());uv.push(.5,0,0,.5,.5,1,1,.5);indices.push(o,o+1,o+2,o,o+2,o+3);}
   }const norm=[];B.VertexData.ComputeNormals(positions,indices,norm);parts.push(meshData('Hojas individuales jardín46',positions,norm,uv,indices,null,leaf,null));}
  else{parts.push(shape46('CreateCylinder',{diameterTop:.49,diameterBottom:.36,height:.45,tessellation:20},pot,V(0,.225,0)));for(let i=0;i<(type===2?9:5);i++){const a=i*2.399,base=V(0,.46,0),length=type===2?.78:1.65,tip=V(Math.cos(a)*.62,.45+length,Math.sin(a)*.62),middle=B.Vector3.Lerp(base,tip,.57).add(V(Math.cos(a)*.24,.12,Math.sin(a)*.24)),width=type===2?.15:.22;const positions=[...base.asArray(),...middle.add(V(-Math.sin(a)*width,0,Math.cos(a)*width)).asArray(),...tip.asArray(),...middle.subtract(V(-Math.sin(a)*width,0,Math.cos(a)*width)).asArray()],indices=[0,1,2,0,2,3],norm=[];B.VertexData.ComputeNormals(positions,indices,norm);const m=meshData('Hoja de maceta46',positions,norm,[.5,0,0,.5,.5,1,1,.5],indices,null,leaf,null);parts.push(m);}}
  merge46('Vegetación de jardín46 '+type,parts,root);root.setEnabled(false);prototypes.push(root);
 }
 const palmSource=stage42.sources.find(r=>r.name==='Fuente palma42');if(palmSource)prototypes.push(palmSource);
 art46.plantTypes=['árbol de sombra','árbol de patio','maceta tropical','guineo de portal','palmera de avenida'];
 const positions=[];for(const road of [-185,-111,-37,37,111,185])for(let z=-160;z<=232;z+=28)for(const side of [-1,1]){const x=road+side*10.8;if([-185,-111,-37,37,111,185].some(c=>Math.abs(z-c)<8))continue;if(inWorld(x,z)&&!blocked(x,z,.45,null,true))positions.push({x,z,zone:'avenida',type:Math.abs(Math.round(z/44+road))%2});}
 for(const [i,b] of data.buildings.entries())if(i%2===0&&b.type==='casa'){const x=b.x+b.w*.5+.72,z=b.y-b.d*.22;if(inWorld(x,z)&&!blocked(x,z,.18,null,true))positions.push({x,z,zone:'patio',type:i%4===0?3:2});}
 // Etapa 53: árboles detallados (mismos modelos) en lotes de la ciudad y en Sandino.
 {const hs=(x,z)=>Math.abs(Math.imul(Math.round(x*3)^Math.imul(Math.round(z*7),374761393),668265263)>>>0)%97,rd=[-185,-111,-37,37,111,185],dist=(x,z)=>Math.min(...rd.map(r=>Math.min(Math.abs(x-r),Math.abs(z-r))));
  for(let x=-250;x<=250;x+=11)for(let z=-250;z<=250;z+=11){const h=hs(x,z);if(h%3)continue;const px=x+(h%7-3)*.9,pz=z+(h%5-2)*.9;if(dist(px,pz)<9.5||!inWorld(px,pz)||blocked(px,pz,1.1,null,true))continue;positions.push({x:px,z:pz,zone:'lote',type:[0,1,0,1,3,2][h%6]});}
  for(let x=-400;x<=-264;x+=7)for(let z=20;z<=102;z+=7){const h=hs(x,z);if(h%2)continue;const px=x+(h%7-3)*.8,pz=z+(h%5-2)*.8;if(Math.abs(pz-37)<6.5||!inWorld(px,pz)||blocked(px,pz,1.1,null,true))continue;positions.push({x:px,z:pz,zone:'lote',type:h%7===0&&palmSource?4:[0,1,0,3,1,2][h%6]});}}
 const placements=positions.slice(0,1100).map((o,i)=>({...o,id:i,type:gardenSpecies46(o,i,!!palmSource)}));
 // Register collision once, even for gardens whose render instances are not needed yet.
 for(const o of placements)addWorldBox(o.x,o.z,o.type===2||o.type===3?.38:.28,o.type===2||o.type===3?.38:.28);
 // Etapa 79: thin instances por prototipo. Misma geometría/materiales y
 // mismas posiciones/escala/rotación; una llamada por parte de prototipo en
 // vez de una instancia (una llamada) por planta visible.
 const hosts79=prototypes.map((source,type)=>{
  source.computeWorldMatrix(true);const inv=B.Matrix.Invert(source.getWorldMatrix());
  return source.getChildMeshes().filter(m=>m.getTotalVertices&&m.getTotalVertices()>0).map(m=>{
   m.computeWorldMatrix(true);const rel=m.getWorldMatrix().multiply(inv);
   const host=m.clone('Planta79 tipo '+type+' '+(m.material?m.material.name:''),null,true);
   host.parent=null;host.position.set(0,0,0);host.rotation.set(0,0,0);host.scaling.setAll(1);
   host.isPickable=false;host.receiveShadows=true;host.alwaysSelectAsActiveMesh=true;host.doNotSyncBoundingInfo=true;
   const max=Math.max(1,placements.filter(o=>o.type===type).length),buffer=new Float32Array(max*16);
   host.thinInstanceSetBuffer('matrix',buffer,16,false);host.thinInstanceCount=0;
   art46.gardenRoots.push(host);return{host,rel,buffer};
  });
 });
 const update79=(p,r,enabled)=>{
  const counts=prototypes.map(()=>0);let visible=0;
  if(enabled)for(const o of placements){
   const dx=o.x-p.x,dz=o.z-p.z;if(dx*dx+dz*dz>=r*r)continue;
   const i=o.id,s=.78+(i%5)*.065;
   const place=B.Matrix.Compose(V(s,s,s),B.Quaternion.FromEulerAngles(0,i*2.399,0),V(o.x,groundAt(o.x,o.z),o.z));
   const slot=counts[o.type]++;
   for(const e of hosts79[o.type])e.rel.multiply(place).copyToArray(e.buffer,slot*16);
   visible++;
  }
  hosts79.forEach((list,type)=>{for(const e of list){e.host.thinInstanceCount=counts[type];e.host.thinInstanceBufferUpdated('matrix');}});
  art46.gardenStreaming06.visible=visible;return visible;
 };
 art46.vegetation=placements.length;
 art46.gardenStreaming06={placements:placements.length,hosts:hosts79.reduce((n,l)=>n+l.length,0),visible:0,thinInstances:true};
 const position=()=>homeMode&&!homeGarage?V(-18,0,94):homeMode?current.root.position:driving?current.root.position:player.root.position;
 const range=()=>quality==='high'?125:quality==='low'?65:100;
 let last=-1,previous=position().clone(),lastRange=range(),lastEnabled=stage42.settings.vegetation;
 update79(previous,lastRange,lastEnabled);
 scene.onBeforeRenderObservable.add(()=>{
  const p=position(),r=range(),enabled=stage42.settings.vegetation;
  if(time-last>=.7||B.Vector3.DistanceSquared(previous,p)>30*30||r!==lastRange||enabled!==lastEnabled){
   update79(p,r,enabled);last=time;previous.copyFrom(p);lastRange=r;lastEnabled=enabled;
  }
 });
}

// GPU vertices already use float32. Keep their CPU mirrors in the same representation.
