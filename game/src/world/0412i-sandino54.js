// Etapa 54: Barrio Sandino con casas de barrio (paredes de colores, techo de zinc a dos aguas,
// puerta, ventanas con reja, alero, cerca de bloque con portón y patio con pasto).
function installSandino54(){
 if(stage42.sandino54)return;stage42.sandino54={houses:0};
 const a=assetMats;let seed=5404;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
 const stucco=fabric('Grano de estuco54','#c9bfa6','stone');
 const tints=['#d9a35f','#c0694f','#6fa5a8','#c8c88f','#7ea28f','#d7cdb8','#e0b9a0','#8fa7c4','#b3c46d','#cf8a8a'].map((c,i)=>{const m=pbr('Pared de barrio54 '+i,c,.93);m.albedoTexture=stucco;return m;});
 const trim=pbr('Moldura barrio54','#f1ede3',.88),door=pbr('Puerta barrio54','#5b3a22',.8),
  grass=pbr('Pasto de patio54','#5d8a3a',.97),block=pbr('Bloque de cerca54','#b9b3a6',.97),
  doorCols=['#2d5a7a','#7a2d2d','#2d6a4a','#5b3a22'].map((c,i)=>pbr('Puerta de color54 '+i,c,.8));
 // Mapas de normales dibujados a mano (relieve real en luz): estuco, tablas, zinc y tierra.
 const nrm=(name,size,strength,hf)=>{const t=new B.DynamicTexture(name,{width:size,height:size},scene,true),c=t.getContext(),img=c.createImageData(size,size),H=new Float32Array(size*size);for(let y=0;y<size;y++)for(let x=0;x<size;x++)H[y*size+x]=hf(x/size,y/size);
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){const dx=H[y*size+(x+1)%size]-H[y*size+(x+size-1)%size],dy=H[((y+1)%size)*size+x]-H[((y+size-1)%size)*size+x];let nx=-dx*strength,ny=-dy*strength,nz=1;const l=Math.hypot(nx,ny,nz);nx/=l;ny/=l;nz/=l;const i=(y*size+x)*4;img.data[i]=(nx*.5+.5)*255;img.data[i+1]=(ny*.5+.5)*255;img.data[i+2]=(nz*.5+.5)*255;img.data[i+3]=255;}
  c.putImageData(img,0,0);t.update(false);t.wrapU=t.wrapV=B.Texture.WRAP_ADDRESSMODE;t.anisotropicFilteringLevel=8;return t;};
 const waves=(n,fmax,seed)=>{let q=seed;const rr=()=>{q=(Math.imul(q,1664525)+1013904223)>>>0;return q/4294967296;};const L=[];for(let i=0;i<n;i++)L.push([1+Math.floor(rr()*fmax),1+Math.floor(rr()*fmax),rr()*6.28,.6/(1+i*.35)]);return (u,v)=>{let h=0;for(const [a2,b2,ph,am] of L)h+=am*Math.sin(2*Math.PI*(a2*u+b2*v)+ph);return h;};};
 const wFine=waves(14,40,77),wMed=waves(8,9,91);
 const stuccoN=nrm('Relieve de estuco54',128,3.2,(u,v)=>wFine(u,v)*.5+wMed(u,v)*.35+(Math.abs(Math.sin(2*Math.PI*(u*3+v*2)))<.02?-.6:0));stuccoN.uScale=stuccoN.vScale=3;
 const plankN=nrm('Relieve de tablas54',128,5,(u,v)=>-Math.exp(-Math.pow(((u*6)%1)/.07,2))*1.6+wFine(u,v)*.12+Math.sin(v*50+Math.floor(u*6)*2)*.05);plankN.uScale=2;
 const zincN=nrm('Relieve de zinc54',128,5,(u,v)=>Math.sin(2*Math.PI*u*10)*.9+wFine(u,v)*.1);zincN.uScale=2;
 const plankA=(()=>{const t=new B.DynamicTexture('Tablas de casita54',{width:256,height:256},scene,true),c=t.getContext();c.fillStyle='#e3e0da';c.fillRect(0,0,256,256);let q=4321;const rr=()=>{q=(Math.imul(q,1664525)+1013904223)>>>0;return q/4294967296;};
  for(let i=0;i<6;i++){c.fillStyle='rgba(0,0,0,'+(.04+rr()*.1)+')';c.fillRect(i*256/6,0,256/6,256);}
  for(let i=0;i<900;i++){c.strokeStyle='rgba(60,40,20,'+(.05+rr()*.12)+')';c.lineWidth=.6+rr();const x=rr()*256,y=rr()*256;c.beginPath();c.moveTo(x,y);c.lineTo(x+(rr()-.5)*3,y+10+rr()*40);c.stroke();}
  c.fillStyle='rgba(20,15,10,.75)';for(let i=0;i<6;i++){c.fillRect(i*256/6,0,2.5,256);for(const y of [12,128,244]){c.beginPath();c.arc(i*256/6+12,y,1.8,0,6.3);c.fill();}}
  for(let i=0;i<10;i++){const x=rr()*256,y=rr()*256,g=c.createRadialGradient(x,y,1,x,y,30);g.addColorStop(0,'rgba(30,20,10,.28)');g.addColorStop(1,'rgba(30,20,10,0)');c.fillStyle=g;c.fillRect(x-30,y-30,60,60);}
  t.update(true);t.wrapU=t.wrapV=B.Texture.WRAP_ADDRESSMODE;t.uScale=2;t.anisotropicFilteringLevel=8;return t;})();
 const zincA=(()=>{const t=new B.DynamicTexture('Zinc corrugado54',{width:256,height:256},scene,true),c=t.getContext();c.fillStyle='#d6d9da';c.fillRect(0,0,256,256);let q=99;const rr=()=>{q=(Math.imul(q,1664525)+1013904223)>>>0;return q/4294967296;};
  for(let i=0;i<10;i++){const g=c.createLinearGradient(i*25.6,0,(i+1)*25.6,0);g.addColorStop(0,'rgba(0,0,0,.28)');g.addColorStop(.5,'rgba(255,255,255,.25)');g.addColorStop(1,'rgba(0,0,0,.28)');c.fillStyle=g;c.fillRect(i*25.6,0,25.6,256);}
  for(let i=0;i<70;i++){const x=rr()*256,y=rr()*256,rrw=3+rr()*14,g=c.createRadialGradient(x,y,1,x,y,rrw*2);g.addColorStop(0,'rgba(140,62,28,'+(.25+rr()*.4)+')');g.addColorStop(1,'rgba(140,62,28,0)');c.fillStyle=g;c.fillRect(x-rrw*2,y-rrw*2,rrw*4,rrw*4);}
  for(let i=0;i<30;i++){c.strokeStyle='rgba(90,45,20,.35)';c.lineWidth=1.2;const x=rr()*256;c.beginPath();c.moveTo(x,0);c.lineTo(x+(rr()-.5)*8,60+rr()*190);c.stroke();}
  t.update(true);t.wrapU=t.wrapV=B.Texture.WRAP_ADDRESSMODE;t.uScale=2;t.anisotropicFilteringLevel=8;return t;})();
 for(const m of tints){m.bumpTexture=stuccoN;m.bumpTexture.level=1.1;m.roughness=.97;}
 block.bumpTexture=stuccoN;trim.bumpTexture=stuccoN;
 material34(grass,'aerial_grass_rock',2.3,'#b9cf9a');
 const bulbM=pbr('Bombillo54','#fff0b8',.4),pot=pbr('Maceta54','#a8572f',.9),leafM=pbr('Hoja de maceta54','#3f8a3a',.9),dishM=pbr('Antena54','#d8d8d8',.5,.5),pipeM=pbr('Tubo54','#7b7f82',.5,.4),stepM=pbr('Escalón54','#aaa498',.97),meterM=pbr('Medidor54','#d9d9d2',.6),chairM=pbr('Silla plástica54','#e8e8e8',.6);
 bulbM.emissiveColor=new B.Color3(1,.9,.6);stepM.bumpTexture=stuccoN;
 const rows=[{z:56,face:-1},{z:88,face:1}];
 let n=0;
 for(const row of rows){
  for(const half of [0,1]){
   const cx=-382+half*48+18,cz=row.z;
   const root=makeDetailGroup('Casas de barrio54 '+row.z+'/'+half,({box,cylinder,add})=>{
    for(let k=0;k<4;k++){
     const x=-382+(half*4+k)*12,z=row.z,f=row.face,w=8.4+rnd()*1.4,d=7.4+rnd()*.8,h=2.75+rnd()*.35,y0=groundAt(x,z);
     if(blocked(x,z,1,null,true)&&false)continue;
     const tint=tints[Math.floor(rnd()*tints.length)],dc=doorCols[Math.floor(rnd()*doorCols.length)],fz=z+f*d/2;
     // paredes
     box('Pared trasera54',x,y0+h/2,z-f*d/2,w,h,.2,tint);
     for(const s of [-1,1])box('Pared lateral54',x+s*w/2,y0+h/2,z,.2,h,d,tint);
     const dx=(rnd()<.5?-1:1)*w*.22;
     box('Frente izq54',x+(dx-.55-w/2)/2-.0,y0+h/2,fz,(dx-.55)+w/2,h,.2,tint).position.x=x-w/2+((dx-.55)+w/2)/2;
     box('Frente der54',x+dx+.55+((w/2-(dx+.55))/2),y0+h/2,fz,w/2-(dx+.55),h,.2,tint);
     box('Dintel54',x+dx,y0+2.25+(h-2.25)/2,fz,1.1,h-2.25,.2,tint);
     box('Puerta54',x+dx,y0+1.08,fz-f*.03,.98,2.1,.07,dc);
     box('Marco puerta54',x+dx,y0+1.08,fz+f*.01,1.16,2.2,.04,trim);
     // ventana con reja (lado opuesto a la puerta)
     const wx=x-Math.sign(dx||1)*w*.27;
     box('Ventana54',wx,y0+1.55,fz+f*.11,1.35,1.05,.04,a.glass);
     box('Marco ventana54',wx,y0+1.55,fz+f*.09,1.55,1.25,.03,trim);
     for(let g=0;g<6;g++)box('Reja54',wx-.55+g*.22,y0+1.55,fz+f*.14,.02,1.1,.025,a.steel);
     box('Zócalo54',x,y0+.18,fz+f*.11,w,.36,.03,trim);
     box('Piso54',x,y0+.06,z,w,.1,d,block);
     // techo de zinc a dos aguas
     const ang=.2,len=(d/2+.55)/Math.cos(ang),ridge=h+Math.tan(ang)*(d/2);
     for(const s of [-1,1]){const r=box('Zinc54',x,y0+h+.14+Math.tan(ang)*(d/4-.1),z+s*(d/4+.05),w+1.0,.06,len,a.roofMetal);r.rotation.x=s*ang;}
     box('Cumbrera54',x,y0+ridge+.12,z,w+1.0,.07,.35,a.roofMetal);
     // alero/porche frontal
     const aw=box('Alero54',x+dx,y0+2.55,fz+f*.85,2.2,.07,1.7,a.roofMetal);aw.rotation.x=f*.12;
     for(const s of [-1,1])box('Poste alero54',x+dx+s*1.0,y0+1.28,fz+f*1.6,.07,2.5,.07,trim);
     // cerca de bloque con portón y patio con pasto
     const cz2=z+f*(d/2+3.0);
     box('Pasto patio54',x,y0+.09,z+f*(d/2+1.6),w+2,.014,3.2,grass);
     const gx=x+dx,seg1=(gx-.6)-(x-w/2-1),seg2=(x+w/2+1)-(gx+.6);
     box('Cerca54',x-w/2-1+seg1/2,y0+.55,cz2,seg1,1.1,.14,block);
     box('Cerca54',gx+.6+seg2/2,y0+.55,cz2,seg2,1.1,.14,block);
     for(const px of [x-w/2-1,gx-.6,gx+.6,x+w/2+1])box('Pilar cerca54',px,y0+.65,cz2,.22,1.3,.22,trim);
     box('Portón54',gx,y0+.62,cz2,1.1,1.0,.04,dc);
     if(rnd()<.5){const tx=x+(rnd()<.5?-1:1)*(w/2-1.2);box('Tinaco54',tx,y0+h+.55,z-f*1.2,.9,.9,.9,a.white).rotation.y=.4;}
     // más detalle: escalones, bombillo, canaleta, ventilas, antena, medidor, macetas, número y silla
     box('Escalón54',x+dx,y0+.08,fz+f*.45,1.5,.16,.7,stepM);box('Escalón54',x+dx,y0+.15,fz+f*.2,1.3,.1,.4,stepM);
     cylinder('Bombillo54',x+dx+.7,y0+2.35,fz+f*.14,.1,.18,bulbM);box('Brazo de bombillo54',x+dx+.7,y0+2.45,fz+f*.09,.04,.04,.14,a.steel);
     box('Canaleta54',x,y0+h+.05,fz+f*.5,w+.8,.08,.1,pipeM);cylinder('Bajante54',x+w/2+.4,y0+h/2,fz+f*.5,.045,h,pipeM);
     for(const vx of [-.3,.35])cylinder('Ventila54',x+vx*w,y0+h+.75,z-f*d*.12,.07,.55,pipeM);
     if(rnd()<.55){const ax=x-w*.3,az=z-f*d*.2;box('Mástil antena54',ax,y0+h+1.7,az,.04,1.7,.04,a.steel);for(let q=0;q<4;q++)box('Varilla antena54',ax,y0+h+1.1+q*.3,az,.7-q*.1,.025,.025,a.steel);}
     else{const sp=B.MeshBuilder.CreateSphere('Parabólica54',{diameter:.7,segments:8,slice:.5},scene);sp.rotation.x=-1.0*f;sp.position.set(x+w*.3,y0+h+.75,z-f*d*.2);add(sp,dishM);}
     box('Medidor54',x+w/2+.12,y0+1.3,fz-f*.9,.24,.3,.16,meterM);
     for(const px of [x+dx-1.15,x+dx+1.15]){cylinder('Maceta54',px,y0+.28,fz+f*.7,.2,.4,pot);const lf=B.MeshBuilder.CreateSphere('Planta de maceta54',{diameter:.55,segments:6},scene);lf.scaling.y=.8;lf.position.set(px,y0+.7,fz+f*.7);add(lf,leafM);}
     box('Número de casa54',x+dx-.8,y0+1.95,fz+f*.14,.28,.2,.025,a.white);
     if(rnd()<.5){const cx2=x+dx-(w*.32),cz3=fz+f*1.0;box('Asiento de silla54',cx2,y0+.46,cz3,.45,.05,.45,chairM);box('Respaldo de silla54',cx2,y0+.72,cz3-f*.2,.45,.5,.04,chairM);for(const sx of [-.2,.2])for(const sz of [-.2,.2])box('Pata de silla54',cx2+sx,y0+.22,cz3+sz,.04,.44,.04,chairM);}
     addWorldBox(x,z,w,d);
     data.buildings.push({x,y:z,w,d,h,type:'Vivienda barrio54'});n++;
    }
   });
   for(const m of root.getChildMeshes())if(m.material?.metadata?.surface34)finishMeshUV34(m);
   registerDetail31(root,cx,cz,70);sandinoDetails.push(root);
  }
 }

 // ===== Calles de tierra con vueltas, baches, charcos y barriada de casitas =====
 {let sd2=5454;const r2=()=>{sd2=(Math.imul(sd2,1664525)+1013904223)>>>0;return sd2/4294967296;};
  const mudTex=(()=>{const W=512,H=1024,t=new B.DynamicTexture('Tierra de calle54',{width:W,height:H},scene,true),c=t.getContext();
   const edgeL=y=>28+18*Math.sin(y*.0225)+10*Math.sin(y*.065+1.3)+6*Math.sin(y*.155),edgeR=y=>W-28-18*Math.sin(y*.025+2)-10*Math.sin(y*.055)-6*Math.sin(y*.145+.5);
   const trace=()=>{c.beginPath();c.moveTo(edgeL(0),0);for(let y=0;y<=H;y+=6)c.lineTo(edgeL(y),y);for(let y=H;y>=0;y-=6)c.lineTo(edgeR(y),y);c.closePath();};
   const paint=img=>{
    c.save();c.clearRect(0,0,W,H);trace();c.clip();
    if(img){for(let y=0;y<H;y+=W)for(let x=0;x<W;x+=W)c.drawImage(img,x,y,W,W);}
    else{c.fillStyle='#8a6544';c.fillRect(0,0,W,H);}
    // huellas de llantas compactadas y algo más oscuras
    for(const ux of [.3,.7]){const x=ux*W,g=c.createLinearGradient(x-42,0,x+42,0);g.addColorStop(0,'rgba(38,25,14,0)');g.addColorStop(.3,'rgba(38,25,14,.18)');g.addColorStop(.5,'rgba(30,20,11,.34)');g.addColorStop(.7,'rgba(38,25,14,.18)');g.addColorStop(1,'rgba(38,25,14,0)');c.fillStyle=g;c.fillRect(x-42,0,84,H);}
    // bordes húmedos hacia la orilla
    {const g=c.createLinearGradient(0,0,W*.17,0);g.addColorStop(0,'rgba(30,20,12,.46)');g.addColorStop(1,'rgba(30,20,12,0)');c.fillStyle=g;c.fillRect(0,0,W*.17,H);}
    {const g=c.createLinearGradient(W,0,W*.83,0);g.addColorStop(0,'rgba(30,20,12,.46)');g.addColorStop(1,'rgba(30,20,12,0)');c.fillStyle=g;c.fillRect(W*.83,0,W*.17,H);}
    let q=9191;const rr=()=>{q=(Math.imul(q,1664525)+1013904223)>>>0;return q/4294967296;};
    // grava y piedritas sueltas
    for(let i=0;i<300;i++){const x=W*(.08+rr()*.84),y=rr()*H,r0=1+rr()*4.2,sh=rr()<.55,q2=sh?[178+rr()*42,158+rr()*34,130+rr()*28]:[62+rr()*28,46+rr()*22,32+rr()*16];c.fillStyle='rgba('+q2.map(v=>Math.round(v)).join(',')+','+(.32+rr()*.42)+')';c.beginPath();c.ellipse(x,y,r0*1.2,r0,rr()*3,0,6.3);c.fill();}
    // grietas finas secas
    for(let i=0;i<30;i++){c.strokeStyle='rgba(34,22,13,.44)';c.lineWidth=1+rr()*1.2;c.beginPath();let x=40+rr()*(W-80),y=rr()*H;c.moveTo(x,y);for(let k=0;k<7;k++){x+=(rr()-.5)*26;y+=8+rr()*18;c.lineTo(x,y);}c.stroke();}
    // leve luz polvorienta en el centro
    {const g=c.createLinearGradient(W*.2,0,W*.8,0);g.addColorStop(0,'rgba(214,186,146,0)');g.addColorStop(.5,'rgba(214,186,146,.10)');g.addColorStop(1,'rgba(214,186,146,0)');c.fillStyle=g;c.fillRect(W*.2,0,W*.6,H);}
    c.restore();t.hasAlpha=true;t.update(true);
   };
   paint(null);
   try{const img=new Image();img.onload=()=>{try{paint(img);}catch(e){}};aclarar42(TIERRA_USUARIO,2.2).then(u=>{img.src=u;});}catch(e){}
   t.wrapU=t.wrapV=B.Texture.WRAP_ADDRESSMODE;t.anisotropicFilteringLevel=8;return t;})();
  const dirtM=pbr('Calle de tierra54','#ffffff',.93);dirtM.albedoTexture=mudTex;dirtM.albedoColor=new B.Color3(1,1,1);dirtM.useAlphaFromAlbedoTexture=true;dirtM.transparencyMode=B.Material.MATERIAL_ALPHATEST;dirtM.alphaCutOff=.5;dirtM.backFaceCulling=false;dirtM.zOffset=-2;dirtM.bumpTexture=nrm('Relieve de tierra54',128,4.5,(u,v)=>-Math.exp(-Math.pow((u-.3)/.09,2))*1.1-Math.exp(-Math.pow((u-.7)/.09,2))*1.1+wFine(u,v)*.3+wMed(u,v)*.25);dirtM.bumpTexture.level=1.4;
  const puddleM=pbr('Charco54','#4f6166',.04,.25);puddleM.alpha=.78;puddleM.transparencyMode=B.Material.MATERIAL_ALPHABLEND;puddleM.backFaceCulling=false;puddleM.zOffset=-3;
  const holeM=pbr('Bache54','#251a12',1),rimM=pbr('Borde de bache54','#6f5638',.98),moundM=pbr('Montículo54','#7b5d3e',.98),
   stoneM=pbr('Piedra54','#8d877c',.95),trashCols=['#c9c9c9','#2f6fb0','#b3262b','#d9a21b','#2f2f2f','#e8e0c8'].map((c,i)=>pbr('Basura54 '+i,c,.7)),
   woodM=pbr('Madera de poste54','#5a3d28',.9),rustM=pbr('Zinc oxidado54','#b9805f',.7,.35),zincM=pbr('Zinc viejo54','#c9cfd1',.55,.5),
   plankCols=['#b8794a','#8e8b6a','#9a6b4f','#7c9a8a','#c9b88a','#a64b3f','#5e7f9c'].map((c,i)=>pbr('Tabla de casita54 '+i,c,.92)),
   tankM=pbr('Tanque azul54','#2f6fb0',.5),tireM=pbr('Llanta de techo54','#1b1b1c',.9),clothCols=['#d9d9d9','#c8473a','#3b7bbf','#e0b83c','#59a05a'].map((c,i)=>pbr('Ropa54 '+i,c,.9)),darkG=pbr('Vano54','#1f2a30',.4);
  for(const m of [rustM,zincM]){m.albedoTexture=zincA;m.bumpTexture=zincN;m.bumpTexture.level=1.3;}
  surface42(holeM,'brown_mud_dry',2.2,'#6b5642');
  surface42(rimM,'brown_mud_dry',2.2,'#efdfc9');
  surface42(moundM,'brown_mud_dry',2.2,'#ebd8bf');
  for(const m of plankCols){m.albedoTexture=plankA;m.bumpTexture=plankN;m.bumpTexture.level=1.4;}
  // Calles: centro de cada una (vueltas y curvas); se suavizan con Catmull-Rom
  const streets=[
   {w:11.5,pts:[[-406,37],[-382,35.5],[-358,38.5],[-334,36],[-310,38.4],[-284,36.5],[-257,37.5]]},
   {w:4.4,pts:[[-406,64],[-388,62],[-366,66],[-344,62],[-320,65],[-298,61],[-276,64]]},
   {w:4.4,pts:[[-406,81],[-386,83],[-364,79],[-340,83],[-316,80],[-294,82],[-276,80]]},
   {w:5.4,pts:[[-406,103],[-382,100],[-356,104],[-330,100],[-304,104],[-276,101]]},
   {w:4.6,pts:[[-400,36],[-396,52],[-401,66],[-396,84],[-400,100],[-397,105]]},
   {w:4.6,pts:[[-279,36],[-283,52],[-278,68],[-283,86],[-279,102],[-282,105]]}];
  const smooth=pts=>{const out=[];for(let i=0;i<pts.length-1;i++){const p0=pts[Math.max(0,i-1)],p1=pts[i],p2=pts[i+1],p3=pts[Math.min(pts.length-1,i+2)],L=Math.hypot(p2[0]-p1[0],p2[1]-p1[1]),n=Math.max(2,Math.ceil(L/2));for(let q=0;q<n;q++){const t=q/n,t2=t*t,t3=t2*t,f=(a0,a1,a2,a3)=>.5*(2*a1+(-a0+a2)*t+(2*a0-5*a1+4*a2-a3)*t2+(-a0+3*a1-3*a2+a3)*t3);out.push([f(p0[0],p1[0],p2[0],p3[0]),f(p0[1],p1[1],p2[1],p3[1])]);}}out.push(pts[pts.length-1]);return out;};
  const ribbon=(P,w)=>{const pos=[],uv=[],idx=[];let len=0;for(let i=0;i<P.length;i++){const a0=P[Math.max(0,i-1)],a1=P[Math.min(P.length-1,i+1)];let tx=a1[0]-a0[0],tz=a1[1]-a0[1];const l=Math.hypot(tx,tz)||1;tx/=l;tz/=l;const nx=-tz,nz=tx;if(i)len+=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);const ww=w*(.9+.22*Math.sin(i*.8+w));for(const sd of [-1,1]){const x=P[i][0]+nx*sd*ww/2,z=P[i][1]+nz*sd*ww/2;pos.push(x,groundAt(x,z)+.05+.035*Math.sin(len*.6+sd*2),z);uv.push(sd<0?0:1,len/7);}}
   for(let i=0;i<P.length-1;i++){const q=i*2;idx.push(q,q+1,q+2,q+1,q+3,q+2);}
   const nm=[];B.VertexData.ComputeNormals(pos,idx,nm);if(nm[1]<0){for(let i=0;i<idx.length;i+=3){const t=idx[i+1];idx[i+1]=idx[i+2];idx[i+2]=t;}B.VertexData.ComputeNormals(pos,idx,nm);}
   const m=new B.Mesh('Calle de tierra54',scene),vd=new B.VertexData();vd.positions=pos;vd.indices=idx;vd.normals=nm;vd.uvs=uv;vd.applyToMesh(m);return m;};
  const paths=streets.map(st=>({w:st.w,P:smooth(st.pts)}));
  // Calles libres: se quitan árboles, palmas, matas y zacate que quedaron en medio de las calles.
  {const reg=/rbol|alma|Mata de guineo|Zacate|rbusto|Matorral/i,near=(x,z)=>{for(const pt of paths)for(const q of pt.P)if(Math.hypot(q[0]-x,q[1]-z)<pt.w/2+1.4)return true;return false;};
   for(const nd of scene.transformNodes.concat(scene.meshes)){if(nd.isDisposed()||!reg.test(nd.name||''))continue;const ps=nd.getAbsolutePosition();if(ps.x<-412||ps.x>-250||ps.z<26||ps.z>112)continue;if(near(ps.x,ps.z))nd.dispose();}
   for(let i=district31.roots.length-1;i>=0;i--)if(district31.roots[i].isDisposed&&district31.roots[i].isDisposed())district31.roots.splice(i,1);}
  const nearStreet=(x,z,own,pad)=>{for(let si=0;si<paths.length;si++){if(si===own)continue;for(const q of paths[si].P)if(Math.hypot(q[0]-x,q[1]-z)<paths[si].w/2+pad)return true;}return false;};
  const keep=(x,z)=>(x>-392&&x<-276&&((z>43&&z<61)||(z>83&&z<99.5)));
  const placed=[];
  const calles=makeDetailGroup('Calles de tierra de Barrio Sandino54',({box,cylinder,add})=>{
   for(const pt of paths){add(ribbon(pt.P,pt.w),dirtM);}
   for(const pt of paths){const P=pt.P;
    for(let i=3;i<P.length-3;i+=Math.floor(3+r2()*4)){const q=P[i],nx=-(P[i+1][1]-P[i-1][1]),nz=P[i+1][0]-P[i-1][0],l=Math.hypot(nx,nz)||1,off=(r2()-.5)*pt.w*.55,x=q[0]+nx/l*off,z=q[1]+nz/l*off,y=groundAt(x,z)+.07,rs=r2();
     if(rs<.4){// charco
      const d=B.MeshBuilder.CreateDisc('Charco54',{radius:1,tessellation:14,sideOrientation:2},scene);d.rotation.x=Math.PI/2;d.scaling.set(.8+r2()*1.5,.5+r2()*1.1,1);d.position.set(x,y+.03,z);d.rotation.y=Math.atan2(nx,nz);add(d,puddleM);}
     else if(rs<.75){// bache con borde
      const rr=.45+r2()*.7,o=B.MeshBuilder.CreateDisc('Borde de bache54',{radius:rr*1.35,tessellation:12,sideOrientation:2},scene);o.rotation.x=Math.PI/2;o.position.set(x,y+.01,z);add(o,rimM);
      const h=B.MeshBuilder.CreateDisc('Bache54',{radius:rr,tessellation:12,sideOrientation:2},scene);h.rotation.x=Math.PI/2;h.position.set(x,y+.025,z);add(h,holeM);
      if(r2()<.5){const p=B.MeshBuilder.CreateDisc('Agua de bache54',{radius:rr*.8,tessellation:12,sideOrientation:2},scene);p.rotation.x=Math.PI/2;p.position.set(x,y+.04,z);add(p,puddleM);}}
     else{// lomo / montículo de tierra a lo ancho (calle deforme)
      const m=B.MeshBuilder.CreateSphere('Lomo de tierra54',{diameter:2,segments:8},scene);m.scaling.set(pt.w*.38+r2()*.8,.11+r2()*.1,.55+r2()*.5);m.position.set(q[0],groundAt(q[0],q[1])+.05,q[1]);m.rotation.y=Math.atan2(nx,nz)+Math.PI/2+(r2()-.5)*.4;add(m,moundM);}}
    // montones de tierra y piedras en las orillas, basura
    for(let i=2;i<P.length-2;i+=2){const q=P[i],nx=-(P[i+1][1]-P[i-1][1]),nz=P[i+1][0]-P[i-1][0],l=Math.hypot(nx,nz)||1,sd=r2()<.5?-1:1,x=q[0]+nx/l*sd*(pt.w/2+.2+r2()*.7),z=q[1]+nz/l*sd*(pt.w/2+.2+r2()*.7);
     if(r2()<.55){const m=B.MeshBuilder.CreateSphere('Montón de tierra54',{diameter:1,segments:6},scene);m.scaling.set(.9+r2()*1.6,.25+r2()*.3,.7+r2()*1);m.position.set(x,groundAt(x,z)+.08,z);m.rotation.y=r2()*3;add(m,moundM);}
     else if(r2()<.5){box('Piedra54',x,groundAt(x,z)+.12,z,.3+r2()*.4,.22,.3+r2()*.3,stoneM).rotation.y=r2()*3;}
     else box('Basura54',x,groundAt(x,z)+.05,z,.25+r2()*.2,.07,.2+r2()*.2,trashCols[Math.floor(r2()*6)]).rotation.y=r2()*3;}
   }
  });
  for(const m of calles.getChildMeshes())if(m.material?.metadata?.surface42&&m.getTotalVertices())projectUV34(m,m.material.metadata.worldScale);
  registerDetail31(calles,-340,72,120);sandinoDetails.push(calles);
  // ---- casitas de barriada: zinc, tablas y bloque, giradas hacia la calle ----
  const casitas=makeDetailGroup('Casitas de barriada Sandino54',({box,cylinder,add})=>{
   let cnt=0;
   paths.forEach((pt,si)=>{const P=pt.P;for(let i=2;i<P.length-2&&cnt<44;i+=Math.floor(3+r2()*3)){
    for(const side of [-1,1]){if(r2()<.2)continue;
     const q=P[i],tx=P[i+1][0]-P[i-1][0],tz=P[i+1][1]-P[i-1][1],l=Math.hypot(tx,tz)||1,nx=-tz/l,nz=tx/l,w=3.6+r2()*2.8,d=3.3+r2()*2,off=pt.w/2+d/2+1.6+r2()*1.6,x=q[0]+nx*side*off,z=q[1]+nz*side*off;
     if(!inWorld(x,z)||x<-403||x>-277||z<34||z>99||keep(x,z)||blocked(x,z,Math.max(w,d)/2+.6,null,true)||nearStreet(x,z,si,Math.max(w,d)/2+.8))continue;
     if(placed.some(o=>Math.hypot(o[0]-x,o[1]-z)<Math.max(w,d)/2+o[2]+1.4))continue;
     placed.push([x,z,Math.max(w,d)/2]);cnt++;
     const fx=-nx*side,fz=-nz*side,yw=Math.atan2(fx,fz)+(r2()-.5)*.25,cy=Math.cos(yw),sy=Math.sin(yw),y0=groundAt(x,z),h=2.2+r2()*.5,kind=Math.floor(r2()*3);
     const hb=(lx,ly,lz,bw,bh,bd,m)=>{const b=box('Casita54',x+lx*cy+lz*sy,y0+ly,z-lx*sy+lz*cy,bw,bh,bd,m);b.rotation.y=yw;return b;};
     const wallM=kind===0?rustM:kind===1?plankCols[Math.floor(r2()*7)]:tints[Math.floor(r2()*tints.length)];
     hb(0,h/2,-d/2,w,h,.12,wallM);hb(-w/2,h/2,0,.12,h,d,wallM);hb(w/2,h/2,0,.12,h,d,wallM);
     const dx=(r2()<.5?-1:1)*w*.22;
     hb(dx-.5-(w/2+dx-.5)/2,h/2,d/2,w/2+dx-.5,h,.12,wallM);hb(dx+.5+(w/2-dx-.5)/2,h/2,d/2,w/2-dx-.5,h,.12,wallM);hb(dx,2.15+(h-2.15)/2,d/2,1,h-2.15,.12,wallM);
     hb(dx,1.05,d/2+.02,.92,2.05,.06,plankCols[Math.floor(r2()*7)]);
     const wx=-Math.sign(dx||1)*w*.26;hb(wx,1.4,d/2+.04,1,.8,.05,darkG);hb(wx+.62*(r2()<.5?1:-1),1.4,d/2+.2,.5,.8,.04,plankCols[Math.floor(r2()*7)]).rotation.y=yw+.9;
     hb(0,.05,0,w+.2,.1,d+.2,stoneM);
     const sl=.14+r2()*.08,rm=r2()<.5?zincM:rustM,rf=hb(0,h+.2+Math.tan(sl)*d*.3,0,w+.9,.06,(d+1.0)/Math.cos(sl),rm);rf.rotation.x=sl;
     for(let t=0;t<=4;t++)hb(-w/2-.3+t*(w+.6)/4,h+.26+Math.tan(sl)*d*.3,0,.04,.07,(d+1)/Math.cos(sl),rm===zincM?rustM:zincM).rotation.x=sl;
     for(let t=0;t<3;t++)if(r2()<.6)cylinder('Llanta de techo54',x+((t-1)*w*.28)*cy+(-.1*d)*sy,y0+h+.5+Math.tan(sl)*d*.2,z-((t-1)*w*.28)*sy+(-.1*d)*cy,.35,.15,tireM);
     for(const s2 of [-1,1])hb(dx+s2*.9,1.2,d/2+1.2,.08,2.4,.08,woodM);hb(dx,2.5,d/2+.9,2.2,.06,1.9,rm).rotation.x=.12;
     if(r2()<.4){const tx2=x+(w*.25)*cy-(-d*.2)*sy,tz2=z-(w*.25)*sy+(-d*.2)*cy;cylinder('Tanque54',tx2,y0+h+1.0,tz2,.5,.95,tankM);box('Soporte tanque54',tx2,y0+h+.4,tz2,1.2,.05,1.2,woodM);}
     if(r2()<.45){// tendedero con ropa
      for(const s2 of [-1,1])hb(s2*1.6,.9,d/2+1.9,.06,1.8,.06,woodM);hb(0,1.75,d/2+1.9,3.2,.025,.025,woodM);
      for(let t=0;t<4;t++)hb(-1.1+t*.75,1.5,d/2+1.9,.45,.5,.04,clothCols[Math.floor(r2()*5)]);}
     addWorldBox(x,z,w+.4,d+.4);data.buildings.push({x,y:z,w:w+.4,d:d+.4,h,type:'Casita de barriada54'});
    }}});
  });
  registerDetail31(casitas,-340,72,120);sandinoDetails.push(casitas);

  // ---- halos de luz (brillo suave, más fuerte de noche) y postes con cables ----
  {const gt=new B.DynamicTexture('Halo de luz54',{width:128,height:128},scene,true),c=gt.getContext(),g=c.createRadialGradient(64,64,2,64,64,62);g.addColorStop(0,'rgba(255,238,190,1)');g.addColorStop(.25,'rgba(255,220,150,.55)');g.addColorStop(1,'rgba(255,200,120,0)');c.fillStyle=g;c.fillRect(0,0,128,128);gt.hasAlpha=true;gt.update(true);
   const hm=new B.StandardMaterial('Halo de luz54',scene);hm.diffuseTexture=gt;hm.useAlphaFromDiffuseTexture=true;hm.emissiveColor=new B.Color3(1,.9,.65);hm.disableLighting=true;hm.alphaMode=1;hm.backFaceCulling=false;hm.disableDepthWrite=true;hm.alpha=.07;
   const hb=B.MeshBuilder.CreatePlane('Halo de luz54',{size:1},scene);hb.material=hm;hb.isPickable=false;hb.setEnabled(false);
   stage42.addHalo54=(x,y,z,sz)=>{const m=hb.createInstance('Halo54');m.position.set(x,y,z);m.scaling.setAll(sz);m.billboardMode=B.Mesh.BILLBOARDMODE_ALL;m.isPickable=false;m.alwaysSelectAsActiveMesh=true;return m;};
   let nt=0;scene.onBeforeRenderObservable.add(()=>{if((nt++)%45)return;hm.alpha=$('lighting').value==='dia'?.07:.95;});}
  setTimeout(()=>{try{
   const poles=[];
   const pg=makeDetailGroup('Postes de luz de Barrio Sandino54',({box,cylinder})=>{
    paths.forEach((pt,si)=>{const P=pt.P;let prev=null,k=0;for(let i=4;i<P.length-2;i+=14){const q=P[i],tx=P[i+1][0]-P[i-1][0],tz=P[i+1][1]-P[i-1][1],l=Math.hypot(tx,tz)||1,nx=-tz/l,nz=tx/l,sd=(k++%2)?1:-1,x=q[0]+nx*sd*(pt.w/2+.9),z=q[1]+nz*sd*(pt.w/2+.9);
     if(keep(x,z)||blocked(x,z,.5,null,true))continue;const y0=groundAt(x,z),yw=Math.atan2(nx,nz);
     cylinder('Poste de madera54',x,y0+3.6,z,.12,7.2,woodM);cylinder('Base de poste54',x,y0+.3,z,.2,.6,stoneM);
     const arm=box('Brazo de poste54',x-nx*sd*.5,y0+7,z-nz*sd*.5,.12,.1,1.1,woodM);arm.rotation.y=yw;
     cylinder('Lámpara de poste54',x-nx*sd*1.0,y0+6.82,z-nz*sd*1.0,.16,.22,bulbM);box('Pantalla de lámpara54',x-nx*sd*1.0,y0+6.98,z-nz*sd*1.0,.5,.05,.5,pipeM);
     box('Travesaño de poste54',x,y0+6.5,z,1.3,.08,.08,woodM).rotation.y=yw+Math.PI/2;
     poles.push([x-nx*sd*1.0,y0+6.9,z-nz*sd*1.0]);
     if(prev){for(const dy of [6.5,6.35]){const dx=x-prev[0],dz=z-prev[1],L=Math.hypot(dx,dz);box('Cable54',(x+prev[0])/2,dy-.15+(dy===6.5?0:0),(z+prev[1])/2,.025,.025,L,darkG).rotation.y=Math.atan2(dx,dz);}}
     prev=[x,z];}});
   });
   registerDetail31(pg,-340,72,130);sandinoDetails.push(pg);
   for(const h of poles)stage42.addHalo54(h[0],h[1]+.2,h[2],6);
  }catch(e){stage42.sandino54.poleErr=String(e);}},2600);
  }
 stage42.sandino54.houses=n;
}

