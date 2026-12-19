"use strict";
// Disparos y daño sin WebGL: compra de armas, impactos, caídas, averías y recarga.
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const read=p=>fs.readFileSync(path.join(__dirname,"../game/src",p),"utf8");

{ // La mochila ofrece armas y la ferretería las cobra una sola vez.
 const items=vm.runInNewContext(read("engine/0313-item-definitions.js")+"\nitemDefinitions;");
 assert.deepEqual(Object.keys(items).sort(),["hands","pistol","rifle","shovel"]);
 const commerce=vm.runInNewContext(read("state/0170-commerce29.js")+"\nCommerce29;");
 const state={cash:1000,purchases:0,owned:{}};
 assert.equal(commerce.purchase(state,{price:600,type:"weapon",weapon:"rifle"}),true);
 assert.equal(commerce.purchase(state,{price:600,type:"weapon",weapon:"rifle"}),false);
 assert.equal(commerce.purchase(state,{price:1,type:"weapon",weapon:"bazooka"}),true); // etapa68: bazooka comprable
 assert.equal(state.cash,399);
}

class V{
 constructor(x=0,y=0,z=0){this.x=x;this.y=y;this.z=z;}
 add(o){return new V(this.x+o.x,this.y+o.y,this.z+o.z);}
 subtract(o){return new V(this.x-o.x,this.y-o.y,this.z-o.z);}
 scale(k){return new V(this.x*k,this.y*k,this.z*k);}
 length(){return Math.hypot(this.x,this.y,this.z);}
 lengthSquared(){return this.length()**2;}
 normalize(){const n=this.length()||1;this.x/=n;this.y/=n;this.z/=n;return this;}
 clone(){return new V(this.x,this.y,this.z);}
 copyFrom(o){this.x=o.x;this.y=o.y;this.z=o.z;return this;}
 addInPlace(o){this.x+=o.x;this.y+=o.y;this.z+=o.z;return this;}
 asArray(){return [this.x,this.y,this.z];}
 static Dot(a,b){return a.x*b.x+a.y*b.y+a.z*b.z;}
 static Distance(a,b){return a.subtract(b).length();}
 static DistanceSquared(a,b){return a.subtract(b).lengthSquared();}
}
const node=(x=0,y=0,z=0)=>({position:new V(x,y,z),rotation:new V(),enabled:true,setEnabled(v){this.enabled=v;},isEnabled(){return this.enabled;}});
const person=(x,z,role)=>({root:node(x,0,z),scaling:1,role,zone:{id:"z1"}});
const car=(x,z,extra={})=>({root:node(x,0,z),width:1.8,length:4.6,traffic:true,...extra});

function context(){
 const log={sounds:[],toasts:[],reports:[],reloads:0};
 const ctx={B:{Vector3:V},V:(x=0,y=0,z=0)=>new V(x,y,z),clamp:(x,a,b)=>Math.max(a,Math.min(b,x)),
  gameplayTime:100,time:100,playing:true,driving:false,equipped:"pistol",reloadWeapon:null,lastAction:0,actionTimer:0,keys:{},
  ammo:{pistol:12,rifle:30},city:{state:{health:100,reserve:{pistol:36,rifle:90},owned:{pistol:true}},actors:[],shots:0},
  arsenal31:{shots:0,hits:0,blocked:0,recoil:0,hitUntil:0},expansion29:{combat:{aim:true}},pedestrians:[],fleet:[],targets:[],effects:[],
  polish26:{riders:[]},stage32:{},assetMats:{},frameMoveSpeed:0,player:{root:node()},current:null,
  originalV4:{setClip(p,name){p.clip=name;}},groundAt:()=>0,wall:null,
  solidRay31(o,d,range){return ctx.wall!==null&&ctx.wall<range?{hit:true,distance:ctx.wall}:null;},
  actorRay31(o,d,max){let best=null;for(const a of [...ctx.city.actors,...ctx.pedestrians]){if(a.downUntil)continue;const rel=a.root.position.add(new V(0,1.2,0)).subtract(o),along=V.Dot(rel,d);if(along>0&&along<(best?.distance??max)&&rel.subtract(d.scale(along)).length()<.4)best={actor:a,distance:along,region:"torso"};}return best;},
  muzzle31:()=>new V(0,1.2,0),shotDirection31:()=>new V(0,0,1),
  effectAt31(){},effectAt(){},refreshEquipmentUI(){},saveCity(){},toast(t){log.toasts.push(t);},
  CityRules:{report(s,n){log.reports.push(n);}},
  reloadItem(){log.reloads++;},updateReload(){},
 };
 ctx.B.MeshBuilder={CreateLines:()=>({}),CreatePlane:()=>({position:new V(),scaling:{setAll(){}},setEnabled(){}})};
 ctx.B.Color3=class{};ctx.scene={};
 vm.createContext(ctx);
 vm.runInContext(read("characters/0216-firearm31.js")+"\nthis.GUNS31=GUNS31;this.gunplay31=gunplay31;",ctx);
 ctx.gunSound31=k=>log.sounds.push(k);ctx.puffMaterial31=()=>({});ctx.spreadShot31=d=>d.clone();ctx.log=log;
 // Cada disparo ocurre cuando ya pasó la cadencia del arma.
 ctx.shoot=()=>{ctx.gameplayTime+=1;ctx.time+=1;ctx.firearm31();return ctx.arsenal31.last;};
 return ctx;
}

