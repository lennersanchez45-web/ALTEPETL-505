
// Rutinas y relaciones de los pobladores. No crea personajes ni mallas: decide
// qué hace cada uno de los ya activos (caminar, mirar, platicar, vender) y usa
// las animaciones Walk, Idle, Talk y Wave que el modelo ya trae.
const routines25={ready:false,clock:0,market:0,greetAfter:0,chats:0,greetings:0,purchases:0};
// Cada oficio fija el paso, cada cuánto se detiene, cuánto tarda, hacia dónde
// mira (1 fachadas, -1 la calle) y si sigue de largo al final de su tramo.
const ROUTINE_ROLES25={
 trabajo:{pace:1.28,every:[40,60],stay:[1.5,2.5],look:1,onward:.9},
 compras:{pace:1.02,every:[9,18],stay:[4,8],look:1,onward:.45},
 paseo:{pace:.86,every:[14,24],stay:[5,9],look:-1,onward:.6}
};
const ROUTINE_ORDER25=["compras","trabajo","paseo","trabajo","compras","paseo"];
const ROUTINE_WOMEN25=new Set(["valeria","marisol","xiomara","rosa","elena"]);
const ROUTINE_ROADS25=[-185,-111,-37,37,111,185];
// Puestos del mercado de Ciudad Sandino: el vendedor queda detrás del mostrador.
const ROUTINE_STALLS25=[1,3].map(i=>({x:-383+i*10.2,z:48.95}));
const ROUTINE_GREETINGS25=["¡Buenas!","¡Ideay! ¿Todo bien?","Adiós, pues.","¡Qué tal, vos!"];

function routineChance25(p,salt){const v=Math.sin((p.index+1)*12.9898+salt*78.233)*43758.5453;return v-Math.floor(v);}
function routineBetween25(p,range){p.turns25=(p.turns25||0)+1;return range[0]+(range[1]-range[0])*routineChance25(p,p.turns25);}
function routineName25(p){const raw=String(p.v4?.id||"").split("_")[1]||"vecino";return raw[0].toUpperCase()+raw.slice(1);}
function routineGap25(a,b){return Math.hypot(a.root.position.x-b.root.position.x,a.root.position.z-b.root.position.z);}
function routineHeading25(from,x,z){return Math.atan2(-(x-from.root.position.x),-(z-from.root.position.z));}
function routineAxis25(p){return p.path?.axis==="x"?"x":"z";}
function routineFree25(x,z){return (typeof inWorld!=="function"||inWorld(x,z))&&!blocked(x,z,.28,null,true);}
// Nadie se detiene a platicar en plena calzada.
function routineNearRoad25(p){
 const axis=routineAxis25(p),along=p.root.position[axis],across=p.root.position[axis==="x"?"z":"x"];
 return ROUTINE_ROADS25.some(c=>Math.abs(along-c)<11.5||Math.abs(across-c)<7);
}

function ensureRoutines25(){
 if(routines25.ready||!pedestrians.length)return;
 routines25.ready=true;
 const pool=pedestrians.filter(p=>!p.trafficRider26).slice(0,18);
 pool.forEach((p,i)=>{
  p.role25=ROUTINE_ORDER25[i%ROUTINE_ORDER25.length];p.name25=routineName25(p);
  p.stopIn25=routineBetween25(p,ROUTINE_ROLES25[p.role25].every);p.metAfter25=0;
  p.company25=null;p.act25=null;
 });
 const woman=p=>ROUTINE_WOMEN25.has(p.name25.toLowerCase());
 // Las parejas se toman entre los primeros 12 para que existan también en calidad baja.
 const join=(group,kind,first,second)=>{
  const leader=group.find(p=>!p.company25&&first(p));
  // Dos modelos idénticos juntos se notan: la pareja usa personajes distintos.
  const other=group.find(p=>!p.company25&&p!==leader&&p.name25!==leader?.name25&&second(p));
  if(!leader||!other)return;
  const [a,b]=pool.indexOf(leader)<pool.indexOf(other)?[leader,other]:[other,leader];
  a.company25={kind,leader:null,partner:b};b.company25={kind,leader:a,partner:a};
  a.role25="paseo";
 };
 const base=pool.slice(0,12),extra=pool.slice(12);
 join(base,"pareja",p=>!woman(p),woman);
 join(base,"amigas",woman,woman);
 join(extra,"familia",()=>true,()=>true);
}

