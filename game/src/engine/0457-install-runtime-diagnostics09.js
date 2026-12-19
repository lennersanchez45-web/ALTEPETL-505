function installRuntimeDiagnostics09(B,scene,engine,getContext,instrumentArg,gpuInstrument){
 const instrument=()=>typeof instrumentArg==='function'?instrumentArg():instrumentArg; // etapa 67: perezoso
 function inventory(){
  const activeRaw=scene.getActiveMeshes?.(),activeData=activeRaw?.data||[],activeCount=activeRaw?.length??activeData.length,active=new Set(activeData.slice(0,activeCount));
  const countMesh=m=>{const indices=m.getTotalIndices?.()??m.geometry?.getTotalIndices?.()??0;return Math.max(0,indices/3)*(m.thinInstanceCount>0?m.thinInstanceCount:1);};
  const summarize=meshes=>{const materials=new Set(),activeMaterials=new Set();let triangles=0,activeTriangles=0,activeMeshes=0;for(const m of meshes){triangles+=countMesh(m);if(m.material)materials.add(m.material.uniqueId??m.material);if(active.has(m)){activeMeshes++;activeTriangles+=countMesh(m);if(m.material)activeMaterials.add(m.material.uniqueId??m.material);}}return {meshes:meshes.length,activeMeshes,triangles,activeTriangles,materials:materials.size,activeMaterials:activeMaterials.size};};
  const all=summarize(scene.meshes),byZone=[];
  if(typeof zones!=='undefined'&&zones?.values)for(const [id,zone] of zones){const stat=summarize(zone.meshes||[]);byZone.push({id,...stat});}
  return {...all,sceneMaterials:scene.materials.length,zones:byZone};
 }
 function captureContext(){const base=getContext()||{};try{return {...base,renderInventory:inventory()};}catch(error){return {...base,renderInventoryError:String(error)};}}
 const recorder=createFrameRecorder09(()=>performance.now(),captureContext),flags=['captureActiveMeshesEvaluationTime','captureRenderTargetsRenderTime','captureRenderTime','captureAnimationsTime'],saved={};
 let observing=false;
 function finish(reason){recorder.stop(reason);if(observing){const inst=instrument();if(inst)for(const flag of flags)inst[flag]=saved[flag];observing=false;if(!stage39.panelVisible)stage39.releaseInstrumentation67?.();}return recorder.result;}
 const after=scene.onAfterRenderObservable.add(()=>{
  if(!recorder.active)return;
  const inst=instrument(),values={drawCalls:inst?.drawCallsCounter?.current};
  for(const [name,key] of [['activeMeshesMs','activeMeshesEvaluationTimeCounter'],['renderTargetsMs','renderTargetsRenderTimeCounter'],['drawCPUms','renderTimeCounter'],['animationsMs','animationsTimeCounter']])values[name]=inst?.[key]?.current;
  // Babylon timer queries can span more than one CPU frame. This is a sample of the
  // latest completed GPU query, not a synchronous CPU/GPU attribution per frame.
  const ns=gpuInstrument()?.gpuFrameTimeCounter?.current;if(Number.isFinite(ns)&&ns>0)values.gpuMs=ns/1e6;
  recorder.rendered(values);
 });
 const visibility=()=>{if(document.hidden&&recorder.active)finish('page-hidden');};document.addEventListener('visibilitychange',visibility);
 scene.onDisposeObservable.addOnce(()=>{finish('scene-disposed');scene.onAfterRenderObservable.remove(after);document.removeEventListener('visibilitychange',visibility);});
 const api={
  start(seconds=15){finish('restarted');recorder.start(seconds);stage39.ensureInstrumentation67?.();const inst=instrument();if(inst){for(const flag of flags){saved[flag]=inst[flag];inst[flag]=true;}observing=true;}},
  frame(now){if(!recorder.active)return;recorder.frame(now);if(!recorder.active)finish();},
  wrap:(name,fn)=>recorder.measure(name,fn),stop:finish,get active(){return recorder.active;},get report(){return recorder.result;},
  download(){const report=finish('download');if(!report)return false;const url=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'})),link=document.createElement('a');link.href=url;link.download='Nagua-rendimiento.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);return true;}
 };
 return api;
}


// Catalog payloads remain embedded for content:// and offline use. Only selected
// zones are decompressed. Images are handed to Babylon when a material is visible.
