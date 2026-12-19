"use strict";
// Etapa 65: trucos de moto que sí responden al dedo, nada en la calzada,
// textura de cemento sin patrón, color diurno y carga de distancia más rápida.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert"),vm=require("node:vm");
const root=path.join(__dirname,".."),read=p=>fs.readFileSync(path.join(root,p),"utf8");

// --- Trucos: la causa raíz era sync() anulando buttons.stunt cada frame ---
const controls=read("game/src/interface/0221-controls32.js");
assert(controls.includes("buttons.trick65"),"sync() respeta trick65");
assert(controls.includes("trick.stunt"),"sync() no anula el truco de la píldora");
const id60=read("game/src/world/0412k-identidad60.js");
assert(id60.includes("buttons.trick65.stunt=1"),"píldoras escriben trick65");
assert(id60.includes("lostpointercapture"),"suelta segura del dedo");
assert(!id60.includes("buttons.stunt=1"),"ya no escribe buttons.stunt directo");

// --- Física del truco: caballito con un dedo y stoppie con Frenar ---
const sandbox={Physics40:{spring:(x,v,t)=>[t,0]},console};
vm.createContext(sandbox);
vm.runInContext(read("game/src/vehicles/0005-driving.js"),sandbox);
const bike={bike:true,bicycle:false,wheelbase:1.35,radius:.31,maxSpeed:30,profile:{hp:15,torqueNm:14,runningMassKg:130}};
const sim=(input,seconds=2.5)=>{const s={x:0,z:0,heading:0,speed:8,steer:0,lean:0,wheelie:0};
 s.peak=0;for(let t=0;t<seconds;t+=1/60){sandbox.Driving.advance(s,input,bike,1/60);
  if(Math.abs(s.wheelie)>Math.abs(s.peak))s.peak=s.wheelie;}return s;};
const cab=sim({throttle:1,steer:0,brake:0,stunt:1});
assert(cab.wheelie>.30,"caballito sostenido, wheelie="+cab.wheelie.toFixed(3));
assert(cab.stunt65===1,"estado caballito activo");
const stop=sim({throttle:-1,steer:0,brake:0,stunt:1},1.2);
assert(stop.peak<-.18,"stoppie con Frenar (reversa), pico="+stop.peak.toFixed(3));
const stop2=sim({throttle:0,steer:0,brake:1,stunt:1},1.2);
assert(stop2.peak<-.18,"stoppie con F. mano, pico="+stop2.peak.toFixed(3));
const lento=(()=>{const s={x:0,z:0,heading:0,speed:2,steer:0,lean:0,wheelie:0};
 for(let t=0;t<.4;t+=1/60)sandbox.Driving.advance(s,{throttle:1,steer:0,brake:0,stunt:1},bike,1/60);return s;})();
assert(lento.wheelie<.2,"sin velocidad no hay caballito instantáneo");

// --- Colocación: auditoría en el juego + fritanga fuera de la calle ---
const af=read("game/src/world/0412l-afinado65.js");
assert(af.includes("installAfinado65"),"módulo afinado65");
assert(af.includes("dx<6.3")&&af.includes("7.6"),"calzada libre: empuja a la acera");
assert(af.includes("dirtRoads"),"calles de tierra de Sandino auditadas");
assert(id60.includes("fz0=54.5"),"fritanga y mesas fuera de la calle de tierra");
assert(read("game/src/world/0412i-sandino54.js").includes("ningún monte en calzada"),"montes fuera de calzada y cruces");
assert(read("game/src/world/0442-gardens46.js").includes("Math.abs(z-c)<8"),"jardines fuera del cruce");
const manifest=JSON.parse(read("game/manifest.json"));
assert(manifest.segments.some(s=>s.path.endsWith("0412l-afinado65.js")),"módulo en el manifiesto");
assert(read("game/src/engine/0404-install42.js").includes("installAfinado65()"),"instalado en la cadena");

// --- Textura carretera: lienzo grande, tile grande, juntas y rodadura ---
const sandino=read("game/src/world/0412i-sandino54.js");
assert(sandino.includes("width:512,height:512"),"cemento 512");
assert(sandino.includes("uv[i]=uv[i]*su67+ou67"),"tile grande sin patrón visible (variación por tramo etapa 67)");
assert(sandino.includes("juntas de losa")&&sandino.includes("rodadura"),"juntas y desgaste");
assert(af.includes("Tierra variada Sandino65"),"tierra de Sandino variada");

// --- Color y fluidez sin bajar calidad ---
assert(af.includes("ipc.exposure=1.08")&&af.includes("globalSaturation=16"),"brillo y saturación diurnos");
assert(af.includes("doNotSyncBoundingInfo=true"),"estáticos sin resincronizar");
const stream=read("game/src/world/0428-stream-pass44.js");
assert(stream.includes("{r:178,max:20}"),"distancia de carga mayor");
assert(stream.includes("):2;"),"dos zonas por pasada");
assert(read("scripts/build_pwa.py").includes('version = "v73"'),"versión v73 (actualizada en etapa 67)");
console.log("ETAPA65_OK caballito="+cab.wheelie.toFixed(3)+" stoppie="+stop.peak.toFixed(3));
