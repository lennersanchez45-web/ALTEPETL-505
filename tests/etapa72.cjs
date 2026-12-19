"use strict";
// Etapa 72: Barrio La Quebrada con 4 arquitecturas de pueblo nicaraguense
// modeladas en Blender con curvas (arcos, techos abovedados/ondulados,
// esquinas redondeadas, mirador curvo), rotando por solar.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert");
const root=path.join(__dirname,".."),read=p=>fs.readFileSync(path.join(root,p),"utf8");
const barrio=read("game/src/world/0412o-barrio69.js");
assert(/version = "v(7[7-9]|[8-9][0-9])"/.test(read("scripts/build_pwa.py")),"versión v77+");
assert(fs.existsSync(path.join(root,"scripts/blender_barrio72.py")),"script Blender 72");
const script=read("scripts/blender_barrio72.py");
for(const fn of ["arco","techo_curvo","techo_ondulado","ventana_arco","porche_arcos"])
 assert(script.includes("def "+fn),"curva "+fn);
let total=0;
for(const m of ["casa-adobe-arco","casa-tablon-zinc","casa-taquezal","casa-bloque-color"]){
 const f=path.join(root,"game/barrio69",m+"-opt.glb.b64");
 assert(fs.existsSync(f)&&fs.statSync(f).size>10000,"GLB "+m);
 assert(Buffer.from(fs.readFileSync(f,"utf8"),"base64").subarray(0,4).toString()==="glTF","GLB válido "+m);
 assert(barrio.includes("'"+m+"'"),"variante en juego "+m);
 total+=fs.statSync(f).size;
}
assert(barrio.includes("variantes72[idx72++%variantes72.length]"),"rotación por solar");
assert(barrio.includes("poner69('casa-rustica'"),"respaldo casa69 si falla GLB");
assert(barrio.includes("if(distCalle(x,z)<.25){st.enCalle++"),"nada en la calle");
assert(barrio.includes("instantiateModelsToScene"),"instancias compartidas");
console.log("ETAPA72_OK variantes=4 totalKB="+Math.round(total/1024));
// Sin letrero grande de misiones y sin paredes invisibles en el barrio
const guia=read("game/src/world/0412q-guia71.js");
assert(!guia.includes("max-width:min(92vw,430px)"),"sin letrero grande");
assert(guia.includes("max-width:46vw")&&guia.includes("border-radius:999px"),"píldora discreta");
assert(!barrio.includes("addWorldBox(-398.6"),"sin pared invisible oeste");
assert(barrio.includes("salida calle central sur libre"),"hueco calle central");
assert(barrio.includes("salidas este libres"),"huecos calles este");
assert(barrio.includes("st.salidasLibres72=true"),"salidas libres marcadas");
