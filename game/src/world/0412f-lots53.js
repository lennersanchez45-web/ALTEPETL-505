// Etapa 53: vida en lotes y calles: grama, maleza, árboles, basura, botes, baldes, barriles,
// llantas y carros viejos. Grupos por cuadra, fusionados por material, sin luces ni texturas nuevas.
function installLots53(){
 if(stage42.lots53)return;const st=stage42.lots53={items:0,groups:0};
 let seed=7703;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const grass=['#5f8f2e','#7aa33a','#4a7a2a','#9bb04a','#a8a24a'].map((c,i)=>pbr('Grama53 '+i,c,.95)),
  trunk=pbr('Tronco53','#5a4129',.95),crown=['#2f7a35','#3f8f3a','#1f6a3a','#5a9a3a'].map((c,i)=>pbr('Copa53 '+i,c,.9)),
  flower=['#e0457a','#f2b100','#f26a1b','#ffffff'].map((c,i)=>pbr('Flor de maleza53 '+i,c,.8)),
  bin=['#2f6f3a','#2a5aa8','#8a8f95'].map((c,i)=>pbr('Bote53 '+i,c,.7)),bucket=['#d93a2b','#2a7fd0','#f0c020','#e8e8e0'].map((c,i)=>pbr('Balde53 '+i,c,.6)),
  trash=['#e8e6dc','#2a2a2e','#d8c070','#7a9ab8','#c25050'].map((c,i)=>pbr('Basura53 '+i,c,.9)),barrel=pbr('Barril53','#3a5a8a',.5,.3),tire=pbr('Llanta53','#1c1c1c',.95),
  carBody=['#7a2020','#2b4a7a','#b8b8b0','#3a3a3a','#c9a227'].map((c,i)=>pbr('Carro viejo53 '+i,c,.5,.3)),glass=pbr('Vidrio viejo53','#1a2630',.2,.2);
 const soft=['#38572a','#41602b','#4c5c28','#33502a','#586632'].map((c,i)=>pbr('Pasto bajo53 '+i,c,1));
 const roads=[-185,-111,-37,37,111,185],roadDist=(x,z)=>Math.min(...roads.map(r=>Math.min(Math.abs(x-r),Math.abs(z-r))));
 const cells=new Map(),pts=[];
 for(let x=-255;x<=255;x+=5.5)for(let z=-255;z<=255;z+=5.5)pts.push([x,z,0]);
 for(let x=-402;x<=-262;x+=4.6)for(let z=20;z<=102;z+=4.6)pts.push([x,z,1]);
 for(const [x,z,sand] of pts){
  const px=x+(rnd()-.5)*4,pz=z+(rnd()-.5)*4,d=sand?Math.min(Math.abs(px+337)*0+14,12+Math.abs(pz-37)*0+Math.min(...[37].map(r=>Math.abs(pz-r)))):roadDist(px,pz);
  if((!sand&&d<7.6)||(sand&&Math.abs(pz-37)<5.5)||!inWorld(px,pz)||blocked(px,pz,.9,null,true))continue;
  const k=(sand?'S':'')+Math.floor((px+420)/74)+','+Math.floor((pz+260)/74);if(!cells.has(k))cells.set(k,[]);cells.get(k).push({x:px,z:pz,d,r:rnd()});
 }
 for(const [k,list] of cells){
  const cx=list.reduce((s,p)=>s+p.x,0)/list.length,cz=list.reduce((s,p)=>s+p.z,0)/list.length;
  const root=makeDetailGroup('Vida de lote53 '+k,({box,cylinder,add})=>{
   for(const p of list){const y=groundAt(p.x,p.z);let n=0;
    // grama y maleza: manojos de hojas en abanico
    if(p.r<.66){const m=grass[Math.floor(rnd()*grass.length)],c=8+Math.floor(rnd()*6);if(p.d>8.2)cylinder('Parche de grama53',p.x,y+.045,p.z,1.1+rnd()*1.2,.03,soft[Math.floor(rnd()*soft.length)]);
     for(let i=0;i<c;i++){const a=rnd()*6.28,h=.16+rnd()*.34,bl=add(B.MeshBuilder.CreateCylinder('Hoja de grama53',{diameterTop:0,diameterBottom:.08,height:h,tessellation:3},scene),m);bl.position.set(p.x+Math.cos(a)*(.2+rnd()*1.1),y+h/2,p.z+Math.sin(a)*(.2+rnd()*1.1));bl.rotation.set(Math.sin(a)*.25,a,Math.cos(a)*.25);n++;}
     if(rnd()<.35){const f=add(B.MeshBuilder.CreateSphere('Flor de maleza53',{diameter:.11,segments:3},scene),flower[Math.floor(rnd()*flower.length)]);f.position.set(p.x+(rnd()-.5)*.6,y+.55,p.z+(rnd()-.5)*.6);n++;}}
    else if(p.r<.73&&p.d>11){ // árbol con copa irregular
     const h=2.6+rnd()*2,tw=.2+rnd()*.12;cylinder('Tronco53',p.x,y+h/2,p.z,tw,h,trunk);const base=crown[Math.floor(rnd()*crown.length)];
     for(let i=0;i<3+Math.floor(rnd()*2);i++){const r=.8+rnd()*.9,cr=add(B.MeshBuilder.CreateSphere('Copa53',{diameter:r*2,segments:5},scene),i%2?crown[Math.floor(rnd()*crown.length)]:base);cr.position.set(p.x+(rnd()-.5)*1.5,y+h+r*.3+rnd()*.9,p.z+(rnd()-.5)*1.5);cr.scaling.set(1,.7+rnd()*.3,1);cr.rotation.y=rnd()*3;n++;}
     for(let i=0;i<2;i++){const b=B.MeshBuilder.CreateCylinder('Rama53',{diameterTop:.06,diameterBottom:.12,height:1.1,tessellation:4},scene);const br=add(b,trunk);br.position.set(p.x+(i?.35:-.35),y+h*.8,p.z);br.rotation.z=i?-.8:.8;n++;}n++;}
    else if(p.r<.76){ // basura suelta
     for(let i=0;i<3+Math.floor(rnd()*3);i++){box('Basura53',p.x+(rnd()-.5)*1.2,y+.04,p.z+(rnd()-.5)*1.2,.12+rnd()*.25,.05,.1+rnd()*.2,trash[Math.floor(rnd()*trash.length)]);n++;}}
    else if(p.r<.80){cylinder('Bote de basura53',p.x,y+.45,p.z,.55,.9,bin[Math.floor(rnd()*bin.length)]);cylinder('Tapa de bote53',p.x,y+.92,p.z,.6,.06,bin[0]);n+=2;}
    else if(p.r<.84){cylinder('Balde53',p.x,y+.16,p.z,.34,.32,bucket[Math.floor(rnd()*bucket.length)]);if(rnd()<.5)cylinder('Balde53',p.x+.4,y+.16,p.z+.1,.32,.3,bucket[Math.floor(rnd()*bucket.length)]);n++;}
    else if(p.r<.87){cylinder('Barril53',p.x,y+.45,p.z,.56,.9,barrel);n++;}
    else if(p.r<.90){const t=add(B.MeshBuilder.CreateTorus('Llanta53',{diameter:.62,thickness:.2,tessellation:10},scene),tire);t.position.set(p.x,y+.12,p.z);t.rotation.x=rnd()<.5?0:Math.PI/2;n++;}
    else if(p.r<.93&&p.d>9){ // carro viejo estacionado
     const m=carBody[Math.floor(rnd()*carBody.length)],a=Math.round(rnd()*2)*Math.PI/2+(rnd()-.5)*.2,c=Math.cos(a),s=Math.sin(a);
     const put=(f,w,h,l,ox,oy,oz,mat)=>{const b=box(f,p.x+ox*c+oz*s,y+oy,p.z-ox*s+oz*c,w,h,l,mat);b.rotation.y=a;return b;};
     put('Carro viejo53',1.75,.62,4.1,0,.62,0,m);put('Cabina vieja53',1.5,.56,2.0,0,1.17,-.2,m);put('Vidrio viejo53',1.52,.4,1.7,0,1.22,-.2,glass);
     for(const sx of [-.8,.8])for(const sz of [-1.3,1.3]){const w=add(B.MeshBuilder.CreateCylinder('Llanta de carro53',{diameter:.62,height:.22,tessellation:10},scene),tire);w.position.set(p.x+sx*c+sz*s,y+.31,p.z-sx*s+sz*c);w.rotation.set(0,a,Math.PI/2);}n+=7;}
    st.items+=n;}
  });
  registerDetail31(root,cx,cz,95);st.groups++;
 }
}
