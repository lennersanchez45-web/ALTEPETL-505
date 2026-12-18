var Commerce29=(()=>{
 const weapons=['shovel','pistol','rifle','shotgun','knife','bazooka','backpack'];
 function purchase(s,item,nearVehicle=false,target=null){
  if(!item||!Number.isFinite(item.price)||item.price<0||s.cash<item.price)return false;
  if(item.type==='weapon'){
   if(!weapons.includes(item.weapon)||s.owned[item.weapon])return false;
  }else if(item.type==='paint'){
   if(!nearVehicle||!['blue','red','white','black','emerald'].includes(item.paint))return false;
  }else if(item.type==='repair'){
   const v=target||(nearVehicle&&typeof current!=='undefined'?current:null);
   if(!nearVehicle||!v)return false;
   if((v.condition32??100)>=100&&!v.wrecked31)return false;
   if(typeof repairVehicle32==='function')repairVehicle32(v);
   else{v.condition32=100;v.wrecked31=null;}
  }else return null;
  s.cash-=item.price;s.purchases++;if(item.type==='weapon')s.owned[item.weapon]=true;return true;
 }
 return {purchase};
})();
