function refreshEquipmentUI(){
 if(!itemDefinitions[equipped])equipped='hands';
 const item=itemDefinitions[equipped];
 $('equippedName').textContent=item.name;
 const gun=equipped in GUNS31;
 $('equippedAmmo').textContent=gun?(ammo[equipped]??0)+' / '+city.state.reserve[equipped]+' balas':'I: mochila · F: '+(equipped==='hands'?'pelear':'usar herramienta');
 $('useItem').textContent=item.action;
 $('reloadHUD').hidden=!gun;$('reloadItem').hidden=!gun;
 for(const button of $('inventoryChoices').children){
  const allowed=!!itemDefinitions[button.dataset.item];
  button.hidden=!allowed;
  button.disabled=!allowed;
  button.classList.toggle('selected',allowed&&button.dataset.item===equipped);
 }
 $('itemDescription').textContent=item.desc;
}
