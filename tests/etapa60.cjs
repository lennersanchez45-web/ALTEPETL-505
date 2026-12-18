"use strict";
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert");
const root=path.join(__dirname,".."),read=p=>fs.readFileSync(path.join(root,p),"utf8");
const s=read("game/src/world/0412k-identidad60.js");
for(const t of ["ALTO","CEDA EL","SIGA","ESCUELA","PARADA","Atlas señales60",
 "Árboles de colores60","FRITANGA","DEL LAGO 2C AL SUR","caballito60","stoppie60",
 "humanWalk","Relieve cemento60","installIdentidad60"])
 assert(s.includes(t),"falta "+t);
assert(read("game/src/engine/0404-install42.js").includes("installIdentidad60()"));
assert(read("game/manifest.json").includes("0412k-identidad60.js"));
assert(!s.includes("adoquín"),"sin adoquín en centro");
console.log("ETAPA60_OK");