function routineEnd25(p){
 const act=p.act25;if(!act)return;
 p.act25=null;p.metAfter25=gameplayTime+(act.type==="greet"?20:35);
 p.stopIn25=routineBetween25(p,ROUTINE_ROLES25[p.role25]?.every||[15,25]);
}

// Platica de dos: saludo, turnos para hablar y despedida.
function routineChat25(a,b,seconds,type="chat"){
 const start=gameplayTime,until=start+seconds;
 a.act25={type,start,until,partner:b,turn:0};
 b.act25={type:b.act25?.type==="sell"?"sell":type,start,until,partner:a,turn:1,spot:b.act25?.spot};
 routines25[type==="buy"?"purchases":"chats"]++;
}

// Al terminar su tramo, sigue por la misma acera si el paso está libre.
function routineOnward25(p){
 const role=ROUTINE_ROLES25[p.role25];if(!role||p.company25?.leader)return false;
 p.legs25=(p.legs25||0)+1;
 if(routineChance25(p,1000+p.legs25)>role.onward)return false;
 const q=p.brain25,axis=routineAxis25(p),from=q.goal,dir=p.direction>0?1:-1;
 for(let step=1.5;step<=18;step+=1.5){
  const along=from+dir*step,x=axis==="x"?along:q.lane,z=axis==="x"?q.lane:along;
  if(!routineFree25(x,z))return false;
 }
 const next=from+dir*18;
 p.path.min=Math.min(from,next)-12;p.path.max=Math.max(from,next);
 if(dir<0){p.path.min=next;p.path.max=from+12;}
 q.goal=next;return true;
}

// Coloca al acompañante junto a quien guía, del lado libre de la acera.
function routineBeside25(p,leader){
 const axis=routineAxis25(leader),q=leader.brain25,pos=leader.root.position;
 const road=ROUTINE_ROADS25.reduce((a,b)=>Math.abs(b-q.lane)<Math.abs(a-q.lane)?b:a);
 const outward=q.lane>=road?1:-1;
 for(const [side,back] of [[outward*.8,0],[-outward*.8,0],[0,1.1],[0,-1.1]]){
  const lane=q.lane+side,away=Math.abs(lane-road);
  if(side&&(away<7.5||away>10.6))continue;
  const along=pos[axis]-(leader.direction>0?1:-1)*back;
  const x=axis==="x"?along:lane,z=axis==="x"?lane:along;
  if(routineFree25(x,z))return {x,z,lane,side,back};
 }
 return null;
}

// Un acompañante no se recicla solo: aparece junto a su pareja o amiga.
function followerStream25(p,hero){
 ensureRoutines25();
 const leader=p.company25?.leader;if(!leader)return false;
 const hide=()=>{p.lifeV4Active=false;p.lifeV4NeedsPlace=true;p.root.setEnabled(false);p.contact?.setEnabled(false);return true;};
 if(!leader.lifeV4Active||leader.downUntil)return hide();
 if(p.downUntil>gameplayTime)return true;
 if(p.lifeV4Active&&!p.lifeV4NeedsPlace&&routineGap25(p,leader)<6)return true;
 const far=o=>Math.hypot(o.root.position.x-hero.x,o.root.position.z-hero.z);
 // Si están separados a la vista, no se teletransporta delante del jugador.
 if(p.lifeV4Active&&(far(p)<24||far(leader)<18))return true;
 const spot=routineBeside25(p,leader);if(!spot||Math.hypot(spot.x-hero.x,spot.z-hero.z)<18)return p.lifeV4Active?true:hide();
 routineEnd25(p);
 p.root.position.set(spot.x,groundAt(spot.x,spot.z),spot.z);p.root.rotation.y=leader.root.rotation.y;
 p.path={...leader.path};p.direction=leader.direction;p.speed=0;
 p.brain25.lane=spot.lane;p.brain25.goal=leader.brain25.goal;p.brain25.wait=0;p.brain25.stuck=0;
 p.lifeV4Active=true;p.lifeV4NeedsPlace=false;p.root.setEnabled(true);
 return true;
}

