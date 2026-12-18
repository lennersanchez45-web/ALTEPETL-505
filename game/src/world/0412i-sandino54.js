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
 const crack=mk('Grieta de asfalto54','#2a2c2d',.8),skid=mk('Marca de llanta54','#26282a',.34),worn=mk('Línea gastada54','#4a4d4f',.65),hole=mk('Tapa de alcantarilla54','#34373a',1),ring=mk('Aro de alcantarilla54','#6a6e71',1),pothole=mk('Bache57','#3b3833',.88),patch=mk('Parche de asfalto57','#565a5e',.9),gravel=mk('Gravilla de calle57','#9a958a',1),dust=mk('Polvo de borde57','#b3a284',.55);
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
   // Etapa 57: calle clara y viva — baches con borde roto y gravilla,
   // parches rectangulares de reparación y polvo acumulado en los bordes.
   // Todo dentro del mismo grupo fusionado por material: sin draws extra.
   for(let i=0;i<3;i++){const t=t0+8+r()*64,o=(r()-.5)*7.5;if(nearCross(t))continue;const [X,Z]=xz(t,o),rad=.30+r()*.38;
    for(let q=0;q<4;q++)cylinder('Bache57',X+(r()-.5)*rad*.9,.024+q*.002,Z+(r()-.5)*rad*.9,rad*(.55+r()*.5),.012,pothole);
    cylinder('Fondo de bache57',X,.034,Z,rad*.5,.01,crack);
    for(let q=0;q<9;q++){const a=q/9*6.283+r()*.5;cylinder('Gravilla de calle57',X+Math.cos(a)*rad*(1+r()*.35),.04,Z+Math.sin(a)*rad*(1+r()*.35),.035+r()*.05,.03,gravel);}}
   for(let i=0;i<2;i++){const t=t0+10+r()*60,o=(r()-.5)*6;if(nearCross(t))continue;seg('Parche de asfalto57',t,o,(r()-.5)*.06,2.4+r()*3.2,1.1+r()*.9,patch,.03);}
   for(let i=0;i<7;i++){const t=t0+r()*78,o=(r()>.5?1:-1)*(4.9+r()*.7);if(nearCross(t))continue;seg('Polvo de borde57',t,o,(r()-.5)*.2,1.5+r()*3,.5+r()*.5,dust,.028);}
  });
  registerDetail31(root,...xz(t0+40,0),70);stage42.roadWear54.groups++;
 }
}

