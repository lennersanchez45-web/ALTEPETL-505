// Etapa 71 — Primeros 10 minutos guiados + rotación anti-farmeo.
//
// Guía: solo para jugador nuevo (jobsDone=0 y sin comisión activa al
// instalar). Pasos: ir al Taller de Motos (Sandino) → aceptar la primera
// comisión (repuesto de moto) → entregar en el puesto de cacao → segunda
// actividad distinta (medicina en Farmacia Sandino) → entregar y cerrar.
// El progreso vive en city.state.guia71 y se guarda con saveCity()
// (esquema 1, campo aditivo: partidas viejas sin el campo migran solas;
// si jobsDone>0 la guía nace cerrada y nunca molesta).
//
// Anti-farmeo: la última comisión cobrada (city.state.ultimaComision71,
// persistente) no se puede repetir de inmediato; hay que cobrar otra
// distinta antes. Mata la granja almuerzo 16 m / C$90 sin tocar precios,
// recompensas, compra, entrega, historia, policía ni armas.
//
// Rendimiento: la guía se evalúa a 5 Hz dentro del tick ya existente,
// sin mallas nuevas, sin objetos en la carretera y sin costo por frame;
// el texto del HUD solo se escribe cuando cambia.
var Guia71={
 // Destinos reales del juego (mismos puntos que usan tiendas/entregas).
 taller:{x:-339.35,z:22,nombre:'Taller de Motos'},
 cacao:{x:-26,z:90,nombre:'puesto de cacao'},
 farmacia:{x:-331.35,z:22,nombre:'Farmacia Sandino'},
 ids:['cacao','almuerzo','medicina'],
 // Estado inicial según la partida cargada. Migración compatible:
 // - guardado con guia71 válido → se respeta tal cual.
 // - sin guia71 y jobsDone>0 (partida vieja) → guía cerrada.
 // - sin guia71 y jobsDone=0 → jugador nuevo, guía desde el paso 1
 //   (o 'entregar' si ya trae una comisión activa).
 estadoInicial(s){
  const g=s&&s.guia71;
  if(g&&typeof g.paso==='string')return {paso:g.paso,primera:typeof g.primera==='string'?g.primera:null};
  if(!s||(s.jobsDone||0)>0)return {paso:'cerrada',primera:null};
  if(s.job)return {paso:'entregar',primera:s.job.id||null};
  return {paso:'taller',primera:null};
 },
 // ¿Esta comisión está bloqueada por rotación? Solo la última cobrada.
 bloqueada(s,id){
  return !!(s&&id&&s.ultimaComision71===id&&this.ids.includes(id));
 },
 // Al aceptar una comisión: avanza la guía si estaba esperando eso.
 alAceptar(s,id){
  if(!s||!s.guia71)return;
  if(s.guia71.paso==='taller'){s.guia71.paso='entregar';s.guia71.primera=id;}
  else if(s.guia71.paso==='segunda'){s.guia71.paso='entregar2';}
 },
 // Al cobrar una comisión: registra rotación y avanza/cierra la guía.
 alCobrar(s,id){
  if(!s)return;
  if(id&&this.ids.includes(id))s.ultimaComision71=id;
  if(!s.guia71)return;
  if(s.guia71.paso==='entregar')s.guia71.paso='segunda';
  else if(s.guia71.paso==='entregar2')s.guia71.paso='cerrada';
 },
 // Objetivo actual de la guía según estado + comisión activa.
 // Devuelve null si la guía está cerrada. dist se calcula fuera.
 objetivo(s){
  if(!s||!s.guia71)return null;
  const paso=s.guia71.paso;
  if(paso==='taller')return {paso,x:this.taller.x,z:this.taller.z,
   titulo:'Paso 1 de 4 · Tu primera comisión',
   texto:'Seguí el marcador hasta el Taller de Motos en Ciudad Sandino. Al llegar tocá «Entrar · Taller de Motos» y aceptá «Llevar repuesto al puesto de cacao».'};
  if(paso==='entregar'||paso==='entregar2'){
   const job=s.job;if(!job)return null;
   const n=paso==='entregar'?'2':'4';
   return {paso,x:job.x,z:job.z,
    titulo:'Paso '+n+' de 4 · Entregá y cobrá',
    texto:'Seguí el marcador hasta el destino. Bajate del vehículo, acercate al punto y tocá «Entrar» para entregar y cobrar C$ '+(job.reward||140)+'.'};
  }
  if(paso==='segunda')return {paso,x:this.farmacia.x,z:this.farmacia.z,
   titulo:'Paso 3 de 4 · Otra comisión, distinta',
   texto:'¡Ya cobraste la primera! Ahora probá otra: andá a la Farmacia Sandino, tocá «Entrar · Farmacia Sandino» y aceptá «Llevar medicina al puesto de cacao» (C$ 170). Cada comisión pide rotar: la misma no se repite de inmediato.'};
  return null;
 }
};

