// Día permanente tipo foto de referencia de Avenida Nicaragua (pedido del
// creador, 2026-12-17): sin atardecer ni ciclo que oscurezca la escena.
// Misma cantidad de luces y pases; solo cambian valores ya existentes.
function light42(){
 const sel=$('lighting');if(sel&&sel.value!=='dia')sel.value='dia';
 const ambient=scene.lights.find(l=>l instanceof B.HemisphericLight);
 sun.direction.copyFrom(V(.42,-.76,-.49)).normalize();
 sun.intensity=2.55;
 sun.diffuse=B.Color3.FromHexString('#fff2dc');
 if(ambient){ambient.intensity=.62;ambient.diffuse=B.Color3.FromHexString('#cfe2f2');ambient.groundColor=B.Color3.FromHexString('#9a8a6d');}
 scene.environmentIntensity=.78;
 scene.imageProcessingConfiguration.exposure=1.12;
 scene.imageProcessingConfiguration.contrast=1.06;
 scene.fogColor=B.Color3.FromHexString('#c3d5df');
 scene.fogStart=quality==='low'?130:190;scene.fogEnd=quality==='high'?460:330;
}