// El acompañante comparte destino y ajusta el paso para ir a la par.
function routineFollow25(p){
 const leader=p.company25?.leader;if(!leader||p.fleeUntil>gameplayTime||p.act25)return;
 if(leader.lifeV4Active===false||leader.downUntil||routineGap25(p,leader)>6||routineAxis25(p)!==routineAxis25(leader)){
  p.brain25.pace=ROUTINE_ROLES25.paseo.pace;return;
 }
 const q=p.brain25,lead=leader.brain25,axis=routineAxis25(p);
 const spot=routineBeside25(p,leader);if(!spot)return;
 p.path.min=leader.path.min;p.path.max=leader.path.max;p.direction=leader.direction;
 q.goal=lead.goal;q.lane=spot.lane;
 const dir=Math.sign(lead.goal-leader.root.position[axis])||1;
 const behind=(leader.root.position[axis]-p.root.position[axis])*dir-spot.back*(leader.direction>0?1:-1)*dir;
 q.pace=Math.max(0,Math.min(1.7,(leader.speed||0)+behind*1.1));
 if(!(lead.wait>0))q.wait=0;
}

// Después de huir retoma la acera más cercana desde donde quedó.
function routineReanchor25(p){
 const axis=routineAxis25(p),across=axis==="x"?"z":"x",pos=p.root.position;
 const road=ROUTINE_ROADS25.reduce((a,b)=>Math.abs(b-pos[across])<Math.abs(a-pos[across])?b:a);
 const lane=Math.abs(pos[across]-road)<7.5?road+(pos[across]>=road?8.7:-8.7):pos[across];
 const dir=p.direction>0?1:-1;
 p.brain25.lane=lane;p.path.min=pos[axis]-15;p.path.max=pos[axis]+15;p.brain25.goal=pos[axis]+dir*15;p.brain25.wait=0;
}

// Si intenta caminar y en 3 s casi no avanza (un poste, una esquina), da la
// vuelta; si sigue trabado y está lejos del jugador, aparece en otra acera.
function routineProgress25(p,wanted,distance2,dt){
 const pos=p.root.position;
 if(wanted<.3){p.mark25=null;return;}
 if(!p.mark25){p.mark25={x:pos.x,z:pos.z,t:0};return;}
 const mark=p.mark25;mark.t+=dt;
 if(Math.hypot(pos.x-mark.x,pos.z-mark.z)>.8){mark.x=pos.x;mark.z=pos.z;mark.t=0;mark.moved=(mark.moved||0)+1;if(mark.moved>5)p.turnbacks25=0;return;}
 if(mark.t<3)return;
 p.mark25=null;p.turnbacks25=(p.turnbacks25||0)+1;
 if(!p.company25?.leader){const q=p.brain25,axis=routineAxis25(p);p.direction=p.direction>0?-1:1;q.goal=pos[axis]+p.direction*12;p.path.min=Math.min(q.goal,pos[axis]);p.path.max=Math.max(q.goal,pos[axis]);q.wait=.25;}
 if(p.turnbacks25>2&&distance2>24*24){p.turnbacks25=0;p.lifeV4NeedsPlace=true;}
}

// Un poblador que el jugador no ve llega caminando a comprar al puesto libre.
function routineCustomer25(hero,spot){
 if(gameplayTime<(routines25.customerAfter||0))return;
 const free=pedestrians.filter(p=>p.role25&&p.lifeV4Active&&!p.company25&&!p.act25&&!p.downUntil&&
  Math.hypot(p.root.position.x-hero.x,p.root.position.z-hero.z)>32);
 const p=free[0];if(!p)return;
 for(const side of [-1,1]){
  const x=spot.x+side*9,z=45.7;
  if(Math.hypot(x-hero.x,z-hero.z)<18||!routineFree25(x,z)||pedestrians.some(o=>o!==p&&o.lifeV4Active&&Math.hypot(o.root.position.x-x,o.root.position.z-z)<2))continue;
  p.root.position.set(x,groundAt(x,z),z);p.root.rotation.y=side*Math.PI/2;p.speed=0;p.metAfter25=0;
  p.path={x,z,min:Math.min(x,spot.x-side*9),max:Math.max(x,spot.x-side*9),axis:"x"};
  p.direction=-side;p.brain25.lane=z;p.brain25.goal=spot.x-side*9;p.brain25.wait=0;
  routines25.customerAfter=gameplayTime+25;return;
 }
}

