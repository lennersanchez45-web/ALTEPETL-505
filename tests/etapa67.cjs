"use strict";
// Etapa 67: debug ?debug=1 sin persistir, instrumentación perezosa, cemento
// anti-repetición por tramo, lean del piloto y gait Idle/Walk/Run suavizado.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert"),vm=require("node:vm");
const root=path.join(__dirname,".."),read=p=>fs.readFileSync(path.join(root,p),"utf8");
const perf=read("game/src/engine/0271-install-performance39.js");
const tele=read("game/src/engine/0269-update-telemetry39.js");
const diag=read("game/src/engine/0457-install-runtime-diagnostics09.js");
const boot=read("game/src/core/0464-trystatement.js");
const sandino=read("game/src/world/0412i-sandino54.js");
const afinado=read("game/src/world/0412l-afinado65.js");
const walk=read("game/src/characters/0299-walk-pose.js");
const human=read("game/src/characters/0311-human-walk.js");
const app=read("web/app.js");

assert(/version = "v(7[7-9]|[8-9][0-9])"/.test(read("scripts/build_pwa.py")),"versión v77+");

// --- 1) ?debug=1 fuerza panel sin persistir; métricas window solo en debug ---
assert(perf.includes("get('debug')==='1'"),"parsea ?debug=1");
assert(perf.includes("select.value=debug67?'on':pref"),"debug fuerza panel");
assert(perf.includes("if(!debug67)try{localStorage.setItem"),"debug no persiste preferencia");
assert(perf.includes("if(debug67)window.__naguaDebug67"),"métricas window solo debug");
assert(app.includes('get("debug") === "1"')&&app.includes("&debug=1"),"portada propaga debug");

// --- 2) Instrumentación perezosa: solo panel visible / medición explícita ---
assert(!perf.includes("panel.append(panel);\n if(typeof B.SceneInstrumentation"),"no crea instrumentación al instalar");
assert(perf.includes("ensureInstrumentation67")&&perf.includes("releaseInstrumentation67"),"crear/liberar perezoso");
assert(perf.includes("if(on){ensureInstrumentation67()"),"solo al mostrar panel");
assert(perf.includes("else releaseInstrumentation67()"),"libera al ocultar");
assert(tele.includes("if(!stage39.panelVisible)return"),"sin DOM ni ordenación con panel oculto");
assert(boot.includes("()=>stage39.sceneInstrument"),"diagnóstico recibe getter, no valor viejo");
assert(diag.includes("stage39.ensureInstrumentation67?.()"),"medición explícita crea instrumentación");
assert(diag.includes("stage39.releaseInstrumentation67?.()"),"y la libera si el panel sigue oculto");

// --- 3) Cemento anti-repetición: 2 variaciones + UV por tramo, calle clara ---
assert(sandino.includes("cementoTex67('Cemento centro59',6517)"),"variación A semilla 65");
assert(sandino.includes("cementoTex67('Cemento centro67',90210)"),"variación B etapa 67");
assert(sandino.includes("uv[i]=uv[i]*su67+ou67"),"UV propio por tramo");
assert(sandino.includes("'#a9aeb4'"),"calle clara granulizada se mantiene");
// Hash de tramo: encuadres distintos entre tramos vecinos (réplica exacta)
const encuadres=new Set();
for(const axis of["x","z"])for(const c0 of[-37,37])for(let t0=-196;t0<196;t0+=56){
 let h=(Math.imul(t0+196,2654435761)^(c0*97)^(axis==="x"?0x9e37:0x51f7))>>>0;
 const rnd=()=>{h=(Math.imul(h,1664525)+1013904223)>>>0;return h/4294967296;};
 const su=(1.7+rnd()*.6)*(rnd()<.5?-1:1),sv=(8.6+rnd()*2.8)*(rnd()<.5?-1:1);
 const ou=rnd()*4,ov=rnd()*10;
 assert(Math.abs(su)>=1.7&&Math.abs(su)<=2.3,"escala U en rango");
 assert(Math.abs(sv)>=8.6&&Math.abs(sv)<=11.4,"escala V en rango");
 encuadres.add([su,sv,ou,ov].map(x=>x.toFixed(3)).join("/"));
}
assert(encuadres.size===28,"28 tramos, 28 encuadres distintos: "+encuadres.size);

// --- 4) Animaciones: lean piloto sincronizado y gait con histéresis ---
assert(afinado.includes("state.lean||0)*.35"),"lean piloto desde state.lean");
assert(afinado.includes("Math.abs(w)*2.2"),"atenuado en caballito/stoppie");
assert(afinado.includes("player.root.rotation.x+=w*.45"),"pirueta 65 intacta");
assert(walk.includes("gait67")&&walk.includes("speedRatio"),"gait suavizado con ratio de clip");
assert(human.includes("return walkPose(person,speed,dt)"),"humanWalk delega, sin duplicar");

// Lógica real de walkPose en vm: histéresis y ratio
const sandbox={console,clips:[]};
vm.createContext(sandbox);
vm.runInContext(`
 const originalV4={setClip:(p,name,repeat,speed)=>{p.v4.active=name;p.v4.playing={speedRatio:speed};}};
 ${walk}
 const p={v4:{}};
 const seq=[[0,'Idle'],[1.4,'Walk'],[0.1,'Walk'],[0,'Idle'],[3.6,'Run'],[2.5,'Run'],[1.4,'Walk']];
 let out=[];
 for(const [v] of seq){for(let i=0;i<40;i++)walkPose(p,v,1/30);out.push(p.v4.active);}
 globalThis.__out=out;globalThis.__ratio=p.v4.playing.speedRatio;
 // rozando el umbral no parpadea: 0,10 m/s desde Idle se queda Idle
 const q={v4:{}};for(let i=0;i<60;i++)walkPose(q,.10,1/30);
 globalThis.__quiet=q.v4.active;`,sandbox);
assert.deepStrictEqual([...sandbox.__out],["Idle","Walk","Walk","Idle","Run","Run","Walk"],
 "histéresis Idle/Walk/Run: "+sandbox.__out);
assert(sandbox.__quiet==="Idle","sin parpadeo rozando umbral");
assert(sandbox.__ratio>=.7&&sandbox.__ratio<=1.35,"ratio Walk acotado");

// Lean: tope ±0,17 rad y anulado en pirueta plena (réplica de la fórmula)
const lean67=(lean,w)=>Math.max(-.17,Math.min(.17,lean*.35))*(1-Math.min(1,Math.abs(w)*2.2));
assert(Math.abs(lean67(.49,0)-.17)<1e-9,"tope de lean piloto");
assert(lean67(.49,.47)===0,"sin lean extra en caballito pleno");
assert(lean67(0,0)===0,"recto sin lean");

console.log("ETAPA67_OK tramos="+encuadres.size+" gait="+sandbox.__out.join(">"));
