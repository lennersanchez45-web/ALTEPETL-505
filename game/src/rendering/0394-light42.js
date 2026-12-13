// ACES-friendly restrained contrast and a genuinely darker evening.
// No additional post-processing pass or dynamic light is allocated on mobile.
function light42(){
 const day=$('lighting').value==='dia',ambient=scene.lights.find(l=>l instanceof B.HemisphericLight);
 sun.direction.copyFrom(day?V(.5,-.68,-.5):V(.62,-.54,-.56)).normalize();
 sun.intensity=day?1.92:1.18;
 sun.diffuse=B.Color3.FromHexString(day?'#fff0d2':'#e2b88f');
 if(ambient){ambient.intensity=day?.43:.32;ambient.diffuse=B.Color3.FromHexString(day?'#aebfd0':'#7f8da0');ambient.groundColor=B.Color3.FromHexString(day?'#8c7a5a':'#6a6454');}
 scene.environmentIntensity=day?.58:.43;
 scene.imageProcessingConfiguration.exposure=day?.99:.90;
 scene.imageProcessingConfiguration.contrast=1.12;
 scene.fogColor=B.Color3.FromHexString(day?'#a9bcc6':'#6f7176');
 // La niebla cierra justo antes del límite de carga de zonas, así no se ve el fondo gris sin texturas.
 const hi=quality==='high',lo=quality==='low';scene.fogMode=B.Scene.FOGMODE_LINEAR;scene.fogStart=hi?95:lo?52:68;scene.fogEnd=hi?228:lo?135:178;
}