// Cuando el jugador anda cerca del mercado, dos pobladores atienden puestos.
function routineMarket25(hero){
 if(Math.hypot(hero.x+357,hero.z-47)>85)return;
 for(const spot of ROUTINE_STALLS25){
  const seller=pedestrians.find(p=>p.act25?.spot===spot&&p.lifeV4Active!==false);
  if(seller){if(!seller.act25.partner&&gameplayTime>=(seller.metAfter25||0))routineCustomer25(hero,spot);continue;}
  if(Math.hypot(spot.x-hero.x,spot.z-hero.z)<16||!routineFree25(spot.x,spot.z))continue;
  const free=pedestrians.filter(p=>p.role25&&p.lifeV4Active&&!p.company25&&!p.act25&&!p.downUntil&&
   Math.hypot(p.root.position.x-hero.x,p.root.position.z-hero.z)>32);
  const p=free[free.length-1];if(!p)return;
  p.root.position.set(spot.x,groundAt(spot.x,spot.z),spot.z);p.root.rotation.y=0;p.speed=0;
  p.path={x:spot.x,z:spot.z,min:spot.x-6,max:spot.x+6,axis:"x"};p.brain25.lane=spot.z;p.brain25.goal=spot.x+6;
  p.act25={type:"sell",start:gameplayTime,until:Infinity,partner:null,spot};
 }
}

// Golpear a alguien se recuerda: esa persona y quien la acompaña huyen.
function routineMemory25(p){
 const hp=p.hp??100;
 if(p.seenHp25!==undefined&&hp<p.seenHp25){
  const group=[p,p.company25?.partner,p.act25?.partner].filter(Boolean);
  for(const o of group){o.grudgeUntil25=gameplayTime+90;o.fleeUntil=Math.max(o.fleeUntil||0,gameplayTime+8);routineEnd25(o);}
 }
 p.seenHp25=hp;
}

function routineEncounters25(hero){
 const free=pedestrians.filter(p=>p.role25&&p.lifeV4Active!==false&&!p.downUntil&&p.root.isEnabled()&&
  !(p.fleeUntil>gameplayTime)&&!p.company25?.leader&&(!p.act25||p.act25.type==="look"||p.act25.type==="sell"&&!p.act25.partner)&&
  gameplayTime>=(p.metAfter25||0)&&p.brain25.state!=="crossing-wait");
 for(const p of free){
  if(p.act25)continue;
  const near=Math.hypot(p.root.position.x-hero.x,p.root.position.z-hero.z);
  // Con el jugador a pie: saludo de paso o huida si le guarda rencor.
  if(!driving&&p.grudgeUntil25>gameplayTime){if(near<7)p.fleeUntil=gameplayTime+2.5;continue;}
  if(!driving&&near<2.6&&near>.9&&!routineNearRoad25(p)&&gameplayTime>=routines25.greetAfter&&gameplayTime>=(p.greetAfter25||0)){
   routines25.greetAfter=gameplayTime+14;p.greetAfter25=gameplayTime+120;routines25.greetings++;
   p.act25={type:"greet",start:gameplayTime,until:gameplayTime+2.2,partner:null,hero:true};
   p.familiar25=(p.familiar25||0)+1;
   const phrase=p.familiar25>1?"¡Vos otra vez! Qué gusto.":ROUTINE_GREETINGS25[(p.index+routines25.greetings)%ROUTINE_GREETINGS25.length];
   toast(p.name25+": "+phrase);continue;
  }
  if(routineNearRoad25(p)&&!p.act25)continue;
  for(const o of free){
   if(o===p||p.act25)continue;
   const selling=o.act25?.type==="sell";
   // A quien está mirando algo también se le puede hablar.
   if(o.act25&&!selling&&o.act25.type!=="look"||o.grudgeUntil25>gameplayTime||Math.abs(o.root.position.y-p.root.position.y)>1)continue;
   const gap=routineGap25(p,o);
   if(selling){if(gap<4.4&&!o.act25.partner&&gameplayTime>=(o.metAfter25||0))routineChat25(p,o,6+routineChance25(p,7)*4,"buy");continue;}
   if(gap<1||gap>3.2||routineNearRoad25(o)||o.name25===p.name25)continue;
   // La misma pareja de vecinos siempre se conoce (o no se conoce).
   if((p.index*o.index+p.index+o.index)%3===0)continue;
   routineChat25(p,o,7+routineChance25(p,o.index)*5);
  }
 }
}

