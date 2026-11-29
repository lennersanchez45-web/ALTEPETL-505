"use strict";
/* Ejecuta la actualización real de peatones con las rutinas: parejas que
 * caminan juntas, pláticas, saludos, mercado y memoria de agresiones. */
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const source=name=>fs.readFileSync(path.resolve(__dirname,"..","game/src/characters",name),"utf8");
function V(x,y,z){return {x,y,z,
 length(){return Math.hypot(this.x,this.y,this.z);},
 normalize(){const n=this.length();if(n){this.x/=n;this.y/=n;this.z/=n;}return this;},
 clone(){return V(this.x,this.y,this.z);},subtract(o){return V(this.x-o.x,this.y-o.y,this.z-o.z);},
 set(a,b,c){this.x=a;this.y=b;this.z=c;}};}
const CAST=["02_ernesto","03_daniel","04_luis","05_rafael","06_valeria","07_marisol","08_xiomara","09_rosa","10_elena"];
function person(i,x,z){
 return {index:i+1,hp:100,lifeV4Active:true,downUntil:0,fleeUntil:0,speed:0,direction:1,v4:{id:CAST[i%9]},clip:null,
  path:{x,z,min:z-15,max:z+15,axis:"z"},brain25:{wait:0,lane:x,goal:z+15,pace:1,stuck:0,patience:3,animation:0},
  root:{position:V(x,0,z),rotation:{y:0},enabled:true,setEnabled(v){this.enabled=v;},isEnabled(){return this.enabled;}},
  contact:{setEnabled(){}},nearMeshes:[],lodMeshes:[]};
}
function world(people,hero){
 const toasts=[];
 const ctx={Math,V,pedestrians:people,playing:true,driving:false,current:null,player:{root:{position:hero}},
  quality:"high",gameplayTime:0,fleet:[],city:{actors:[]},stage39:{pool:[]},toast:s=>toasts.push(s),
  clamp:(v,a,b)=>Math.max(a,Math.min(b,v)),inWorld:()=>true,blocked:()=>false,groundAt:()=>0,
  slide(pos,dx,dz){pos.x+=dx;pos.z+=dz;},pedestrianCrossing27:()=>false,placeContact(){},
  walkPose(p,speed){p.clip=speed>.08?"Walk":"Idle";},originalV4:{setClip(p,name){p.clip=name;}},
  simulation25:{spatial:{list:[],build(l){this.list=l;},near(x,z,r){return this.list.filter(o=>Math.hypot(o.x-x,o.z-z)<=r);}}},
  B:{Vector3:{DistanceSquared:(a,b)=>(a.x-b.x)**2+(a.y-b.y)**2+(a.z-b.z)**2}}};
 vm.createContext(ctx);
 for(const f of ["0126-update-people25.js","0126b-people-routines.js"])vm.runInContext(source(f),ctx);
 // El reciclaje por distancia se prueba en el último caso.
 ctx.stream=ctx.streamPeopleV4;ctx.streamPeopleV4=()=>{};
 ctx.toasts=toasts;
 ctx.run=(seconds,each)=>{for(let t=0;t<seconds*30;t++){ctx.gameplayTime+=1/30;ctx.updatePeople25(1/30);each?.();}};
 return ctx;
}
const gap=(a,b)=>Math.hypot(a.root.position.x-b.root.position.x,a.root.position.z-b.root.position.z);
const away=()=>V(60,0,60);

