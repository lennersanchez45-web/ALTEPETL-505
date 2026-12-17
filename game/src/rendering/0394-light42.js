// ACES-friendly restrained contrast and a genuinely darker evening.
// No additional post-processing pass or dynamic light is allocated on mobile.
function light42(){
 const day=$('lighting').value==='dia',ambient=scene.lights.find(l=>l instanceof B.HemisphericLight);
 sun.direction.copyFrom(day?V(.5,-.68,-.5):V(.62,-.54,-.56)).normalize();
 sun.intensity=day?1.92:1.18;
 sun.diffuse=B.Color3.FromHexString(day?'#fff0d2':'#e2b88f');
 if(ambient){ambient.intensity=day?.43:.32;ambient.diffuse=B.Color3.FromHexString(day?'#aebfd0':'#7f8da0');ambient.groundColor=B.Color3.FromHexString(day?'#8c7a5a':'#6a6454');}
 scene.environmentIntensity=day?.62:.48;
 scene.imageProcessingConfiguration.exposure=day?1.03:1.0;
 scene.imageProcessingConfiguration.contrast=1.12;
 try{const ipc=scene.imageProcessingConfiguration;ipc.vignetteEnabled=true;ipc.vignetteWeight=day?.7:1.0;ipc.vignetteStretch=.35;ipc.vignetteCameraFov=.9;ipc.vignetteColor=new B.Color4(.02,.03,.05,0);
  const cc=ipc.colorCurves||new B.ColorCurves();cc.globalSaturation=26;cc.highlightsHue=day?38:30;cc.highlightsDensity=day?18:34;cc.highlightsSaturation=day?14:24;cc.shadowsHue=220;cc.shadowsDensity=day?8:10;cc.shadowsSaturation=day?8:10;ipc.colorCurves=cc;ipc.colorCurvesEnabled=true;}catch(e){}
 // Faros y pilotos de los vehículos: tenues de día, encendidos de noche.
 if(typeof assetMats!=='undefined'&&assetMats){
  if(assetMats.tail33)assetMats.tail33.emissiveColor=B.Color3.FromHexString(day?'#000000':'#8a1010');
  if(assetMats.braking33)assetMats.braking33.emissiveColor=day?new B.Color3(.9,.08,.025):new B.Color3(1.5,.2,.08);
  if(assetMats.lamp)assetMats.lamp.emissiveColor=day?new B.Color3(.24,.22,.17):new B.Color3(1,.9,.65);
  if(assetMats.tail)assetMats.tail.emissiveColor=day?new B.Color3(.16,0,0):new B.Color3(1.1,.06,.03);
 }
 scene.fogColor=B.Color3.FromHexString(day?'#a5c7e2':'#6b7891');
 // La niebla cierra justo antes del límite de carga de zonas, así no se ve el fondo gris sin texturas.
 const hi=quality==='high',lo=quality==='low';scene.fogMode=B.Scene.FOGMODE_NONE;scene.fogDensity=0;
}
