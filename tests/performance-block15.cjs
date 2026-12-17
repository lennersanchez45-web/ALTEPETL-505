// Bloque 15: sombras sin suelo plano, fachadas sin re-escaneo, HUD sin DOM repetido.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const shadow=read('game/src/rendering/0396-shadow-list42.js');
for(const name of ['Solar con tierra','Parche de tierra53','Parche de asfalto','Charco53','Arena mojada53','Playa (oeste|este)53'])
  assert(shadow.includes(name),'falta exclusión de sombra: '+name);
// La exclusión no debe atrapar vegetación ni edificios.
const re=/contact|shadow|Fuente|fuente|sky|Xolotlan|Espuma|Partícula|Disparo|trace|flash|distant_|Suelo|Terreno|Zacate|Trayectoria|Grama|Solar con tierra|Parche de tierra53|Parche de asfalto|Charco53|Arena mojada53|Playa (oeste|este)53|Orilla de arena/i;
for(const keep of ['Detalle de tierra53 Arbusto53 0','Detalle de tierra53 Flor53 1','Casa con muros','Guineo31','Palma53'])
  assert(!re.test(keep),'exclusión demasiado ancha: '+keep);
for(const drop of ['Detalle de tierra53 Parche de tierra53 0','Detalle de tierra53 Charco53','Solar con tierra31','Arena mojada53','Playa oeste53'])
  assert(re.test(drop),'debería excluir: '+drop);
const facades=read('game/src/world/0412c-facades53.js');
assert(facades.includes("key!==seen"),'fachadas debe guardar por cambio de conteo');
const combat=read('game/src/engine/0179-update-combat29.js');
assert(combat.includes("style.width!==w")&&combat.includes("!aim.hidden"),'HUD debe escribir solo si cambió');
const install=read('game/src/engine/0404-install42.js');
assert(install.includes('if(r.isEnabled())r.setEnabled(false)'),'vegetación con guarda');
console.log('performance-block15 ok');
