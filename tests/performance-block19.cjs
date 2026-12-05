// Bloque 19: Traffic.plan con extents cacheados e índice de locks.
// Equivalencia exacta contra el camino sin caché/índice y conteo de lecturas.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const ctx={console};vm.createContext(ctx);
vm.runInContext(read('game/src/state/0002-logic25.js'),ctx);
const {Traffic,extent}=ctx.Logic25;
let seed=12345;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
const phase=(axis,c,center)=>((c+center)%74===0?'green':rnd()<.5?'green':'red');
// La fase debe ser idéntica en ambas corridas: se fija por escenario.
let phaseMap=new Map();
const fixedPhase=(axis,c,center)=>phaseMap.get(axis+','+c+','+center)||'green';
let headingReads=0;
function vehicle(id,counted){
 const v={id,x:-160+rnd()*320,z:-160+rnd()*320,width:1.8+rnd(),length:3.6+rnd()*2.4,
  axis:rnd()<.5?'x':'z',dir:rnd()<.5?1:-1,active:rnd()<.85,speed:rnd()*7};
 const heading=rnd()*Math.PI*2;
 if(counted)Object.defineProperty(v,'heading',{get(){headingReads++;return heading;}});
 else v.heading=heading;
 v.center=[-185,-111,-37,37,111,185][Math.floor(rnd()*6)];
 v.lane=v.center+(rnd()<.5?-3.4:3.4);
 if(v.axis==='x')v.z=v.lane;else v.x=v.lane;
 v.cruise=6.2;
 return v;
}
let plans=0;
for(let s=0;s<300;s++){
 phaseMap=new Map();
 for(const axis of ['x','z'])for(const c of [-185,-111,-37,37,111,185])for(const center of [-185,-111,-37,37,111,185])
  phaseMap.set(axis+','+c+','+center,rnd()<.55?'green':'red');
 const plain=Array.from({length:22},(_,i)=>vehicle(i,false));
 const people=Array.from({length:40},()=>({x:-160+rnd()*320,z:-160+rnd()*320}));
 const cached=plain.map(o=>({...o,extX:extent(o,'x'),extZ:extent(o,'z')}));
 const index=new Map(cached.map(o=>[o.id,o]));
 for(const v of plain){
  const a=new Traffic(),b=new Traffic();
  // Locks previos idénticos, incluidos dueños ausentes e inactivos.
  for(const t of [a,b])for(let k=0;k<4;k++){
   const owner=plain[Math.floor(rnd()*plain.length)];
   t.locks.set('k'+k,{id:rnd()<.2?999:owner.id,axis:rnd()<.5?'x':'z',cross:[-111,-37,37,111][k],dir:rnd()<.5?1:-1});
  }
  b.locks=new Map([...a.locks].map(([k,l])=>[k,{...l}]));
  const ra=a.plan(v,plain,people,fixedPhase);
  const rb=b.plan(cached[v.id],cached,people,fixedPhase,index);
  assert.equal(JSON.stringify(rb),JSON.stringify(ra),'plan difiere en escenario '+s+' vehículo '+v.id);
  assert.equal(JSON.stringify([...b.locks]),JSON.stringify([...a.locks]),'locks difieren en escenario '+s);
  assert.equal(b.claims,a.claims);assert.equal(b.denied,a.denied);
  plans++;
 }
}
// Conteo: con extents cacheados plan() no vuelve a leer heading de los vecinos.
const counted=Array.from({length:22},(_,i)=>vehicle(i,true));
for(const o of counted){o.extX=extent(o,'x');o.extZ=extent(o,'z');}
headingReads=0;
const t=new Traffic(),idx=new Map(counted.map(o=>[o.id,o]));
for(const v of counted)t.plan(v,counted,[],fixedPhase,idx);
const cachedReads=headingReads;
headingReads=0;
const t2=new Traffic();
for(const v of counted)t2.plan(v,counted.map(o=>{const c={...o};delete c.extX;delete c.extZ;Object.defineProperty(c,'heading',{get(){headingReads++;return o.heading;}});return c;}),[],fixedPhase);
const plainReads=headingReads;
assert.equal(cachedReads,0,'con caché no debe releer heading: '+cachedReads);
assert(plainReads>100,'sin caché debe recalcular extents: '+plainReads);
// El paso de tráfico cachea extents, índice por nivel y lo pasa a plan().
const step=read('game/src/vehicles/0116-step-traffic25.js');
assert(step.includes("o.extX=Logic25.extent(o,'x')")&&step.includes('level.byId'));
console.log('performance-block19 ok plans='+plans+' headingReads cached='+cachedReads+' plain='+plainReads);
