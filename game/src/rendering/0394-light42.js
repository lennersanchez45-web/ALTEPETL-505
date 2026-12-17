// Día permanente tipo foto de referencia de Avenida Nicaragua (pedido del
// creador, 2026-12-17): sin atardecer ni ciclo que oscurezca la escena.
// Misma cantidad de luces y pases; solo cambian valores ya existentes.
function light42(){
 const sel=$('lighting');if(sel&&sel.value!=='dia')sel.value='dia';
 const ambient=scene.lights.find(l=>l instanceof B.HemisphericLight);
 sun.direction.copyFrom(V(.42,-.76,-.49)).normalize();
 sun.intensity=2.32;
 sun.diffuse=B.Color3.FromHexString('#fff2dc');
 if(ambient){ambient.intensity=.62;ambient.diffuse=B.Color3.FromHexString('#cfe2f2');ambient.groundColor=B.Color3.FromHexString('#9a8a6d');}
 scene.environmentIntensity=.78;
 scene.imageProcessingConfiguration.exposure=1.05;
 scene.imageProcessingConfiguration.contrast=1.06;
 scene.fogColor=B.Color3.FromHexString('#c3d5df');
 scene.fogStart=quality==='low'?130:190;scene.fogEnd=quality==='high'?460:330;
 try{const ipc=scene.imageProcessingConfiguration;ipc.vignetteEnabled=true;ipc.vignetteWeight=.7;ipc.vignetteStretch=.35;ipc.vignetteCameraFov=.9;ipc.vignetteColor=new B.Color4(.02,.03,.05,0);
  const cc=ipc.colorCurves||new B.ColorCurves();cc.globalSaturation=10;cc.highlightsHue=38;cc.highlightsDensity=18;cc.highlightsSaturation=14;cc.shadowsHue=220;cc.shadowsDensity=8;cc.shadowsSaturation=8;ipc.colorCurves=cc;ipc.colorCurvesEnabled=true;}catch(e){}
 if(typeof assetMats!=='undefined'&&assetMats){
  if(assetMats.tail33)assetMats.tail33.emissiveColor=B.Color3.FromHexString('#000000');
  if(assetMats.braking33)assetMats.braking33.emissiveColor=new B.Color3(.9,.08,.025);
  if(assetMats.lamp)assetMats.lamp.emissiveColor=new B.Color3(.24,.22,.17);
  if(assetMats.tail)assetMats.tail.emissiveColor=new B.Color3(.16,0,0);
 }
 scene.fogMode=B.Scene?.FOGMODE_NONE??0;scene.fogDensity=0;
}
