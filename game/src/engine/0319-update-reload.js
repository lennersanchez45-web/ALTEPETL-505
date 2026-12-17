function updateReload(){
 if(reloadWeapon&&gameplayTime>=reloadUntil){
  const mag=typeof gunMag31==='function'?gunMag31(reloadWeapon):reloadWeapon==='pistol'?12:30;
  const needed=Math.max(0,mag-ammo[reloadWeapon]),fill=Math.min(needed,city.state.reserve[reloadWeapon]);
  ammo[reloadWeapon]+=fill;city.state.reserve[reloadWeapon]-=fill;
  reloadWeapon=null;reloadUntil=-1;refreshEquipmentUI();
  if(typeof gunSound31==='function')gunSound31('reloadDone');
  toast('Recarga completa');
 }
 const label=reloadWeapon?'RECARGANDO '+Math.max(0,reloadUntil-gameplayTime).toFixed(1)+' s':'RECARGAR · R',hud=$('reloadHUD');
 if(hud&&hud.textContent!==label)hud.textContent=label;
}