// 1. Pareja y amigas: relaciones asignadas y caminan a la par.
{
 const people=Array.from({length:12},(_,i)=>person(i,45.7+(i%2)*.1,i*40));
 const ctx=world(people,away());ctx.run(.1);
 const leaders=people.filter(p=>p.company25&&!p.company25.leader),kinds=leaders.map(p=>p.company25.kind).sort();
 assert.deepEqual(kinds,["amigas","pareja"]);
 const follower=leaders[0].company25.partner,leader=leaders[0];
 follower.root.position.set(leader.root.position.x+.8,0,leader.root.position.z-2.5);
 follower.path={...leader.path};follower.brain25.lane=leader.brain25.lane+.8;
 let widest=0,walked=0,together=0,frames=0;let last=leader.root.position.z;
 ctx.run(8);last=leader.root.position.z;ctx.run(40,()=>{frames++;walked+=Math.abs(leader.root.position.z-last);last=leader.root.position.z;widest=Math.max(widest,gap(leader,follower));if(gap(leader,follower)<1.8)together++;});
 assert(together/frames>.9,"La pareja se separa: "+together/frames);
 assert(widest<3,"Distancia máxima "+widest);
 assert(walked>5,"La pareja debe avanzar");
 console.log("pareja",{juntos:together/frames,max:widest.toFixed(2)});
}
// 2. Dos vecinos que se cruzan platican, se miran, hablan por turnos y siguen.
{
 const a=person(7,45.5,-70),b=person(8,46.3,-62);b.direction=-1;b.brain25.goal=-77;
 const filler=Array.from({length:7},(_,i)=>person(i,300+i*30,300));
 const ctx=world([...filler,a,b],V(75,0,-40));
 const clips={a:new Set(),b:new Set()};let chatted=0,facing=false;
 ctx.run(9,()=>{if(a.act25?.type==="chat"){chatted++;clips.a.add(a.clip);clips.b.add(b.clip);
  if(a.act25&&ctx.gameplayTime-a.act25.start>2){const f=Math.atan2(-(b.root.position.x-a.root.position.x),-(b.root.position.z-a.root.position.z));facing=Math.abs(Math.atan2(Math.sin(f-a.root.rotation.y),Math.cos(f-a.root.rotation.y)))<.2;}}});
 assert(chatted>60,"Deben platicar");assert(facing,"Deben mirarse");
 assert(clips.a.has("Talk")&&clips.b.has("Talk")&&clips.a.has("Wave"),"Saludo y turnos");
 const z=a.root.position.z;ctx.run(14);
 assert(!a.act25||a.act25.type!=="chat","La plática termina");
 assert(Math.abs(a.root.position.z-z)>2,"Vuelve a caminar");
}
// 3. Saludo al jugador, y huida si el jugador le pegó.
{
 const a=person(8,45.7,-74),ctx=world([...Array.from({length:8},(_,i)=>person(i,300+i*30,300)),a],V(45.7,0,-72.2));
 ctx.run(1);
 assert.equal(a.act25?.type,"greet");assert.equal(a.clip,"Wave");assert.match(ctx.toasts[0],/: /);
 ctx.run(3);assert.equal(ctx.toasts.length,1,"No repetir el saludo enseguida");
 a.hp-=20;ctx.run(.2);
 assert(a.grudgeUntil25>ctx.gameplayTime&&a.fleeUntil>ctx.gameplayTime&&!a.act25);
 const before=gap(a,ctx.player);ctx.run(3);
 assert(gap(a,ctx.player)>before+2,"Debe alejarse");
 // Pasado el susto retoma una acera y vuelve a caminar.
 ctx.player.root.position.set(95,0,-70);ctx.run(10);
 const here={x:a.root.position.x,z:a.root.position.z};ctx.run(5);
 assert(Math.hypot(a.root.position.x-here.x,a.root.position.z-here.z)>1.5,"No debe quedarse atascado tras huir");
}
// 4. Mercado: se atienden dos puestos y un transeúnte compra.
{
 const people=Array.from({length:12},(_,i)=>person(i,300+i*30,300));
 const ctx=world(people,V(-320,0,40));ctx.run(4);
 const sellers=people.filter(p=>p.act25?.type==="sell");
 assert.equal(sellers.length,2,"Dos vendedores");
 assert(sellers.every(p=>!p.company25));
 const seller=sellers[0],buyer=people.find(p=>!p.act25&&!p.company25);
 buyer.root.position.set(seller.root.position.x-.5,0,45.6);
 buyer.path={x:buyer.root.position.x,z:45.6,min:-395,max:-330,axis:"x"};buyer.brain25.lane=45.6;buyer.brain25.goal=-330;
 ctx.run(1.5);
 assert.equal(buyer.act25?.type,"buy");assert.equal(seller.act25.partner,buyer);
 ctx.run(14);
 assert.equal(seller.act25.type,"sell","El vendedor sigue en su puesto");assert.equal(seller.act25.partner,null);
 assert(Math.abs(seller.root.position.z-48.95)<.01);
}
// 5. Sigue de largo por la acera libre; con obstáculo da la vuelta.
{
 const ctx=world([person(1,45.7,0)],away());ctx.run(.1);
 const p=ctx.pedestrians[0];p.role25="trabajo";
 let extended=false;for(let i=0;i<6&&!extended;i++){p.brain25.goal=p.path.max;extended=ctx.routineOnward25(p);}
 assert(extended&&p.brain25.goal===p.path.max&&p.path.min<p.path.max);
 ctx.blocked=()=>true;assert.equal(ctx.routineOnward25(p),false);
}
// 6. Con el reciclaje real, cada acompañante aparece junto a quien guía.
{
 const people=Array.from({length:24},(_,i)=>person(i,1700+i*3,1700));
 for(const p of people)delete p.lifeV4Active;
 const hero=V(-37,0,111),ctx=world(people,hero);
 ctx.streamPeopleV4=ctx.stream;
 for(const [x,z] of [[-37,111],[111,-90]]){
  hero.set(x,0,z);ctx.run(2.5);
  const pairs=people.filter(p=>p.company25?.leader);
  assert.equal(pairs.length,3);
  for(const f of pairs){const l=f.company25.leader;assert.equal(f.lifeV4Active,l.lifeV4Active);
   if(l.lifeV4Active)assert(gap(f,l)<3,"Acompañante lejos: "+gap(f,l));}
  assert(people.filter(p=>p.lifeV4Active).length>=12);
  assert(people.slice(18).every(p=>!p.lifeV4Active));
 }
}
// 7. Ante un obstáculo que no se ve venir, no se queda caminando en el sitio.
{
 const p=person(2,45.7,0),ctx=world([p],away());
 ctx.slide=(pos,dx,dz)=>{if(pos.z+dz<=1||dz<0){pos.x+=dx;pos.z+=dz;}};
 ctx.run(14);
 assert(p.root.position.z<-1&&p.direction<0,"Debe dar la vuelta: "+p.root.position.z);
}
// 8. Dos personas casi pegadas pueden separarse.
{
 const a=person(2,45.7,0),b=person(3,45.7,-.49);b.direction=-1;b.brain25.goal=-15;
 const ctx=world([a,b],away());ctx.run(.05);a.act25=b.act25=null;a.metAfter25=b.metAfter25=999;
 ctx.run(3);assert(gap(a,b)>2,"Siguen pegados: "+gap(a,b));
}
console.log("PEDESTRIAN_ROUTINES_OK");