// Etapa 55: Puerto (madera, tierra, arena, orilla y piedra), Barrio Sandino
// (casas, tierra, desniveles, pueblito) y el Camino del Puerto que los conecta.
// Todo fusionado por material compartido: sin luces ni texturas pesadas nuevas.
function installPuertoSandino55(){
 if(stage42.puertoSandino55)return;const st=stage42.puertoSandino55={puerto:0,sandino:0,camino:0};
 const a=assetMats;let seed=5507;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const wood=pbr('Madera de muelle55','#8a6844',.93),wood2=pbr('Madera oscura55','#6d4f30',.95),
  plank=pbr('Tabla curtida55','#a07a4e',.92),thatch=pbr('Palma de rancho55','#9a7b45',.98),
  stone=pbr('Piedra de orilla55','#7d766b',.97),stone2=pbr('Piedra oscura55','#5d574e',.97),
  sand=pbr('Arena de orilla55','#d9c08d',.98),earth=pbr('Tierra del camino55','#8a6544',.97),
  dry=pbr('Pasto seco55','#b3a05e',.97),leaf=pbr('Hoja de ceiba55','#4a7a38',.92),
  white=pbr('Cal de capilla55','#f0ead8',.9),tile=pbr('Teja de capilla55','#a84a34',.92),
  blue=pbr('Azul puerto55','#1f5f8f',.75),red=pbr('Rojo puerto55','#a8382f',.75);
 wood.albedoTexture=fabric('Vetas de muelle55','#b09166','wood');plank.albedoTexture=wood.albedoTexture;
 thatch.albedoTexture=fabric('Hebras de palma55','#b3925a','fabric');thatch.albedoTexture.uScale=10;thatch.albedoTexture.vScale=3;
 stone.albedoTexture=fabric('Grano de piedra55','#989084','stone');sand.albedoTexture=fabric('Grano de arena55','#e2cb9c','stone');
 earth.albedoTexture=tile31('Tierra apisonada55','#96714c','soil');earth.albedoColor=new B.Color3(.95,.92,.88);
 const lowCyl=(add)=>(name,x,y,z,r,h,mat,seg=8)=>{const m=B.MeshBuilder.CreateCylinder(name,{height:h,diameter:r*2,tessellation:seg},scene);m.position.set(x,y,z);return add(m,mat);};
 const ball=(add)=>(name,x,y,z,sx,sy,sz,mat)=>{const m=B.MeshBuilder.CreateSphere(name,{diameter:2,segments:7},scene);m.position.set(x,y,z);m.scaling.set(sx,sy,sz);m.rotation.y=rnd()*3;return add(m,mat);};

 // ---------- 1) PUERTO: pasarela de madera, orilla de piedra y arena ----------
 const puerto=makeDetailGroup('Puerto madera y orilla55',tools=>{
  const {box,add}=tools,cyl=lowCyl(add),sph=ball(add);
  // Pasarela de tablones a ambos lados del embarcadero, sobre la arena.
  for(const [x0,x1] of [[-264,-229],[-215,-180]]){
   for(let x=x0;x<=x1;x+=.64)box('Tablón de pasarela55',x,.20,-286.6,.58,.07,3.4,(Math.round(x*2)%3)?plank:wood);
   box('Viga de pasarela55',(x0+x1)/2,.12,-288.15,x1-x0,.16,.18,wood2);
   box('Viga de pasarela55',(x0+x1)/2,.12,-285.05,x1-x0,.16,.18,wood2);
   for(let x=x0+1;x<x1;x+=4.2)for(const z of[-288.1,-285.1])cyl('Pilote de pasarela55',x,-.25,z,.09,1.1,wood2);
   // baranda de madera del lado del agua, con huecos para bajar a la arena
   for(let x=x0+1;x<x1;x+=3.1){if(Math.abs(x+247)<3||Math.abs(x+197)<3)continue;cyl('Poste de baranda55',x,.68,-288.2,.05,.95,wood2);}
   box('Pasamanos55',(x0+x1)/2,1.14,-288.2,x1-x0,.07,.09,wood);
  }
  // Escollera / orilla de piedra: dos filas de rocas entre arena y agua.
  for(let x=-266;x<=-178;x+=1.05){
   if(Math.abs(x+222)<3.4)continue;
   const s=.45+rnd()*.5;box('Roca de orilla55',x,.02+rnd()*.14,-290.6-rnd()*.7,s,s*.62,s*.8,rnd()<.5?stone:stone2).rotation.set(rnd()*.5,rnd()*3,rnd()*.5);
   if(rnd()<.7){const s2=.3+rnd()*.4;box('Roca de orilla55',x+.5,-.10+rnd()*.1,-292-rnd()*.8,s2,s2*.6,s2*.8,stone2).rotation.set(rnd()*.6,rnd()*3,rnd()*.6);}
  }
  // Dunas bajas de arena con pasto seco detrás de la pasarela.
  for(let x=-260;x<=-184;x+=6.5){if(Math.abs(x+222)<6)continue;sph('Duna55',x,-.46,-283.4+rnd(),1.7+rnd()*1.1,.30,.85,sand);}
  // Camino de tierra de la entrada al embarcadero.
  for(let z=-267;z>=-284;z-=1.7)box('Tierra de entrada55',-222,.045,z,5.4,.05,1.75,earth);
  for(const sx of[-1,1])for(let z=-269;z>=-283;z-=3.5){cyl('Poste de camino55',-222+sx*3.1,.5,z,.06,1.0,wood2);box('Piedra de borde55',-222+sx*2.85,.14,z-1.6,.42,.26,.42,stone).rotation.y=rnd()*3;}
  // Puestos de pescado de madera con techo de palma/zinc, cajas y barriles.
  for(const [x,paint] of [[-254,blue],[-238,red],[-206,red],[-190,blue]]){
   const z=-274.5;
   for(const sx of[-1,1])for(const sz of[-1,1]){cyl('Horcón de puesto55',x+sx*2.1,1.3,z+sz*1.5,.08,2.6,wood2);addWorldBox(x+sx*2.1,z+sz*1.5,.22,.22);}
   box('Mostrador de tablas55',x,.95,z+1.35,4.4,.1,.8,plank);
   box('Frente de puesto55',x,.5,z+1.62,4.4,.85,.08,paint);
   box('Fondo de puesto55',x,1.25,z-1.5,4.4,2.3,.1,wood);
   const roof=box('Techo de puesto55',x,2.95,z,5.4,.09,4.4,thatch);roof.rotation.x=.16;
   box('Cumbrera de puesto55',x,3.32,z-.6,5.4,.12,.3,wood2);
   for(let n=0;n<3;n++){box('Caja de pescado55',x-1.5+n*1.4,.28,z+2.35,.85,.5,.65,n%2?plank:wood).rotation.y=(rnd()-.5)*.4;}
   cyl('Barril55',x+2.75,.45,z+1.9,.34,.9,paint,10);cyl('Barril55',x+2.75,.45,z+1.05,.34,.9,wood2,10);
   box('Red colgando55',x-2.25,1.55,z+.6,.05,1.5,1.7,dry);
   addWorldBox(x,z,4.6,3.4);st.puerto++;
  }
  // Pilas de cajas y rollos de cabo junto al embarcadero.
  for(const [x,z] of [[-228,-280],[-216,-280],[-229,-291],[-215,-291]]){
   box('Caja55',x,.3,z,.95,.55,.8,plank).rotation.y=rnd()*.5;
   box('Caja55',x+.1,.85,z-.05,.8,.5,.7,wood).rotation.y=rnd()*.5;
   const rope=B.MeshBuilder.CreateTorus('Rollo de cabo55',{diameter:.62,thickness:.13,tessellation:10},scene);
   rope.position.set(x+1.1,.16,z+.5);rope.rotation.x=Math.PI/2;add(rope,dry);
   addWorldBox(x,z,1.1,.95);
  }
 });
 registerDetail31(puerto,-222,-284,235);
 signPanel31('MERCADO DE PESCADO',puerto,-238,2.55,-272.6,5.2,.5);
 for(let i=0;i<10;i++)grassPatch31(-258+i*8,-283.2,90+i,pbrSharedGrass31());

 // ---------- 2) BARRIO SANDINO: plaza de pueblito, capilla y desniveles ----------
 const sandino=makeDetailGroup('Sandino pueblito55',tools=>{
  const {box,add}=tools,cyl=lowCyl(add),sph=ball(add);
  // Plaza central entre las calles de tierra: disco de adoquín y tierra.
  const plaza=B.MeshBuilder.CreateDisc('Plaza de Sandino55',{radius:9.5,tessellation:24,sideOrientation:2},scene);
  plaza.rotation.x=Math.PI/2;plaza.position.set(-340,groundAt(-340,72)+.07,72);add(plaza,earth);
  const ring=B.MeshBuilder.CreateTorus('Borde de plaza55',{diameter:19,thickness:.22,tessellation:28},scene);
  ring.position.set(-340,groundAt(-340,72)+.1,72);ring.rotation.x=Math.PI/2;add(ring,stone);
  // Quiosco de madera con techo de teja.
  const kx=-340,kz=72,ky=groundAt(kx,kz);
  cyl('Base de quiosco55',kx,ky+.3,kz,2.6,.6,stone,10);
  for(let i=0;i<6;i++){const a2=i*Math.PI/3;cyl('Columna de quiosco55',kx+Math.cos(a2)*2.2,ky+1.9,kz+Math.sin(a2)*2.2,.09,2.7,wood2);}
  const kroof=B.MeshBuilder.CreateCylinder('Techo de quiosco55',{diameterBottom:6.4,diameterTop:.5,height:1.7,tessellation:10},scene);
  kroof.position.set(kx,ky+4.05,kz);add(kroof,tile);
  for(let i=0;i<6;i++){const a2=i*Math.PI/3+.5;box('Banca de plaza55',kx+Math.cos(a2)*5.6,ky+.45,kz+Math.sin(a2)*5.6,1.9,.09,.5,plank).rotation.y=-a2;}
  addWorldBox(kx,kz,5.4,5.4);
  // Ceiba grande de la plaza.
  cyl('Tronco de ceiba55',-348,groundAt(-348,66)+2.2,66,.55,4.6,wood2,9);
  for(const [dx,dy,dz,s] of [[0,5.4,0,1.9],[-1.6,4.8,.7,1.35],[1.7,4.9,-.5,1.4],[.3,6.2,1.0,1.2],[-.8,5.9,-1.2,1.1]])
   sph('Copa de ceiba55',-348+dx,groundAt(-348,66)+dy,66+dz,s,s*.62,s,leaf);
  addWorldBox(-348,66,1.1,1.1);
  // Asta con bandera y rótulo del barrio.
  cyl('Asta55',-333,groundAt(-333,76)+3.2,76,.05,6.4,a.steel);
  box('Bandera azul55',-332.2,groundAt(-333,76)+6.1,76,1.6,.34,.04,blue);
  box('Bandera blanca55',-332.2,groundAt(-333,76)+5.75,76,1.6,.34,.04,white);
  box('Bandera azul55',-332.2,groundAt(-333,76)+5.4,76,1.6,.34,.04,blue);
  // Capilla blanca de teja con campanario, al este de la plaza.
  const cx=-302,cz=72,cy=groundAt(cx,cz);
  box('Nave de capilla55',cx,cy+1.9,cz,7,3.8,11,white);
  for(const s of[-1,1]){const r=box('Techo de capilla55',cx+s*1.95,cy+4.55,cz,4.6,.12,12,tile);r.rotation.z=-s*.42;}
  box('Fachada de capilla55',cx,cy+2.3,cz+5.6,7.4,4.6,.3,white);
  box('Puerta de capilla55',cx,cy+1.25,cz+5.82,1.7,2.5,.1,wood2);
  for(const s of[-1,1])box('Ventana de capilla55',cx+s*2.2,cy+2.4,cz+5.82,1,1.7,.08,a.glass);
  box('Campanario55',cx,cy+6.1,cz+5.4,2.0,3.0,1.6,white);
  box('Vano de campana55',cx,cy+6.5,cz+6.25,1.0,1.4,.1,stone2);
  cyl('Campana55',cx,cy+6.45,cz+6.1,.32,.55,a.steel,9);
  const croof=B.MeshBuilder.CreateCylinder('Cúpula de capilla55',{diameterBottom:2.9,diameterTop:.3,height:1.3,tessellation:8},scene);
  croof.position.set(cx,cy+8.25,cz+5.4);add(croof,tile);
  box('Cruz55',cx,cy+9.35,cz+5.4,.09,.9,.09,white);box('Cruz55',cx,cy+9.45,cz+5.4,.55,.09,.09,white);
  box('Atrio de tierra55',cx,cy+.06,cz+8.6,8,.1,5.4,earth);
  addWorldBox(cx,cz,7.4,11.4);st.sandino++;
  // Desniveles: lomas de tierra y muros de contención de piedra entre calles.
  for(const [x,z,s] of [[-368,72,3.2],[-356,95,2.8],[-318,52,3.0],[-296,88,2.6],[-376,46,2.4],[-312,96,2.7]])
   sph('Loma de tierra55',x,groundAt(x,z)-.35,z,s,.75,s*.8,earth);
  for(let x=-392;x<=-288;x+=4.4){
   if(Math.abs(x+340)<11)continue;
   box('Muro de contención55',x,groundAt(x,60.5)+.32,60.5,4.2,.72,.5,stone).rotation.y=(rnd()-.5)*.06;
   box('Muro de contención55',x+2,groundAt(x+2,84.5)+.32,84.5,4.2,.72,.5,stone2).rotation.y=(rnd()-.5)*.06;
  }
  // Escalones de piedra que bajan de la calle principal a la plaza.
  for(let i=0;i<4;i++)box('Escalón de barrio55',-340,groundAt(-340,63)+.12+i*.13,63.4-i*.55,3.2,.16,.6,stone);
  // Cercas de madera y tendedero extra en patios, detalle de pueblito.
  for(const [x,z] of [[-366,50],[-322,50],[-366,94],[-322,94],[-290,60],[-390,72]]){
   for(let i=0;i<5;i++)box('Estaca de cerca55',x-2.4+i*1.2,groundAt(x,z)+.55,z,.09,1.1,.09,wood2);
   box('Travesaño de cerca55',x,groundAt(x,z)+.85,z,5.2,.07,.05,wood);
   box('Travesaño de cerca55',x,groundAt(x,z)+.45,z,5.2,.07,.05,wood);
  }
 });
 registerDetail31(sandino,-340,72,150);sandinoDetails.push(sandino);
 signPanel31('BARRIO SANDINO',sandino,-340,3.1,62.2,6.4,.62);
 for(let i=0;i<8;i++)grassPatch31(-372+i*9,68+(i%3)*4,120+i,pbrSharedGrass31());

 // ---------- 3) CONEXIÓN: Camino del Puerto, Sandino ↔ puerto ----------
 const pts=[[-284,64],[-280,38],[-281,6],[-279,-38],[-280,-86],[-277,-132],[-274,-178],[-266,-216],[-252,-242],[-238,-256],[-228,-264],[-222,-267]];
 const smooth=pp=>{const out=[];for(let i=0;i<pp.length-1;i++){const p0=pp[Math.max(0,i-1)],p1=pp[i],p2=pp[i+1],p3=pp[Math.min(pp.length-1,i+2)],L=Math.hypot(p2[0]-p1[0],p2[1]-p1[1]),n=Math.max(2,Math.ceil(L/2.5));for(let q=0;q<n;q++){const t=q/n,t2=t*t,t3=t2*t,f=(a0,a1,a2,a3)=>.5*(2*a1+(-a0+a2)*t+(2*a0-5*a1+4*a2-a3)*t2+(-a0+3*a1-3*a2+a3)*t3);out.push([f(p0[0],p1[0],p2[0],p3[0]),f(p0[1],p1[1],p2[1],p3[1])]);}}out.push(pp[pp.length-1]);return out;};
 const P=smooth(pts);st.camino=P.length;
 // El corredor del camino entra al mundo jugable: sin hueco entre Sandino y la costa.
 const baseInWorld55=inWorld;
 inWorld=function(x,z){if(baseInWorld55(x,z))return true;
  for(let i=0;i<P.length-1;i++){const ax=P[i][0],az=P[i][1],bx=P[i+1][0],bz=P[i+1][1];
   const dx=bx-ax,dz=bz-az,L2=dx*dx+dz*dz||1,t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/L2));
   if(Math.hypot(x-(ax+dx*t),z-(az+dz*t))<5.2)return true;}
  return false;};
 const camino=makeDetailGroup('Camino del Puerto55',tools=>{
  const {box,add}=tools,cyl=lowCyl(add);
  // Cinta de tierra apisonada con huellas, siguiendo el terreno.
  const pos=[],uv=[],idx=[];let len=0;const W=6.4;
  for(let i=0;i<P.length;i++){const a0=P[Math.max(0,i-1)],a1=P[Math.min(P.length-1,i+1)];let tx=a1[0]-a0[0],tz=a1[1]-a0[1];const l=Math.hypot(tx,tz)||1;tx/=l;tz/=l;
   if(i)len+=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);
   for(const sd of[-1,1]){const x=P[i][0]-tz*sd*W/2,z=P[i][1]+tx*sd*W/2;pos.push(x,groundAt(x,z)+.22,z);uv.push(sd<0?0:1,len/7);}}
  for(let i=0;i<P.length-1;i++){const q=i*2;idx.push(q,q+1,q+2,q+1,q+3,q+2);}
  const nm=[];B.VertexData.ComputeNormals(pos,idx,nm);
  if(nm[1]<0){for(let i=0;i<idx.length;i+=3){const t=idx[i+1];idx[i+1]=idx[i+2];idx[i+2]=t;}B.VertexData.ComputeNormals(pos,idx,nm);}
  const m=new B.Mesh('Camino de tierra55',scene),vd=new B.VertexData();
  vd.positions=pos;vd.indices=idx;vd.normals=nm;vd.uvs=uv;vd.applyToMesh(m);add(m,earth);
  // Bordes de piedra, postes de madera y farolas solares del camino.
  for(let i=2;i<P.length-2;i+=2){const q=P[i],tx=P[i+1][0]-P[i-1][0],tz=P[i+1][1]-P[i-1][1],l=Math.hypot(tx,tz)||1,nx=-tz/l,nz=tx/l;
   for(const sd of[-1,1]){const x=q[0]+nx*sd*(W/2+.35),z=q[1]+nz*sd*(W/2+.35);
    box('Piedra de borde55',x,groundAt(x,z)+.30,z,.45,.26,.45,rnd()<.5?stone:stone2).rotation.y=rnd()*3;}
   if(i%10===2){const sd=(i/10)%2?1:-1,x=q[0]+nx*sd*(W/2+1.0),z=q[1]+nz*sd*(W/2+1.0),y=groundAt(x,z);
    cyl('Poste del camino55',x,y+1.9,z,.09,3.8,wood2);box('Brazo solar55',x-nx*sd*.45,y+3.75,z-nz*sd*.45,.9,.07,.07,wood2).rotation.y=Math.atan2(nx,nz)+Math.PI/2;
    box('Panel solar55',x,y+3.95,z,.85,.05,.6,blue).rotation.z=.35;
    box('Luminaria del camino55',x-nx*sd*.85,y+3.62,z-nz*sd*.85,.34,.1,.24,a.lamp);
    addWorldBox(x,z,.24,.24);}
  }
  // Puente corto de tablones sobre la zanja del tramo costero.
  for(let i=0;i<7;i++)box('Tablón de puente55',-276.5+i*.0,.34,-156+i*.62,5.6,.09,.56,i%2?plank:wood);
  for(const sx of[-1,1]){box('Baranda de puente55',-276.5+sx*2.7,.95,-154.1,.08,.08,4.6,wood2);
   for(const dz of[-2,0,2])cyl('Poste de puente55',-276.5+sx*2.7,.6,-154.1+dz,.06,1.1,wood2);}
 });
 registerDetail31(camino,-272,-110,300);
 signPanel31('CAMINO DEL PUERTO →',camino,-284,2.6,58,5.6,.55);
 signPanel31('← BARRIO SANDINO',camino,-252,2.6,-238,5.6,.55);
 // Postes de los rótulos de conexión.
 const posts=makeDetailGroup('Postes de rótulo55',({box})=>{
  for(const [x,z] of [[-286.6,58],[-281.4,58],[-254.6,-238],[-249.4,-238]])
   box('Poste de rótulo55',x,groundAt(x,z)+1.3,z,.12,2.6,.12,wood2);
 });
 registerDetail31(posts,-272,-90,300);
 // Destino en el mapa: la ruta completa queda marcada y transitable.
 data.places.push(['Camino del Puerto · Sandino al lago',-272,-110]);
}

