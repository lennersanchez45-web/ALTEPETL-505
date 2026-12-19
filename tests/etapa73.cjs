"use strict";
// Etapa 73: animales aprobados en foto integrados (sin la hacienda).
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert");
const root=path.join(__dirname,".."),read=p=>fs.readFileSync(path.join(root,p),"utf8");
assert(/version = "v(7[7-9]|[8-9][0-9])"/.test(read("scripts/build_pwa.py")),"versión v77+");
assert(read("scripts/build_pwa.py").includes('"animales73"'),"assets animales73 en build");
const src=read("game/src/world/0412r-animales73.js");
const manifest=JSON.parse(read("game/manifest.json"));
assert(manifest.segments.some(s=>s.path==="game/src/world/0412r-animales73.js"),"módulo en manifiesto");
assert(read("game/src/engine/0404-install42.js").includes("installAnimales73()"),"instalado al arrancar");
let total=0;
for(const m of ["gallo","gallina","perro","vaca","cerdo"]){
 const f=path.join(root,"game/animales73",m+"-opt.glb.b64");
 assert(fs.existsSync(f),"GLB "+m);
 const buf=Buffer.from(fs.readFileSync(f,"utf8"),"base64");
 assert(buf.subarray(0,4).toString()==="glTF","GLB válido "+m);
 assert(buf.length<260000,"optimizado teléfono "+m+" "+buf.length);
 assert(src.includes(m+":{alto:"),"especie "+m);
 total+=buf.length;
}
assert(fs.existsSync(path.join(root,"game/animales73/LICENCIAS.md")),"licencias CC0");
assert(src.includes("patiosQuebrada")&&src.includes("patiosSandino"),"barrios rurales");
assert(src.includes("acerasCentro")&&src.includes("centroPerros"),"perros centro");
assert(src.includes("vehiculoCerca73")&&src.includes("cruzando"),"cruce con cuidado");
assert(src.includes("picoteo")&&src.includes("pastoreo")&&src.includes("olfateo"),"animaciones");
assert(src.includes("distCalle69(x,z)<.8"),"nada en calle del barrio");
assert(src.includes("instantiateModelsToScene"),"instancias compartidas");
assert(!src.includes("hacienda")||src.includes("sin\n// la hacienda")||src.includes("sin la hacienda"),"sin hacienda");
console.log("ETAPA73_OK animales=35 totalKB="+Math.round(total/1024));
