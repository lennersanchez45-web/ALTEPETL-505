"use strict";
/* Bloque visual 2026-12-17: calle de referencia siempre de día, en todo el
 * mapa, iluminación y texturas por igual, sin luces/mallas/texturas nuevas. */
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const root=path.resolve(__dirname,"..");
const read=p=>fs.readFileSync(path.join(root,p),"utf8");

// --- Luz: día permanente aunque el selector traiga otro valor guardado ---
class Color3{constructor(r,g,b){this.r=r;this.g=g;this.b=b;}
 static FromHexString(h){const n=parseInt(h.slice(1),16);return new Color3((n>>16&255)/255,(n>>8&255)/255,(n&255)/255);}}
class HemisphericLight{}
const sel={value:"atardecer"};
const ambient=new HemisphericLight();
const scene={lights:[ambient],imageProcessingConfiguration:{}};
const sun={direction:{copyFrom(v){this.v=v;return this;},normalize(){return this;}}};
const ctx={scene,sun,quality:"medium",$:id=>id==="lighting"?sel:null,
 V:(x,y,z)=>({x,y,z}),B:{Color3,HemisphericLight}};
vm.createContext(ctx);
vm.runInContext(read("game/src/rendering/0394-light42.js")+"\nlight42();",ctx);
assert.equal(sel.value,"dia","Siempre de día: el selector queda forzado a dia");
assert.equal(sun.intensity,2.32,"Sol diurno fuerte como la foto meta");
assert.equal(ambient.intensity,.62);
assert.equal(scene.environmentIntensity,.78);
assert.equal(scene.imageProcessingConfiguration.exposure,1.05,"Exposición alta sin quemar");
assert.equal(scene.imageProcessingConfiguration.contrast,1.06,"Contraste natural, no aplastado");
assert(scene.fogStart>=190&&scene.fogEnd>=330,"Niebla lejana y luminosa, no gris cercana");

// --- Cielo diurno luminoso, nubes claras ---
const sky=read("game/src/rendering/0252-sky36.js");
assert(sky.includes("vec3(.62,.74,.84)")&&sky.includes("vec3(.30,.50,.72)"),"Cielo azul diurno");
assert(!sky.includes("vec3(.14,.27,.38)"),"Sin cenit oscuro de atardecer");

// --- Texturas: asfalto/concreto dieléctricos con grano visible ---
const finish=read("game/src/characters/0393-finish-surfaces42.js");
assert(finish.includes("surface42(mat,'asphalt_02',3.2,'#565b5e')"),"Asfalto oscuro con grano como la foto");
assert(finish.includes("surface42(mat,'concrete_pavement',2.5,'#c8bfa9')"),"Acera detallada");
assert(finish.includes("'#d3cf9d'"),"Pasto seco amarillento");
const surface=read("game/src/characters/0392-surface42.js");
assert(surface.includes("family==='asphalt_02'||family==='concrete_pavement'"),"Calle/acera no metálicas");

// --- Casas: teja texturizada y mayor proporción de techos de teja ---
const mats46=read("game/src/rendering/0441-materials46.js");
assert(mats46.includes("Teja de barro|Teja terracota"),"Teja con textura compartida");
assert(mats46.includes("surface34:family"),"UV métrica también en casas en streaming");
const houses=read("game/src/world/0039-build-house-details.js");
assert(houses.includes("roof=i%3!==2?a.roofClay:a.roofMetal"),"2 de 3 techos de teja roja");

// --- Grading natural y rendimiento: sin recursos nuevos ---
const facades=read("game/src/world/0412c-facades53.js");
assert(facades.includes("cc.globalSaturation=10"),"Saturación natural, no caricatura");
for(const p of ["game/src/rendering/0394-light42.js","game/src/rendering/0252-sky36.js",
 "game/src/characters/0392-surface42.js","game/src/characters/0393-finish-surfaces42.js",
 "game/src/rendering/0441-materials46.js","game/src/world/0039-build-house-details.js"]){
 const src=read(p);
 assert(!/new B\.(DirectionalLight|HemisphericLight|PointLight|SpotLight)/.test(src),p+" sin luces nuevas");
 assert(!/Create(Box|Sphere|Ground|Cylinder|Torus|Plane)/.test(src)||p.endsWith("0252-sky36.js"),p+" sin mallas nuevas");
}
console.log("VISUAL_DIA_AVENIDA_OK "+JSON.stringify({alwaysDay:true,sun:2.32,exposure:1.05,
 dielectricRoad:true,tileRoofs:"2/3",extraLights:0,extraMeshes:0,extraTextures:0}));