function updateRoutines25(dt,hero){
 ensureRoutines25();
 for(const p of pedestrians){
  if(!p.role25)continue;
  routineMemory25(p);
  const act=p.act25;
  if(act){
   const partner=act.partner;
   const lost=p.lifeV4Active===false||p.downUntil||p.fleeUntil>gameplayTime||
    act.spot&&Math.hypot(p.root.position.x-act.spot.x,p.root.position.z-act.spot.z)>1;
   if(lost)p.act25=null;
   else if(partner&&(partner.act25?.partner!==p||partner.lifeV4Active===false||partner.downUntil||routineGap25(p,partner)>5||gameplayTime>=act.until)){
    if(act.type==="sell"){p.act25={type:"sell",start:gameplayTime,until:Infinity,partner:null,spot:act.spot};p.metAfter25=gameplayTime+8;}
    else routineEnd25(p);
   }else if(gameplayTime>=act.until)routineEnd25(p);
  }
  routineFollow25(p);
  const role=ROUTINE_ROLES25[p.role25];
  if(!p.company25?.leader)p.brain25.pace=role.pace*(.95+(p.index%5)*.025);
  if(!p.act25&&!p.company25?.leader&&p.brain25.state==="walk"&&(p.speed||0)>.4){
   p.stopIn25-=dt;
   if(p.stopIn25<=0&&!routineNearRoad25(p)){
    const axis=routineAxis25(p),road=ROUTINE_ROADS25.reduce((a,b)=>Math.abs(b-p.brain25.lane)<Math.abs(a-p.brain25.lane)?b:a);
    const side=(p.brain25.lane>=road?1:-1)*role.look,pos=p.root.position;
    p.act25={type:"look",start:gameplayTime,until:gameplayTime+routineBetween25(p,role.stay),partner:null,
     face:axis==="x"?routineHeading25(p,pos.x,pos.z+side):routineHeading25(p,pos.x+side,pos.z)};
   }
  }
 }
 routines25.clock+=dt;
 if(routines25.clock>=.35){routines25.clock=0;routineEncounters25(hero);}
 routines25.market+=dt;
 if(routines25.market>=1.5){routines25.market=0;routineMarket25(hero);}
}

// Devuelve cómo debe quedarse quieto un poblador, o null si le toca caminar.
function routinePose25(p,hero){
 const leader=p.company25?.leader;
 // Mientras quien guía se detiene, su acompañante se queda a su lado y conversa.
 if(!p.act25&&leader&&routineGap25(p,leader)<2.2&&(leader.speed||0)<.12&&
    (leader.act25||leader.brain25.wait>.3)){
  const talking=Math.floor(gameplayTime/2.4)%2===0;
  return {state:"company",face:routineHeading25(p,leader.root.position.x,leader.root.position.z),clip:talking?"Idle":"Talk"};
 }
 const act=p.act25;if(!act)return null;
 const t=gameplayTime-act.start,left=act.until-gameplayTime;
 if(act.type==="greet")return {state:"greet",face:routineHeading25(p,hero.x,hero.z),clip:"Wave"};
 if(act.type==="look"){
  const partner=p.company25?.partner;
  const talk=partner&&routineGap25(p,partner)<2.2&&Math.floor(t/2.4)%2===0;
  return {state:"browse",face:talk?routineHeading25(p,partner.root.position.x,partner.root.position.z):act.face,clip:talk?"Talk":"Idle"};
 }
 if(!act.partner)return {state:"sell",face:0,clip:Math.floor((gameplayTime+p.index)/5)%4===0?"Wave":"Idle"};
 const clip=t<1.4?(act.turn===0?"Wave":"Idle"):left<1.3?"Wave":Math.floor((t-1.4)/2.6)%2===act.turn?"Talk":"Idle";
 return {state:act.type==="sell"?"sell":"chat",face:routineHeading25(p,act.partner.root.position.x,act.partner.root.position.z),clip};
}