// Etapa 54: basureros, basura suelta y charcos en la plaza y el paseo del Puerto Salvador Allende.
function installPlaza54(){
 if(stage42.plaza54)return;stage42.plaza54={};
 let seed=7711;const r=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const green=pbr('Basurero verde54','#2f6b45',.7),gray=pbr('Basurero gris54','#5d6266',.6,.3),blue=pbr('Basurero azul54','#2c5d96',.7),lid=pbr('Tapa de basurero54','#1d2326',.6);
 const paper=pbr('Papel suelto54','#ece7da',.95),plastic=['#d94d3a','#3b86c8','#e1c542','#4aa55a'].map((c,i)=>pbr('Plástico suelto54 '+i,c,.5)),bag=pbr('Bolsa de basura54','#17191b',.5),puddleM=pbr('Charco de plaza54','#2a2f33',.08,.15);
 puddleM.alpha=.78;
 const root=makeDetailGroup('Basura y charcos de la plaza54',({box,cylinder,add})=>{
  const bins=[[-250,-271],[-241,-273],[-233,-271],[-211,-271],[-203,-273],[-195,-271],[-258,-274],[-187,-274]];
  bins.forEach(([x,z],i)=>{const m=[green,gray,blue][i%3],y=groundAt(x,z);cylinder('Basurero54',x,y+.45,z,.3,.9,m);cylinder('Tapa de basurero54',x,y+.92,z,.33,.06,lid);box('Boca de basurero54',x,y+.7,z+.29,.3,.16,.02,lid);box('Poste de basurero54',x,y+.2,z,.08,.4,.08,lid);});
  for(let i=0;i<90;i++){const x=-262+r()*80,z=-282+r()*20,y=groundAt(x,z)+.03,k=r();
   if(k<.4){const b=box('Papel54',x,y,z,.18+r()*.15,.01,.12+r()*.1,paper);b.rotation.y=r()*6.28;}
   else if(k<.7){const b=box('Plástico54',x,y+.01,z,.1+r()*.08,.02,.07,plastic[Math.floor(r()*4)]);b.rotation.y=r()*6.28;}
   else if(k<.82){const b=cylinder('Lata54',x,y+.06,z,.032,.12,gray);b.rotation.z=r()>.5?1.5708:0;b.rotation.y=r()*6.28;}
   else if(k<.9){const b=box('Bolsa54',x,y+.07,z,.3,.14,.24,bag);b.rotation.y=r()*6.28;}
   else{cylinder('Charco54',x,y-.015,z,.5+r()*.9,.012,puddleM);}
  }
 });
 registerDetail31(root,-222,-260,60);
}

