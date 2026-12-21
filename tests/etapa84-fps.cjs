const fs=require('fs'),assert=require('assert');
const read=p=>fs.readFileSync(p,'utf8');
// Gobernador: reaccion rapida y piso/techo nuevos
const budget=read('game/src/engine/0239-frame-budget35.js');
assert(budget.includes('Math.max(.42'),'piso resolucion 42%');
assert(budget.includes('now-this.lastDecision<700'),'decision cada 0.7s');
assert(budget.includes('Math.min(1.2'),'techo 120% si sobra');
// Simulacion del gobernador: a 50ms/cuadro con meta 30 baja en una ventana
const FrameBudget35=eval(budget+';FrameBudget35');
const c=new FrameBudget35();c.ratio=.85;let r=null;
for(let i=0;i<12;i++){const v=c.observe(50,1000+i*50,30);if(v!==null)r=v;}
assert(r!==null&&r<.7,'baja fuerte ante 50ms: '+r);
const c2=new FrameBudget35();c2.ratio=.6;let r2=null;
for(let t=0;t<4;t++)for(let i=0;i<12;i++){const v=c2.observe(20,t*1000+i*20,30);if(v!==null)r2=v;}
assert(c2.ratio>.6,'recupera si sobra: '+c2.ratio);
// No resetear el gobernador durante streaming
assert(!read('game/src/engine/0246-budget-tick35.js').includes('streamBusy'),'sin reset por streaming');
// Arranque movil sostenible + escala base medium 100%
assert(read('game/src/core/0243-reset-budget35.js').includes(':.85'),'arranque movil 85%');
assert(read('game/src/interface/0338-settings.js').includes("quality==='low'?1.55:1)"),'medium 100% CSS');
// Pacing fijo, picking y maxZ
const boot=read('game/src/core/0464-trystatement.js');
assert(boot.includes('interval84=1000/(stage35.settings.target||30)'),'pacing 30/45/60');
assert(boot.includes('skipPointerMovePicking=true'),'sin picking por movimiento');
assert(boot.includes('camera.maxZ=420'),'maxZ acotado a la niebla');
// Arboles alfa baratos, sombras con cache, idle sin forzar
assert(!read('game/src/rendering/0399b-crossed-trees83.js').includes('isTranslucencyEnabled=true'),'sin translucidez PBR');
assert(read('game/src/rendering/0396-shadow-list42.js').includes('_shadowAt84'),'cache lista sombras');
assert(!read('game/src/engine/0404-install42.js').includes('requestIdleCallback(run,{timeout:6000})'),'idle sin timeout forzado');
assert(read('scripts/build_pwa.py').includes('version = "v84"'),'version v84');
console.log('ETAPA84_FPS_OK pacing-fijo gobernador-rapido escala-sostenible v84');
// Regresion: comentarios // en archivos de una linea se comen el resto
assert(read('game/src/interface/0338-settings.js').includes('scene.fogStart'),'settings completo');
assert(read('game/src/core/0464-trystatement.js').includes('const dt=Math.max'),'dt tras pacing');
console.log('ETAPA84_SIN_COMENTARIOS_QUE_COMEN_OK');
