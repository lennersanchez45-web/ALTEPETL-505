// Casas cuyo terreno quedó bajo un edificio grande (Teatro, Palacio…): sin pared, sus techos y ventanas flotarían.
const houseCoverCache53=new Map();
function houseCovered53(b,i){let v=houseCoverCache53.get(i);if(v!==undefined)return v;const x0=b.x-b.w/2,x1=b.x+b.w/2,z0=b.y-b.d/2,z1=b.y+b.d/2;v=false;for(const r of data.boxes){if(!r||r.length!==4)continue;if(r[0]<x1&&r[2]>x0&&r[1]<z1&&r[3]>z0&&((r[2]-r[0])>b.w*1.3||(r[3]-r[1])>b.d*1.3)){v=true;break;}}houseCoverCache53.set(i,v);return v;}
function updateHouses44(){
 if(time<nextHouseUpdate)return;
 nextHouseUpdate=time+2;
 const p=homeMode?current.root.position:driving?current.root.position:player.root.position;
 const low=quality==='low',tel=quality!=='high'&&matchMedia('(pointer:coarse)').matches,radius=low?60:tel?70:95,radius2=radius*radius,limit=low?8:tel?10:16;
 // Mantener solo los N candidatos más cercanos durante el recorrido. Evita
 // materializar un registro por edificio, filtrar y ordenar toda la ciudad
 // cada dos segundos, algo especialmente costoso en móviles modestos.
 const nearIndices=[],nearDistances=[];
 for(let i=0;i<data.buildings.length;i++){
  const b=data.buildings[i];
  if(b.type!=='casa'||houseCovered53(b,i))continue;
  const dx=b.x-p.x,dz=b.y-p.z,d2=dx*dx+dz*dz;
  if(d2>=radius2)continue;
  let at=nearDistances.length;
  if(at===limit&&d2>=nearDistances[at-1])continue;
  if(at===limit)at--;
  while(at>0&&d2<nearDistances[at-1])at--;
  nearIndices.splice(at,0,i);nearDistances.splice(at,0,d2);
  if(nearIndices.length>limit){nearIndices.length=limit;nearDistances.length=limit;}
 }
 const keep=new Set(nearIndices);
 for(const [i,r] of houseDetails)if(!keep.has(i)){
  r.setEnabled(false);houseRevision44++;houseDetails.delete(i);
  const bytes=houseBytes44(r);houseCache44.set(i,{root:r,bytes});technical44.houseCacheBytes+=bytes;
 }
 for(const i of nearIndices)if(!houseDetails.has(i)){
  houseRevision44++;
  const cached=houseCache44.get(i);
  if(cached){
   houseCache44.delete(i);technical44.houseCacheBytes-=cached.bytes;
   cached.root.setEnabled(true);houseDetails.set(i,cached.root);technical44.houseReuses++;
  }else{houseDetails.set(i,buildHouseDetails(data.buildings[i],i));technical44.houseBuilds++;}
 }
 while(houseCache44.size>technical44.houseCacheCountLimit||houseCache44.size&&technical44.houseCacheBytes>technical44.houseCacheLimit){
  const oldest=houseCache44.entries().next().value;
  if(!oldest)break;
  const [i,c]=oldest;houseCache44.delete(i);technical44.houseCacheBytes-=c.bytes;c.root.dispose();
 }
}
