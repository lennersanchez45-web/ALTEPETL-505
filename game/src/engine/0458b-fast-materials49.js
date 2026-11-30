// Primera carga: cada cambio de textura, de exposición o de contraste hacía que
// Babylon recorriera todas las mallas de la ciudad una vez por cada material.
// En el arranque esos avisos se juntan en un solo recorrido al final.
function holdMaterialUpdates49(scene){
 const image=scene.imageProcessingConfiguration,notify=image._updateParameters;
 let shape='';
 // Exposición, contraste y curvas son valores que viajan en cada cuadro; el
 // shader solo cambia cuando una opción se enciende o se apaga.
 image._updateParameters=function(){
  const next=[this._isEnabled,this.applyByPostProcess,this.skipFinalColorClamp,this.whiteBalanceEnabled,this.vignetteEnabled,this.vignetteBlendMode,this.toneMappingEnabled,this.toneMappingType,this.contrast!==1,this.exposure!==1,this.colorCurvesEnabled&&!!this.colorCurves,this.colorGradingEnabled&&!!this.colorGradingTexture,this.colorGradingTexture?.is3D,this.colorGradingWithGreenDepth,this.colorGradingBGR,this.ditheringEnabled].join();
  if(next===shape)return;
  shape=next;notify.call(this);
 };
 scene.blockMaterialDirtyMechanism=true;
}
function releaseMaterialUpdates49(scene){
 if(!scene.blockMaterialDirtyMechanism)return;
 // No se usa el setter público: repetiría el recorrido una vez por material.
 scene._blockMaterialDirtyMechanism=false;
 for(const mesh of scene.meshes)for(const sub of mesh.subMeshes||[])for(const wrapper of sub._drawWrappers||[])wrapper?.defines?.markAllAsDirty?.();
 scene.resetCachedMaterial();
}
