"use strict";
// Etapa 71: primeros 10 minutos guiados + rotación anti-farmeo.
// Ejecuta la lógica pura Guia71 en vm y verifica migración, pasos de la
// guía, bloqueo de repetición inmediata y que no se toca economía.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert"),vm=require("node:vm");
const root=path.join(__dirname,".."),read=p=>fs.readFileSync(path.join(root,p),"utf8");
const src=read("game/src/world/0412q-guia71.js");

assert(/version = "v(7[7-9]|[8-9][0-9])"/.test(read("scripts/build_pwa.py")),"versión v77+");
assert(read("game/src/engine/0404-install42.js").includes("installGuia71()"),"instalado en boot");
const manifest=JSON.parse(read("game/manifest.json"));
assert(manifest.segments.some(s=>s.path==="game/src/world/0412q-guia71.js"),"módulo en manifiesto");
// Rendimiento: evaluación a 5 Hz, sin mallas nuevas ni objetos en calle
assert(src.includes("gameplayTime-ultimaEval<.2"),"guía a 5 Hz, sin costo por frame");
assert(!/MeshBuilder|CreateBox|CreateSphere|addWorldBox/.test(src),"sin mallas ni colisiones nuevas");
assert(src.includes("disponible tras otra comisión"),"UI explica la rotación");
assert(src.includes("waypoint.guia71"),"marcador de guía no pisa destino del jugador");

const ctx={};vm.createContext(ctx);vm.runInContext(src,ctx);
const G=ctx.Guia71;assert(G,"Guia71 definido");

// Migración compatible
assert.strictEqual(G.estadoInicial({jobsDone:0,job:null}).paso,"taller","nuevo empieza en taller");
assert.strictEqual(G.estadoInicial({jobsDone:5,job:null}).paso,"cerrada","partida vieja no se molesta");
assert.strictEqual(G.estadoInicial({jobsDone:0,job:{id:"cacao"}}).paso,"entregar","con comisión activa va a entregar");
assert.strictEqual(G.estadoInicial({jobsDone:9,guia71:{paso:"segunda",primera:"cacao"}}).paso,"segunda","guardado con guía se respeta");
assert.strictEqual(G.estadoInicial(null).paso,"cerrada","sin estado no rompe");

// Flujo completo de la guía: taller → entregar → segunda → entregar2 → cerrada
const s={jobsDone:0,job:null,guia71:G.estadoInicial({jobsDone:0,job:null}),ultimaComision71:null};
let obj=G.objetivo(s);
assert(obj&&obj.x===-339.35&&obj.z===22,"paso 1 apunta al Taller de Motos");
assert(/Entrar · Taller de Motos/.test(obj.texto),"paso 1 dice qué tocar");
G.alAceptar(s,"cacao");assert.strictEqual(s.guia71.paso,"entregar");
s.job={id:"cacao",x:-26,z:90,reward:140};
obj=G.objetivo(s);assert(obj&&obj.x===-26&&obj.z===90,"paso 2 apunta al puesto de cacao");
G.alCobrar(s,"cacao");s.job=null;s.jobsDone=1;
assert.strictEqual(s.guia71.paso,"segunda","tras cobrar guía a segunda actividad");
assert.strictEqual(s.ultimaComision71,"cacao","rotación registrada");
obj=G.objetivo(s);assert(obj&&obj.x===-331.35,"paso 3 apunta a Farmacia Sandino (distinta)");
G.alAceptar(s,"medicina");assert.strictEqual(s.guia71.paso,"entregar2");
s.job={id:"medicina",x:-26,z:90,reward:170};
G.alCobrar(s,"medicina");s.job=null;
assert.strictEqual(s.guia71.paso,"cerrada","guía se cierra tras la segunda entrega");
assert.strictEqual(G.objetivo(s),null,"sin objetivo con guía cerrada");

// Anti-farmeo: la última cobrada no se repite; las otras sí
assert(G.bloqueada(s,"medicina"),"medicina bloqueada tras cobrarla");
assert(!G.bloqueada(s,"almuerzo")&&!G.bloqueada(s,"cacao"),"otras comisiones libres");
const granja={ultimaComision71:"almuerzo"};
assert(G.bloqueada(granja,"almuerzo"),"almuerzo 16m no farmeable en cadena");
assert(!G.bloqueada({ultimaComision71:null},"almuerzo"),"sin historial nada bloqueado");
assert(!G.bloqueada(s,"inventada")&&!G.bloqueada(null,"cacao"),"ids raros no rompen");

// Integración con CityRules.buy real (0064): bloqueo + cobro + guardado
const ctx2={Logic25:{report(){}}};vm.createContext(ctx2);
vm.runInContext(read("game/src/world/0064-city-rules.js"),ctx2);
vm.runInContext(src.replace("function installGuia71","function installGuia71SinUso"),ctx2);
const CR=ctx2.CityRules,G2=ctx2.Guia71;
const st=CR.create();st.guia71=G2.estadoInicial(st);st.ultimaComision71=null;
// Simula el envoltorio de installGuia71 sobre buy
const buyAntes=CR.buy;
CR.buy=function(s2,item){
 if(item&&item.type==="job"&&G2.bloqueada(s2,item.id))return false;
 const jobId=s2.job?s2.job.id:null;const ok=buyAntes(s2,item);
 if(ok&&item){if(item.type==="job")G2.alAceptar(s2,item.id);
  if(item.type==="delivery")G2.alCobrar(s2,jobId);}
 return ok;};
const almuerzo={id:"almuerzo",title:"Almuerzo caliente",type:"job",price:0,x:-339.35,z:22,reward:90};
const cacao={id:"cacao",title:"Repuesto de moto",type:"job",price:0,x:-26,z:90,reward:140};
assert(CR.buy(st,almuerzo),"acepta almuerzo");
assert(CR.buy(st,{type:"delivery",price:0,reward:90}),"cobra almuerzo");
assert.strictEqual(st.cash,1090,"recompensa intacta C$90");
assert(!CR.buy(st,almuerzo),"almuerzo repetido bloqueado");
assert(CR.buy(st,cacao),"otra comisión sí se acepta");
assert(CR.buy(st,{type:"delivery",price:0,reward:140}),"cobra cacao");
assert(CR.buy(st,almuerzo),"tras otra comisión almuerzo vuelve");
assert.strictEqual(st.jobsDone,2,"jobsDone cuenta normal");
// Guardado esquema 1: los campos nuevos viajan en state sin romper load
const raw=JSON.parse(JSON.stringify({schema:1,state:st}));
assert(raw.state.guia71&&raw.state.ultimaComision71==="cacao","guía y rotación persistentes en guardado");
const cargado=CR.load(raw);assert.strictEqual(cargado.jobsDone,2,"load viejo sigue funcionando");

console.log("ETAPA71_OK guia=4pasos rotacion=almuerzo-bloqueado migracion=ok");
