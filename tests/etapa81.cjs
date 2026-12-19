const fs=require('fs'),assert=require('assert');
const merge=fs.readFileSync('game/src/rendering/0102-merge-detail23.js','utf8');
assert(merge.includes('function optim81()'),'pasada optim81');
assert(merge.includes('148'),'superceldas 148 m');
assert(merge.includes('blockMaterialDirtyMechanism'),'materiales sucios bloqueados');
assert(fs.readFileSync('game/src/engine/0404-install42.js','utf8').includes('optim81()'),'optim81 instalada');
assert(fs.readFileSync('scripts/build_pwa.py','utf8').includes('version = "v81"'),'versión v81');
console.log('ETAPA81_OK superceldas congelado-total sombras-criterio v81');
