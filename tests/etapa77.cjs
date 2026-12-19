"use strict";
// Etapa 77: 12 vehículos aprobados integrados (ruedas separadas, tráfico,
// estacionados en acera, reparto delivery).
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert");
const root=path.join(__dirname,".."),read=p=>fs.readFileSync(path.join(root,p),"utf8");
assert(/version = "v(7[7-9]|[8-9][0-9])"/.test(read("scripts/build_pwa.py")),"versión v77+");
assert(read("scripts/build_pwa.py").includes('"vehiculos77"'),"assets vehiculos77 en build");
const src=read("game/src/world/0412t-vehiculos77.js");
const manifest=JSON.parse(read("game/manifest.json"));
assert(manifest.segments.some(s=>s.path==="game/src/world/0412t-vehiculos77.js"),"módulo en manifiesto");
assert(read("game/src/engine/0404-install42.js").includes("installVehiculos77()"),"instalado al arrancar");
const MODELOS=["moto-delivery","moto-roja","scooter","moto-cross","pickup-azul",
 "pickup-campo","taxi","sedan","hatchback","suv","van-reparto","microbus"];
let total=0;
for(const m of MODELOS){
 const f=path.join(root,"game/vehiculos77",m+"-opt.glb.b64");
 assert(fs.existsSync(f),"GLB "+m);
 const buf=Buffer.from(fs.readFileSync(f,"utf8"),"base64");
 assert(buf.subarray(0,4).toString()==="glTF","GLB válido "+m);
 assert(buf.length<800000,"optimizado teléfono "+m+" "+buf.length);
 const texto=buf.toString("latin1");
 assert(texto.includes("rueda_del"),"ruedas delanteras separadas "+m);
 assert(texto.includes("rueda_tra"),"ruedas traseras separadas "+m);
 assert(texto.includes("carroceria"),"carrocería "+m);
 assert(src.includes("'"+m+"':"),"catálogo "+m);
 total+=buf.length;
}
for(const m of ["pickup-azul","suv","van-reparto"]){
 const buf=Buffer.from(read("game/vehiculos77/"+m+"-opt.glb.b64"),"base64");
 assert(buf.toString("latin1").includes("placa_nagua"),"placa sobre emblema "+m);
}
assert(fs.existsSync(path.join(root,"game/vehiculos77/LICENCIAS.md")),"licencias CC0");
assert(src.includes("ESTACIONADOS77")&&src.includes("huecoAcera77"),"estacionados en acera");
assert(src.includes("TRAFICO77")&&src.includes("streamV4=true"),"tráfico con streaming");
assert(src.includes("fleet.push(v)"),"conducibles en la flota");
assert(src.includes("r.mesh.rotation.x=v.veh77.giro"),"ruedas ruedan");
assert(src.includes("r.pivote.rotation.y"),"delanteras giran");
assert(src.includes("moto-delivery")&&src.includes("reparto77")&&
 src.includes("city.state.cash+=reparto77.paga"),"reparto delivery paga");
assert(src.includes("instantiateModelsToScene"),"instancias compartidas");
console.log("ETAPA77_OK vehiculos=12 totalKB="+Math.round(total/1024));
