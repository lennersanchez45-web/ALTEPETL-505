function installActiveCandidates12(scene){
 const original=scene.getActiveMeshCandidates,candidates={data:[],length:0},stats={passes:0,visited:0,sourceCandidates:0,returned:0,staticBucketsVisited:0,indexBuilds:0,distanceCulled:0,culled57:0};
 // Static meshes rarely move: index them once in world-space cells, then inspect
 // only nearby cells. The original 270 m + sphere-radius test remains exact.
 const cellSize=128,smallRadius=cellSize*.6,staticBuckets=new Map(),largeStatic=[],dynamic=[];
 let dirty=true,indexedSource=null,indexedLength=-1,indexedSceneLength=-1;
 const bucketKey=(x,z)=>Math.floor(x/cellSize)+','+Math.floor(z/cellSize);
 const valid=mesh=>!mesh.isBlocked&&(mesh.isEnabled()||mesh.delayLoadState);
 function rebuild(source){
  staticBuckets.clear();largeStatic.length=0;dynamic.length=0;
  const data=source.data||[],length=source.length??data.length;
  for(let i=0;i<length;i++){
   const mesh=data[i];if(!mesh)continue;
   if(!mesh.isWorldMatrixFrozen){dynamic.push(mesh);continue;}
   const bounds=mesh.getBoundingInfo?.()?.boundingSphere;
   if(!bounds){dynamic.push(mesh);continue;}
   const center=bounds.centerWorld,radius=bounds.radiusWorld;
   if(!Number.isFinite(center?.x+center?.z+radius)||radius>smallRadius){largeStatic.push({mesh,center,radius});continue;}
   const key=bucketKey(center.x,center.z),bucket=staticBuckets.get(key)||[];
   bucket.push({mesh,center,radius});staticBuckets.set(key,bucket);
  }
  indexedSource=source.data;indexedLength=length;indexedSceneLength=scene.meshes.length;dirty=false;stats.indexBuilds++;
  stats.indexedStatic=staticBuckets.size;stats.indexedLarge=largeStatic.length;stats.indexedDynamic=dynamic.length;
 }
 function appendDynamic(mesh,data,count){stats.visited++;if(valid(mesh))data[count++]=mesh;return count;}
 function appendStatic(entry,cp,data,count){
  const {mesh,center,radius}=entry;stats.visited++;if(!valid(mesh))return count;
  const dx=center.x-cp.x,dz=center.z-cp.z,lim=270+radius;
  if(dx*dx+dz*dz>lim*lim){stats.distanceCulled++;stats.culled57++;return count;}
  data[count++]=mesh;return count;
 }
 function filtered(){
  const source=original.call(scene),data=candidates.data;let count=0;stats.passes++;stats.sourceCandidates+=source.length??source.data?.length??0;
  if(dirty||source.data!==indexedSource||source.length!==indexedLength||scene.meshes.length!==indexedSceneLength)rebuild(source);
  for(const mesh of dynamic)count=appendDynamic(mesh,data,count);
  const camera=scene.activeCamera;
  if(camera){
   const cp=camera.position,reach=270+smallRadius+cellSize*Math.SQRT2;
   const minX=Math.floor((cp.x-reach)/cellSize),maxX=Math.floor((cp.x+reach)/cellSize);
   const minZ=Math.floor((cp.z-reach)/cellSize),maxZ=Math.floor((cp.z+reach)/cellSize);
   for(let x=minX;x<=maxX;x++)for(let z=minZ;z<=maxZ;z++){
    const bucket=staticBuckets.get(x+','+z);if(!bucket)continue;
    stats.staticBucketsVisited++;
    for(const entry of bucket)count=appendStatic(entry,cp,data,count);
   }
   for(const entry of largeStatic)count=appendStatic(entry,cp,data,count);
  }else{
   for(const bucket of staticBuckets.values())for(const entry of bucket)count=appendDynamic(entry.mesh,data,count);
   for(const entry of largeStatic)count=appendDynamic(entry.mesh,data,count);
  }
  data.length=count;candidates.length=count;stats.returned+=count;return candidates;
 }
 const added=scene.onNewMeshAddedObservable?.add(()=>{dirty=true;});
 const removed=scene.onMeshRemovedObservable?.add(()=>{dirty=true;});
 scene.getActiveMeshCandidates=filtered;
 scene.onDisposeObservable.addOnce(()=>{
  if(scene.getActiveMeshCandidates===filtered)scene.getActiveMeshCandidates=original;
  if(added)scene.onNewMeshAddedObservable.remove(added);
  if(removed)scene.onMeshRemovedObservable?.remove(removed);
  candidates.data.length=0;candidates.length=0;staticBuckets.clear();largeStatic.length=dynamic.length=0;
 });
 return stats;
}

// Opt-in, bounded diagnostic recorder. No per-frame clocks or samples while idle.
