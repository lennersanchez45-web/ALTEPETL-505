// Etapa 53: tendido eléctrico urbano más denso: postes de madera con crucetas, aisladores,
// transformadores, cables con caída natural, zapatos colgados y luminarias, en todas las calles.
function installPoles53(){
 if(stage42.poles53)return;stage42.poles53={poles:0};const a=assetMats;
 let seed=9151;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
 const roads=[-185,-111,-37,37,111,185];
 for(const [ri,r] of roads.entries())for(const along of ['x','z']){
  const side=ri%2?1:-1,off=11.6*side,sites=[];
  for(let t=-250;t<=250;t+=36+Math.floor(rnd()*7)){const x=along==='x'?t:r+off,z=along==='x'?r+off:t;
   if(Math.abs(Math.abs(t)-111)<14||Math.abs(Math.abs(t)-37)<14||Math.abs(Math.abs(t)-185)<14)continue;
   if(blocked(x,z,.5,null,true)||!inWorld(x,z))continue;sites.push({x,z,y:groundAt(x,z),lean:(rnd()-.5)*.05});}
  if(sites.length<2)continue;
  const root=makeDetailGroup('Tendido urbano53 '+along+r,({box,cylinder,tube})=>{
   for(const [i,p] of sites.entries()){
    cylinder('Poste de madera53',p.x,p.y+3.8,p.z,.14,7.6,a.toolWood);
    const cx=along==='x'?1:0,cz=along==='x'?0:1;
    box('Cruceta de poste53',p.x,p.y+7.0,p.z,along==='x'?.12:1.8,.12,along==='x'?1.8:.12,a.steel);
    for(const s of [-1,0,1])cylinder('Aislador53',p.x+(along==='x'?0:s*.62),p.y+7.15,p.z+(along==='x'?s*.62:0),.07,.2,a.white);
    box('Cruceta baja53',p.x,p.y+6.2,p.z,along==='x'?.1:1.1,.1,along==='x'?1.1:.1,a.steel);
    if(i%3===1){cylinder('Transformador53',p.x+cx*.4,p.y+5.2,p.z+cz*.4,.32,.86,a.roofMetal);box('Soporte transformador53',p.x+cx*.2,p.y+5.7,p.z+cz*.2,along==='x'?.4:.82,.1,along==='x'?.82:.4,a.steel);}
    if(i%2===0){tube('Brazo luminaria53',[V(p.x,p.y+6.6,p.z),V(p.x-cz*side*.9*(along==='x'?0:0)+(along==='x'?-side*.9:0),p.y+6.7,p.z+(along==='z'?-side*.9:0))],.04,a.steel);}
    if(rnd()<.3)box('Caja de empalme53',p.x+.16,p.y+3.4,p.z,.22,.4,.18,a.rubber);
   }
   for(let i=0;i<sites.length-1;i++){const p=sites[i],q=sites[i+1];
    for(const lane of [-1,0,1]){const o=lane*.62,ax=along==='x'?0:o,az=along==='x'?o:0,h0=p.y+7.2,h1=q.y+7.2,sag=.5+rnd()*.35;
     const pts=[0,.25,.5,.75,1].map(u=>V(p.x+(q.x-p.x)*u+ax,h0+(h1-h0)*u-Math.sin(u*Math.PI)*sag,p.z+(q.z-p.z)*u+az));
     tube('Cable aéreo53',pts,.011,a.steel);}
    // bajante de acometida
    if(rnd()<.55){const u=.3+rnd()*.4,mx=p.x+(q.x-p.x)*u,mz=p.z+(q.z-p.z)*u;tube('Acometida53',[V(mx,p.y+7.0-Math.sin(u*Math.PI)*.6,mz),V(mx+(along==='x'?0:-side*3),p.y+5.2,mz+(along==='x'?-side*3:0))],.007,a.steel);}
    if(rnd()<.28){const u=.35+rnd()*.3,mx=p.x+(q.x-p.x)*u,mz=p.z+(q.z-p.z)*u,sy=p.y+7.2-Math.sin(u*Math.PI)*.7-.3;box('Zapatos colgados53',mx,sy,mz,.12,.32,.14,a.rubber);}
   }
  });
  registerDetail31(root,along==='x'?0:r,along==='x'?r:0,200);stage42.poles53.poles+=sites.length;
 }
}
