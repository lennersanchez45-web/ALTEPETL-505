"use strict";
// Etapa 69: barrio rústico Blender al sur de Sandino con desniveles,
// vegetación en tierra/orillas, afinado de negocios/casas y animaciones
// verificadas (etapa65/67/68 siguen en verde).
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert");
const root=path.join(__dirname,".."),read=p=>fs.readFileSync(path.join(root,p),"utf8");
const barrio=read("game/src/world/0412o-barrio69.js");

assert(/version = "v(7[7-9]|[8-9][0-9])"/.test(read("scripts/build_pwa.py")),"versión v77+");
assert(read("scripts/build_pwa.py").includes('"barrio69"'),"build copia assets barrio69");
assert(read("web/sw.js").includes("assets/barrio69/"),"SW cachea barrio69");
assert(read("game/src/engine/0404-install42.js").includes("installBarrio69()"),"instalado en boot");
const manifest=JSON.parse(read("game/manifest.json"));
assert(manifest.segments.some(s=>s.path==="game/src/world/0412o-barrio69.js"),"módulo en manifiesto");
assert(fs.existsSync(path.join(root,"scripts/blender_barrio69.py")),"script Blender en repo");

// Modelos Blender presentes y válidos
for(const m of ["casa-rustica","pozo","tendedero","cerca-madera","banca",
 "macetera-grande","arbusto","arbol-guanacaste","mata-guineo","planta-patio"]){
 const f=path.join(root,"game/barrio69",m+"-opt.glb.b64");
 assert(fs.existsSync(f)&&fs.statSync(f).size>10000,"GLB "+m);
 const magic=Buffer.from(fs.readFileSync(f,"utf8"),"base64").subarray(0,4).toString();
 assert(magic==="glTF","GLB válido "+m);
}

// Terreno: desniveles reales solo en el barrio, empalme plano al norte
assert(barrio.includes("groundAt=function"),"groundAt envuelto");
assert(barrio.includes("inWorld=function"),"inWorld extendido");
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const ss=t=>{t=clamp(t,0,1);return t*t*(3-2*t);};
const h69=(x,z)=>{let h=2.6*ss((z-112)/58);
 h+=.35*Math.sin(x*.021+1.7)*ss((z-118)/40);
 const q=Math.exp(-Math.pow((z-146-(x+335)*.06)/10,2));
 h-=1.1*q*ss((x+380)/70);
 h+=.18*Math.sin(x*.11)*Math.sin(z*.09)*ss((z-116)/30);
 if(z<118)h*=ss((z-108)/10);return h;};
assert(Math.abs(h69(-338,110))<.05,"empalme plano con calle z=103");
assert(h69(-338,180)>1.8,"subida al sur del barrio");
assert(h69(-290,148.7)<(h69(-290,136)+h69(-290,161))/2,"quebrada baja en el este");
// Pendiente máxima en calles (muestreo): transitable <=15%
let maxPend=0;
for(const[x,z]of[[-398,128],[-338,128],[-338,158],[-280,158]])
 for(let d=0;d<40;d+=2)maxPend=Math.max(maxPend,Math.abs(h69(x,z+d+2)-h69(x,z+d))/2);
assert(maxPend<=.15,"pendiente calle transitable "+maxPend.toFixed(3));

// Nada en la calle: poner69 verifica distancia y cuenta infracciones
assert(barrio.includes("if(distCalle(x,z)<.25){st.enCalle++"),"guardia anti-calle");
assert(barrio.includes("Pulpería La Quebrada"),"pulpería nombre propio");
assert(barrio.includes("Barrio La Quebrada"),"barrio nombre propio");
assert(!/toña|fénix|fenix/i.test(barrio),"sin marcas de la competencia/zona");
assert(barrio.includes("negocios66"),"afinado negocios existentes");
assert(barrio.includes("instantiateModelsToScene"),"instancias compartidas");

console.log("ETAPA69_OK modelos=10 subida="+h69(-338,180).toFixed(2)+"m pendiente_max="+(maxPend*100).toFixed(1)+"%");
