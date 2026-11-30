"use strict";
// Compactar la geometría no debe perder las submallas de varios materiales.
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
class SubMesh{
 constructor(materialIndex,verticesStart,verticesCount,indexStart,indexCount,mesh){
  Object.assign(this,{materialIndex,verticesStart,verticesCount,indexStart,indexCount});mesh.subMeshes.push(this);
 }
}
const mesh={subMeshes:[],releaseSubMeshes(){this.subMeshes=[];}};
new SubMesh(0,0,3,0,3,mesh);new SubMesh(1,3,3,3,3,mesh);
const global=()=>{mesh.subMeshes=[];new SubMesh(0,0,6,0,6,mesh);};
const data={position:Array(18).fill(1)};let indices=[0,1,2,3,4,5];
const geometry={meshes:[mesh],
 getVerticesDataKinds:()=>Object.keys(data),
 getVertexBuffer:k=>({getData:()=>data[k],isUpdatable:()=>false,getSize:()=>3}),
 getVerticesData:k=>data[k],
 // Igual que Babylon: cambiar posiciones o índices rehace una submalla global.
 setVerticesData(k,v){data[k]=v;global();},getIndices:()=>indices,setIndices(v){indices=v;global();},getTotalVertices:()=>6};
const context={art46:{},B:{SubMesh},scene:{geometries:[geometry]}};
vm.createContext(context);
vm.runInContext(fs.readFileSync(path.join(__dirname,"../game/src/rendering/0443-compact-geometry46.js"),"utf8"),context);
context.compactGeometry46();
assert.equal(data.position.constructor.name,"Float32Array");
assert.deepEqual(mesh.subMeshes.map(s=>[s.materialIndex,s.indexStart,s.indexCount]),[[0,0,3],[1,3,3]]);
console.log("GEOMETRY_SUBMESHES_OK");
