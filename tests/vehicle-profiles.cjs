// Cada vehículo V4 debe conducirse con su propio motor, no con valores genéricos.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const read=p=>fs.readFileSync(path.join(__dirname,'..','game','src',p),'utf8');
const Physics40=new Function(read('state/0001-physics40.js')+';return Physics40;')();
const Driving=new Function('Physics40',read('vehicles/0005-driving.js')+';return Driving;')(Physics40);

const ids=['hilux','landcruiser','pulsar','taypan','mototaxi-roja','canonera-abierta'];
const fleet=[],VEHICLE_PROFILES={};
const originalV4={prepare:async()=>{},spec:()=>({vehicles:ids.map(id=>({id,type:id==='pulsar'||id==='taypan'?'moto':/moto|canonera/.test(id)?'caponera':'car'}))})};
const createVehicle=name=>{const v={name,root:{position:{set(){}}},width:1.8};fleet.push(v);return v;};
const install=new Function('originalV4','descriptions','VEHICLE_PROFILES','trafficLaneV4','createVehicle','inWorld','blocked','fleet',
 'let current;'+read('vehicles/0289-install-fleet.js')+';return installFleet;')(originalV4,{},VEHICLE_PROFILES,()=>0,createVehicle,()=>true,()=>false,fleet);

(async()=>{
 await install();
 assert.equal(fleet.length,24);
 for(const v of fleet)assert.deepEqual(v.profile,VEHICLE_PROFILES[v.name],'perfil propio: '+v.name);
 assert.equal(VEHICLE_PROFILES.hilux.torqueNm,400);
 const seconds=(name,kmh,wheelbase,radius)=>{
  const v={name,wheelbase,radius,maxSpeed:35,bike:false,profile:VEHICLE_PROFILES[name],meta:{}};
  const s={x:0,z:0,heading:0,speed:0,steer:0,lean:0,throttle:0};
  for(let i=1;i<=1800;i++){Driving.advance(s,{throttle:1},v,1/60);if(s.speed*3.6>=kmh)return i/60;}
  return Infinity;
 };
 const hilux=seconds('hilux',50,3.08,.38),caponera=seconds('mototaxi-roja',40,1.83,.28);
 assert(hilux<5,'la camioneta llega a 50 km/h en menos de 5 s: '+hilux);
 assert(caponera>hilux&&caponera<12,'la caponera es más lenta pero usable: '+caponera);
 console.log(JSON.stringify({passed:true,hiluxTo50:hilux,caponeraTo40:caponera}));
})().catch(e=>{console.error(e);process.exitCode=1;});
