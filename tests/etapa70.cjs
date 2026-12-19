"use strict";
// Etapa 70: casas y vegetación de todo el mapa con props Blender
// (porche de teja, ventana con rejas, puerta de tablón, cerca de patio,
// arbusto con flores, árbol de patio, enredadera, hamaca), colocados
// sin invadir la carretera ni tapar fachadas, con culling por distancia.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert");
const root=path.join(__dirname,".."),read=p=>fs.readFileSync(path.join(root,p),"utf8");
const casas=read("game/src/world/0412p-casas70.js");

assert(/version = "v(7[7-9]|[8-9][0-9])"/.test(read("scripts/build_pwa.py")),"versión v77+");
assert(read("scripts/build_pwa.py").includes('"casas70"'),"build copia assets casas70");
assert(read("web/sw.js").includes("assets/casas70/"),"SW cachea casas70");
assert(read("game/src/engine/0404-install42.js").includes("installCasas70()"),"instalado en boot");
const manifest=JSON.parse(read("game/manifest.json"));
assert(manifest.segments.some(s=>s.path==="game/src/world/0412p-casas70.js"),"módulo en manifiesto");
assert(fs.existsSync(path.join(root,"scripts/blender_casas70.py")),"script Blender en repo");

const modelos=["porche-teja","ventana-rejas","puerta-tablon","cerca-patio",
 "arbusto-flores70","arbol-patio70","enredadera70","hamaca-patio"];
let totalKB=0;
for(const m of modelos){
 const f=path.join(root,"game/casas70",m+"-opt.glb.b64");
 assert(fs.existsSync(f)&&fs.statSync(f).size>8000,"GLB "+m);
 const buf=Buffer.from(fs.readFileSync(f,"utf8"),"base64");
 assert(buf.subarray(0,4).toString()==="glTF","GLB válido "+m);
 totalKB+=buf.length/1024;
 assert(casas.includes("'"+m+"'"),"modelo usado "+m);
}
assert(totalKB<900,"modelos livianos en total "+totalKB.toFixed(0)+"KB");

// Nada en la carretera y vegetación sin tapar fachadas
assert(casas.includes("const enCalle70="),"guardia anti-calle");
assert(casas.includes("if(enCalle70(x,z)){st.rechazados++"),"rechaza calzada");
assert(casas.includes("blocked(x,z,op.r||.45"),"exige sitio libre en suelo");
assert(casas.includes("sin tapar la fachada"),"vegetación a lados/atrás");
assert(casas.includes("instantiateModelsToScene"),"instancias compartidas");
assert(casas.includes("st.activos=activos"),"culling medido");
assert(casas.includes("slice(0,150)"),"tope de casas para rendimiento");
assert(!/toña|fénix|fenix/i.test(casas),"sin marcas ajenas");

console.log("ETAPA70_OK modelos=8 totalKB="+totalKB.toFixed(0));
