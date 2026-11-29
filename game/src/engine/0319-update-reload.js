function updateReload(){if(reloadWeapon&&gameplayTime>=reloadUntil){const needed=(reloadWeapon==='pistol'?12:30)-ammo[reloadWeapon],fill=Math.min(needed,city.state.reserve[reloadWeapon]);ammo[reloadWeapon]+=fill;city.state.reserve[reloadWeapon]-=fill;reloadWeapon=null;reloadUntil=-1;refreshEquipmentUI();toast('Recarga completa');}const label=reloadWeapon?'RECARGANDO '+Math.max(0,reloadUntil-gameplayTime).toFixed(1)+' s':'RECARGAR · R',hud=$('reloadHUD');if(hud.textContent!==label)hud.textContent=label;}


