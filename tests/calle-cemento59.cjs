const fs=require('fs'),assert=require('assert');
const s=fs.readFileSync('game/src/world/0412i-sandino54.js','utf8');
// Etapa 67: la frase 'grano fino de cemento' era de la textura vieja; la
// etapa 65 la reescribió (manchas/parches/juntas/grietas) y la 67 añade la
// segunda variación. Se comprueba el contenido real, no la frase muerta.
for(const x of ['Cemento centro59','Cemento del centro59','#a9aeb4','cemento claro granulizado',
 'desgaste de rodadura','parches de reparación','juntas de losa','Bordillo amarillo58',
 'Línea amarilla58','Huella58','Cerca de zinc58','Cemento centro67','su67','mat67'])
 assert(s.includes(x),x);
assert(!s.includes('Adoquín centro58')&&!s.includes('Calle adoquinada58'),'sin adoquín nuevo');
console.log('CALLE_CEMENTO59_OK');
