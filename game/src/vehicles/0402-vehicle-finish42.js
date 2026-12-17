function vehicleFinish42(){
 // Fine rubber normal shared by every tyre, restrained clearcoat, reflective dielectric glass.
 const rubber=detailNormal41('Microrelieve de neumáticos42',128,'cloth');rubber.uScale=14;rubber.vScale=6;
 // Los vidrios de los modelos V4 conservan el alfa original del GLB; en calidad
 // alta vuelven a ser traslúcidos y reflejan el cielo. En baja siguen opacos
 // para no gastar relleno en Mali.
 const glass42=/Cristal oscuro|Cristal de ventanas|Óptica sellada|glass|^vidrio$|Cristal_optic/i;
 const glassQuality42=()=>{
  const transparent=quality==='high';
  for(const m of scene.materials){
   if(!(m instanceof B.PBRMaterial)||!/^vidrio$|Cristal_optic/i.test(m.name||''))continue;
   m.alpha=transparent?.55:1;
   m.transparencyMode=transparent?B.PBRMaterial.PBRMATERIAL_ALPHABLEND:B.PBRMaterial.PBRMATERIAL_OPAQUE;
   m.backFaceCulling=!transparent;
  }
 };
 for(const m of scene.materials){
  if(!(m instanceof B.PBRMaterial))continue;
  const name=m.name||'';
  if(name==='rubber'||/Polímero de piezas|Empuñadura|Polímero texturado/.test(name)){m.bumpTexture=rubber;m.bumpTexture.level=.15;m.metallic=0;m.roughness=.87;}
  if(glass42.test(name)){m.roughness=.06;m.metallic=0;m.environmentIntensity=.95;m.clearCoat.isEnabled=true;m.clearCoat.intensity=.9;m.clearCoat.roughness=.05;}
  // Pintura de carrocería: barniz profundo y reflejos largos del entorno.
  else if(/^pintura$/i.test(name)){m.roughness=.30;m.clearCoat.isEnabled=true;m.clearCoat.intensity=.95;m.clearCoat.roughness=.045;m.environmentIntensity=1.15;m.enableSpecularAntiAliasing=true;}
  // Cromados, aluminio, aleaciones y llantas pulidas reflejan como metal real.
  else if(/^cromo$|^metal$|^llanta$|^Aleaci|^Aluminio|^Reflector/i.test(name)){m.environmentIntensity=1.3;m.enableSpecularAntiAliasing=true;if(/^cromo$|^Reflector/i.test(name))m.roughness=Math.min(m.roughness,.12);}
  else if(m.clearCoat?.isEnabled&&!glass42.test(name)){m.roughness=.28;m.clearCoat.intensity=.8;m.clearCoat.roughness=.1;m.enableSpecularAntiAliasing=true;}
 }
 glassQuality42();
 const priorGlassSettings42=settings;settings=function(){priorGlassSettings42();glassQuality42();};
 const all=[player,...pedestrians,...city.actors];for(const p of all)for(const mesh of p.nearMeshes)if(mesh.material instanceof B.PBRMaterial&&/Piel|protagonista/i.test(mesh.material.name)){mesh.material.roughness=.64;mesh.material.environmentIntensity=.58;}
 // A new, original outfit palette for Mateo, compatible with the existing body rig.
 for(const m of player.nearMeshes){if(!m.part28)continue;const old=m.material,mat=pbr('Ropa de Mateo42 '+m.part28,m.part28==='shirt'?'#334d69':'#9c8d72',.86,0);mat.albedoTexture=old.albedoTexture;mat.bumpTexture=old.bumpTexture;m.material=mat;m.alwaysSelectAsActiveMesh=true;}
}
