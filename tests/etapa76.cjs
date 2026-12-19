"use strict";
// Etapa 76: optimización (fusión tardía + materiales congelados) y cámara suavecita.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert");
const root=path.join(__dirname,".."),read=p=>fs.readFileSync(path.join(root,p),"utf8");
assert(/version = "v(7[7-9]|[8-9][0-9])"/.test(read("scripts/build_pwa.py")),"versión v77+");
const merge=read("game/src/rendering/0102-merge-detail23.js");
assert(merge.includes("function optim76()"),"pasada de optimización 76");
assert(merge.includes("mat.freeze()"),"materiales estáticos congelados");
assert(merge.includes("g.list.length<2"),"solo fusiona grupos de 2+");
assert(merge.includes("m.skeleton||m.morphTargetManager"),"excluye animados");
const install=read("game/src/engine/0404-install42.js");
assert(install.includes("optim76()"),"optim76 instalada");
const follow=read("game/src/core/0371-follow.js");
assert(follow.includes("riding?5.2:3.8"),"giro de cámara suave");
assert(follow.includes("riding?5.5:4.2"),"offset de cámara suave");
assert(!follow.includes("riding?9:6"),"sin tasas duras anteriores");
const people=read("game/src/characters/0126-update-people25.js");
assert(people.includes("_det76"),"peatones sin setEnabled repetido");
console.log("ETAPA76_OK fusion_tardia materiales_congelados camara_suave peatones");