// Etapa 54: desgaste suelto del asfalto (grietas, marcas de llantas, alcantarillas y líneas gastadas)
// repartido por la retícula de avenidas, en calcomanías separadas para que no se repita como patrón.
function installRoadWear54(){
 if(stage42.roadWear54)return;stage42.roadWear54={groups:0};
 const applyAsphalt=()=>{if(!asfaltoCache42)return;for(const m of scene.materials)if(/asfalto/i.test(m.name)&&m instanceof B.PBRMaterial&&m.albedoTexture===asfaltoCache42.d){m.bumpTexture=quality==='low'?null:asfaltoCache42.n;m.bumpTexture&&(m.bumpTexture.level=.85);}};
 applyAsphalt();const prevSettings=settings;settings=function(){prevSettings();applyAsphalt();};
 let seed=40417;const r=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const mk=(n,c,a)=>{const m=pbr(n,c,.95);m.alpha=a;m.zOffset=-3;m.environmentIntensity=.15;return m;};
 const crack=mk('Grieta de asfalto54','#151617',.85),skid=mk('Marca de llanta54','#161718',.38),worn=mk('Línea gastada54','#3a3c3d',.7),hole=mk('Tapa de alcantarilla54','#2a2c2d',1),ring=mk('Aro de alcantarilla54','#55585a',1);
 const roads=[-185,-111,-37,37,111,185],cross=roads;let k=0;
 const nearCross=t=>cross.some(c=>Math.abs(t-c)<10);
 for(const axis of ['x','z'])for(const c of roads)for(let t0=-200;t0<200;t0+=80){
  const xz=(t,o)=>axis==='x'?[t,c+o]:[c+o,t];
  const root=makeDetailGroup('Desgaste de asfalto54 '+(k++),({box,cylinder})=>{
   const seg=(name,t,o,a,len,wid,mat,y=.034)=>{const dt=Math.cos(a)*len/2,dO=Math.sin(a)*len/2,[X,Z]=xz(t+dt,o+dO),dx=axis==='x'?Math.cos(a):Math.sin(a),dz=axis==='x'?Math.sin(a):Math.cos(a);const m=box(name,X,y,Z,len,.008,wid,mat);m.rotation.y=-Math.atan2(dz,dx);};
   for(let i=0;i<5;i++){let t=t0+r()*78,o=(r()-.5)*9,a=(r()-.5)*1.4;if(nearCross(t))continue;
    for(let n=3+Math.floor(r()*4),q=0;q<n;q++){const len=.5+r()*1.1;seg('Grieta54',t,o,a,len,.035+r()*.03,crack);t+=Math.cos(a)*len;o+=Math.sin(a)*len;a+=(r()-.5)*.9;}}
   for(let i=0;i<2;i++){const t=t0+10+r()*60;if(nearCross(t)||nearCross(t+14))continue;const o=(r()>.5?1:-1)*(1.4+r()*3.2),len=5+r()*8,sep=1.55,bend=(r()-.5)*.05;
    for(const sd of[-sep/2,sep/2])for(let n=0;n<3;n++)seg('Marca de llanta54',t+n*len/3,o+sd+bend*n*len/3,bend*.8,len/3+.05,.2,skid);}
   // alcantarilla
   {const t=t0+15+r()*50;if(!nearCross(t)){const o=(r()>.5?1:-1)*(2+r()*2.2),[X,Z]=xz(t,o);cylinder('Aro de alcantarilla54',X,.03,Z,.46,.012,ring);cylinder('Tapa de alcantarilla54',X,.036,Z,.38,.012,hole);for(const q of[-.22,0,.22])box('Rejilla54',X,.045,Z+q,.62,.006,.035,ring);}}
   // desgaste de la línea central
   for(let i=0;i<9;i++){const t=t0+r()*78;if(nearCross(t))continue;seg('Desgaste de línea54',t,(r()-.5)*.35,0,.4+r()*1.3,.2+r()*.1,worn,.037);}
  });
  registerDetail31(root,...xz(t0+40,0),70);stage42.roadWear54.groups++;
 }
}
