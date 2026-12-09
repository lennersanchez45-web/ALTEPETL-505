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
     addWorldBox(x,z,w,d);
     data.buildings.push({x,y:z,w,d,h,type:'Vivienda barrio54'});n++;
    }
   });
   registerDetail31(root,cx,cz,70);sandinoDetails.push(root);
  }
 }

 // ===== Calles de tierra con vueltas, baches, charcos y barriada de casitas =====
 {let sd2=5454;const r2=()=>{sd2=(Math.imul(sd2,1664525)+1013904223)>>>0;return sd2/4294967296;};
  const mudTex=(()=>{const W=256,H=512,t=new B.DynamicTexture('Tierra de calle54',{width:W,height:H},scene,true),c=t.getContext();c.clearRect(0,0,W,H);
   c.save();c.beginPath();const eL=y=>14+9*Math.sin(y*.045)+5*Math.sin(y*.13+1.3)+3*Math.sin(y*.31),eR=y=>W-14-9*Math.sin(y*.05+2)-5*Math.sin(y*.11)-3*Math.sin(y*.29+.5);
   c.moveTo(eL(0),0);for(let y=0;y<=H;y+=4)c.lineTo(eL(y),y);for(let y=H;y>=0;y-=4)c.lineTo(eR(y),y);c.closePath();c.clip();
   const g=c.createLinearGradient(0,0,W,0);g.addColorStop(0,'#4e3b2a');g.addColorStop(.16,'#7d6246');g.addColorStop(.5,'#a28258');g.addColorStop(.84,'#7d6246');g.addColorStop(1,'#4e3b2a');c.fillStyle=g;c.fillRect(0,0,W,H);
   for(let i=0;i<9000;i++){const v=r2()>.5?255:0;c.fillStyle='rgba('+v+','+v+','+v+','+(.03+r2()*.09)+')';c.fillRect(r2()*W,r2()*H,1+r2()*2.6,1+r2()*2.6);}
   for(const ux of [.3,.7]){c.fillStyle='rgba(30,20,12,.42)';c.fillRect(ux*W-17,0,34,H);c.fillStyle='rgba(30,20,12,.3)';c.fillRect(ux*W-9,0,18,H);}
   for(let i=0;i<46;i++){const x=(r2()<.5?.3:.7)*W+(r2()-.5)*18,y=r2()*H,rx=5+r2()*12,ry=10+r2()*26,q=c.createRadialGradient(x,y,1,x,y,Math.max(rx,ry));q.addColorStop(0,'rgba(86,100,106,.8)');q.addColorStop(.7,'rgba(70,82,88,.6)');q.addColorStop(1,'rgba(70,82,88,0)');c.fillStyle=q;c.save();c.translate(x,y);c.scale(rx/Math.max(rx,ry),ry/Math.max(rx,ry));c.translate(-x,-y);c.beginPath();c.arc(x,y,Math.max(rx,ry),0,6.3);c.fill();c.restore();}
   for(let i=0;i<70;i++){c.fillStyle='rgba('+(150+r2()*70)+','+(130+r2()*50)+','+(100+r2()*40)+',.75)';const x=30+r2()*(W-60),y=r2()*H,rr=1+r2()*3;c.beginPath();c.ellipse(x,y,rr*1.3,rr,r2()*3,0,6.3);c.fill();}
   for(let i=0;i<14;i++){c.strokeStyle='rgba(20,14,8,.35)';c.lineWidth=1.5;c.beginPath();let x=30+r2()*(W-60),y=r2()*H;c.moveTo(x,y);for(let q=0;q<6;q++){x+=(r2()-.5)*24;y+=6+r2()*14;c.lineTo(x,y);}c.stroke();}
   c.restore();t.hasAlpha=true;t.update(true);t.wrapU=t.wrapV=B.Texture.WRAP_ADDRESSMODE;t.anisotropicFilteringLevel=8;return t;})();
  const dirtM=pbr('Calle de tierra54','#ffffff',.93);dirtM.albedoTexture=mudTex;dirtM.albedoColor=new B.Color3(1,1,1);dirtM.useAlphaFromAlbedoTexture=true;dirtM.transparencyMode=B.Material.MATERIAL_ALPHATEST;dirtM.alphaCutOff=.5;dirtM.backFaceCulling=false;dirtM.zOffset=-2;
  const puddleM=pbr('Charco54','#4f6166',.04,.25);puddleM.alpha=.78;puddleM.transparencyMode=B.Material.MATERIAL_ALPHABLEND;puddleM.backFaceCulling=false;puddleM.zOffset=-3;
  const holeM=pbr('Bache54','#251a12',1),rimM=pbr('Borde de bache54','#6f5638',.98),moundM=pbr('Montículo54','#7b5d3e',.98),
   stoneM=pbr('Piedra54','#8d877c',.95),trashCols=['#c9c9c9','#2f6fb0','#b3262b','#d9a21b','#2f2f2f','#e8e0c8'].map((c,i)=>pbr('Basura54 '+i,c,.7)),
   woodM=pbr('Madera de poste54','#5a3d28',.9),rustM=pbr('Zinc oxidado54','#9a5a3a',.7,.35),zincM=pbr('Zinc viejo54','#aeb4b6',.55,.5),
   plankCols=['#b8794a','#8e8b6a','#9a6b4f','#7c9a8a','#c9b88a','#a64b3f','#5e7f9c'].map((c,i)=>pbr('Tabla de casita54 '+i,c,.92)),
   tankM=pbr('Tanque azul54','#2f6fb0',.5),tireM=pbr('Llanta de techo54','#1b1b1c',.9),clothCols=['#d9d9d9','#c8473a','#3b7bbf','#e0b83c','#59a05a'].map((c,i)=>pbr('Ropa54 '+i,c,.9)),darkG=pbr('Vano54','#1f2a30',.4);
  // Calles: centro de cada una (vueltas y curvas); se suavizan con Catmull-Rom
  const streets=[
   {w:5.2,pts:[[-406,44],[-388,41],[-368,46],[-346,40],[-322,45],[-300,41],[-276,44]]},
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
  }
 stage42.sandino54.houses=n;
}
