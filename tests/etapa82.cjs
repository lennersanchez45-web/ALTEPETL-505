const fs=require('fs'),assert=require('assert');
const budget=fs.readFileSync('game/src/engine/0239-frame-budget35.js','utf8');
assert(budget.includes('Math.max(.5'),'piso resolución 50%');
assert(budget.includes('ms>2000'),'cuadros trabados cuentan');
const install=fs.readFileSync('game/src/engine/0404-install42.js','utf8');
assert(install.includes('idle82(optim81,54000)'),'fusiones repartidas en reposo');
assert(!install.includes('O81b'),'sin repetir escaneos');
assert(fs.readFileSync('scripts/build_pwa.py','utf8').includes('version = "v82"'),'versión v82');
console.log('ETAPA82_OK jugable resolucion-adaptativa fusiones-reposo v82');
