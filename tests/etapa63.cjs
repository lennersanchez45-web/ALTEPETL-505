"use strict";
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert");
const root=path.join(__dirname,".."),read=p=>fs.readFileSync(path.join(root,p),"utf8");
const v4=read("game/src/vehicles/0286a-original-v4-runtime.js");
assert(v4.includes("maxAttempts"),"reintentos de descarga V4");
assert(v4.includes("Modelo omitido, el juego sigue sin él"),"secundario no bloquea");
assert(v4.includes("people.values().next().value"),"sustituto personaje");
assert(read("scripts/build_pwa.py").includes('version = "v76"'),"versión v73 (actualizada en etapa 67)");
console.log("ETAPA63_OK");
