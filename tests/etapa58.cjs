const fs=require('fs'),assert=require('assert');
const read=p=>fs.readFileSync(p,'utf8');
const veg=read('game/src/core/0265-vegetation38.js');
assert(veg.includes('onRoad58')&&veg.includes('Math.abs(x-c)<9.5'),'árboles fuera de calzada');
const sand=read('game/src/world/0412i-sandino54.js');
for(const s of ['installStage58','Cemento del centro59','Bordillo amarillo58','Reductor58','Huella58','Cerca de zinc58','Abriendo la puerta','Subiendo a la moto','sentado visible','Te caíste haciendo caballito','c+11.4','c+10.8'])
 assert(sand.includes(s),s);
assert(!sand.includes('c+8.2'),'sin árboles en acera');
const drv=read('game/src/vehicles/0005-driving.js');
assert(drv.includes('stoppie58')&&drv.includes('-.24'),'stoppie');
console.log('ETAPA58_OK');
