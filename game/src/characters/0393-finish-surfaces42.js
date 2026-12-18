// Suelos de barrio: distintas frecuencias y tonos sin nuevas texturas.
// Los caminos conservan grano más fino; los patios, polvo menos uniforme.
function barrioSoilProfile42(name){
 if(/^Tierra compactada|^Pasaje residencial de tierra|^Borde de tierra/i.test(name))
  return {scale:2.7,tint:'#d3b57e',zone:'camino'};
 if(/^Suelo terroso|^Suelo de solar|^Terreno residencial extendido/i.test(name))
  return {scale:3.1,tint:'#c9ab76',zone:'patio'};
 return {scale:3.0,tint:'#eadfce',zone:'suelo'};
}

function finishSurfaces42(){
 for(const mat of scene.materials.slice()){
  // Use already-loaded scanned PBR grass/soil maps instead of the single
  // flat/bitmap-only legacy ground materials. Shared textures, no new downloads.
  // A tighter metre-space UV scale retains fine detail near the player.
  if(/^(zacate|Jardín de barrio|Jardín de rotonda)$/i.test(mat.name)){
   if(stage42.textures.aerial_grass_rock?.diff)surface42(mat,'aerial_grass_rock',2.0,'#d3cf9d');
   else material34(mat,'aerial_grass_rock',2.0,'#d3cf9d');
   mat.roughness=.96;
   mat.metadata={...(mat.metadata||{}),naturalGroundStage1:true};
  }
  else if(mat.name==='tierra'){
   surface42(mat,'brown_mud_dry',2.75,'#dec493');
   mat.roughness=.97;
   mat.metadata={...(mat.metadata||{}),naturalGroundStage1:true};
  }
  else if(/^asfalto$|asfalt/i.test(mat.name))surface42(mat,'asphalt_02',1.7,'#a9aeb4');
  else if(/^acera$|Losa de portal|Loseta de paseo|Losa de portal|Adoquín de corredor|Cerámica de portales|Losa.*concreto/i.test(mat.name))surface42(mat,'concrete_pavement',2.5,'#c8bfa9');
  else if(mat.metadata?.surface35==='tierra_ia'||/Terreno residencial extendido|Pasaje residencial de tierra|Tierra compactada|Suelo terroso|Suelo de solar|Borde de tierra|Parche de tierra|Solar con tierra/i.test(mat.name)){
   const profile=barrioSoilProfile42(mat.name);
   surface42(mat,'brown_mud_dry',profile.scale,profile.tint);
   mat.roughness=.98;
   mat.metadata={...(mat.metadata||{}),naturalGroundStage1:true,barrioSoilZone42:profile.zone};
  }
  else if(/Corteza|Ramas|Tronco|Corteza ramificada/i.test(mat.name))surface42(mat,'bark_brown_02',1.8);
 }
 // Respect mobile low quality without allocating replacement maps or shaders.
 const priorSettings=settings;
 const applyNaturalQualityStage1=()=>{
  for(const mat of scene.materials){
   if(!mat.metadata?.naturalGroundStage1)continue;
   const family=mat.metadata.surface42||mat.metadata.surface34;
   const textures=stage42.textures[family]||stage34.families[family];
   mat.bumpTexture=quality==='low'?null:textures?.normal||textures?.nor_gl||null;
  }
  for(const m of stage42.asphaltMats42||[])if(m.detailMap)m.detailMap.isEnabled=quality!=='low';
  for(const m of stage42.soilMats42||[])if(m.detailMap)m.detailMap.isEnabled=quality!=='low';
 };
 settings=function(){priorSettings();applyNaturalQualityStage1();};
 applyNaturalQualityStage1();
 // New world meshes inherit UV metres when streamed; already loaded meshes need reprojection once.
 for(const m of scene.meshes)if(m.material?.metadata?.surface42&&!m.isAnInstance&&!m.skeleton&&m.getTotalVertices())projectUV34(m,m.material.metadata.worldScale);
}
