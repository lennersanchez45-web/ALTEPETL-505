function surface42(mat,family,scale,tint=null){
 const maps=stage42.textures[family];if(!mat||!maps||!(mat instanceof B.PBRMaterial))return;
 mat.albedoTexture=maps.diff;mat.bumpTexture=maps.normal;mat.bumpTexture.level=family==='bark_brown_02'?.55:family==='asphalt_02'?.62:family==='brown_mud_dry'?.55:.38;
 mat.invertNormalMapX=false;mat.invertNormalMapY=false;mat.metallicTexture=maps.arm;mat.useRoughnessFromMetallicTextureAlpha=false;mat.useRoughnessFromMetallicTextureGreen=true;mat.useMetallnessFromMetallicTextureBlue=true;mat.useAmbientOcclusionFromMetallicTextureRed=true;mat.ambientTextureStrength=family==='asphalt_02'?.72:family==='brown_mud_dry'?.64:.52;mat.metallic=1;mat.roughness=1;mat.environmentIntensity=.48;
 // Césped y tierra son dieléctricos, no metal. Mantener el ARM compartido
 // para roughness (G) y AO (R), sin usar su canal metálico (B).
 // No se crean mapas, shaders, mallas ni llamadas de dibujo adicionales.
 if(family==='aerial_grass_rock'||family==='brown_mud_dry'||family==='asphalt_02'||family==='concrete_pavement'){
  mat.useMetallnessFromMetallicTextureBlue=false;
  mat.metallic=0;
  mat.roughness=family==='asphalt_02'?.94:family==='concrete_pavement'?.92:.98;
  mat.environmentIntensity=family==='asphalt_02'||family==='concrete_pavement'?.50:.38;
 }
 if(family==='asphalt_02'){mat.metallicTexture=null;mat.metallic=0;mat.roughness=.88;mat.useRoughnessFromMetallicTextureGreen=false;mat.useMetallnessFromMetallicTextureBlue=false;mat.useAmbientOcclusionFromMetallicTextureRed=false;mat.environmentIntensity=.78;mat.bumpTexture.level=.85;}
 // Asfalto: grano fino procedural encima del mapa escaneado. Da relieve de
 // cerca sin descargar texturas ni crear mallas; se apaga en calidad ligera.
 if(family==='asphalt_02'&&mat.detailMap){
  if(!stage42.asphaltDetail42)stage42.asphaltDetail42=detailNormal41('Grano de asfalto42',128,'asphalt');
  const d=mat.detailMap;d.texture=stage42.asphaltDetail42;d.texture.uScale=d.texture.vScale=11;
  d.bumpLevel=.55;d.diffuseBlendLevel=0;d.roughnessBlendLevel=.22;d.isEnabled=quality!=='low';
  (stage42.asphaltMats42=stage42.asphaltMats42||[]);if(!stage42.asphaltMats42.includes(mat))stage42.asphaltMats42.push(mat);
 }
 // Tierra: vetas y terrones encima del escaneo para que gane volumen al caminar.
 if(family==='brown_mud_dry'&&mat.detailMap){
  if(!stage42.soilDetail42)stage42.soilDetail42=detailNormal41('Vetas de tierra42',128,'soil');
  const d=mat.detailMap;d.texture=stage42.soilDetail42;d.texture.uScale=d.texture.vScale=6;
  d.bumpLevel=.52;d.diffuseBlendLevel=0;d.roughnessBlendLevel=.18;d.isEnabled=quality!=='low';
  (stage42.soilMats42=stage42.soilMats42||[]);if(!stage42.soilMats42.includes(mat))stage42.soilMats42.push(mat);
 }
 mat.albedoColor=tint?B.Color3.FromHexString(tint):B.Color3.White();mat.enableSpecularAntiAliasing=true;mat.metadata={...(mat.metadata||{}),surface42:family,worldScale:scale};stage42.materials++;
}
