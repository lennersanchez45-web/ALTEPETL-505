"use strict";
// Etapa 78: código PR #2 (optimización CPU) con fallos corregidos.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert"),vm=require("node:vm");
const root=path.join(__dirname,".."),read=p=>fs.readFileSync(path.join(root,p),"utf8");
assert(/version = "v(7[7-9]|[8-9][0-9])"/.test(read("scripts/build_pwa.py")),"versión v77+");
const tick=read("game/src/world/0085-tick-city.js");
assert(tick.includes("if(job){const dx=pos.x-job.x"),"distancia comisión también conduciendo");
assert(!tick.includes("if(job&&!driving){const dx"),"sin Infinity m conduciendo");
const mov=read("game/src/vehicles/0150-vehicle-movement27.js");
assert(!mov.split("\n").some(l=>!l.trim().startsWith("//")&&l.includes("fleetSnapshot25()")),"vehicleMovement27 no muta pool/caché");
// Comportamiento: pool reutilizado + vehicleMovement27 no lo altera.
const ctx={fleet:[{id:1,root:{position:{x:3,y:0,z:4}},width:2,length:4,heading:1,traffic:{},route:{axis:'x',dir:1},trafficSpeed:7}],current:null,driving:false,state:{speed:0}};
vm.createContext(ctx);
vm.runInContext(read("game/src/vehicles/0115-fleet-snapshot25.js"),ctx);
vm.runInContext(mov,ctx);
const snap=vm.runInContext("fleetSnapshot25()",ctx);
const before=JSON.stringify(snap);
ctx.fleet[0].root.position.x=99;
const m=vm.runInContext("vehicleMovement27(fleet[0])",ctx);
assert.strictEqual(m.x,99&&99,"movimiento directo actualizado");
assert.strictEqual(JSON.stringify(snap),before,"caché del frame intacta tras vehicleMovement27");
console.log("ETAPA78_OK pr2_corregido=Infinity+cache");
