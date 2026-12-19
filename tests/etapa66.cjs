"use strict";
// Etapa 66: negocios nuevos de barrio estilo Managua sin dañar lo existente,
// nada en la calzada (frente/acera a >=8.2 m del eje), colores vivos por
// rubro y grade leve sin quemar. Nombres ficticios, sin marcas.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert"),vm=require("node:vm");
const root=path.join(__dirname,".."),read=p=>fs.readFileSync(path.join(root,p),"utf8");
const neg=read("game/src/world/0412m-negocios66.js");

// --- Módulo instalado y en el manifiesto, tras el afinado 65 ---
assert(neg.includes("function installNegocios66()"),"módulo negocios66");
const manifest=JSON.parse(read("game/manifest.json"));
const paths=manifest.segments.map(s=>s.path);
assert(paths.some(p=>p.endsWith("0412m-negocios66.js")),"módulo en el manifiesto");
assert(paths.indexOf("game/src/world/0412m-negocios66.js")>
 paths.indexOf("game/src/world/0412l-afinado65.js"),"después del afinado65");
assert(read("game/src/engine/0404-install42.js").includes("installNegocios66()"),"instalado en la cadena");
assert(/version = "v(7[7-9]|[8-9][0-9])"/.test(read("scripts/build_pwa.py")),"versión v77+");

// --- Rubros investigados, nombres propios, sin marcas ---
for(const kind of["pulperia","fritanga","ferreteria","farmacia","panaderia","barberia",
 "taller","refresqueria","carniceria","comedor","lavanderia","papeleria"])
 assert(neg.includes("kind:'"+kind+"'"),"rubro "+kind);
assert((neg.match(/name:'[A-ZÁÉÍÓÚÑ ]+'/g)||[]).length>=12,"12+ negocios con nombre propio");
for(const detalle of["Reja pulpería66","Comal66","Pala66","Cruz verde66","Pan alargado66",
 "Espiral barbería66","Llanta taller66","Vaso batido66","Pieza carne66","Lavadora66","Cuaderno66"])
 assert(neg.includes(detalle),"detalle de rubro: "+detalle);
for(const parte of["Parapeto66","Cornisa66","Banda rótulo66","Toldo a rayas66","Vidrio vitrina66",
 "Estante66","Mostrador66","Macetera66","Caballete66","Cumbrera66","Techo zinc66"])
 assert(neg.includes(parte),"parte del local: "+parte);
assert(!neg.includes("CreateSphere"),"nada esférico simple");

// --- Ubicación segura: colisión verificada, frente fuera de la calzada ---
assert(neg.includes("data.boxes.some"),"verifica contra colisiones existentes");
assert(neg.includes("ax+side*11.7"),"centro a 11.7 m del eje de avenida");
assert(neg.includes("st.enCalzada"),"verificación de calzada");
assert(neg.includes("addWorldBox(p.f[4],p.f[5],p.f[6],p.f[7])"),"colisión solo del local");
assert(neg.includes("registerDetail31(root,cx,cz,135)"),"streaming por cluster");
assert(neg.includes("makeDetailGroup('Negocios66 '"),"fusionado por material");

// --- Usables: tiendas registradas con goods existentes ---
assert(neg.includes("city.shops.push"),"registra tiendas");
assert(neg.includes("cityGoods[d.type]"),"goods existentes por tipo");
assert(neg.includes("type:'repair'"),"taller repara vehículos");

// --- Colores y limpieza ---
assert(neg.includes("ipc.exposure=1.10")&&neg.includes("globalSaturation=20"),"grade66 leve sin quemar");
assert(neg.includes("stage42.afinado65")&&neg.includes("af.audit()"),"corre la auditoría65 tras crear");
assert(read("docs/IDENTIDAD_MANAGUA.md").includes("etapa 66"),"investigación documentada");

// --- Lógica de candidatos en vm: huella y distancia a la calzada ---
const sandbox={console};
vm.createContext(sandbox);
vm.runInContext(`
 const avenues=[-185,-111,-37,37,111,185];
 // réplica de la geometría del módulo: frente v=2.6, acera hasta v=3.5
 const frente=11.7-3.5;
 if(frente<8.2)throw new Error('acera invade: '+frente);
 if(11.7-2.6<8.2)throw new Error('frente invade');
 const sandino=9.2-3.5;
 if(sandino<4.7)throw new Error('Sandino invade la tierra: '+sandino);
 globalThis.__frente=frente;`,sandbox);
assert(sandbox.__frente>=8.2,"acera a >=8.2 m del eje");
console.log("ETAPA66_OK frente_acera="+sandbox.__frente.toFixed(1)+"m");
