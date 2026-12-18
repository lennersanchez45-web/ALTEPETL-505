// Etapa 60: señalización vial en toda la ciudad, identidad de Managua,
// texturas de cemento/tierra con relieve, trucos de moto visibles y
// animación de subir/bajar suavizada. Ver docs/IDENTIDAD_MANAGUA.md.
function installIdentidad60(){
 if(stage42.identidad60)return;
 const st=stage42.identidad60={alto:0,ceda:0,siga:0,curva:0,bache:0,escuela:0,parada:0,direccion:0,arbolesColor:0,fritanga:0,err:null};
 const avenues=[-185,-111,-37,37,111,185];
 const signalized=new Set(['-111,37','-37,37','37,37','111,37','37,-111','37,-37','37,111']);
 // ---- Atlas único de señales (una sola textura nueva) ----
 st.phase='trucos';
 // ---- Trucos de moto VISIBLES: botones grandes siempre al montar ----
 try{
  const bar=document.createElement('div');bar.id='trucos60';
  bar.innerHTML='<button type="button" id="caballito60">🏍 Caballito</button>'+
   '<button type="button" id="stoppie60">Stoppie</button>';
  bar.style.cssText='position:absolute;right:calc(env(safe-area-inset-right,0px) + 150px);'+
   'bottom:calc(env(safe-area-inset-bottom,0px) + 175px);z-index:60;display:none;gap:8px;pointer-events:none';
  // Etapa 62: en vertical la barra iba pegada a la derecha y quedaba fuera/
  // tapada; centrada sobre los pedales siempre se ve completa.
  const tstyle=document.createElement('style');tstyle.id='trucos62-style';
  tstyle.textContent='@media(orientation:portrait){#trucos60{left:50%!important;right:auto!important;'+
   'transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom,0px) + 212px)!important;'+
   'max-width:96vw}#trucos60 button{padding:13px 15px!important;font-size:14px!important}}'+
   '@media(orientation:landscape) and (max-height:540px){#trucos60{bottom:calc(env(safe-area-inset-bottom,0px) + 150px)!important}}';
  document.head.append(tstyle);
  for(const b of bar.children)b.style.cssText='pointer-events:auto;touch-action:none;'+
   'padding:14px 16px;border-radius:999px;border:2px solid #f0c987;background:#10202ce6;'+
   'color:#fff3d8;font:700 15px system-ui,Arial,sans-serif;box-shadow:0 3px 10px #0007';
  $('hud').append(bar);
  // Etapa 65: las píldoras escriben en buttons.trick65, que sync() de
  // controls32 respeta. Antes escribían buttons.stunt directo y sync() lo
  // anulaba en el siguiente frame: por eso los trucos nunca funcionaban.
  buttons.trick65=buttons.trick65||{};
  const hold=(el,on,off)=>{let id=null;
   el.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();id=e.pointerId;
    try{el.setPointerCapture(id);}catch(_){}el.style.background='#7a5a2ae6';on();});
   const end=e=>{if(id===null||(e.pointerId!==undefined&&e.pointerId!==id))return;id=null;el.style.background='#10202ce6';off();};
   el.addEventListener('pointerup',end);el.addEventListener('pointercancel',end);
   el.addEventListener('lostpointercapture',end);
   el.addEventListener('contextmenu',e=>e.preventDefault());};
  hold(bar.children[0],()=>{buttons.trick65.stunt=1;buttons.trick65.gas=1;buttons.trick65.brake=0;},
   ()=>{buttons.trick65.stunt=0;buttons.trick65.gas=0;}); // caballito acelera solo: un dedo basta
  hold(bar.children[1],()=>{buttons.trick65.stunt=1;buttons.trick65.brake=1;buttons.trick65.gas=0;},
   ()=>{buttons.trick65.stunt=0;buttons.trick65.brake=0;});
  st.trucosBar=bar;
  // Visibilidad propia: no depende de que el resto de la etapa termine.
  scene.onBeforeRenderObservable.add(()=>{
   const show=!!(driving&&current&&(current.bike||current.caponera)&&!current.bicycle);
   bar.style.display=show?'flex':'none';
   const old=document.getElementById('stunt');if(old)old.hidden=show;
  });
 }catch(e){st.trucosErr=String(e&&e.stack||e);}
 st.phase='deferido';
 setTimeout(()=>{
 st.phase='atlas';
 const atlas=new B.DynamicTexture('Atlas señales60',{width:1024,height:512},scene,false);
 st.phase='atlas-creado';
 const c=atlas.getContext();
 const cell=(i,draw)=>{c.save();c.translate((i%4)*256,Math.floor(i/4)*256);draw();c.restore();};
 const oct=(x,y,r)=>{c.beginPath();for(let k=0;k<8;k++){const a=Math.PI/8+k*Math.PI/4;const px=x+Math.cos(a)*r,py=y+Math.sin(a)*r;k?c.lineTo(px,py):c.moveTo(px,py);}c.closePath();};
 cell(0,()=>{c.fillStyle='#c0272d';oct(128,128,118);c.fill();c.strokeStyle='#fff';c.lineWidth=10;oct(128,128,104);c.stroke();
  c.fillStyle='#fff';c.font='bold 64px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText('ALTO',128,132);});
 cell(1,()=>{c.fillStyle='#fff';c.beginPath();c.moveTo(128,238);c.lineTo(238,42);c.lineTo(18,42);c.closePath();c.fill();
  c.strokeStyle='#c0272d';c.lineWidth=26;c.stroke();c.fillStyle='#c0272d';c.font='bold 34px Arial';c.textAlign='center';
  c.fillText('CEDA EL',128,96);c.fillText('PASO',128,136);});
 cell(2,()=>{c.fillStyle='#1e7a3c';c.fillRect(18,58,220,140);c.strokeStyle='#fff';c.lineWidth=8;c.strokeRect(26,66,204,124);
  c.fillStyle='#fff';c.font='bold 62px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText('SIGA',128,132);});
 const diamond=(draw)=>{c.fillStyle='#f7c117';c.beginPath();c.moveTo(128,14);c.lineTo(242,128);c.lineTo(128,242);c.lineTo(14,128);c.closePath();c.fill();
  c.strokeStyle='#222';c.lineWidth=7;c.stroke();draw();};
 cell(3,()=>diamond(()=>{c.strokeStyle='#222';c.lineWidth=17;c.lineCap='round';c.beginPath();
  c.moveTo(88,196);c.bezierCurveTo(88,140,168,116,168,62);c.stroke();
  c.fillStyle='#222';c.beginPath();c.moveTo(168,38);c.lineTo(188,76);c.lineTo(148,76);c.closePath();c.fill();}));
 cell(4,()=>diamond(()=>{c.fillStyle='#222';c.beginPath();c.ellipse(128,168,62,22,0,0,7);c.fill();
  c.fillStyle='#f7c117';c.beginPath();c.ellipse(128,160,44,13,0,0,7);c.fill();
  c.strokeStyle='#222';c.lineWidth=9;for(const dx of[-38,0,38]){c.beginPath();c.moveTo(128+dx,132);c.lineTo(128+dx-8,104);c.stroke();}}));
 cell(5,()=>diamond(()=>{c.fillStyle='#222';c.font='bold 30px Arial';c.textAlign='center';
  c.fillText('ESCUELA',128,118);c.beginPath();c.arc(108,158,13,0,7);c.arc(152,158,13,0,7);c.fill();
  c.fillRect(98,172,20,42);c.fillRect(142,172,20,42);}));
 cell(6,()=>{c.fillStyle='#fff';c.beginPath();c.arc(128,128,112,0,7);c.fill();
  c.strokeStyle='#c0272d';c.lineWidth=30;c.beginPath();c.arc(128,128,97,0,7);c.stroke();
  c.fillStyle='#222';c.font='bold 84px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText('30',128,116);
  c.font='bold 30px Arial';c.fillText('km/h',128,178);});
 cell(7,()=>{c.fillStyle='#14509e';c.fillRect(8,38,240,180);c.strokeStyle='#fff';c.lineWidth=7;c.strokeRect(16,46,224,164);
  c.fillStyle='#fff';c.font='bold 44px Arial';c.textAlign='center';c.fillText('PARADA',128,104);
  c.font='bold 30px Arial';c.fillText('RUTA 110',128,160);});
 st.phase='atlas-dibujado';
 atlas.update(false);
 st.phase='atlas-subido';
 const signMat=new B.StandardMaterial('Señales60',scene);
 signMat.diffuseTexture=atlas;signMat.backFaceCulling=true;signMat.specularColor=new B.Color3(.05,.05,.05);
 st.phase='signmat';
 const pole=pbr('Poste señal60','#8a8f94',.55,.5);
 st.phase='pole';
 const signPlane=(add,idx,x,y,z,ry,size=1.15)=>{
  const m=B.MeshBuilder.CreatePlane('Señal60 '+idx,{width:size,height:size},scene);
  const uv=m.getVerticesData(B.VertexBuffer.UVKind),u0=(idx%4)/4,v0=1-Math.floor(idx/4)/2;
  for(let i=0;i<uv.length;i+=2){uv[i]=u0+(1-uv[i])/4;uv[i+1]=v0-.5+uv[i+1]/2;} // sistema diestro: sin espejo
  m.setVerticesData(B.VertexBuffer.UVKind,uv);
  m.position.set(x,y,z);m.rotation.y=ry;add(m,signMat);
  const back=m.clone('Señal60 dorso');back.position.set(x-Math.sin(ry)*.03,y,z-Math.cos(ry)*.03);
  back.rotation.y=ry+Math.PI;add(back,signMat);return m;};
 const post=(box,x,z,h=2.6)=>box('Poste60',x,groundAt(x,z)+h/2,z,.09,h,.09,pole);
 // ---- Señales en cruces de la retícula (fuera de calzada, mirando al conductor) ----
 st.phase='centro';
 const rootCentro=makeDetailGroup('Señalización centro60',({box,add})=>{
  for(const ax of avenues)for(const az of avenues){
   if(Math.abs(ax)>190||Math.abs(az)>190)continue;
   const key=ax+','+az;
   if(signalized.has(key)){ // cruce con semáforo: SIGA de frente en dos esquinas
    signPlane(add,2,ax+6.6,2.7,az-6.6,Math.PI);post(box,ax+6.6,az-6.6);st.siga++;
    signPlane(add,2,ax-6.6,2.7,az+6.6,0);post(box,ax-6.6,az+6.6);st.siga++;
   }else{ // cruce secundario: ALTO en eje menor, CEDA en el otro
    signPlane(add,0,ax+6.6,2.7,az-6.6,Math.PI);post(box,ax+6.6,az-6.6);st.alto++;
    signPlane(add,0,ax-6.6,2.7,az+6.6,0);post(box,ax-6.6,az+6.6);st.alto++;
    signPlane(add,1,ax-6.6,2.7,az-6.6,Math.PI/2);post(box,ax-6.6,az-6.6);st.ceda++;
    signPlane(add,1,ax+6.6,2.7,az+6.6,-Math.PI/2);post(box,ax+6.6,az+6.6);st.ceda++;
   }
  }
  // rotonda: CEDA en las entradas
  for(const [x,z,ry] of [[-386,30.4,0],[-400,43.6,Math.PI],[-386.4,43.6,-Math.PI/2],[-399.6,30.4,Math.PI/2]]){
   signPlane(add,1,x,2.7,z,ry);post(box,x,z);st.ceda++;}
  // escuela + 30 en una manzana del centro
  signPlane(add,5,43.6,2.7,-58,Math.PI);post(box,43.6,-58);st.escuela++;
  signPlane(add,6,43.6,2.7,-86,Math.PI);post(box,43.6,-86);
  signPlane(add,3,-104.4,2.7,96,0);post(box,-104.4,96);st.curva++;
  signPlane(add,4,118,2.7,43.6,-Math.PI/2);post(box,118,43.6);st.bache++;
 });
 registerDetail31(rootCentro,0,0,320);
 // ---- Sandino y Camino del Puerto: curva y bache en tierra ----
 st.phase='tierra';
 const rootTierra=makeDetailGroup('Señalización tierra60',({box,add})=>{
  const spots=[[4,-392,30.4,0],[3,-318,30.4,0],[4,-272,57.4,0],[3,-240,30.4,Math.PI],
   [4,-196,43.6,-Math.PI/2],[3,-150,30.4,0],[4,-352,94.4,0],[3,-300,108,Math.PI]];
  for(const [idx,x,z,ry] of spots){signPlane(add,idx,x,2.55,z,ry);post(box,x,z,2.45);
   if(idx===3)st.curva++;else st.bache++;}
 });
 registerDetail31(rootTierra,-300,60,260);
 // ---- Paradas de bus, rótulos de referencia y fritanga (identidad) ----
 const wood=pbr('Madera identidad60','#7a5230',.9),zinc=pbr('Zinc identidad60','#c9cdca',.6,.4),
  bench=pbr('Banca identidad60','#2e6b8a',.8),grill=pbr('Comal60','#333333',.7,.4),
  tarp=pbr('Toldo fritanga60','#c0392b',.9),plastic=pbr('Silla plástica60','#e8e8e8',.6);
 st.phase='identidad';
 const rootId=makeDetailGroup('Identidad Managua60',({box,cylinder,add})=>{
  const paradas=[[-30.4,20,Math.PI],[43.6,-20,Math.PI],[-117.6,80,0],[117.6,-80,Math.PI],[-330,30.4,0]];
  for(const [x,z,ry] of paradas){
   const y=groundAt(x,z),fx=Math.sin(ry),fz=Math.cos(ry);
   signPlane(add,7,x,y+2.6,z,ry,1.3);post(box,x,z,2.5);st.parada++;
   box('Techo parada60',x-fx*1.1,y+2.45,z-fz*1.1,3.4,.08,1.7,zinc).rotation.y=ry;
   for(const s of[-1,1])box('Poste parada60',x-fx*1.1+Math.cos(ry)*s*1.5,y+1.2,z-fz*1.1-Math.sin(ry)*s*1.5,.09,2.4,.09,pole);
   box('Banca parada60',x-fx*1.15,y+.55,z-fz*1.15,2.8,.09,.45,bench).rotation.y=ry;
  }
  // rótulos de referencia al estilo managua (direcciones por referencia)
  const refs=[['DEL LAGO 2C AL SUR',-30.4,52,Math.PI],['DE LA ROTONDA 1C ABAJO',-380,52,0],
   ['MALECÓN · XOLOTLÁN',-104,30.4,Math.PI],['MERCADO',104,43.6,-Math.PI/2],
   ['TISCAPA',43.6,118,Math.PI],['FRITANGA',-344,52,0]];
  for(const [txt,x,z,ry] of refs){
   const m=citySign(txt,null,V(x,groundAt(x,z)+2.5,z),3.4);m.rotation.y=ry;
   if(m.getChildren()[0])m.getChildren()[0].rotation.y=Math.PI;
   post(box,x,z,2.4);st.direccion++;
  }
  // puesto de fritanga callejero junto a la plaza de Sandino
  const fx0=-344,fz0=54.5,fy=groundAt(fx0,fz0); // etapa 65: mesas fuera de la calle de tierra (z=64)
  box('Mostrador fritanga60',fx0,fy+.55,fz0,3.2,1.1,.8,wood);
  box('Comal60',fx0-1,fy+1.18,fz0,.9,.12,.7,grill);
  cylinder('Olla60',fx0+.8,fy+1.25,fz0,.32,.35,grill);
  const roof=box('Toldo fritanga60',fx0,fy+2.6,fz0,4.2,.07,2.6,tarp);roof.rotation.x=.1;
  for(const [dx,dz] of [[-1.9,-1.1],[1.9,-1.1],[-1.9,1.1],[1.9,1.1]])
   box('Poste fritanga60',fx0+dx,fy+1.3,fz0+dz,.08,2.6,.08,wood);
  for(let i=0;i<4;i++){box('Mesa60',fx0-2.4+i*1.6,fy+.72,fz0+2.6,.9,.06,.9,plastic);
   box('Pata mesa60',fx0-2.4+i*1.6,fy+.36,fz0+2.6,.08,.72,.08,plastic);
   box('Silla60',fx0-2.4+i*1.6,fy+.45,fz0+3.35,.45,.06,.45,plastic);}
  st.fritanga++;
 });
 registerDetail31(rootId,-120,40,340);
 // ---- Árboles de colores genéricos en avenidas y rotonda (diseño propio) ----
 const trunkM=pbr('Tronco color60','#5a5a5a',.6,.5);
 const branchCols=['#e84393','#f39c12','#16a085','#8e44ad','#e74c3c','#27ae60'].map((col,i)=>{
  const m=pbr('Rama color60 '+i,col,.7);m.emissiveColor=B.Color3.FromHexString(col).scale(.25);return m;});
 st.phase='color';
 const rootColor=makeDetailGroup('Árboles de colores60',({box,cylinder,tube})=>{
  let seed=6060;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
  const spots=[];
  for(const a of avenues)for(let t=-168;t<=168;t+=56){spots.push([a+8.6,t+14]);spots.push([t-14,a-8.6]);}
  spots.push([-393,26],[-404,37],[-382,37],[-393,48]);
  for(const [x,z] of spots){
   if(Math.abs(x)<215&&avenues.some(a=>Math.abs(x-a)<7.6||Math.abs(z-a)<7.6))continue;
   const y=groundAt(x,z),h=6.5+rnd()*2.5;
   cylinder('Tronco color60',x,y+h/2,z,.14,h,trunkM);
   for(let b=0;b<7;b++){
    const ang=b/7*Math.PI*2+rnd(),r=1.6+rnd()*1.3,top=h*(.75+rnd()*.35);
    tube('Rama color60',[V(x,y+h*.45,z),V(x+Math.cos(ang)*r*.6,y+top*.85,z+Math.sin(ang)*r*.6),
     V(x+Math.cos(ang)*r,y+top,z+Math.sin(ang)*r)],.07,branchCols[b%6]);
   }
   st.arbolesColor++;
  }
 });
 registerDetail31(rootColor,0,0,330);
 // ---- Relieve procedural para cemento y tierra (sin recursos nuevos) ----
 try{
  const ntex=new B.DynamicTexture('Relieve cemento60',{width:128,height:128},scene,true);
  const nc=ntex.getContext(),img=nc.createImageData(128,128);
  let q=6061;const rr=()=>{q=(Math.imul(q,1664525)+1013904223)>>>0;return q/4294967296;};
  const H=new Float32Array(128*128);
  for(let i=0;i<H.length;i++)H[i]=rr()*.6;
  for(let y=0;y<128;y++)for(let x=0;x<128;x++){
   if(x<2||y<2)H[y*128+x]=-1.2; // junta de losa en el borde del tile
   const dx=H[y*128+(x+1)%128]-H[y*128+(x+127)%128],dy=H[((y+1)%128)*128+x]-H[((y+127)%128)*128+x];
   let nx=-dx*.9,ny=-dy*.9,nz=1;const l=Math.hypot(nx,ny,nz),i=(y*128+x)*4;
   img.data[i]=(nx/l*.5+.5)*255;img.data[i+1]=(ny/l*.5+.5)*255;img.data[i+2]=(nz/l*.5+.5)*255;img.data[i+3]=255;}
  nc.putImageData(img,0,0);ntex.update(false);
  ntex.wrapU=ntex.wrapV=B.Texture.WRAP_ADDRESSMODE;ntex.uScale=2;ntex.vScale=10; // etapa 65: mismo tile grande que el color
  const cement=scene.getMaterialByName('Cemento del centro59');
  if(cement){cement.bumpTexture=ntex;cement.bumpTexture.level=.5;st.cementoRelieve=true;}
 }catch(e){st.relieveErr=String(e&&e.stack||e);}

 st.phase='identidad-lista';},600);
 st.phase='listo';
 // ---- Animación subir/bajar suavizada + visibilidad de trucos ----
 let last60=performance.now(),prevPos=null;
 scene.onBeforeRenderObservable.add(()=>{
  const now=performance.now(),dt=Math.min(.1,(now-last60)/1000);last60=now;
  if(st.trucosBar){
   const show=!!(driving&&current&&(current.bike||current.caponera)&&!current.bicycle);
   st.trucosBar.style.display=show?'flex':'none';
   const old=$('stunt');if(old)old.hidden=show; // píldoras reemplazan al redondo, sin duplicar
  }
  if(driving&&current&&current.caponera){ // truco suave también en caponera
   const want=buttons.stunt&&state.speed>4 ? .2 : 0;
   state.wheelie=(state.wheelie||0)+(want-(state.wheelie||0))*Math.min(1,dt*4);
   current.root.rotation.x+=state.wheelie;
  }
  const anim=stage42.stage58&&stage42.stage58.anim;
  if(anim&&!anim.entering&&player.root.parent){ // P0: no re-parentar al bajar
   const desired=player.root.position.clone();player.root.parent=null;
   player.root.position.copyFrom(desired);
  }
  if(anim&&player.root.isEnabled()){
   const p=player.root.position;
   if(prevPos&&dt>0){
    const dx=p.x-prevPos.x,dz=p.z-prevPos.z,sp=Math.hypot(dx,dz)/dt;
    if(sp>.25){ // mirar hacia donde se mueve y caminar, no deslizarse rígido
     const target=Math.atan2(-dx,-dz);
     let d=target-player.root.rotation.y;
     d=Math.atan2(Math.sin(d),Math.cos(d));
     player.root.rotation.y+=d*Math.min(1,dt*7);
     try{humanWalk(player,Math.min(sp,3.2),dt);}catch(e){}
    }
    p.y-=Math.sin(Math.min(1,anim.t/anim.dur)*Math.PI)*(anim.bike?.34:.1); // arco menor, sin flotar
   }
   prevPos=p.clone();
  }else prevPos=null;
 });
}
