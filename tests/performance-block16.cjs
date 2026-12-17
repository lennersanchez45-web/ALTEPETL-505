// Bloque 16: snapshot de tráfico compartido por frame + groundAt único en colisión.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
let snapshotBuilds=0,plans=0;
const cars=Array.from({length:18},(_,i)=>({id:i,bike:false,length:4,width:2,trafficSpeed:5,spin:0,radius:.35,route:{axis:'x',dir:1,lane:0,center:0,min:-200,max:200},root:{position:{x:i*10,z:0,y:0,set(x,y,z){this.x=x;this.y=y;this.z=z;}}},parts:{wheelFL:{rotation:{x:0}}}}));
const ctx={
 console,gameplayTime:0,scene:{getFrameId:()=>ctx.frame},frame:0,
 pedestrians:Array.from({length:30},(_,i)=>({root:{position:{x:i,z:50,y:0}}})),
 city:{actors:[]},homeMode:false,driving:false,
 player:{root:{position:{x:0,z:90,y:0}}},current:cars[0],
 fleetSnapshot25(){snapshotBuilds++;return cars.map(v=>({id:v.id,x:v.root.position.x,z:0,y:0,width:2,length:4,axis:'x',dir:1,active:true,speed:5}));},
 simulation25:{traffic:{locks:new Map(),plan(snap,all,people){plans++;assert(all.some(o=>o.id===snap.id));assert.equal(people.length,31);return{speed:6,reason:'cruise',moveLimit:Infinity};}}},
 overpass50:{installed:false},trafficPhase28:()=>'green',
 Logic25:{extent:(o,axis)=>(axis==='x'?o.length:o.width)/2},
 clamp:(v,a,b)=>Math.max(a,Math.min(b,v)),blocked:()=>false,groundAt:()=>0,traffic23:{respawns:0},
};
vm.createContext(ctx);
vm.runInContext(read('game/src/vehicles/0116-step-traffic25.js'),ctx);
for(let f=0;f<60;f++){ctx.frame=f;ctx.gameplayTime=f/60;for(const v of cars)ctx.stepTraffic25(v,1/60);}
assert.equal(plans,18*60);
assert.equal(snapshotBuilds,60,'snapshot debe construirse 1 vez por frame, no por vehículo: '+snapshotBuilds);
const contact=read('game/src/core/0011-contact40.js');
assert.equal((contact.match(/groundAt\(x,z\)/g)||[]).length,1,'groundAt debe muestrearse una sola vez');
assert(read('game/src/vehicles/0168-step-traffic29.js').includes('trafficPeopleRefs25()'));
console.log('performance-block16 ok snapshotBuilds='+snapshotBuilds+' plans='+plans+' (antes: '+(18*60)+' snapshots)');
