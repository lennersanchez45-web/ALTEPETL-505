function refreshEquipmentUI(){
 if(!itemDefinitions[equipped])equipped='hands';
 const item=itemDefinitions[equipped],gun=equipped in GUNS31;
 const setText=(el,text)=>{if(el&&el.textContent!==text)el.textContent=text;};
 setText($('equippedName'),item.name);
 const ammoText=gun?(ammo[equipped]??0)+' / '+(city.state.reserve[equipped]??0)+' balas':'I: mochila · F: '+(equipped==='hands'?'pelear':'usar herramienta');
 setText($('equippedAmmo'),ammoText);
 setText($('useItem'),item.action);
 const hud=$('reloadHUD'),reloadBtn=$('reloadItem');
 if(hud&&hud.hidden!==!gun)hud.hidden=!gun;
 if(reloadBtn&&reloadBtn.hidden!==!gun)reloadBtn.hidden=!gun;
 for(const button of $('inventoryChoices').children){
  const allowed=!!itemDefinitions[button.dataset.item];
  if(button.hidden===allowed)button.hidden=!allowed;
  if(button.disabled===allowed)button.disabled=!allowed;
  const selected=allowed&&button.dataset.item===equipped;
  if(button.classList.contains('selected')!==selected)button.classList.toggle('selected',selected);
 }
 setText($('itemDescription'),item.desc);
}
