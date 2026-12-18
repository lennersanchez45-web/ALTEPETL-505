function controls32(){
 // Controles táctiles por contexto: a pie aparecen los de caminar y combate; en
 // vehículo, timón y pedales. El joystick de caminar nace donde cae el dedo.
 const svg=d=>`<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
 const ICON={
  menu:svg('<path d="M4 7h16M4 12h16M4 17h16"/>'),
  map:svg('<path d="M9 5 3 7v12l6-2 6 2 6-2V5l-6 2-6-2zM9 5v12M15 7v12"/>'),
  bag:svg('<path d="M6 9h12l1 11H5zM9 9V7a3 3 0 0 1 6 0v2M9 14h6"/>'),
  camera:svg('<path d="M4 8h4l2-2h4l2 2h4v11H4z"/><circle cx="12" cy="13" r="3.2"/>'),
  fire:svg('<circle cx="12" cy="12" r="6.5"/><path d="M12 2v6M12 16v6M2 12h6M16 12h6"/>'),
  punch:svg('<path d="M7 11V7a1.5 1.5 0 0 1 3 0v3-4a1.5 1.5 0 0 1 3 0v4-3a1.5 1.5 0 0 1 3 0v3-1.5a1.5 1.5 0 0 1 3 0V14c0 4-3 6-6.5 6S6 18 5 15l-1-3a1.4 1.4 0 0 1 2.5-1z"/>'),
  shovel:svg('<path d="m14 4 6 6M17 7l-7 7M8 12l4 4-3 3c-2 2-6 2-6 2s0-4 2-6z"/>'),
  jump:svg('<path d="M12 4v12M6 10l6-6 6 6M5 20h14"/>'),
  run:svg('<circle cx="15" cy="5" r="2"/><path d="m7 11 4-3 3 1 2 4 3 1M13 10l-2 5 4 3-1 4M11 15l-3 3H4"/>'),
  aim:svg('<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2"/>'),
  reload:svg('<path d="M19 7v5h-5M5 17v-5h5M18 12a6 6 0 0 0-11-3M6 12a6 6 0 0 0 11 3"/>'),
  guard:svg('<path d="M12 3 5 6v5c0 5 3 8 7 10 4-2 7-5 7-10V6z"/>'),
  horn:svg('<path d="M4 10v4h4l7 5V5l-7 5zM18 9a4 4 0 0 1 0 6"/>'),
  hand:svg('<circle cx="12" cy="12" r="8"/><path d="M12 7v6M12 16.5v.5"/>'),
  wheel:svg('<path d="M5 19 19 5M14 5h5v5"/><circle cx="7" cy="17" r="3"/>'),
  exit:svg('<path d="M10 4H5v16h5M14 8l5 4-5 4M19 12H9"/>'),
  enter:svg('<path d="M14 4h5v16h-5M10 8l5 4-5 4M15 12H5"/>'),
  up:svg('<path d="M12 19V6M6 11l6-6 6 6"/>'),
  down:svg('<path d="M12 5v13M6 13l6 6 6-6"/>'),
  left:svg('<path d="m15 5-7 7 7 7"/>'),
  right:svg('<path d="m9 5 7 7-7 7"/>')
 };
 const button=(act,icon,label,cls='')=>`<button type="button" class="ctl32 ${cls}" data-act="${act}" aria-label="${label}">${icon}<b>${label}</b></button>`;
 const style=document.createElement('style');style.id='controls32-style';style.textContent=`
#hud #near,#hud #equipmentHUD,#pad32 [hidden]{display:none!important}
#hud #pad32{--u:calc(clamp(48px,13vh,70px)*var(--size33,1));--glass:#0d1b26a8;--line:#ffffff45;--gold:#f0c987;position:absolute;inset:0;z-index:25;pointer-events:none;font-family:system-ui,Arial,sans-serif}
#pad32 .foot32,#pad32 .drive32{position:absolute;inset:0;pointer-events:none}
#pad32 button,#pad32 .zone32,#pad32 .steer32{pointer-events:auto;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}
#pad32 .ctl32{position:absolute;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;margin:0;padding:0;min-width:0;min-height:0;width:var(--u);height:var(--u);border-radius:50%;border:1.5px solid var(--line);background:var(--glass);color:#f2f5f7;opacity:var(--padOpacity33,.82);box-shadow:0 3px 10px #0005;font:600 calc(var(--u)*.19)/1 system-ui,Arial,sans-serif;text-shadow:0 1px 3px #000}
#pad32 .ctl32 svg{width:44%;height:44%;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
#pad32 .ctl32 b{font:inherit;white-space:nowrap}
#pad32 .ctl32.pressed32,#pad32 .ctl32.on32{opacity:1;border-color:var(--gold);background:#7a5a2acc;color:#fff3d8}
#pad32 .ctl32.pressed32{transform:scale(.94)}
#pad32 .main32{--p:calc(var(--u)*1.5);width:var(--p);height:var(--p);right:calc(env(safe-area-inset-right,0px) + 18px);bottom:calc(env(safe-area-inset-bottom,0px) + 20px);border:2px solid var(--gold);font-size:calc(var(--u)*.23)}
#pad32 .slotA32{right:calc(env(safe-area-inset-right,0px) + var(--u)*1.5 + 30px);bottom:calc(env(safe-area-inset-bottom,0px) + 14px);width:calc(var(--u)*1.1);height:calc(var(--u)*1.1)}
#pad32 .slotB32{right:calc(env(safe-area-inset-right,0px) + var(--u)*1.35 + 24px);bottom:calc(env(safe-area-inset-bottom,0px) + var(--u)*1.25 + 24px)}
#pad32 .slotC32{right:calc(env(safe-area-inset-right,0px) + 20px);bottom:calc(env(safe-area-inset-bottom,0px) + var(--u)*1.5 + 36px)}
#pad32 .slotD32{right:calc(env(safe-area-inset-right,0px) + var(--u)*2.6 + 42px);bottom:calc(env(safe-area-inset-bottom,0px) + 14px)}
#pad32 .zone32{position:absolute;left:0;bottom:0;width:42%;top:max(150px,38%)}
#pad32 .stick32{position:absolute;width:calc(var(--u)*2.3);height:calc(var(--u)*2.3);margin:calc(var(--u)*-1.15) 0 0 calc(var(--u)*-1.15);border-radius:50%;border:1.5px solid var(--line);background:radial-gradient(circle,#0d1b2620 40%,#0d1b2685);opacity:calc(var(--padOpacity33,.82)*.7);pointer-events:none;left:calc(env(safe-area-inset-left,0px) + var(--u)*1.15 + 24px);top:calc(100% - var(--u)*1.15 - 20px)}
#pad32 .stick32.live32{opacity:1}#pad32 .stick32.far32{border-color:var(--gold);box-shadow:0 0 14px #f0c98770}
#pad32 .stick32 span{position:absolute;left:29%;top:29%;width:42%;height:42%;border-radius:50%;background:radial-gradient(circle at 40% 35%,#f4f6f8,#8d9aa6);box-shadow:0 3px 8px #0007}
#pad32 .stick32 em{position:absolute;left:0;right:0;bottom:12%;text-align:center;font:600 calc(var(--u)*.2)/1 system-ui,Arial,sans-serif;color:#fff;text-shadow:0 1px 3px #000}
#pad32 .stick32.live32 em{display:none}
#pad32 .steer32{position:absolute;left:calc(env(safe-area-inset-left,0px) + 16px);bottom:calc(env(safe-area-inset-bottom,0px) + 18px);width:calc(var(--u)*4);height:calc(var(--u)*1.7);border-radius:calc(var(--u)*.85);border:1.5px solid var(--line);background:var(--glass);opacity:var(--padOpacity33,.82);color:#fff;box-shadow:0 3px 10px #0005}
#pad32 .steer32.pressed32{opacity:1;border-color:var(--gold)}
#pad32 .steer32 svg{position:absolute;top:30%;width:19%;height:40%;fill:none;stroke:currentColor;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round}
#pad32 .steer32 svg:nth-of-type(1){left:6%}#pad32 .steer32 svg:nth-of-type(2){right:6%}
#pad32 .steer32 span{position:absolute;left:50%;top:50%;width:calc(var(--u)*1.1);height:calc(var(--u)*1.1);margin:calc(var(--u)*-.55) 0 0 calc(var(--u)*-.55);border-radius:50%;background:radial-gradient(circle at 40% 35%,#f4f6f8,#8d9aa6);box-shadow:0 3px 8px #0007;pointer-events:none}
#pad32 .gas32{right:calc(env(safe-area-inset-right,0px) + 18px);bottom:calc(env(safe-area-inset-bottom,0px) + 18px);width:calc(var(--u)*1.35);height:calc(var(--u)*2.4);border-radius:calc(var(--u)*.45);border-color:#8fdcae;background:linear-gradient(#1f6b4acc,#0f3326d0)}
#pad32 .brake32{right:calc(env(safe-area-inset-right,0px) + var(--u)*1.35 + 32px);bottom:calc(env(safe-area-inset-bottom,0px) + 18px);width:calc(var(--u)*1.25);height:calc(var(--u)*1.7);border-radius:calc(var(--u)*.4);border-color:#f0a097;background:linear-gradient(#84382fcc,#3d1b18d0)}
#pad32 .gas32 svg,#pad32 .brake32 svg{height:30%}
#pad32 .horn32{right:calc(env(safe-area-inset-right,0px) + 22px);bottom:calc(env(safe-area-inset-bottom,0px) + var(--u)*2.4 + 30px)}
#pad32 .hand32{right:calc(env(safe-area-inset-right,0px) + var(--u) + 34px);bottom:calc(env(safe-area-inset-bottom,0px) + var(--u)*2.4 + 30px)}
#pad32 .stunt32{right:calc(env(safe-area-inset-right,0px) + var(--u)*2 + 46px);bottom:calc(env(safe-area-inset-bottom,0px) + var(--u)*2.4 + 30px)}
#pad32 .top32{position:absolute;top:calc(env(safe-area-inset-top,0px) + 8px);right:calc(env(safe-area-inset-right,0px) + 12px);display:flex;gap:8px}
#pad32 .top32 .ctl32{position:static;--t:calc(var(--u)*.88);width:var(--t);height:var(--t);border-radius:14px;gap:1px;font-size:9px}
#pad32 .top32 svg{width:50%;height:50%}
#pad32 .exit32{top:calc(env(safe-area-inset-top,0px) + var(--u)*.88 + 18px);right:calc(env(safe-area-inset-right,0px) + 12px);width:auto;height:calc(var(--u)*.82);padding:0 14px;border-radius:999px;flex-direction:row;gap:7px;font-size:13px}
#pad32 .exit32 svg{width:20px;height:20px}
#pad32 .context32{left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom,0px) + 20px);width:auto;max-width:24vw;height:calc(var(--u)*.62);padding:0 12px;border-radius:999px;flex-direction:row;gap:6px;font-size:11px;opacity:.94;border:1.5px solid var(--gold);background:#10202ce0}
#pad32 .context32.pressed32{transform:translateX(-50%) scale(.96)}
#pad32 .context32 svg{width:16px;height:16px;flex:none}#pad32 .context32 b{overflow:hidden;text-overflow:ellipsis}
#pad32 .weapon32{position:absolute;top:calc(env(safe-area-inset-top,0px) + var(--u)*.88 + 18px);right:calc(env(safe-area-inset-right,0px) + 12px);display:flex;align-items:stretch;border:1px solid #ffffff2a;border-radius:12px;background:#10202cb0;overflow:hidden}
#pad32 .weapon32 button{border:0;background:none;color:#f2f5f7;margin:0;min-width:0;font:600 12px/1.25 system-ui,Arial,sans-serif;padding:6px 4px;min-height:40px;box-shadow:none;border-radius:0;backdrop-filter:none}
#pad32 .weapon32 .arrow32{width:38px;display:grid;place-items:center}#pad32 .weapon32 svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}
#pad32 .weapon32 .name32{width:112px;text-align:center}#pad32 .weapon32 small{display:block;font-weight:500;font-size:10px;color:#f0c987}
#hud #reload33{top:calc(clamp(48px,13vh,70px)*.88 + 68px)!important;right:calc(env(safe-area-inset-right,0px) + 50px)!important}
body.performanceHUD39 #pad32 .top32{top:38px}body.performanceHUD39 #pad32 .weapon32,body.performanceHUD39 #pad32 .exit32{top:calc(var(--u)*.88 + 48px)}
#hud .mapwrap{pointer-events:auto!important;cursor:pointer;z-index:26}
#controlsPanel h4.touchHeading32{margin:16px 0 8px;color:#f0c987;font-size:13px}
#settings .settings-footer47 .menubuttons>button{margin:0!important}
#settings .settings-footer47 .menubuttons>#resume{order:-1;margin:0!important}
@media(max-height:500px){#settings .sheet .settings-header47{padding:8px 20px}#settings .sheet .settings-header47 small{display:none}#settings .sheet .settings-header47 h2{font-size:20px!important;margin:5px 52px 4px 0!important}#settings .sheet .settings-header47 button{top:2px;right:10px;height:40px}#settings .sheet .settings-main47{padding:12px 20px;max-height:56dvh}#settings .sheet .settings-footer47{padding:8px 12px}#settings .sheet .settings-footer47 .menubuttons{gap:5px!important}#settings .sheet .settings-footer47 .menubuttons>button{min-height:36px!important;padding:6px 8px!important;font-size:11px!important}#settings .sheet .settings-footer47 .menubuttons>#resume{min-width:96px!important}}
@media(orientation:portrait){#hud #top{display:none!important}#hud #pad32 .weapon32,#hud #pad32 .exit32{top:150px}#hud #pad32{--u:calc(clamp(44px,12vw,60px)*var(--size33,1))}#pad32 .zone32{width:40%;top:52%}#pad32 .context32{bottom:calc(var(--u)*3.9);max-width:70vw}#pad32 .steer32{width:calc(var(--u)*3.1)}#pad32 .top32{gap:5px}/* Etapa 62: --u vive en #pad32, no en #hud: usar valor directo o el dashboard caía arriba encimado */#hud.riding #dashboard{top:auto!important;bottom:calc(env(safe-area-inset-bottom,0px) + 118px)!important;left:50%!important;width:min(202px,56vw)!important}#hud .mapwrap{top:calc(env(safe-area-inset-top,0px) + 8px)!important;left:10px!important;width:76px!important;height:76px!important}#hud #cityStatus{top:calc(env(safe-area-inset-top,0px) + 92px)!important;left:10px!important;width:128px!important;max-width:128px!important}#hud #stamina29{top:calc(env(safe-area-inset-top,0px) + 168px)!important;left:16px!important;width:112px!important}#radio53{top:calc(env(safe-area-inset-top,0px) + 182px)!important}}
`;document.head.append(style);
 const overlay=document.createElement('div');overlay.id='pad32';overlay.innerHTML=
 `<div class="foot32"><div class="zone32" role="application" aria-label="Joystick para caminar"></div><div class="stick32" aria-hidden="true"><span></span><em>CAMINAR</em></div>`+
 button('use',ICON.punch,'Golpear','main32')+button('jump',ICON.jump,'Saltar','slotA32')+button('aim',ICON.aim,'Apuntar','slotB32')+button('guard',ICON.guard,'Cubrirse','slotB32')+button('reload',ICON.reload,'Recargar','slotC32')+button('run',ICON.run,'Correr','slotD32')+
 `<div class="weapon32"><button type="button" class="arrow32" data-act="prev" aria-label="Equipo anterior">${ICON.left}</button><button type="button" class="name32" data-act="bag" aria-label="Equipo en mano"><span></span><small></small></button><button type="button" class="arrow32" data-act="next" aria-label="Equipo siguiente">${ICON.right}</button></div></div>`+
 `<div class="drive32" hidden><div class="steer32" role="application" aria-label="Dirección: deslizá a izquierda o derecha">${ICON.left}${ICON.right}<span></span></div>`+
 button('gas',ICON.up,'Acelerar','gas32')+button('reverse',ICON.down,'Frenar','brake32')+button('horn',ICON.horn,'Pito','horn32')+button('handbrake',ICON.hand,'F. mano','hand32')+button('stunt',ICON.wheel,'Caballito','stunt32')+button('exit',ICON.exit,'Bajar','exit32')+`</div>`+
 button('interact',ICON.enter,'Subir','context32')+
 `<div class="top32">`+button('map',ICON.map,'Mapa')+button('bag',ICON.bag,'Mochila')+button('camera',ICON.camera,'Cámara')+button('menu',ICON.menu,'Menú')+`</div>`;
 $('hud').append(overlay);
 const q=s=>overlay.querySelector(s),foot=q('.foot32'),drive=q('.drive32'),zone=q('.zone32'),ring=q('.stick32'),steer=q('.steer32');
 const main=q('.main32'),aimButton=q('[data-act=aim]'),guardButton=q('[data-act=guard]'),reloadButton=q('[data-act=reload]'),runButton=q('[data-act=run]'),stuntButton=q('[data-act=stunt]'),context=q('.context32'),bagButton=q('.top32 [data-act=bag]'),weaponName=q('.name32 span'),weaponAmmo=q('.name32 small');
 const held=new Set(),resets=[];let farRun=false,runLock=false,aimOn=false,wasDriving=null;
 function releaseAll(){for(const reset of resets)reset();held.clear();stick.x=stick.y=0;farRun=runLock=aimOn=false;buttons.reverse=buttons.accelerate=buttons.brake=buttons.stunt=buttons.cityBlock=buttons.run32=0;buttons.trick65={};arsenal31.held=false;keys.ShiftLeft=false;expansion29.combat.aim=false;for(const e of overlay.querySelectorAll('.pressed32,.on32'))e.classList.remove('pressed32','on32');}
 function turn(dx,dy){lastLook=time;yaw-=dx*sensitivity;pitch=clamp(pitch+dy*sensitivity*(prefs33.invert?-1:1),-.06,.72);}
 // Un dedo por superficie: se captura el puntero y se suelta ante cualquier corte.
 function surface(el,start,move,end){let id=null;const finish=()=>{const old=id;id=null;end();if(old!==null&&el.hasPointerCapture(old))el.releasePointerCapture(old);};resets.push(finish);
  el.onpointerdown=e=>{e.stopPropagation();e.preventDefault();if(!playing||id!==null)return;id=e.pointerId;el.setPointerCapture(id);start(e);};
  el.onpointermove=e=>{if(e.pointerId===id&&playing)move(e);};
  el.onpointerup=el.onpointercancel=el.onlostpointercapture=e=>{if(e.pointerId===id){id=null;end();}};noGhost(el);}
 // Mapa, mochila y tienda se abren bajo el dedo: sin esto, al soltar se «toca» el panel nuevo.
 function noGhost(el){el.addEventListener('touchend',e=>{if(e.cancelable)e.preventDefault();},{passive:false});}
 let origin=null;
 surface(zone,e=>{const r=overlay.getBoundingClientRect(),reach=ring.offsetWidth/2;origin={x:clamp(e.clientX,r.left+reach*.75,r.right),y:clamp(e.clientY,r.top,r.bottom-reach*.75),limit:reach*.7};ring.style.left=(origin.x-r.left)+'px';ring.style.top=(origin.y-r.top)+'px';ring.classList.add('live32');zone.onpointermove(e);},
  e=>{if(!origin)return;const dx=(e.clientX-origin.x)/origin.limit,dy=(origin.y-e.clientY)/origin.limit,raw=Math.hypot(dx,dy),len=Math.max(1,raw);stick.x=dx/len;stick.y=dy/len;if(raw<.12)stick.x=stick.y=0;farRun=raw>1.5;ring.classList.toggle('far32',farRun);ring.firstElementChild.style.transform=`translate(${dx/len*origin.limit}px,${-dy/len*origin.limit}px)`;sync();},
  ()=>{origin=null;farRun=false;stick.x=stick.y=0;ring.style.left=ring.style.top='';ring.classList.remove('live32','far32');ring.firstElementChild.style.transform='';sync();});
 function steering(e){const r=steer.getBoundingClientRect(),x=clamp((e.clientX-r.left-r.width/2)/(r.width*.34),-1,1);stick.x=Math.abs(x)<.06?0:x;stick.y=0;steer.querySelector('span').style.transform=`translateX(${x*r.width*.3}px)`;}
 surface(steer,e=>{steer.classList.add('pressed32');steering(e);},steering,()=>{steer.classList.remove('pressed32');stick.x=0;steer.querySelector('span').style.transform='';});
 function cycle(dir){const list=Object.keys(city.state.owned).filter(k=>city.state.owned[k]&&!!itemDefinitions[k]),i=list.indexOf(equipped);if(list.length)equipItem(list[(i+dir+list.length)%list.length]);}
 function action(name){if(name==='menu'){pause(true);return;}if(!playing)return;startAudio();switch(name){case'map':openMap();break;case'bag':openInventory();break;case'camera':$('cameraButton').click();break;case'prev':cycle(-1);break;case'next':cycle(1);break;case'interact':if(city.nearestShop&&!driving)openCityShop(city.nearestShop);else if(rideBoat())stage42.boats53.exit();else changeDrive();break;case'exit':if(driving)changeDrive();else if(rideBoat())stage42.boats53.exit();break;case'use':if(!driving)useEquipment();break;case'jump':if(!driving)jump();break;case'aim':if(!driving&&equipped in GUNS31)expansion29.combat.aim=aimOn=!aimOn;break;case'reload':if(!driving)reloadItem();break;case'run':if(!driving)runLock=!runLock;break;case'horn':if(driving)horn();break;}}
 // Los botones sostenidos actúan mientras haya dedo; los demás, una vez al tocar.
 const HOLD=new Set(['use','guard','gas','reverse','handbrake','stunt','horn']);
 for(const el of overlay.querySelectorAll('[data-act]')){const name=el.dataset.act;let last=null;
  surface(el,e=>{el.classList.add('pressed32');if(HOLD.has(name))held.add(name);last={x:e.clientX,y:e.clientY};action(name);sync();},
   // Arrastrar sobre «Disparar» gira la cámara sin soltar el gatillo.
   e=>{if(name!=='use'||!last)return;turn(e.clientX-last.x,e.clientY-last.y);last={x:e.clientX,y:e.clientY};},
   ()=>{last=null;el.classList.remove('pressed32');if(held.delete(name))sync();});
  // El menú debe responder aunque la partida ya esté detenida.
  if(name==='menu')el.onpointerdown=e=>{e.stopPropagation();e.preventDefault();action('menu');};
  el.onclick=e=>{if(e.detail===0){action(name);sync();}};}
 const miniMap=$('minimap').closest('.mapwrap')||$('minimap');miniMap.setAttribute('role','button');miniMap.setAttribute('aria-label','Abrir mapa');noGhost(miniMap);miniMap.addEventListener('pointerdown',e=>{if(!playing)return;e.stopPropagation();e.preventDefault();action('map');});
 function rideBoat(){return !!stage42.boats53?.boat;}
 function sync(){const drv=driving||rideBoat(),trick=buttons.trick65||{};buttons.accelerate=drv&&(held.has('gas')||trick.gas)?1:0;buttons.reverse=drv&&held.has('reverse')?1:0;buttons.brake=drv&&(held.has('handbrake')||trick.brake)?1:0;buttons.stunt=driving&&(held.has('stunt')||trick.stunt)?1:0;buttons.cityBlock=!drv&&held.has('guard')?1:0;buttons.run32=!drv&&(runLock||farRun);arsenal31.held=!drv&&held.has('use');runButton.classList.toggle('on32',!drv&&(runLock||farRun));aimButton.classList.toggle('on32',aimOn);}
 const label=(el,text,icon)=>{const b=el.querySelector('b');if(b.textContent!==text){b.textContent=text;el.setAttribute('aria-label',text);}if(icon&&el.dataset.icon!==icon){el.dataset.icon=icon;el.querySelector('svg').outerHTML=ICON[icon];}};
 const show=(el,visible)=>{if(el.hidden===visible)el.hidden=!visible;};
 function refresh(){
  const onBoat=!driving&&rideBoat(),drv=driving||onBoat;if(drv!==wasDriving){if(wasDriving!==null)releaseAll();wasDriving=drv;show(foot,!drv);show(drive,drv);show(bagButton,!drv);}
  if(drv){show(stuntButton,!onBoat&&!!(current.bike&&!current.bicycle));label(q('.horn32'),!onBoat&&current.bicycle?'Timbre':'Pito');label(q('.brake32'),(onBoat?stage42.boats53.speed:state.speed)>.6?'Frenar':'Reversa');show(context,false);return;}
  const gun=equipped in GUNS31;
  label(main,gun?'Disparar':equipped==='shovel'?'Cavar':'Golpear',gun?'fire':equipped==='shovel'?'shovel':'punch');
  show(aimButton,gun);show(reloadButton,gun);show(guardButton,!gun);if(!gun)aimOn=false;
  const item=itemDefinitions[equipped]?.name||'Manos libres';if(weaponName.textContent!==item)weaponName.textContent=item;
  const ammoText=!gun?'Ver mochila':reloadWeapon?'Recargando…':(ammo[equipped]??0)+' / '+city.state.reserve[equipped]+' balas';if(weaponAmmo.textContent!==ammoText)weaponAmmo.textContent=ammoText;
  const shop=city.nearestShop;show(context,!!(shop||nearest));if(shop)label(context,'Entrar · '+shop.name,'enter');else if(nearest)label(context,'Subir · '+(descriptions[nearest.name]?.[0]||nearest.name),'enter');
 }
 const previous=clearInput;clearInput=function(){previous();releaseAll();};stage32.controls={held,release:releaseAll,action,refresh,aiming:()=>aimOn};
 scene.onBeforeRenderObservable.add(()=>{if(!playing){if(held.size||stick.x||stick.y||runLock)releaseAll();return;}refresh();sync();if(held.has('use')&&!driving&&!(equipped in ammo))useEquipment();});
 const condition=document.createElement('small');condition.id='condition32';$('dashboard').append(condition);scene.onBeforeRenderObservable.add(()=>{condition.textContent=driving?'Vehículo '+Math.round(current.condition32??100)+'%':'';});
 // Menú de pausa: acceso al mapa y ayuda de los controles táctiles.
 const mapEntry=document.createElement('button');mapEntry.type='button';mapEntry.id='openMapMenu';mapEntry.className='secondary';mapEntry.textContent='Mapa';mapEntry.onclick=()=>{pause(false);openMap();};
 $('openInventoryMenu').before(mapEntry);new MutationObserver(()=>{mapEntry.hidden=homeMode;}).observe($('settings'),{attributes:true,attributeFilter:['hidden']});
 const heading=text=>{const h=document.createElement('h4');h.className='touchHeading32';h.textContent=text;return h;};
 const table=document.createElement('div');table.className='helpkeys';
 for(const [key,text] of [['Caminar','Apoyá el pulgar a la izquierda. Empujalo lejos, o tocá Correr, para correr.'],['Mirar','Deslizá la pantalla; pellizcá para acercar. También podés arrastrar sobre Disparar.'],['Combate','Disparar o Golpear, Saltar, Apuntar, Recargar o Cubrirse, a la derecha.'],['Equipo','Cambiá con las flechas de arriba o tocá su nombre para abrir la mochila.'],['Manejar','Deslizá el timón, mantené Acelerar y usá Frenar, que pone reversa al detenerse.'],['Subir','El botón dorado de abajo sirve para subir o entrar. Bajar está arriba a la derecha.'],['Mapa','Tocá el minimapa o el botón Mapa.']]){const b=document.createElement('b'),span=document.createElement('span');b.textContent=key;span.textContent=text;table.append(b,span);}
 const help=$('controlsPanel'),intro=help.querySelector('p');intro.after(heading('En el teléfono'),table,heading('Con teclado'));
}
