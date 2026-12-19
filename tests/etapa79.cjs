const fs=require('fs'),assert=require('assert');
const read=p=>fs.readFileSync(p,'utf8');
const merge=read('game/src/rendering/0102-merge-detail23.js');
assert(merge.includes('function optim79()'),'pasada optim79');
assert(merge.includes('materialesDedup'),'dedupe materiales');
for(const f of ['game/src/world/0442-gardens46.js']){
 const s=read(f);
 assert(s.includes('thinInstanceSetBuffer'),'thin instances jardines '+f);
 assert(s.includes('Planta79'),'hosts planta79 '+f);
 assert(!s.includes('createInstance'),'sin instancias por planta '+f);
}
assert(read('game/src/engine/0404-install42.js').includes('optim79()'),'optim79 instalada');
assert(read('scripts/build_pwa.py').includes('version = "v79"'),'versión v79');
console.log('ETAPA79_OK thin-gardens optim79 v79');