function installGuia71(){
 const s=city.state;
 // Migración: campos aditivos, no pisan nada existente.
 if(!s.guia71||typeof s.guia71.paso!=='string')s.guia71=Guia71.estadoInicial(s);
 if(s.ultimaComision71!==undefined&&!Guia71.ids.includes(s.ultimaComision71))s.ultimaComision71=null;
 if(s.ultimaComision71===undefined)s.ultimaComision71=null;

 // HUD de guía: un solo div, sin mallas 3D, no bloquea toques.
 const hud=document.createElement('div');
 hud.id='guia71';hud.hidden=true;
 hud.style.cssText='position:fixed;top:64px;left:50%;transform:translateX(-50%);z-index:14;'+
  'max-width:min(92vw,430px);background:rgba(10,26,22,.88);color:#f2f5e4;border:1px solid #d7b56d;'+
  'border-radius:12px;padding:10px 14px;font:14px/1.45 system-ui,sans-serif;pointer-events:none;'+
  'box-shadow:0 4px 18px rgba(0,0,0,.35)';
 document.body.append(hud);
 let ultimoTexto='',ultimaEval=-1,avisada=false;

 // Compra/aceptación/cobro: envolver sin cambiar la lógica existente.
 const buyAntes=CityRules.buy;
 CityRules.buy=function(st,item){
  if(item&&item.type==='job'&&Guia71.bloqueada(st,item.id))return false;
  const jobId=st&&st.job?st.job.id:null;
  const ok=buyAntes(st,item);
  if(ok&&item){
   if(item.type==='job')Guia71.alAceptar(st,item.id);
   if(item.type==='delivery')Guia71.alCobrar(st,jobId);
  }
  return ok;
 };

 // Tienda: la comisión en rotación se ve deshabilitada con el motivo.
 const renderAntes=renderCityGoods;
 renderCityGoods=function(shop){
  renderAntes(shop);
  const botones=$('cityGoods').children;
  shop.goods.forEach((item,i)=>{
   if(item.type==='job'&&Guia71.bloqueada(city.state,item.id)&&botones[i]){
    botones[i].disabled=true;
    botones[i].textContent=item.label+' · disponible tras otra comisión';
   }
  });
 };

 // Guía a 5 Hz dentro del tick existente (sin costo por frame).
 const tickAntes=tickCity;
 tickCity=function(dt){
  tickAntes(dt);
  if(gameplayTime-ultimaEval<.2)return;
  ultimaEval=gameplayTime;
  const obj=Guia71.objetivo(city.state);
  if(!obj){
   if(!hud.hidden){hud.hidden=true;ultimoTexto='';}
   if(waypoint&&waypoint.guia71)waypoint=null;
   return;
  }
  const pos=driving?current.root.position:player.root.position;
  const dist=Math.round(Math.hypot(pos.x-obj.x,pos.z-obj.z));
  // Marcador: solo si no hay destino del jugador o ya es de la guía.
  if(!waypoint||waypoint.guia71)waypoint={x:obj.x,z:obj.z,label:obj.titulo,guia71:true};
  const texto=obj.titulo+' · '+dist+' m\n'+obj.texto;
  if(texto!==ultimoTexto){ultimoTexto=texto;hud.textContent=''; 
   const b=document.createElement('b');b.textContent=obj.titulo+' · '+dist+' m';
   const p=document.createElement('div');p.textContent=obj.texto;
   hud.replaceChildren(b,p);}
  if(hud.hidden)hud.hidden=false;
  if(!avisada){avisada=true;toast('Guía de inicio: seguí el marcador dorado del minimapa');}
 };

 stage42.guia71={estado:()=>({paso:city.state.guia71&&city.state.guia71.paso,
  ultimaComision71:city.state.ultimaComision71,jobsDone:city.state.jobsDone})};
}