{ // Tres balas en el cuerpo derriban a un peatón, que cae y luego se levanta.
 const ctx=context(),p=person(0,10);p.root.rotation.y=0;ctx.pedestrians.push(p);
 assert.equal(ctx.shoot().kind,"person");assert.equal(p.hp,66);assert(p.fleeUntil>ctx.gameplayTime);assert(!p.downUntil);
 ctx.shoot();ctx.shoot();
 assert(p.downUntil>ctx.gameplayTime,"Debe caer");assert.equal(p.clip,"HitReaction");assert.equal(ctx.ammo.pistol,9);
 assert.equal(ctx.fallen31(p),true);
 ctx.gameplayTime+=1;assert.equal(ctx.fallen31(p),true);assert(Math.abs(p.root.rotation.x)>1.4,"Queda tendido");
 assert.equal(ctx.shoot().kind,"air","Un caído ya no recibe balas");
 ctx.gameplayTime=p.downUntil;assert.equal(ctx.fallen31(p),false);assert.equal(p.root.rotation.x,0);
 assert(ctx.log.reports.length>0,"Herir civiles alerta a la policía");
}
{ // La cabeza derriba de un tiro y las piernas hacen menos daño.
 for(const [region,hp] of [["head",-2],["legs",100-34*.65]]){
  const ctx=context(),p=person(0,10);ctx.pedestrians.push(p);
  const ray=ctx.actorRay31;ctx.actorRay31=(...a)=>{const hit=ray(...a);return hit&&{...hit,region};};
  ctx.shoot();assert(Math.abs(Math.min(p.hp,0)-Math.min(hp,0))<3&&(region==="head")===!!p.downUntil,region+" "+p.hp);
 }
}
{ // La pared tapa a la persona y al carro que están detrás.
 const ctx=context(),p=person(0,20),v=car(0,30);ctx.pedestrians.push(p);ctx.fleet.push(v);ctx.wall=8;
 const shot=ctx.shoot();assert.equal(shot.kind,"wall");assert.equal(shot.obstructed,true);assert.equal(p.hp,undefined);assert.equal(v.condition32,undefined);
}
{ // El vehículo se detecta como caja girada: de frente, de lado y sin rozarlo.
 const ctx=context(),v=car(0,12);ctx.fleet.push(v);
 const from=new V(0,1,0),ahead=new V(0,0,1);
 assert(Math.abs(ctx.vehicleRay31(from,ahead,50).distance-(12-2.3))<1e-6);
 v.root.rotation.y=Math.PI/2;assert(Math.abs(ctx.vehicleRay31(from,ahead,50).distance-(12-.9))<1e-6);
 assert(ctx.vehicleRay31(new V(2.2,1,0),ahead,50),"De costado mide 4.6 m");
 v.root.rotation.y=0;assert.equal(ctx.vehicleRay31(new V(2.2,1,0),ahead,50),null);
 assert.equal(ctx.vehicleRay31(new V(0,2.5,0),ahead,50),null,"Pasa por encima");
 v.retired28=true;assert.equal(ctx.vehicleRay31(from,ahead,50),null);
}
{ // Los disparos dañan el carro, lo averían, humea y se repara lejos del jugador.
 const ctx=context(),v=car(0,12,{streamV4:true});ctx.fleet.push(v);
 assert.equal(ctx.shoot().kind,"vehicle");assert.equal(v.condition32,93);assert(v.panic31>ctx.gameplayTime);
 ctx.ammo.pistol=40;for(let i=0;i<20;i++)ctx.shoot();
 assert.equal(v.condition32,0);assert(v.wrecked31);
 ctx.updateGunplay31(.3);assert(ctx.gunplay31.puffs.length>0,"Humo");
 for(let i=0;i<300;i++)ctx.updateGunplay31(.3);assert(ctx.gunplay31.puffs.length<=28,"El humo reutiliza esferas");
 ctx.gameplayTime+=60;ctx.updateGunplay31(.3);assert(v.wrecked31,"Cerca no se repara a la vista");
 ctx.player.root.position.set?.(0,0,0);ctx.player.root.position.z=-80;ctx.updateGunplay31(.3);
 assert.equal(v.wrecked31,null);assert.equal(v.condition32,100);assert.equal(v.streamV4NeedsPlace,true);
}
{ // El motorista herido se desploma, la moto se detiene y después se recupera.
 const ctx=context(),v=car(0,10,{bike:true,width:.8,length:2}),p=person(0,10);ctx.fleet.push(v);ctx.polish26.riders.push({v,p});
 ctx.muzzle31=()=>new V(0,1.68,0);const shot=ctx.shoot();assert.equal(shot.kind,"person");assert.equal(shot.region,"head");
 ctx.shoot();assert(v.stalled31>ctx.gameplayTime);
 ctx.gameplayTime+=1;ctx.updateGunplay31(.1);assert(p.root.rotation.x<-.5);
 ctx.gameplayTime=p.downUntil+.1;ctx.updateGunplay31(.1);assert.equal(p.root.rotation.x,0);assert.equal(p.hp,100);assert(!p.downUntil);
}
{ // Atropellar hace daño según la velocidad y no se repite en el mismo golpe.
 const ctx=context(),p=person(0,5),v=car(0,0);ctx.state={heading:Math.PI,speed:6};
 ctx.runOver31(v,p,6);assert.equal(p.hp,34);assert(v.condition32<100);
 ctx.runOver31(v,p,6);assert.equal(p.hp,34);
 ctx.gameplayTime+=2;ctx.runOver31(v,p,12);assert(p.downUntil);
 const slow=person(0,5);ctx.runOver31(v,slow,2);assert.equal(slow.hp,undefined);
}
{ // Cargador vacío: suena, recarga solo y no dispara.
 const ctx=context();ctx.ammo.pistol=0;ctx.shoot();
 assert.equal(ctx.arsenal31.shots,0);assert.deepEqual(ctx.log.sounds,["empty"]);assert.equal(ctx.log.reloads,1);
 ctx.city.state.reserve.pistol=0;ctx.shoot();assert.equal(ctx.log.reloads,1);assert(/Ferretería/.test(ctx.log.toasts.at(-1)));
}
{ // El rifle dispara seguido mientras se mantiene R1; la pistola no.
 for(const [weapon,expected] of [["rifle",true],["pistol",false]]){
  const ctx=context();ctx.equipped=weapon;ctx.arsenal31.held=true;
  for(let i=0;i<60;i++){ctx.gameplayTime+=1/60;ctx.updateGunplay31(1/60);}
  assert.equal(ctx.arsenal31.shots>4,expected,weapon+" "+ctx.arsenal31.shots);
 }
}
{ // La recarga termina con el reloj del juego.
 const ctx={gameplayTime:0,reloadWeapon:"pistol",reloadUntil:1.25,ammo:{pistol:2},city:{state:{reserve:{pistol:5}}},
  refreshEquipmentUI(){},toast(){},$:()=>({textContent:""})};
 vm.createContext(ctx);vm.runInContext(read("engine/0319-update-reload.js"),ctx);
 ctx.updateReload();assert.equal(ctx.ammo.pistol,2);ctx.gameplayTime=1.3;ctx.updateReload();
 assert.equal(ctx.ammo.pistol,7);assert.equal(ctx.city.state.reserve.pistol,0);assert.equal(ctx.reloadWeapon,null);
}
console.log("GUNPLAY_OK");
