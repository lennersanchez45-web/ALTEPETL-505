function reloadItem(){
 if(!(equipped in ammo)||reloadWeapon||city.state.reserve[equipped]===0)return;
 const mag=typeof gunMag31==='function'?gunMag31(equipped):equipped==='pistol'?12:30;
 if(ammo[equipped]>=mag)return;
 const duration=typeof gunReloadTime31==='function'?gunReloadTime31(equipped):equipped==='pistol'?1.25:1.65;
 reloadWeapon=equipped;reloadUntil=gameplayTime+duration;
 toast('Recargando…');gunSound31('reload');updateReload();
}
