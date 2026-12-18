const fs=require('fs'),assert=require('assert');
const s=fs.readFileSync('game/src/world/0412i-sandino54.js','utf8');
for(const x of ['Cemento centro59','Cemento del centro59','#a9aeb4','grano fino de cemento','Bordillo amarillo58','Línea amarilla58','Huella58','Cerca de zinc58'])
 assert(s.includes(x),x);
assert(!s.includes('Adoquín centro58')&&!s.includes('Calle adoquinada58'),'sin adoquín nuevo');
console.log('CALLE_CEMENTO59_OK');
