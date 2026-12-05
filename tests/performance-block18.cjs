// Bloque 18: no animar huesos de personajes lejanos sin malla visible.
// Peatones (raíz activa hasta 140 m, detalle hasta 45 m en calidad media)
// y actores (raíz hasta 110 m, detalle hasta 40 m) apagaban sus mallas
// cercanas al alejarse, pero su AnimationGroup seguía evaluándose.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
let before;
const group=name=>({name:'originalV4_1_'+name,from:0,to:30,isPlaying:false,starts:0,
 start(){this.isPlaying=true;this.starts++;},stop(){this.isPlaying=false;}});
const groups=['Idle','Walk'].map(group);
class TransformNode{constructor(){this.rotation={};this.position={};this.on=true;}
 getChildMeshes(){return [];}isEnabled(){return this.on;}}
const container={rootNodes:[],animationGroups:[],
 instantiateModelsToScene:()=>({rootNodes:[],animationGroups:groups}),dispose(){}};
const ctx={B:{TransformNode,SceneLoader:{LoadAssetContainerAsync:async()=>({...container,
  animationGroups:['Idle','Walk','Run','Punch_L','Punch_R'].map(name=>({name,stop(){}}))})}},
 scene:{onBeforeAnimationsObservable:{add(f){before=f;return f;}}},
 contactShadow:()=>({}),loadYield25:async()=>{},inflate:async x=>x,
 bytes:()=>{const b=new Uint8Array(20);b.set([103,108,84,70]);
  new DataView(b.buffer).setUint32(8,20,true);return b;}};
const ids=['01_mateo','02_ernesto','03_daniel','04_luis','05_rafael','06_valeria','07_marisol','08_xiomara','09_rosa','10_elena'];
const cars=['hilux','landcruiser','pulsar','taypan','mototaxi-roja','canonera-abierta'];
const spec=JSON.stringify({characters:ids.map(id=>({id})),vehicles:cars.map(id=>({id}))});
ctx.document={readyState:'complete',
 getElementById:id=>({textContent:id==='v4-original-specifications'?spec:'',dataset:{},remove(){}})};
vm.createContext(ctx);
vm.runInContext(read('game/src/vehicles/0286a-original-v4-runtime.js')+';this.api=originalV4;',ctx);
(async()=>{
 await ctx.api.prepare('people');
 const p=ctx.api.makePerson(1),[idle,walk]=groups;
 assert(idle.isPlaying,'cerca: el clip suena');
 // Lejos sin LOD: se suspende aunque la raíz siga activa.
 p.far=true;before();assert(!idle.isPlaying,'lejos sin LOD: clip suspendido');
 // Cambiar de clip lejos no lo arranca.
 ctx.api.setClip(p,'Walk');assert(!walk.isPlaying,'setClip lejos no arranca');
 // Al acercarse se reanuda el clip recordado.
 p.far=false;before();assert(walk.isPlaying&&!idle.isPlaying,'cerca: se reanuda Walk');
 // Lejos pero con LOD visible: sigue animando (misma apariencia).
 p.far=true;p.lodMeshes=[{isEnabled:()=>true}];before();
 assert(walk.isPlaying,'lejos con LOD visible: sigue animando');
 // Si el LOD se apaga, se suspende.
 p.lodMeshes=[{isEnabled:()=>false}];before();
 assert(!walk.isPlaying,'LOD apagado: clip suspendido');
 // Raíz apagada sigue suspendiendo como antes.
 p.far=false;p.root.on=false;before();assert(!walk.isPlaying);
 p.root.on=true;before();assert(walk.isPlaying,'raíz encendida: se reanuda');
 console.log('performance-block18 ok far-no-lod suspended, lod visible keeps animating');
})().catch(e=>{console.error(e);process.exit(1);});
