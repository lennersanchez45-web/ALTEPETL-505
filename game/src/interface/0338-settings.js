function settings(){quality=$('quality').value;engine.setHardwareScalingLevel(quality==='high'?1/Math.min(devicePixelRatio,2):quality==='low'?1.4:1/Math.min(devicePixelRatio,quality!=='high'&&ligero88()?1.2:1.5));scene.fogStart=quality==='low'?90:quality==='high'?160:115;scene.fogEnd=quality==='low'?210:quality==='high'?350:280;shadow.setDarkness(.25);sun.shadowEnabled=quality==='high'||(quality!=='low'&&!matchMedia('(pointer:coarse)').matches); /* etapa86: sin sombras dinámicas en teléfono */refreshZones25();}

// Etapa 88: modo ligero (activo por defecto en teléfono); se cambia tocando el contador de FPS.
function ligero88(){try{const v=localStorage.getItem('nagua_ligero88');if(v!==null)return v==='1';}catch(e){}return matchMedia('(pointer:coarse)').matches;}