// Etapa 57: vegetación viva sin esferas ni low-poly feo. Arbustos hechos de
// tarjetas de hoja irregulares con color por vértice, macollas de zacate y
// juncos de orilla; todo fusionado por material en grupos con culling por
// distancia (registerDetail31), así no suma llamadas de dibujo por planta.
function bushGeometry57(seed){
 let s=seed>>>0;const r=()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};
 const pos=[],idx=[],col=[],uv=[];
 const leaf=(cx,cy,cz,size,tilt,yaw,tone)=>{
  const o=pos.length/3,dx=Math.cos(yaw),dz=Math.sin(yaw),px=-dz,pz=dx;
  const tip=[cx+dx*size*.9,cy+size*(.55+tilt),cz+dz*size*.9];
  pos.push(cx-px*size*.32,cy,cz-pz*size*.32, cx+px*size*.32,cy,cz+pz*size*.32,
   cx+dx*size*.45-px*size*.2,cy+size*.42,cz+dz*size*.45-pz*size*.2,
   cx+dx*size*.45+px*size*.2,cy+size*.42,cz+dz*size*.45+pz*size*.2,
   tip[0],tip[1],tip[2]);
  idx.push(o,o+1,o+3, o,o+3,o+2, o+2,o+3,o+4);
  for(let i=0;i<5;i++){const t=i/4;col.push(.13+tone*.08+t*.09,.30+tone*.12+t*.13,.09+t*.04);uv.push(i%2,t);}
 };
 // Copa irregular: capas de hojas con huecos, radios distintos por ángulo.
 for(let i=0;i<230;i++){
  const a=r()*6.283,h=Math.pow(r(),.7),rad=(.28+.62*Math.sin(Math.PI*Math.min(1,h*1.15)))*(.75+r()*.45);
  leaf(Math.cos(a)*rad,.14+h*.85,Math.sin(a)*rad,.10+r()*.09,(r()-.5)*.7,a+(r()-.5)*.9,r());
 }
 // Ramas bajas visibles entre las hojas.
 for(let i=0;i<10;i++){const a=i/10*6.283+r()*.4;leaf(Math.cos(a)*.16,.05,Math.sin(a)*.16,.3,.9,a,.2);}
 const nor=[];B.VertexData.ComputeNormals(pos,idx,nor);
 return {pos,idx,col,uv,nor};
}
function installVegetation57(){
 if(stage42.vegetation57)return;const st=stage42.vegetation57={bushes:0,tufts:0,trees:0,reeds:0,groups:0};
 const leafMat=pbr('Hoja de monte57','#ffffff',.94);leafMat.backFaceCulling=false;leafMat.twoSidedLighting=true;
 const variants=[bushGeometry57(5711),bushGeometry57(5723),bushGeometry57(5741)];
 const spots=[];
 for(const h of stage34.architecture){const {x31:x,z31:z}=h.metadata;
  spots.push([x-5.6,z-4.6],[x+5.7,z-4.4],[x-5.9,z+3.4],[x+6.0,z+3.8]);}
 // Montes en aceras de las avenidas principales.
 for(const c of [-185,-111,-37,37,111,185])for(let t=-196;t<200;t+=16){
  spots.push([c+10.8,t+((t*7)%5)],[c-10.8,t+8+((t*3)%5)],[t+((t*5)%5),c+10.8],[t+8+((t*11)%5),c-10.6]);}
 const cells=new Map();
 for(const [x,z] of spots){
  if(Math.abs(x)>430||z<-262||z>262)continue;
  // Etapa 65: ningún monte en calzada ni en el cruce de la otra avenida.
  if(Math.abs(x)<222&&Math.abs(z)<222&&[-185,-111,-37,37,111,185].some(c=>Math.abs(x-c)<7.4||Math.abs(z-c)<7.4))continue;
  if(blocked(x,z,.55,null,true))continue;
  const key=Math.floor(x/64)+','+Math.floor(z/64);
  if(!cells.has(key))cells.set(key,[]);
  cells.get(key).push([x,z]);
 }
 let gi=0;
 for(const list of cells.values()){
  const root=new B.TransformNode('Montes y aceras57 '+(gi++),scene);
  const byVariant=[[],[],[]];
  list.forEach(([x,z],i)=>byVariant[i%3].push([x,z,i]));
  for(let v=0;v<3;v++){
   if(!byVariant[v].length)continue;
   const g=variants[v],pos=[],idx=[],col=[],uv=[];
   for(const [x,z,i] of byVariant[v]){
    const y=groundAt(x,z),sc=.75+((i*37)%10)*.07,yaw=i*2.399,cos=Math.cos(yaw),sin=Math.sin(yaw),o=pos.length/3;
    for(let k=0;k<g.pos.length;k+=3){
     const lx=g.pos[k]*sc,lz=g.pos[k+2]*sc;
     pos.push(x+lx*cos-lz*sin,y+g.pos[k+1]*sc,z+lx*sin+lz*cos);}
    for(const id of g.idx)idx.push(id+o);
    col.push(...g.col);uv.push(...g.uv);st.bushes++;
   }
   const nor=[];B.VertexData.ComputeNormals(pos,idx,nor);
   const m=meshData('Monte57 v'+v,pos,nor,uv,idx,col,leafMat,root);
   m.isPickable=false;m.receiveShadows=true;
  }
  const cx=list.reduce((a,p)=>a+p[0],0)/list.length,cz=list.reduce((a,p)=>a+p[1],0)/list.length;
  registerDetail31(root,cx,cz,105);st.groups++;
 }
 // Árboles Sapling extra en esquinas y aceras anchas (instancias compartidas).
 if(stage38.treeSources?.length){
  let ti=0;
  for(const c of [-148,-74,0,74,148])for(let t=-180;t<190;t+=74){
   for(const [x,z] of [[c+11.4,t],[t,c-11.4]]){
    if(blocked(x,z,.7,null,true))continue;
    const root=new B.TransformNode('Árbol de acera57 '+ti,scene);
    for(const src of stage38.treeSources[ti%2].getChildMeshes()){
     const m=src.createInstance('Árbol compartido57 '+ti);m.parent=root;m.isPickable=false;m.receiveShadows=true;m.setEnabled(true);}
    root.position.set(x,groundAt(x,z),z);root.rotation.y=ti*2.399;root.scaling.setAll(.85+(ti%4)*.09);
    root.metadata={x31:x,z31:z,r31:120};district31.roots.push(root);st.trees++;ti++;
   }
  }
 }
 // Juncos y piedras de orilla del lago: macollas altas fusionadas por tramo.
 const reedMat=pbr('Junco de orilla57','#ffffff',.96);reedMat.backFaceCulling=false;reedMat.twoSidedLighting=true;
 let seed=5791;const rr=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 for(let x0=-640;x0<540;x0+=90){
  const pos=[],idx=[],col=[],uv=[];
  for(let x=x0;x<x0+90;x+=2.2){
   if(Math.abs(x+222)<7)continue; // no tapar el muelle
   const edge=x<108?-297.2:x<360?-299:-292.5,z=edge+1.2+rr()*2.4;
   for(let b=0;b<7;b++){
    const bx=x+(rr()-.5)*1.6,bz=z+(rr()-.5)*1.2,h=.7+rr()*.9,bend=(rr()-.5)*.5,o=pos.length/3;
    pos.push(bx-.035,-.25,bz, bx+.035,-.25,bz, bx+bend*.4,h*.55,bz, bx+bend,h,bz);
    idx.push(o,o+1,o+2, o+1,o+3,o+2);
    const dry=rr()>.72;for(let i=0;i<4;i++){col.push(dry?.55:.22,dry?.5:.42,dry?.28:.16);uv.push(i%2,i/3);}
    st.reeds++;
   }
  }
  if(!pos.length)continue;
  const nor=[];B.VertexData.ComputeNormals(pos,idx,nor);
  const root=new B.TransformNode('Juncos del lago57 '+x0,scene);
  const m=meshData('Junco57',pos,nor,uv,idx,col,reedMat,root);m.isPickable=false;
  registerDetail31(root,x0+45,-296,150);st.groups++;
 }
}

