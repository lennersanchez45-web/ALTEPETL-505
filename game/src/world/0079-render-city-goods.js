function renderCityGoods(shop){
 const job=city.state.job;
 $('cityShopCash').textContent='C$ '+city.state.cash+' · Salud '+Math.round(city.state.health)+(job?' · Comisión activa':'');
 const repairTarget=typeof repairTarget29==='function'?repairTarget29():null;
 $('cityGoods').replaceChildren(...shop.goods.map(item=>{
  const b=document.createElement('button');
  const commission=item.type==='job'||item.type==='delivery';
  b.textContent=commission?item.label:item.label+' · C$ '+item.price;
  b.disabled=item.type==='job'&&!!job||city.state.cash<item.price||item.type==='food'&&city.state.health===100||item.type==='weapon'&&!!city.state.owned[item.weapon]||item.type==='paint'&&!vehicleAtShop29()||item.type==='repair'&&!repairTarget;
  b.onclick=()=>{
   if(CityRules.buy(city.state,item)){
    if(item.type==='clothes')applyCityOutfit();
    if(item.type==='paint')repaint(current,item.paint);
    if(item.type==='repair'){toast('Vehículo reparado al 100%');$('cityShopDialogue').textContent='¡Listo! Quedó como nuevo, cuidámela.';}
    if(item.type==='ammo'){refreshEquipmentUI();toast('Balas guardadas');}
    if(item.type==='weapon'){if(item.weapon in GUNS31&&!(item.weapon in ammo))ammo[item.weapon]=0;refreshEquipmentUI();toast('Equipo adquirido · disponible en mochila');}
    if(item.type==='job'){waypoint={x:item.x??-26,z:item.z??90};toast('Comisión aceptada · '+(item.title||'Repuesto')+' · seguí el marcador');}
    if(item.type==='delivery'){waypoint=null;toast('Comisión completada · cobraste C$ '+(item.reward??140));}
    if(item.type!=='repair')$('cityShopDialogue').textContent=commission?'¡Tuanis! Comisión en regla, que lo disfrutés.':'¡Tuanis! Ahí tenés, que lo disfrutés.';
    saveCity();renderCityGoods(shop);
   }else $('cityShopDialogue').textContent='No alcanza el dinero o no necesitás ese producto.';
  };
  return b;
 }));
}
