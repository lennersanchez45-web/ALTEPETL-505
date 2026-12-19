"use strict";
// Etapa 75: hacienda al lado del barrio (sur, tierra) + optimización.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert");
const root=path.join(__dirname,".."),read=p=>fs.readFileSync(path.join(root,p),"utf8");
assert(/version = "v(7[7-9]|[8-9][0-9])"/.test(read("scripts/build_pwa.py")),"versión v77+");
const hac=read("game/src/world/0412s-hacienda74.js");
assert(hac.includes("const CX=-338,CZ=228"),"hacienda al sur del barrio, no en la avenida");
assert(!hac.includes("CX=-234"),"sin centro viejo en la ciudad");
assert(hac.includes("Camino de tierra entrada hacienda"),"entrada por camino de tierra");
assert(hac.includes("audit75")&&hac.includes("sitioViejo"),"auditoría vegetación fuera de carretera");
assert(hac.includes("fusionarInstancias75(raicesGanado75"),"ganado fusionado");
const merge=read("game/src/rendering/0102-merge-detail23.js");
assert(merge.includes("function fusionarInstancias75"),"helper de fusión por celdas");
assert(read("game/src/world/0412p-casas70.js").includes("fusionarInstancias75(colocados"),"casas70 fusionado");
assert(read("game/src/world/0412o-barrio69.js").includes("fusionarInstancias75(raices69"),"barrio69 fusionado");
assert(read("game/src/rendering/0038-make-detail-group.js").includes("cx75"),"detalle por celdas");
assert(read("game/src/world/0209-install-world31.js").includes("cx75"),"culling por celda");
assert(read("game/src/engine/0248-install-image35.js").includes("refreshRate=moving?1:2"),"sombras cada 2 cuadros");
console.log("ETAPA75_OK hacienda_sur_barrio fusion_celdas sombras2");