// Etapa 58: árboles solo en tierra a los lados, animación de subir/bajar de
// carros (puerta que abre, personaje sentado visible) y motos, piruetas
// (caballito + stoppie con riesgo de caída), calles del centro de cemento
// granulizado (etapa 59) y y refuerzo de tierra en Barrio Sandino.
function installStage58(){
 if(stage42.stage58)return;const st=stage42.stage58={anim:null,treesRemoved:0,adoquin:0,sandino58:0,doorClips:[]};
 const avenues=[-185,-111,-37,37,111,185];
 const onRoad58=(x,z,pad=9.5)=>avenues.some(c=>(Math.abs(x-c)<pad&&Math.abs(z)<215)||(Math.abs(z-c)<pad&&Math.abs(x)<215));
 st.onRoad58=onRoad58;
 const cleanTrees58=()=>{for(const nd of [...scene.transformNodes]){if(nd.isDisposed()||!/Árbol|Sapling38/.test(nd.name||''))continue;const p=nd.getAbsolutePosition();if(onRoad58(p.x,p.z,10.2)){district31.roots=district31.roots.filter(r=>r!==nd);if(stage38.trees)stage38.trees=stage38.trees.filter(r=>r!==nd);if(city.groups)city.groups=city.groups.filter(r=>r!==nd);nd.dispose();st.treesRemoved++;}}};
 setTimeout(cleanTrees58,2600);setTimeout(cleanTrees58,6500);

 // ---- Calles del centro: cemento gris claro granulizado (corrección
 // etapa 59: a Lenner el adoquín nuevo le pareció feo; vuelve la textura
 // de cemento de su captura, viva, con desgaste y baches leves). ----
 try{
  // Etapa 65: lienzo 512 con variación de escala grande (manchas, parches,
  // juntas de losa, desgaste de rodadura y grietas) y repetición menor
  // (tile ~5,4x5,6 m) para que no se lea el patrón repetido.
  // Etapa 67: dos variaciones del mismo cemento claro granulizado (otra
  // semilla = otras manchas/parches/grietas) alternadas por tramo, para que
  // la calle no repita el mismo dibujo cada 56 m. Mismo color base claro.
  const cementoTex67=(nombre,seed)=>{const tex=new B.DynamicTexture(nombre,{width:512,height:512},scene,true),c=tex.getContext();
  c.fillStyle='#a9aeb4';c.fillRect(0,0,512,512);
  let q=seed;const rr=()=>{q=(Math.imul(q,1664525)+1013904223)>>>0;return q/4294967296;};
  for(let i=0;i<70;i++){const x=rr()*512,y=rr()*512,r=40+rr()*130,v=rr();
   const g=c.createRadialGradient(x,y,0,x,y,r);
   g.addColorStop(0,v<.5?'rgba(116,122,130,.22)':'rgba(208,213,218,.22)');
   g.addColorStop(1,'rgba(169,174,180,0)');c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,7);c.fill();}
  // desgaste de rodadura: dos bandas suaves a lo largo del tile
  for(const bx of[128,384]){const g=c.createLinearGradient(bx-70,0,bx+70,0);
   g.addColorStop(0,'rgba(96,102,110,0)');g.addColorStop(.5,'rgba(96,102,110,.16)');
   g.addColorStop(1,'rgba(96,102,110,0)');c.fillStyle=g;c.fillRect(bx-70,0,140,512);}
  // parches de reparación rectangulares con borde
  for(let i=0;i<9;i++){const x=rr()*430,y=rr()*430,w=40+rr()*90,h=30+rr()*70;
   c.fillStyle=rr()<.5?'rgba(128,134,142,.34)':'rgba(190,195,201,.34)';c.fillRect(x,y,w,h);
   c.strokeStyle='rgba(84,90,98,.45)';c.lineWidth=2;c.strokeRect(x,y,w,h);}
  for(let i=0;i<22;i++){c.fillStyle=rr()<.5?'rgba(132,138,146,.26)':'rgba(188,193,199,.28)';
   c.beginPath();c.ellipse(rr()*512,rr()*512,16+rr()*55,10+rr()*30,rr()*3,0,7);c.fill();}
  // juntas de losa (una transversal y bordes) con desgaste
  c.fillStyle='rgba(78,84,92,.55)';c.fillRect(0,254,512,4);c.fillRect(0,0,512,3);
  c.fillStyle='rgba(220,224,228,.35)';c.fillRect(0,258,512,2);
  for(let i=0;i<26000;i++){c.fillStyle=rr()<.5?'rgba(88,94,102,.28)':'rgba(228,232,236,.26)';
   c.fillRect(rr()*512,rr()*512,1.4,1.4);}
  for(let i=0;i<700;i++){c.fillStyle='rgba(96,100,106,.5)';c.beginPath();
   c.arc(rr()*512,rr()*512,.8+rr()*2.2,0,7);c.fill();}
  for(let i=0;i<14;i++){const x=rr()*512,y=rr()*512;
   c.fillStyle='rgba(100,105,112,.45)';c.beginPath();c.ellipse(x,y,7+rr()*14,4+rr()*8,rr()*3,0,7);c.fill();
   c.fillStyle='rgba(212,216,220,.32)';c.beginPath();c.ellipse(x-3,y-3,4+rr()*8,3+rr()*5,rr()*3,0,7);c.fill();}
  c.strokeStyle='rgba(88,93,100,.6)';c.lineWidth=1.4;
  for(let i=0;i<22;i++){let x=rr()*512,y=rr()*512;c.beginPath();c.moveTo(x,y);
   for(let k=0;k<7;k++){x+=(rr()-.5)*60;y+=(rr()-.5)*60;c.lineTo(x,y);}c.stroke();}
  tex.update(true);tex.wrapU=tex.wrapV=B.Texture.WRAP_ADDRESSMODE;tex.anisotropicFilteringLevel=8;return tex;};
  const paver=pbr('Cemento del centro59','#ffffff',.96);paver.albedoTexture=cementoTex67('Cemento centro59',6517);paver.zOffset=-2;
  const paver67=pbr('Cemento del centro67','#ffffff',.96);paver67.albedoTexture=cementoTex67('Cemento centro67',90210);paver67.zOffset=-2;
  const yellow=pbr('Amarillo vial58','#e8b81c',.85),dark=pbr('Reductor oscuro58','#2c2c2c',.9);
  yellow.zOffset=-3;dark.zOffset=-3;
  for(const axis of ['x','z'])for(const c0 of [-37,37])for(let t0=-196;t0<196;t0+=56){
   // Etapa 67: hash estable del tramo -> escala, desplazamiento y espejo UV
   // propios; ningún tramo comparte exactamente el mismo encuadre.
   let h67=(Math.imul(t0+196,2654435761)^(c0*97)^(axis==='x'?0x9e37:0x51f7))>>>0;
   const rnd67=()=>{h67=(Math.imul(h67,1664525)+1013904223)>>>0;return h67/4294967296;};
   const su67=(1.7+rnd67()*.6)*(rnd67()<.5?-1:1),sv67=(8.6+rnd67()*2.8)*(rnd67()<.5?-1:1);
   const ou67=rnd67()*4,ov67=rnd67()*10,mat67=((t0/56)+(c0>0?1:0)+(axis==='x'?1:0))%2?paver67:paver;
   const root=makeDetailGroup('Cemento centro59 '+axis+c0+'/'+t0,({box,add})=>{
    const plane=B.MeshBuilder.CreatePlane('Calle de cemento59',{width:10.7,height:56},scene);
    plane.rotation.x=Math.PI/2;if(axis==='x')plane.rotation.z=Math.PI/2;
    const uv=plane.getVerticesData(B.VertexBuffer.UVKind);
    for(let i=0;i<uv.length;i+=2){uv[i]=uv[i]*su67+ou67;uv[i+1]=uv[i+1]*sv67+ov67;} // etapa 67: tile grande con variación por tramo
    plane.setVerticesData(B.VertexBuffer.UVKind,uv);
    plane.position.set(axis==='x'?t0+28:c0,.052,axis==='x'?c0:t0+28);
    add(plane,mat67);
    for(const sd of[-1,1]){ // bordillos amarillos
     if(axis==='x')box('Bordillo amarillo58',t0+28,.09,c0+sd*5.45,56,.14,.34,yellow);
     else box('Bordillo amarillo58',c0+sd*5.45,.09,t0+28,.34,.14,56,yellow);
    }
    for(let t=t0+4;t<t0+54;t+=7){ // línea central amarilla discontinua
     if(avenues.some(a=>Math.abs(t-a)<8))continue;
     if(axis==='x')box('Línea amarilla58',t,.065,c0,3.4,.02,.24,yellow);
     else box('Línea amarilla58',c0,.065,t,.24,.02,3.4,yellow);
    }
    // reductor de velocidad amarillo/negro cerca de cada cruce
    for(const a of avenues){const t=a+13;if(t<t0+3||t>t0+53)continue;
     for(let k=0;k<8;k++){const o=-4.7+k*1.35,m=k%2?dark:yellow;
      if(axis==='x')box('Reductor58',t,.10,c0+o,.85,.13,1.3,m);
      else box('Reductor58',c0+o,.10,t,1.3,.13,.85,m);}}
   });
   registerDetail31(root,axis==='x'?t0+28:c0,axis==='x'?c0:t0+28,95);st.adoquin++;
  }
 }catch(e){st.adoquinErr=String(e&&e.stack||e);}

 // ---- Barrio Sandino: huellas marcadas y cercas de zinc junto a la tierra ----
 try{
  const track=pbr('Huella de llanta58','#4a3420',1);track.alpha=.42;track.zOffset=-3;
  const zinc=pbr('Cerca de zinc58','#b9beb9',.6,.45),zincR=pbr('Cerca de zinc oxidado58','#a9765a',.75,.3),post=pbr('Poste de cerca58','#5a4230',.95);
  const root=makeDetailGroup('Sandino tierra y zinc58',({box})=>{
   for(const [z0,x0,x1] of [[37,-404,-260],[64,-404,-278],[81,-404,-278],[102,-404,-278]])
    for(const sd of[-1.7,1.7])for(let x=x0;x<x1;x+=7)
     box('Huella58',x+3.5,groundAt(x+3.5,z0+sd)+.085,z0+sd+Math.sin(x*.08)*.5,7,.015,.58,track).rotation.y=Math.sin(x*.08)*.06;
   let k=0;
   for(let x=-400;x<-282;x+=6.2){k++;if(k%5===0)continue; // huecos de entrada
    const z=48.5+Math.sin(x*.05)*.8,y=groundAt(x,z);
    box('Cerca de zinc58',x,y+.75,z,6.0,1.5,.06,k%3?zinc:zincR);
    box('Poste de cerca58',x-3,y+.85,z,.12,1.7,.12,post);
   }
  });
  registerDetail31(root,-340,64,120);st.sandino58=1;
 }catch(e){st.sandinoErr=String(e&&e.stack||e);}

 // ---- Animación subir/bajar + piruetas ----
 const origChange58=changeDrive;
 const ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
 const doorSetup58=v=>{
  const names=v.v4?[...v.v4.groups.keys()]:[];
  const clips=names.filter(n=>/^Mover_/i.test(n)&&/puerta|door/i.test(n));
  st.doorClips=clips;
  const nodes=[];
  if(!clips.length)for(const nd of v.root.getDescendants(false))
   if(/puerta|door/i.test(nd.name||'')&&nd.getChildMeshes?.().length)nodes.push([nd,nd.rotation.y]);
  return {clips,nodes};
 };
 const setDoor58=(anim,phase)=>{
  const sideName=anim.side<0?/izq|left|_L\b/i:/der|right|_R\b/i;
  const clip=anim.door.clips.find(n=>sideName.test(n))||anim.door.clips[0];
  if(clip&&originalV4.seekClip)originalV4.seekClip(anim.v,clip,phase);
  for(const [nd,y0] of anim.door.nodes)nd.rotation.y=y0+anim.side*phase*.95;
  anim.doorPhase=phase;
 };
 const startAnim58=(v,entering)=>{
  const h=v.heading,fx=-Math.sin(h),fz=-Math.cos(h),rx=Math.cos(h),rz=-Math.sin(h);
  const px=player.root.position.x,pz=player.root.position.z;
  const side=((px-v.root.position.x)*rx+(pz-v.root.position.z)*rz)>=0?1:-1;
  const bike=!!(v.bike||v.caponera);
  const doorOff=bike?.85:v.width/2+.8;
  const doorPt=V(v.root.position.x+rx*side*doorOff+fx*(bike?-.15:-.25),
                 v.root.position.y, v.root.position.z+rz*side*doorOff+fz*(bike?-.15:-.25));
  const seatPt=V(v.root.position.x+rx*side*(bike?0:.36)+fx*(bike?-.1:.3),
                 v.root.position.y+(bike?.85:.5), v.root.position.z+rz*side*(bike?0:.36)+fz*(bike?-.1:.3));
  v.traffic=false;v.trafficSpeed=0;v.playerHeld=true;if(v.trafficRider26)v.trafficRider26.root.setEnabled(false); // un solo conductor: fuera el NPC al montar
  st.anim={v,entering,bike,side,t:0,dur:bike?1.15:1.7,door:doorSetup58(v),doorPhase:0,
           from:player.root.position.clone(),doorPt,seatPt,exitPt:doorPt.clone()};
  if(!entering){player.root.parent=null;player.root.position.copyFrom(seatPt);player.root.setEnabled(true);resetPose(player);}
  clearInput();toast(entering?(bike?'Subiendo a la moto…':'Abriendo la puerta…'):'Bajando…');
 };
 const finishAnim58=anim=>{
  const v=anim.v;setDoor58(anim,0);st.anim=null;
  if(anim.entering){
   nearest=v;origChange58();
   if(driving&&!anim.bike){ // sentado visible dentro del carro/camioneta
    humanRide(player,v);player.root.position.x=anim.side*.36;player.root.setEnabled(true);
   }
  }else{
   origChange58();
   if(!driving){player.root.position.copyFrom(anim.exitPt);player.root.rotation.y=v.heading;}
  }
  controlsUI();
 };
 changeDrive=function(force=false){
  if(st.anim)return;
  if(force||!ready||!playing)return origChange58(force);
  if(driving){
   if(Math.abs(state.speed)>2){toast('Frená antes de bajar del vehículo.');return;}
   startAnim58(current,false);return;
  }
  if(!nearest){toast('Acercate a un vehículo para subir.');return;}
  startAnim58(nearest,true);
 };
 let last58=performance.now(),fall58=0;
 scene.onBeforeRenderObservable.add(()=>{
  const now=performance.now(),dt=Math.min(.25,(now-last58)/1000);last58=now;
  const anim=st.anim;
  if(anim){
   anim.t+=dt;const u=Math.min(1,anim.t/anim.dur),v=anim.v;
   {const h=v.heading,fx=-Math.sin(h),fz=-Math.cos(h),rx=Math.cos(h),rz=-Math.sin(h),doorOff=anim.bike?.85:v.width/2+.8;
    anim.doorPt.set(v.root.position.x+rx*anim.side*doorOff+fx*(anim.bike?-.15:-.25),v.root.position.y,v.root.position.z+rz*anim.side*doorOff+fz*(anim.bike?-.15:-.25));
    anim.seatPt.set(v.root.position.x+rx*anim.side*(anim.bike?0:.36)+fx*(anim.bike?-.1:.3),v.root.position.y+(anim.bike?.85:.5),v.root.position.z+rz*anim.side*(anim.bike?0:.36)+fz*(anim.bike?-.1:.3));
    anim.exitPt.copyFrom(anim.doorPt);}
   clearInput();player.moveX=player.moveZ=0;if(anim.entering)state.speed=0;
   const lerp=(a,b,t)=>V(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t+Math.sin(t*Math.PI)*(anim.bike?.55:.18),a.z+(b.z-a.z)*t);
   if(anim.entering){
    if(u<.35){player.root.position.copyFrom(lerp(anim.from,anim.doorPt,ease(u/.35)));setDoor58(anim,anim.bike?0:ease(u/.35));}
    else if(u<.82){player.root.position.copyFrom(lerp(anim.doorPt,anim.seatPt,ease((u-.35)/.47)));setDoor58(anim,anim.bike?0:1);}
    else{player.root.position.copyFrom(anim.seatPt);setDoor58(anim,anim.bike?0:1-ease((u-.82)/.18));}
   }else{
    if(u<.3){player.root.position.copyFrom(anim.seatPt);setDoor58(anim,anim.bike?0:ease(u/.3));}
    else if(u<.8){player.root.position.copyFrom(lerp(anim.seatPt,anim.exitPt,ease((u-.3)/.5)));setDoor58(anim,anim.bike?0:1);}
    else{player.root.position.copyFrom(anim.exitPt);setDoor58(anim,anim.bike?0:1-ease((u-.8)/.2));}
   }
   player.root.rotation.y=v.heading+(anim.side>0?-Math.PI/2:Math.PI/2)*(u<.35&&anim.entering?1:0);
   if(u>=1)finishAnim58(anim);
   return;
  }
  // Piruetas: stoppie compensa altura; caballito pasado + giro = caída.
  if(driving&&current?.bike&&!current.bicycle){
   if((state.wheelie||0)<0)current.root.position.y+=current.wheelbase*.5*Math.sin(-state.wheelie);
   if(state.wheelie>.38&&Math.abs(state.steer||0)>.32){fall58+=dt;
    if(fall58>.8){fall58=0;state.wheelie=0;state.speed*=.22;toast('¡Te caíste haciendo caballito!');try{hurtPlayer(6);}catch(e){}}
   }else fall58=Math.max(0,fall58-dt*2);
  }
 });
 st.hint58='Q o botón Caballito: caballito · Caballito + Frenar: stoppie';
}
