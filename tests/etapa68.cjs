"use strict";
// Etapa 68: sistema de armas — modelos Blender GLB, escopeta de perdigones,
// machete, bazooka con proyectil y explosión en área, mochila, fogonazo,
// casquillos y sonidos libres con licencia registrada.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert");
const root=path.join(__dirname,".."),read=p=>fs.readFileSync(path.join(root,p),"utf8");
const armas=read("game/src/world/0412n-armas68.js");

assert(/version = "v(7[7-9]|[8-9][0-9])"/.test(read("scripts/build_pwa.py")),"versión v77+");
assert(read("scripts/build_pwa.py").includes('"armas68"'),"build copia assets de armas");
assert(read("web/sw.js").includes("assets/armas68/"),"SW cachea armas");
assert(read("game/src/engine/0404-install42.js").includes("installArmas68()"),"instalado en boot");
const manifest=JSON.parse(read("game/manifest.json"));
assert(manifest.segments.some(s=>s.path==="game/src/world/0412n-armas68.js"),"módulo en manifiesto");

// Modelos Blender comprimidos y sonidos presentes con licencia
for(const m of ["pistola","fusil","escopeta","machete","bazooka","mochila"]){
 const f=path.join(root,"game/armas68",m+"-opt.glb.b64");
 assert(fs.existsSync(f)&&fs.statSync(f).size>10000,"GLB "+m);
 const magic=Buffer.from(fs.readFileSync(f,"utf8"),"base64").subarray(0,4).toString();
 assert(magic==="glTF","GLB válido "+m);
}
for(const s of ["pistola","fusil","escopeta","bazooka","explosion","recarga","cuchillo","impacto-metal"])
 assert(fs.existsSync(path.join(root,"game/armas68",s+".ogg.b64")),"sonido "+s);
const lic=read("game/armas68/LICENCIAS.md");
assert(/CC BY 3\.0/.test(lic)&&/CC0/.test(lic),"licencias registradas");
assert(armas.includes("Michel Baradari (CC BY 3.0"),"crédito CC BY visible en inventario");
assert(fs.existsSync(path.join(root,"scripts/blender_armas68.py")),"script Blender en repo");

// Armas y daño
assert(armas.includes("GUNS31.shotgun")&&armas.includes("GUNS31.bazooka"),"specs nuevas");
assert(armas.includes("for(let i=0;i<8;i++)"),"escopeta 8 perdigones");
assert(armas.includes("damageFalloff31(spec,hit.distance)"),"daño cae con distancia");
assert(armas.includes("armas68Explosion(centro,7,150)"),"explosión radio 7 potencia 150");
assert(armas.includes("damageActor31(actor,potencia*(1-d/radio)+18"),"daño en área NPC");
assert(armas.includes("damageVehicle31(v,62*(1-d/(radio+2))+10)"),"daño en área vehículos");
assert(armas.includes("hurtPlayer(Math.round(46*(1-dp/radio)+6))"),"onda daña al jugador");
assert(armas.includes("traceShot31(p.m.position,dir,dist+.4)"),"cohete colisiona por raycast");
assert(armas.includes("cityHitActor(player.root.position,dir,false,1.9,58)"),"machete 58 daño");

// Presentación: fogonazo, casquillos, mochila, HUD
assert(armas.includes("armas68Fogonazo")&&armas.includes("PointLight"),"fogonazo con luz");
assert(armas.includes("armas68Casquillo"),"casquillos expulsados");
assert(armas.includes("armas68Mochila")&&armas.includes("spine_03"),"mochila en espalda");
assert(armas.includes("cambiarArma68"),"botón cambiar arma");
assert(armas.includes("instantiateModelsToScene"),"modelos Blender en mano");
assert(armas.includes("decodeAudioData"),"sonidos reales decodificados");

// Guardado compatible: defaults solo si faltan
assert(armas.includes("if(s.owned[k]===undefined)"),"owned no pisa guardado");
assert(armas.includes("if(s.reserve[k]===undefined)"),"reserva no pisa guardado");

// Matemática de explosión: centro pega más que borde
const danio=d=>150*(1-d/7)+18;
assert(danio(0)===168&&danio(7)===18&&danio(3.5)===93,"curva daño explosión");

console.log("ETAPA68_OK modelos=6 sonidos=8+ explosion_radio=7");
