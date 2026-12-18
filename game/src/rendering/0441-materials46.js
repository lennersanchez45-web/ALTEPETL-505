function materials46(){
 const families=stage34.families;for(const mat of scene.materials.slice()){
  if(!(mat instanceof B.PBRMaterial)||mat.name.includes('46'))continue;let family=null;
  if(/Estuco|Pared residencial|Fachada|pared\d|Pared de|Muro de|Muros de|Pintura de casa/i.test(mat.name))family='painted_plaster_wall';
  else if(/Ladrillo|brick|Teja de barro|Teja terracota/i.test(mat.name))family='brick_wall_001';
  else if(/Techo metálico|Lámina|Roof.*metal|roofMetal|Zinc|chapa|Cubierta metálica/i.test(mat.name))family='corrugated_iron';
  else if(/Baldosa|Cerámica|Loseta|Concreto|Acera/i.test(mat.name)&&!mat.metadata?.surface42)family='concrete_floor';
  if(!family||!families[family]?.diff)continue;const maps=families[family];mat.albedoTexture=maps.diff;mat.bumpTexture=maps.normal||maps.nor_gl;mat.metallicTexture=maps.arm||maps.rough;mat.useRoughnessFromMetallicTextureAlpha=false;mat.useRoughnessFromMetallicTextureGreen=true;mat.useMetallnessFromMetallicTextureBlue=false;mat.roughness=family==='corrugated_iron'?.52:.92;mat.metallic=family==='corrugated_iron'?.68:0;if(mat.bumpTexture)mat.bumpTexture.level=family==='brick_wall_001'?.48:.34;mat.metadata={...(mat.metadata||{}),surface34:family,worldScale:/Teja/i.test(mat.name)?.55:family==='brick_wall_001'?2:2.2};if(/Teja/i.test(mat.name)){mat.albedoColor=B.Color3.FromHexString('#c46a48');mat.roughness=.94;}else if(family==='painted_plaster_wall'){mat.albedoColor=B.Color3.Lerp(mat.albedoColor,B.Color3.White(),.35);}art46.materialUpgrades++;
 }
 for(const m of scene.meshes)if(m.material?.metadata?.worldScale&&!m.skeleton&&!m.isAnInstance&&m.getTotalVertices()&&/Pared|Fachada|Muro|Techo|Teja|Ladrillo|roof|pared/i.test(m.material.name))projectUV34(m,m.material.metadata.worldScale);
}
// Same garden sources and placements; only render-instance residency changes.
