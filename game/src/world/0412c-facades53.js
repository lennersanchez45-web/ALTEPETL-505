// Etapa 53: pinturas variadas para fachadas (cada edificio recibe un color propio).
function installFacades53(){
 if(stage42.facades53)return;stage42.facades53={n:0};
 // Colores más vivos en toda la ciudad (saturación global, una sola vez al instalar).
 try{const ipc=scene.imageProcessingConfiguration,cc=new B.ColorCurves();cc.globalSaturation=10;ipc.colorCurves=cc;ipc.colorCurvesEnabled=true;}catch(e){}
 const pal=['#f0c75e','#7ec4d8','#e9929f','#86c593','#eb9a62','#c8a6dd','#f3e6c4','#d9715f','#9fc1e8','#e3d27a'];
 const re=/^(Piedra crema|Estuco|Pintura cream|Fachada\b|pared\d?\b|Pared residencial|Bloque desnudo|.*Bloque de patio)/i,wallMesh=/^(Casa|Vivienda)[^|]* white/i,skip=/Teatro|Catedral|Palacio|Banco|BANP|BAC|Iglesia|Hotel|Polic|Ministerio|Torre|Maxi|Eski|súper/i,cache=new Map();
 const bigWall=m=>{const e=m.getBoundingInfo().boundingBox.extendSizeWorld;return Math.max(e.x,e.z)>=2.5&&e.y>=1&&/Panader|Pulper|Ferreter|Local|Barrio|Tienda|Casa|Vivienda|Farmacia|Taller|Comedor/i.test(m.name);};
 const run=()=>{for(const m of scene.meshes){try{const mt=m.material;if(!mt||(m.metadata&&m.metadata.f53)||!(re.test(mt.name)||(mt.name==='white'&&(wallMesh.test(m.name+' '+mt.name)||bigWall(m))))||skip.test(m.name)||mt.name.includes(' pintada53 '))continue;m.metadata=Object.assign(m.metadata||{},{f53:1});
  const c0=m.getBoundingInfo().boundingSphere.centerWorld;let h=Math.round(c0.x/6)*73856093^Math.round(c0.z/6)*19349663;for(const ch of m.name)h=(h*31+ch.charCodeAt(0))|0;
  const i=Math.abs(h)%pal.length,key=mt.name+'|'+i;let c=cache.get(key);
  if(!c){c=mt.clone(mt.name+' pintada53 '+i);const col=B.Color3.FromHexString(pal[i]);if('albedoColor' in c)c.albedoColor=col;else c.diffuseColor=col;cache.set(key,c);}
  m.material=c;stage42.facades53.n++;}catch(e){stage42.facades53.err=String(e)+m.name;}}};
 const soilRe=/Terreno residencial extendido|Pasaje residencial de tierra|Tierra compactada31|Suelo terroso|Suelo de solar34|Solar con tierra/,warm=[[1.08,1.02,.94],[1.0,1.0,1.02],[1.12,1.06,.98],[1.02,.96,.88]];
 const soil=()=>{for(const m of scene.materials){if(m.name!=='Rotulos_integrados'||!m.albedoTexture||(m.metadata&&m.metadata.r53))continue;m.metadata=Object.assign(m.metadata||{},{r53:1});const t=m.albedoTexture;if(!t.metadata?.r53){t.metadata={r53:1};t.vScale=-1;t.vOffset=1;}}for(const m of scene.materials){if(!soilRe.test(m.name)||!m.albedoColor||(m.metadata&&m.metadata.s53))continue;m.metadata=Object.assign(m.metadata||{},{s53:1});const w=warm[Math.abs(m.name.length)%4];m.albedoColor=new B.Color3(w[0],w[1],w[2]);}};
 run();soil();let k=0,seen=scene.meshes.length+'|'+scene.materials.length;scene.onBeforeRenderObservable.add(()=>{if(++k%45===0){const key=scene.meshes.length+'|'+scene.materials.length;if(key!==seen){seen=key;run();soil();}}}); // Bloque 15: sin re-escanear si no llegó nada nuevo
}
