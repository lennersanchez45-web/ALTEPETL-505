// Bloque 17: rocas y juncos del lago residen solo cerca de la orilla.
// Antes: 60 vértices x 1051 instancias + 198 x 114 = 85.632 vértices/frame
// activos también en el spawn, tierra adentro y tapados por la niebla.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const src=read('game/src/world/0204b-install-lakeshore.js');
assert(src.includes('lakeshore.shoreMeshes=[rock,reed]'),'las mallas de orilla deben registrarse para residencia');

const ctx={
 console,homeMode:false,driving:false,playing:true,audio:null,time:0,gameplayTime:0,
 player:{root:{position:{x:0,z:90}}},current:{root:{position:{x:0,z:90}}},
 clamp:(v,a,b)=>Math.max(a,Math.min(b,v)),noise31(){},
};
vm.createContext(ctx);
vm.runInContext(src+';globalThis.lakeshore=lakeshore;globalThis.updateLakeshore=updateLakeshore;',ctx);
let calls=0;
const fake=()=>({on:true,setEnabled(v){calls++;this.on=v;},isEnabled(){return this.on;}});
const rock=fake(),reed=fake();
ctx.lakeshore.shoreMeshes=[rock,reed];

const at=z=>{ctx.player.root.position.z=z;ctx.updateLakeshore();};
// Tierra adentro (spawn): apagadas, una sola vez.
at(90);assert.equal(rock.on,false);assert.equal(reed.on,false);assert.equal(calls,2);
at(40);at(-10);assert.equal(calls,2,'sin llamadas redundantes tierra adentro');
// Acercándose a la orilla (z<-30): encendidas.
at(-31);assert.equal(rock.on,true);assert.equal(reed.on,true);assert.equal(calls,4);
at(-200);assert.equal(calls,4,'sin llamadas redundantes en la orilla');
// Histéresis: entre -30 y -15 se conserva el estado.
at(-20);assert.equal(rock.on,true);assert.equal(calls,4);
at(-14);assert.equal(rock.on,false);assert.equal(calls,6);
at(-20);assert.equal(rock.on,false);assert.equal(calls,6);
at(-31);assert.equal(rock.on,true);assert.equal(calls,8);
console.log('performance-block17 ok shore toggles='+calls+' verts inland saved=85632');
