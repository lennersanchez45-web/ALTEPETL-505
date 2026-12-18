// Etapa 54: Aeropuerto Internacional Augusto C. Sandino en el terreno vacío al oeste del Puerto Salvador Allende.
// Terminal con cristalera, bóveda y marquesina alada, estacionamiento con techos solares, jardines con banderas y aviones.
function installAirport54(){
 if(stage42.airport54)return;stage42.airport54={ok:true};
 const PI=Math.PI,cosr=Math.cos,sinr=Math.sin;
 const M=(n,c,r=.85,m=0)=>pbr(n+'54',c,r,m);
 const asph=M('Asfalto de aeropuerto','#3a3d3f',.97),apron=M('Losa de plataforma','#77797a',.95),line=M('Pintura de pista','#eeeeea',.9),
  yel=M('Pintura amarilla','#e0b72e',.9),wall=M('Terminal blanca','#ecebe4',.86),band=M('Franja terminal','#1f6f8f',.7),
  teal=M('Muro verde azulado','#3d8c93',.8),glass=M('Vidrio de terminal','#58a9b6',.12,.25),steel=M('Acero de terminal','#4a6a70',.55,.5),
  dark=M('Marco oscuro','#25292d',.7),roof=M('Techo terminal','#c4c8c8',.55,.35),vault=M('Bóveda de terminal','#d8dcdc',.5,.4),
  fuse=M('Fuselaje','#f2f2ee',.45,.2),blue=M('Librea azul','#1f4e8c',.5,.2),red=M('Librea roja','#b8282b',.5,.2),
  hang=M('Hangar','#b4bcc1',.75,.3),pole=M('Poste','#777c80',.6,.4),orange=M('Manga de viento','#e8721c',.9),
  grassM=M('Pasto aeropuerto','#58a02e',.98),mesh=M('Cerca perimetral','#8d9296',.7,.5),stone=M('Piedra de monumento','#8fa9a6',.7),
  curb=M('Bordillo','#b9b6ad',.9),bus=M('Bus amarillo','#e8b81d',.55),shrub=M('Arbusto','#3f7a2a',.95),hyd=M('Hidrante','#c0262b',.7),
  tank=M('Tanque','#d9d9d2',.6,.3),wheel=M('Llanta','#18191b',.9),paver=M('Adoquín del aeropuerto','#a79d90',.92);
 // paneles solares con cuadrícula
 const panel=M('Panel solar','#1d3358',.35,.4);
 {const t=new B.DynamicTexture('Cuadrícula solar54',{width:256,height:256},scene,false),c=t.getContext();c.fillStyle='#1b2f55';c.fillRect(0,0,256,256);c.strokeStyle='#8fa8d0';c.lineWidth=2;for(let i=0;i<=8;i++){c.beginPath();c.moveTo(i*32,0);c.lineTo(i*32,256);c.stroke();c.beginPath();c.moveTo(0,i*32);c.lineTo(256,i*32);c.stroke();}t.update(false);panel.albedoTexture=t;panel.albedoColor=new B.Color3(1,1,1);}
 const carCols=['#161616','#b3262b','#d9d9d9','#2f4b7a','#7c7f84','#e8e8e8','#1c3d2a','#8a5a2b'].map((c,i)=>M('Carro '+i,c,.35,.35));
 const X0=-690,X1=-266,cx=-470,cz=-212;
 // Texturas del juego (asfalto, concreto, pasto, muro) proyectadas en coordenadas de mundo.
 const uvScale=new Map([[asph,4.2],[apron,12],[grassM,2.3],[paver,3],[wall,4],[hang,4],[curb,3]]);
 for(const [m,sc] of uvScale)m.metadata={...(m.metadata||{}),uv54:sc};
 surface42(asph,'asphalt_02',4.2,'#ffffff');
 surface42(grassM,'aerial_grass_rock',2.3,'#b9cf9a');
 const texTries={n:0};
 // Texturas dibujadas a mano: asfalto con grietas, parches, manchas de aceite y huellas; losas con juntas; adoquín.
 let rs=5454;const rr=()=>{rs=(Math.imul(rs,1664525)+1013904223)>>>0;return rs/4294967296;};
 const mkTex=(name,size,draw)=>{const t=new B.DynamicTexture(name,{width:size,height:size},scene,true),c=t.getContext();draw(c,size);t.update(true);t.wrapU=t.wrapV=B.Texture.WRAP_ADDRESSMODE;t.anisotropicFilteringLevel=8;return t;};
 const speck=(c,n,z)=>{for(let k=0;k<n;k++){const v=rr()>.5?255:0;c.fillStyle='rgba('+v+','+v+','+v+','+(.03+rr()*.08)+')';c.fillRect(rr()*z,rr()*z,1+rr()*2.4,1+rr()*2.4);}};
 const crack=(c,z,col,w)=>{let x=rr()*z,y=rr()*z,a=rr()*6.28;c.strokeStyle=col;c.lineWidth=w*(.6+rr()*.8);c.beginPath();c.moveTo(x,y);for(let k=0;k<16;k++){a+=(rr()-.5)*1.2;x+=Math.cos(a)*(7+rr()*14);y+=Math.sin(a)*(7+rr()*14);c.lineTo(x,y);if(rr()<.12){const x2=x,y2=y;c.moveTo(x2,y2);a+=.9;}}c.stroke();};
 const stain=(c,z,al)=>{const x=rr()*z,y=rr()*z,r=12+rr()*36,g=c.createRadialGradient(x,y,1,x,y,r);g.addColorStop(0,'rgba(8,8,10,'+al+')');g.addColorStop(.6,'rgba(8,8,10,'+al*.4+')');g.addColorStop(1,'rgba(8,8,10,0)');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);};
 const patch=(c,z,tone)=>{const x=rr()*z*.8,y=rr()*z*.8,w=50+rr()*110,h=30+rr()*80;c.fillStyle=tone;c.fillRect(x,y,w,h);c.strokeStyle='rgba(15,15,16,.55)';c.lineWidth=2;c.strokeRect(x,y,w,h);};
 const asphaltTex=(name,base,patches,cracks,stains)=>mkTex(name,512,(c,z)=>{c.fillStyle=base;c.fillRect(0,0,z,z);speck(c,14000,z);for(let k=0;k<patches;k++)patch(c,z,rr()>.5?'rgba(255,255,255,.07)':'rgba(0,0,0,.14)');
  for(let k=0;k<4;k++){const y=rr()*z;c.fillStyle='rgba(5,5,6,.13)';c.fillRect(0,y,z,10+rr()*12);}
  for(let k=0;k<stains;k++)stain(c,z,.34);for(let k=0;k<cracks;k++)crack(c,z,'rgba(14,14,16,.82)',1.6);for(let k=0;k<3;k++)crack(c,z,'rgba(190,190,185,.18)',1);speck(c,2500,z);});
 const slabTex=mkTex('Losa de concreto54',512,(c,z)=>{const h=z/2;for(let a=0;a<2;a++)for(let b=0;b<2;b++){const v=150+Math.floor(rr()*22);c.fillStyle='rgb('+v+','+(v-1)+','+(v-5)+')';c.fillRect(a*h,b*h,h,h);}speck(c,16000,z);
  for(let k=0;k<7;k++)stain(c,z,.3);for(let k=0;k<5;k++)crack(c,z,'rgba(40,40,38,.75)',1.3);
  c.strokeStyle='#4c4c4a';c.lineWidth=4;for(let k=0;k<=2;k++){c.beginPath();c.moveTo(k*h,0);c.lineTo(k*h,z);c.stroke();c.beginPath();c.moveTo(0,k*h);c.lineTo(z,k*h);c.stroke();}
  c.strokeStyle='rgba(215,215,205,.35)';c.lineWidth=1.2;for(let k=0;k<=2;k++){c.beginPath();c.moveTo(k*h+3,0);c.lineTo(k*h+3,z);c.stroke();c.beginPath();c.moveTo(0,k*h+3);c.lineTo(z,k*h+3);c.stroke();}
  speck(c,2000,z);});
 const paverTex=mkTex('Adoquín54',256,(c,z)=>{c.fillStyle='#69645d';c.fillRect(0,0,z,z);for(let r=0;r<16;r++)for(let q=0;q<8;q++){const v=Math.floor(150+rr()*50);c.fillStyle='rgb('+v+','+(v-14)+','+(v-30)+')';const ox=(r%2)*16;c.fillRect(q*32+ox+1,r*16+1,30,14);}speck(c,3000,z);});
 function applyTex54(){
  const T=stage42.textures||{};let pending=false;
  const flat=(m,t)=>{m.albedoTexture=t;m.albedoColor=new B.Color3(1,1,1);m.roughness=.93;};
  flat(apron,slabTex);flat(paver,paverTex);
  if(T.concrete_pavement?.diff)surface42(curb,'concrete_pavement',3,'#e0ded6');else pending=true;
  const wl=surfaceTextures31.concrete_wall_003;
  if(wl?.diff){for(const m of [wall,hang]){m.albedoTexture=wl.diff;if(wl.nor_gl)m.bumpTexture=wl.nor_gl;}}else pending=true;
  if(pending&&texTries.n++<30)setTimeout(applyTex54,1500);
 }
 const uvFix=root=>{for(const m of root.getChildMeshes()){const sc=m.material&&m.material.metadata&&m.material.metadata.uv54;if(sc&&m.getTotalVertices())projectUV34(m,sc);}};

 // ---------- Pistas, plataformas, accesos, jardines ----------
 const ground=makeDetailGroup('Pista y plataformas del aeropuerto54',({box})=>{
  box('Camino de acceso54',(X0+X1)/2+60,.017,-275,X1-X0-120,.03,12,asph);
  for(let x=-640;x<-270;x+=14)box('Raya del camino54',x,.036,-275,5,.01,.25,yel);
  for(const s of [-1,1])box('Bordillo del camino54',(X0+X1)/2+60,.06,-275+s*6.1,X1-X0-120,.12,.3,curb);
  box('Estacionamiento54',-470,.017,-247,110,.03,30,asph);
  for(let i=0;i<22;i++){box('Raya de plaza54',-520+i*5,.036,-252,.14,.01,4.2,line);box('Raya de plaza54',-520+i*5,.036,-242,.14,.01,4.2,line);}
  box('Acera del terminal54',cx,.03,-228,104,.06,3,curb);
  box('Plataforma54',-470,.02,-168,150,.03,44,apron);
  box('Calle de rodaje54',-500,.017,-143,380,.03,14,asph);
  box('Enlace de rodaje54',-470,.017,-143,16,.03,44,asph);
  box('Pista54',-500,.017,-112,380,.03,30,asph);
  for(let x=-675;x<-315;x+=18)box('Eje de pista54',x,.036,-112,9,.01,.5,line);
  for(const s of [-1,1]){const tx=s<0?-680:-320;for(let k=-5;k<=5;k++)if(k)box('Umbral54',tx+(s<0?1:-1)*5,.036,-112+k*2.4,10,.01,1.2,line);}
  for(const z of [-126.2,-97.8])for(let x=-680;x<-318;x+=4)box('Borde de pista54',x,.036,z,3,.01,.35,line);
  for(let x=-640;x<-330;x+=20)box('Eje de rodaje54',x,.036,-143,8,.01,.3,yel);
  box('Raya de parada54',-470,.036,-190.6,150,.01,.35,yel);
  for(const sx of [-505,-466,-428,-335]){if(sx>-340)continue;box('Línea de guía54',sx,.036,-168.5,.3,.01,44,yel);box('Barra de parada54',sx,.036,-152,6,.01,.35,yel);box('Barra de parada54',sx,.036,-149,.3,.01,6,yel);}
  for(const sx of [-640,-360])for(const dz of [-1,1]){box('Punto de mira54',sx,.036,-112+dz*5.2,22,.01,1.9,line);for(let k=1;k<=2;k++)box('Zona de toma54',sx+(sx<-500?1:-1)*k*20,.036,-112+dz*3.2,10,.01,1.1,line);}
  box('Terreno de asfalto base54',-478,.008,-190,424,.012,188,asph);
  // jardines con pasto verde
  for(const gx of [-541,-399]){box('Jardín54',gx,.03,-247,36,.05,30,paver);}
  box('Jardín frente54',cx,.03,-262.5,110,.05,3,paver);
  box('Franja de adoquín del camino54',-478,.07,-265.6,424,.1,7.6,paver);for(let x=-680;x<-270;x+=20)box('Junta de franja54',x,.13,-265.6,.12,.02,7.6,dark);box('Jardín del camino54',-590,.03,-262,140,.05,12,paver);
 });
 uvFix(ground);
 registerDetail31(ground,-480,-180,330);
 // ---------- Terminal ----------
 const terminal=makeDetailGroup('Terminal del aeropuerto54',({box,add})=>{
  const w=100,d=28,fz=cz-d/2;
  // alas laterales bajas
  for(const s of [-1,1]){const x=cx+s*40;box('Ala del terminal54',x,4.2,cz,20,8.4,d,wall);box('Franja de ala54',x,7.4,fz-.06,20.2,1.2,.14,band);box('Techo de ala54',x,8.55,cz,21,.35,d+1,roof);
   box('Muro de ala54',x,1.6,fz-.07,20.2,3.2,.14,teal);box('Ventana de ala54',x,5,fz-.08,16,2,.1,glass);}
  // salón central con cristalera
  box('Núcleo del salón54',cx,4.7,cz+1,60,9.4,d-2,wall);
  box('Cristalera norte54',cx,5.2,fz-.12,60,8.6,.14,glass);
  for(let i=0;i<=20;i++)box('Montante54',cx-30+i*3,5.2,fz-.22,.16,8.8,.22,steel);
  for(const y of [1.6,4.4,7.2,9.4])box('Travesaño54',cx,y,fz-.22,60,.18,.24,steel);
  box('Zócalo de salón54',cx,.55,fz-.15,60,1.1,.2,teal);
  box('Puertas54',cx,1.9,fz-.26,24,2.6,.08,dark);
  for(let i=0;i<7;i++)box('Hoja de puerta54',cx-12+i*4,1.9,fz-.32,3.8,2.5,.05,glass);
  box('Cristalera sur54',cx,5.2,cz+d/2+.12,60,8.6,.14,glass);
  // bóveda del techo (segmentos de arco)
  {const half=15,rise=6.8,R=(half*half+rise*rise)/(2*rise),a=Math.asin(half/R),n=16,yc=9.4+rise-R;
   for(let k=0;k<n;k++){const t0=-a+2*a*k/n,t1=-a+2*a*(k+1)/n,tm=(t0+t1)/2,len=2*R*sinr((t1-t0)/2)+.12;
    const m=box('Bóveda54',cx,yc+R*cosr(tm),cz+R*sinr(tm),64,.5,len,vault);m.rotation.x=tm;}
   for(const s of [-1,1])for(let k=0;k<n;k+=1){const t=-a+2*a*(k+.5)/n;box('Costilla de bóveda54',cx+s*31.9,yc+R*cosr(t)-.1,cz+R*sinr(t),.3,.6,2*R*sinr(a/n)+.1,steel).rotation.x=t;}
   for(let i=-3;i<=3;i++)for(let k=1;k<n;k+=3){const t=-a+2*a*k/n;box('Faja de bóveda54',cx+i*10,yc+R*cosr(t)+.28,cz+R*sinr(t),.22,.1,2*R*sinr(a/n)*1.05,band).rotation.x=t;}}
  // marquesina alada con ojos de buey y puntales
  {const my=4.8,mz=fz-4.8,m=box('Marquesina alada54',cx,my,mz,78,.6,9.6,roof);m.rotation.x=-.07;
   box('Fascia de marquesina54',cx,my-.55,mz-4.8,78.2,1.3,.3,vault);
   for(let i=0;i<14;i++){const o=add(B.MeshBuilder.CreateCylinder('Ojo de buey54',{height:.1,diameter:1.1,tessellation:16},scene),dark);o.rotation.x=PI/2;o.position.set(cx-34+i*5.2,my-.55,mz-4.96);}
   for(let i=0;i<9;i++){const px=cx-32+i*8;box('Pilar de marquesina54',px,2.3,mz-3.6,.6,4.6,.6,steel);const st=box('Puntal diagonal54',px,3.9,mz-1.6,.28,.28,4.6,steel);st.rotation.x=.52;}}
  // letrero de neón sobre la cristalera
  // (se agrega fuera del grupo por la textura con transparencia)
  // pasarelas de embarque
  for(const px of [-503,-464,-430]){box('Pasarela de embarque54',px,3.6,-192,3,3,12,wall);box('Cabina de pasarela54',px,3.6,-185.6,3.8,3.2,2.2,dark);}
  // torre de control
  const tx=-385,tz=-205;
  {const sh=add(B.MeshBuilder.CreateCylinder('Fuste de la torre54',{height:30,diameterBottom:6.6,diameterTop:4.4,tessellation:28},scene),wall);sh.position.set(tx,15,tz);
   const cab=add(B.MeshBuilder.CreateCylinder('Cabina de control54',{height:3.6,diameterBottom:7,diameterTop:11,tessellation:28},scene),glass);cab.position.set(tx,31.8,tz);
   const rf=add(B.MeshBuilder.CreateCylinder('Techo de torre54',{height:1.1,diameterBottom:12,diameterTop:2.2,tessellation:28},scene),roof);rf.position.set(tx,34.2,tz);
   const bs=add(B.MeshBuilder.CreateCylinder('Base de torre54',{height:1,diameter:9,tessellation:28},scene),band);bs.position.set(tx,.5,tz);
   for(let q=0;q<14;q++){const a=q/14*PI*2;const mu=box('Montante de cabina54',tx+Math.cos(a)*4.6,31.8,tz+Math.sin(a)*4.6,.18,3.6,.18,dark);}
   const rg=add(B.MeshBuilder.CreateTorus('Anillo de balcón54',{diameter:11.2,thickness:.3,tessellation:32},scene),steel);rg.position.set(tx,30,tz);
   for(let q=0;q<4;q++){box('Ventana del fuste54',tx+(q%2?0:(q<2?2.6:-2.6)),19+q*2.6,tz+(q%2?(q<2?2.6:-2.6):0),.9,1.2,.2,dark);}
   box('Antena54',tx+2,37.6,tz+2,.12,5,.12,pole);box('Antena54',tx-2,36.6,tz-1,.1,3,.1,pole);}
  addWorldBox(cx,cz,w,d);addWorldBox(tx,tz,6,6);
 });
 uvFix(terminal);
 registerDetail31(terminal,-440,-212,230);
 // ---------- Estacionamiento con techos solares, carros, lámparas, arbustos, bus ----------
 const lot=makeDetailGroup('Estacionamiento solar54',({box,cylinder,add})=>{
  for(const [zz,rowTilt] of [[-257,.1],[-237,-.1]]){
   for(let b=0;b<9;b++){const bx=-515+b*12.5;
    const pn=box('Panel solar54',bx,5.2,zz,12.2,.22,10,panel);pn.rotation.x=rowTilt;
    box('Viga solar54',bx,4.9,zz,12.3,.3,.5,steel);
    for(const s of [-1,1])box('Columna solar54',bx-6.2,2.5,zz+s*4.2,.35,5,.35,steel);}
   for(const s of [-1,1])box('Columna solar54',-515+9*12.5-6.2,2.5,zz+s*4.2,.35,5,.35,steel);}
  // lámparas solares
  for(let i=0;i<10;i++){const x=-525+i*11.5;box('Poste solar54',x,3.8,-228.8,.18,7.6,.18,pole);const pn=box('Panel de lámpara54',x,7.7,-228.8,1.6,.08,1,panel);pn.rotation.x=-.5;box('Brazo de lámpara54',x,7.4,-229.8,.14,.14,1.8,pole);box('Lámpara54',x,7.3,-230.6,.6,.12,.3,line);}
  // arbustos y hidrantes
  for(const x of [-520,-470,-420])box('Hidrante54',x,.4,-227,.28,.8,.28,hyd);
 });
 uvFix(lot);
 registerDetail31(lot,-470,-245,170);
 // ---------- Hangares, tanques, cercas, luces ----------
 const yard=makeDetailGroup('Hangares y cerca del aeropuerto54',({box,cylinder})=>{
  for(const hx of [-610,-572]){const hz=-198,w=32,d=22,h=8;
   box('Hangar54',hx,h/2,hz,w,h,d,hang);
   {const a=.9,R=d/2/Math.sin(a),yc=h-R*Math.cos(a),n=9;for(let k=0;k<n;k++){const t0=-a+2*a*k/n,t1=-a+2*a*(k+1)/n,tm=(t0+t1)/2,ln=2*R*Math.sin((t1-t0)/2)+.12;box('Techo curvo de hangar54',hx,yc+R*Math.cos(tm),hz+R*Math.sin(tm),w+1,.3,ln,roof).rotation.x=tm;}
    for(let k=0;k<=4;k++)box('Costilla de hangar54',hx-w/2+k*w/4,h+.7,hz,.3,.4,d+.4,steel);}
   box('Portón de hangar54',hx,3.4,hz-d/2-.08,22,6.8,.2,dark);addWorldBox(hx,hz,w,d);}
  for(let k=0;k<3;k++){cylinder('Tanque de combustible54',-650+k*6,3.1,-215,2.5,6.2,tank);}addWorldBox(-644,-215,18,6);
  for(let x=X0;x<=X1;x+=10){box('Poste de cerca54',x,1,-285.5,.12,2,.12,pole);box('Poste de cerca54',x,1,-96.5,.12,2,.12,pole);}
  for(let z=-285;z<=-96;z+=10)box('Poste de cerca54',X0,1,z,.12,2,.12,pole);
  for(let x=-675;x<-318;x+=24)for(const z of [-128.4,-95.6]){cylinder('Base de luz de pista54',x,.05,z,.14,.1,steel);cylinder('Luz de pista54',x,.2,z,.08,.2,yel);}
  box('Mástil de manga54',-330,3,-136,.12,6,.12,pole);box('Manga de viento54',-329,5.6,-136,2.4,.7,.7,orange);
  // equipo de plataforma: carritos de equipaje y camión de combustible
  for(let i=0;i<6;i++){const x=-520+i*2.6;box('Carro de equipaje54',x,.45,-188.6,2.2,.5,1.4,dark);box('Maleta54',x,.9,-188.6,1.6,.35,1,carCols[(i*2)%8]);}
  cylinder('Cisterna54',-448,1.7,-153,1.15,5.4,tank).rotation.x=PI/2;box('Cabina de cisterna54',-448,1.4,-150,2.2,2,2,red);
 });
 uvFix(yard);
 registerDetail31(yard,-480,-190,330);

 // ---------- Servicios y entorno: bomberos, carga, palmas, números de pista, luces ----------
 const lamp=M('Luz azul de rodaje','#2a6cff',.4);lamp.emissiveColor=new B.Color3(.1,.3,1);
 const palm=M('Palma','#2f7a35',.95),trunk=M('Tronco de palma','#7a5b3a',.95),fireR=M('Camión de bomberos','#c4262b',.5,.2);
 const env=makeDetailGroup('Servicios y entorno del aeropuerto54',({box,cylinder})=>{
  // cuartel de bomberos
  box('Estación de bomberos54',-335,3.2,-218,22,6.4,10,wall);box('Techo de estación54',-335,6.7,-218,23,.5,11,roof);box('Portones de estación54',-335,2.2,-212.9,18,4.2,.15,fireR);box('Franja estación54',-335,5.6,-212.9,22,.9,.15,band);
  for(const dx of [-5,5]){box('Camión de bomberos54',-340+dx*1.2+dx,1.3,-206,2.6,2,6,fireR);box('Cabina de bomberos54',-340+dx*1.2+dx,2.2,-203.4,2.4,1.2,1.4,glass);box('Cisterna de bomberos54',-340+dx*1.2+dx,2.4,-207.2,2.2,1.2,3.4,line);for(const sx of [-1,1])for(const sz of [-1.9,1.9]){cylinder('Llanta54',-340+dx*1.2+dx+sx*1.1,.5,-206+sz,.5,.4,wheel).rotation.z=PI/2;}}
  addWorldBox(-335,-218,22,10);
  // bodega de carga con muelles
  box('Bodega de carga54',-330,4.2,-182,40,8.4,18,hang);box('Techo de bodega54',-330,8.6,-182,41,.4,19,roof);
  for(let i=0;i<6;i++)box('Muelle de carga54',-346+i*6.4,2.2,-172.9,3.8,3.6,.15,dark);
  box('Franja de bodega54',-330,7.4,-172.9,40,.9,.15,band);addWorldBox(-330,-182,40,18);
  // números de pista 14 y 32 (siete segmentos)
  const seg={0:'abcdef',1:'bc',2:'abdeg',3:'abcdg',4:'bcfg'};
  for(const [nx,tag] of [[-662,[1,4]],[-338,[3,2]]])for(let t=0;t<2;t++)for(const sg of seg[tag[t]]){const q={a:[0,-3,6,.8],d:[0,3,6,.8],g:[0,0,6,.8],b:[3,-1.5,.8,3.4],c:[3,1.5,.8,3.4],f:[-3,-1.5,.8,3.4],e:[-3,1.5,.8,3.4]}[sg];box('Número de pista54',nx+q[1],.038,-112+(t-.5)*9+q[0],q[3]>q[2]?q[3]:q[3],.01,q[2],line);}
  // enlaces de rodaje y luces azules
  for(const x of [-340,-500,-640])box('Enlace pista54',x,.017,-135,12,.03,18,asph);
  for(const x of [-340,-500,-640])for(const dz of [-3.6,3.6])box('Raya de espera54',x+dz*1.4,.04,-126.8,.3,.01,12,yel);
  for(let x=-670;x<-325;x+=12)for(const z of [-150.5,-135.5]){cylinder('Base de luz azul54',x,.04,z,.13,.08,steel);cylinder('Luz azul54',x,.16,z,.07,.2,lamp);}
  box('Cabina PAPI54',-350,.4,-122,6,.8,1,hang);
 });
 uvFix(env);
 registerDetail31(env,-480,-190,380);
 // ---------- Aviones ----------
 const navR=M('Luz roja de ala','#ff2222',.4),navG=M('Luz verde de ala','#22ff55',.4),strobe=M('Estroboscópica','#ffffff',.4);navR.emissiveColor=new B.Color3(1,.1,.1);navG.emissiveColor=new B.Color3(.1,1,.3);strobe.emissiveColor=new B.Color3(1,1,1);
 const hexa=(pts)=>{const P=[],N=[],I=[];const cen=pts.reduce((a,q)=>[a[0]+q[0]/8,a[1]+q[1]/8,a[2]+q[2]/8],[0,0,0]);for(const f of [[0,1,2,3],[7,6,5,4],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]]){const q=f.map(k=>pts[k]),u=[q[1][0]-q[0][0],q[1][1]-q[0][1],q[1][2]-q[0][2]],v=[q[3][0]-q[0][0],q[3][1]-q[0][1],q[3][2]-q[0][2]];let n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];const l=Math.hypot(...n)||1;n=n.map(a=>a/l);const fc=q.reduce((a,w)=>[a[0]+w[0]/4,a[1]+w[1]/4,a[2]+w[2]/4],[0,0,0]);const flip=n[0]*(fc[0]-cen[0])+n[1]*(fc[1]-cen[1])+n[2]*(fc[2]-cen[2])<0;if(flip)n=n.map(a=>-a);const b=P.length/3;for(const w of q){P.push(...w);N.push(...n);}I.push(...(flip?[b,b+3,b+2,b,b+2,b+1]:[b,b+1,b+2,b,b+2,b+3]));}const m=new B.Mesh('Pieza de avión54',scene),vd=new B.VertexData();vd.positions=P;vd.normals=N;vd.uvs=new Array(P.length/3*2).fill(0);vd.indices=I;vd.applyToMesh(m);return m;};
 const wingM=M('Ala blanca54','#eeece6',.5,.1),chromeM=M('Cromo de turbina54','#c9ced1',.3,.8),hubM=M('Cubo de rueda54','#b9bec2',.4,.7),jointM=M('Junta de fuselaje54','#9a9a96',.6);
 const jet=(id,px,pz,th,livery,len=38)=>makeDetailGroup('Avión '+id,({box,cylinder,add})=>{
  const c=cosr(th),s=sinr(th),W=(lx,lz)=>[px+lx*c+lz*s,pz-lx*s+lz*c];
  const put=(m,lx,lz,ry=0)=>{const p=W(lx,lz);m.position.x=p[0];m.position.z=p[1];m.rotation.y=th+ry;return m;};
  const R=1.9,y0=3.1;
  const f=cylinder('Fuselaje54',0,y0,0,R,len,fuse);f.rotation.x=PI/2;put(f,0,0);
  const noseM=add(B.MeshBuilder.CreateCylinder('Morro54',{height:5,diameterTop:.5,diameterBottom:R*2,tessellation:20},scene),fuse);noseM.rotation.x=PI/2;noseM.position.y=y0;put(noseM,0,len/2+2.5);
  const tail=add(B.MeshBuilder.CreateCylinder('Cola54',{height:8,diameterTop:.9,diameterBottom:R*2,tessellation:20},scene),fuse);tail.rotation.x=-PI/2;tail.position.y=y0+.5;put(tail,0,-len/2-4);
  for(const qx of [-.62,-.21,.21,.62])put(box('Parabrisas54',0,y0+.66,0,.38,.5,.12,glass),qx,len/2+2.7+Math.abs(qx)*.5,qx*.55);
   put(box('Marco de parabrisas54',0,y0+.95,0,1.7,.05,.14,dark),0,len/2+2.85);
   for(let q=0;q<9;q++){const jt=add(B.MeshBuilder.CreateTorus('Junta de fuselaje54',{diameter:R*2+.02,thickness:.03,tessellation:24},scene),jointM);jt.rotation.x=PI/2;jt.position.y=y0;put(jt,0,len/2-2-q*(len-6)/8);}
   {const bf=add(B.MeshBuilder.CreateSphere('Carenado de ala54',{diameter:2,segments:12},scene),fuse);bf.scaling.set(2.6,.65,5.2);bf.position.y=y0-1.25;put(bf,0,-.4);}
  for(const sd of [-1,1]){
   for(let q=0;q<Math.floor(len*.62/1.1);q++){const wn=cylinder('Ventanilla54',0,y0+.55,0,.2,.07,glass);wn.rotation.z=PI/2;put(wn,sd*(R+.02),len*.31-q*1.1-.5);const wr=cylinder('Marco de ventanilla54',0,y0+.55,0,.25,.05,jointM);wr.rotation.z=PI/2;put(wr,sd*(R+.012),len*.31-q*1.1-.5);}
   put(box('Ventana de cabina54',0,y0+.7,0,.05,.4,.9,dark),sd*(R*.9),len/2+1.6);
   put(box('Vientre54',0,y0-R+.15,0,R*1.4,.4,len*.8,pole),0,0);
   put(box('Franja de librea54',0,y0-.3,0,.05,.45,len*.9,livery),sd*(R+.04),0);
   {const mir=q=>[q[0]*sd,q[1],q[2]];
    const wy=y0-1.15,wt=.36;
    const W1=hexa([[R*.6,wy,3.4],[R*.6,wy,-2.4],[R+17,wy+.7,-6.4],[R+17,wy+.7,-4.6],[R*.6,wy+wt+.2,3.4],[R*.6,wy+wt+.2,-2.4],[R+17,wy+.9,-6.4],[R+17,wy+.9,-4.6]].map(mir));add(W1,wingM);put(W1,0,0);
    const FL=hexa([[R+2,wy-.02,-2.5],[R+2,wy-.02,-3.6],[R+12.5,wy+.5,-5.8],[R+12.5,wy+.5,-5.1],[R+2,wy+.1,-2.5],[R+2,wy+.1,-3.6],[R+12.5,wy+.7,-5.8],[R+12.5,wy+.7,-5.1]].map(mir).map(q=>[q[0],q[1]-.05,q[2]-.03]));add(FL,pole);put(FL,0,0);
    const WL=hexa([[R+16.9,wy+.7,-4.6],[R+17.12,wy+.7,-4.6],[R+17.12,wy+.7,-6.4],[R+16.9,wy+.7,-6.4],[R+16.9,wy+2.1,-6.0],[R+17.05,wy+2.1,-6.0],[R+17.05,wy+2.1,-6.6],[R+16.9,wy+2.1,-6.6]].map(mir));add(WL,livery);put(WL,0,0);
    const tipL=cylinder('Luz de punta54',0,wy+.95,0,.16,.2,sd<0?navR:navG);put(tipL,sd*(R+17.1),-5.6);
    const SB=hexa([[R*.4,y0+.55,-len/2-1.2],[R*.4,y0+.55,-len/2-4.6],[R+6.8,y0+1.3,-len/2-5.9],[R+6.8,y0+1.3,-len/2-4.2],[R*.4,y0+.75,-len/2-1.2],[R*.4,y0+.75,-len/2-4.6],[R+6.8,y0+1.45,-len/2-5.9],[R+6.8,y0+1.45,-len/2-4.2]].map(mir));add(SB,wingM);put(SB,0,0);
    const pyl=hexa([[R+5.0,y0-1.8,2.8],[R+5.6,y0-1.8,2.8],[R+5.6,y0-1.8,-.4],[R+5.0,y0-1.8,-.4],[R+5.0,wy+.1,2.0],[R+5.6,wy+.1,2.0],[R+5.6,wy+.1,-.6],[R+5.0,wy+.1,-.6]].map(mir));add(pyl,pole);put(pyl,0,0);
    const nac=add(B.MeshBuilder.CreateCylinder('Góndola54',{height:4.2,diameterTop:2.0,diameterBottom:1.55,tessellation:24},scene),fuse);nac.rotation.x=PI/2;nac.position.y=y0-2.3;put(nac,sd*(R+5.3),1.5);
    const lip=add(B.MeshBuilder.CreateTorus('Borde de turbina54',{diameter:1.9,thickness:.2,tessellation:24},scene),steel);lip.rotation.x=PI/2;lip.position.y=y0-2.3;put(lip,sd*(R+5.3),3.6);
    const fan=cylinder('Fan de turbina54',0,y0-2.3,0,.86,.06,dark);fan.rotation.x=PI/2;put(fan,sd*(R+5.3),3.56);
    const spin=add(B.MeshBuilder.CreateCylinder('Cono de turbina54',{height:.9,diameterTop:0,diameterBottom:.55,tessellation:16},scene),steel);spin.rotation.x=PI/2;spin.position.y=y0-2.3;put(spin,sd*(R+5.3),3.95);
    for(let q=0;q<16;q++){const bl=box('Aspa de turbina54',0,y0-2.3,0,.07,.72,.025,chromeM);bl.rotation.z=q/16*PI*2;put(bl,sd*(R+5.3),3.62,0);}
     const lipC=add(B.MeshBuilder.CreateTorus('Labio cromado54',{diameter:1.92,thickness:.07,tessellation:28},scene),chromeM);lipC.rotation.x=PI/2;lipC.position.y=y0-2.3;put(lipC,sd*(R+5.3),3.62);
     const band=add(B.MeshBuilder.CreateTorus('Anillo de librea54',{diameter:1.9,thickness:.12,tessellation:28},scene),livery);band.rotation.x=PI/2;band.position.y=y0-2.3;put(band,sd*(R+5.3),3.0);
     const ex=add(B.MeshBuilder.CreateCylinder('Escape de turbina54',{height:1.3,diameterTop:.55,diameterBottom:1.1,tessellation:20},scene),dark);ex.rotation.x=PI/2;ex.position.y=y0-2.3;put(ex,sd*(R+5.3),-1.2);}
  }
  {const FN=hexa([[-.19,y0+.9,-len/2+1.4],[.19,y0+.9,-len/2+1.4],[.19,y0+.9,-len/2-5.4],[-.19,y0+.9,-len/2-5.4],[-.12,y0+7.2,-len/2-2.6],[.12,y0+7.2,-len/2-2.6],[.12,y0+7.2,-len/2-5.8],[-.12,y0+7.2,-len/2-5.8]]);add(FN,livery);put(FN,0,0);
   const TC=hexa([[-.15,y0+6.9,-len/2-2.4],[.15,y0+6.9,-len/2-2.4],[.15,y0+6.9,-len/2-5.8],[-.15,y0+6.9,-len/2-5.8],[-.1,y0+7.35,-len/2-2.8],[.1,y0+7.35,-len/2-2.8],[.1,y0+7.35,-len/2-5.9],[-.1,y0+7.35,-len/2-5.9]]);add(TC,fuse);put(TC,0,0);
   put(cylinder('Baliza superior54',0,y0+R+.12,0,.18,.18,strobe),0,2);put(cylinder('Baliza inferior54',0,y0-R-.12,0,.18,.18,navR),0,-2);put(cylinder('Luz de cola54',0,y0+1.2,0,.14,.2,strobe),0,-len/2-8.4);
   const rad=add(B.MeshBuilder.CreateSphere('Radomo54',{diameter:1.1,segments:10},scene),dark);rad.scaling.set(1,1,1.3);rad.position.y=y0;put(rad,0,len/2+4.8);
   const apu=cylinder('Escape APU54',0,y0+.8,0,.25,.5,dark);apu.rotation.x=PI/2;put(apu,0,-len/2-8.2);}
  put(box('Puerta54',0,y0+.1,0,.06,1.9,1.1,dark),-R-.03,len/2-3.5);put(box('Puerta de carga54',0,y0+.1,0,.06,1.6,1.4,line),R+.03,-len/2+9);
  {const tire=(lx,lz,rr,hh)=>{const wl=cylinder('Rueda54',0,rr+.02,0,rr,hh,wheel);wl.rotation.z=PI/2;put(wl,lx,lz);const hb=cylinder('Cubo de rueda54',0,rr+.02,0,rr*.5,hh+.03,hubM);hb.rotation.z=PI/2;put(hb,lx,lz);};
    put(cylinder('Pata de nariz54',0,y0-1.6,0,.09,2.2,hubM),0,len/2-3);put(box('Compás de nariz54',0,y0-1.1,0,.06,.06,.7,pole),0,len/2-3.35);
    tire(-.3,len/2-3,.36,.22);tire(.3,len/2-3,.36,.22);put(box('Puerta de nariz54',0,y0-1.0,0,.05,.9,1.0,wingM),.55,len/2-3.2);put(box('Puerta de nariz54',0,y0-1.0,0,.05,.9,1.0,wingM),-.55,len/2-3.2);
    for(const sdx of [-1,1]){const gx=sdx*1.95,gz=-1;
     put(cylinder('Amortiguador54',0,y0-1.65,0,.13,2.0,hubM),gx,gz);put(cylinder('Pistón54',0,y0-2.2,0,.08,1.0,pole),gx,gz);put(box('Brazo de tren54',0,y0-1.2,0,.05,.05,1.2,pole),gx,gz+.5);
     put(box('Eje de bogie54',0,.55,0,.2,.14,1.7,pole),gx,gz);
     for(const dz of [-.55,.55])for(const dxx of [-.3,.3])tire(gx+dxx,gz+dz,.5,.36);
     put(box('Puerta de tren54',0,y0-1.1,0,.06,1.3,2.2,wingM),gx+sdx*.65,gz);}}
  const across=Math.abs(s)>.7;addWorldBox(px,pz,across?len:4.4,across?4.4:len);const wp=W(0,-.5);addWorldBox(wp[0],wp[1],across?5.5:34,across?34:5.5);
 });
 const small=(id,px,pz,th)=>makeDetailGroup('Avioneta '+id,({box,cylinder,add})=>{
  const c=cosr(th),s=sinr(th),W=(lx,lz)=>[px+lx*c+lz*s,pz-lx*s+lz*c];
  const put=(m,lx,lz)=>{const p=W(lx,lz);m.position.x=p[0];m.position.z=p[1];m.rotation.y=th;return m;};
  const f=cylinder('Fuselaje avioneta54',0,1.5,0,.65,8,fuse);f.rotation.x=PI/2;put(f,0,0);
  for(const sd of [-1,1]){const mir=q=>[q[0]*sd,q[1],q[2]];
   const w=hexa([[.5,2.35,1.7],[.5,2.35,-.2],[5.6,2.45,-.4],[5.6,2.45,.8],[.5,2.5,1.7],[.5,2.5,-.2],[5.6,2.58,-.4],[5.6,2.58,.8]].map(mir));add(w,fuse);put(w,0,0);
   const st=hexa([[.2,1.75,-3.3],[.2,1.75,-4.3],[1.9,1.8,-4.2],[1.9,1.8,-3.6],[.2,1.86,-3.3],[.2,1.86,-4.3],[1.9,1.9,-4.2],[1.9,1.9,-3.6]].map(mir));add(st,fuse);put(st,0,0);
   const tp=hexa([[5.4,2.45,-.4],[5.62,2.45,-.4],[5.62,2.45,.8],[5.4,2.45,.8],[5.4,2.6,-.4],[5.62,2.6,-.4],[5.62,2.6,.8],[5.4,2.6,.8]].map(mir));add(tp,red);put(tp,0,0);
   const strut=hexa([[2.2,1.95,.4],[2.4,1.95,.4],[2.4,1.95,.3],[2.2,1.95,.3],[3.0,2.38,.35],[3.2,2.38,.35],[3.2,2.38,.25],[3.0,2.38,.25]].map(mir));add(strut,pole);put(strut,0,0);}
  {const fn=hexa([[-.06,1.8,-3.0],[.06,1.8,-3.0],[.06,1.8,-4.3],[-.06,1.8,-4.3],[-.05,3.4,-3.9],[.05,3.4,-3.9],[.05,3.4,-4.4],[-.05,3.4,-4.4]]);add(fn,red);put(fn,0,0);
   const cw=add(B.MeshBuilder.CreateCylinder('Capot avioneta54',{height:1.1,diameterTop:.9,diameterBottom:1.3,tessellation:18},scene),red);cw.rotation.x=PI/2;cw.position.y=1.5;put(cw,0,4.4);
   const sp=add(B.MeshBuilder.CreateCylinder('Buje avioneta54',{height:.5,diameterTop:0,diameterBottom:.5,tessellation:14},scene),dark);sp.rotation.x=PI/2;sp.position.y=1.5;put(sp,0,5.2);}
  put(box('Hélice54',0,1.5,0,.12,2.3,.18,dark),0,4.3);put(box('Parabrisas54',0,1.9,0,1.1,.5,.5,glass),0,1.4);
  for(const sd of [-1,1])put(cylinder('Rueda54',0,.3,0,.25,.2,wheel),sd*1.1,1.2).rotation.z=PI/2;put(cylinder('Rueda54',0,.3,0,.2,.2,wheel),0,3.2).rotation.z=PI/2;
  addWorldBox(px,pz,11,8);
 });
 const planes=[jet('A',-505,-168,PI,blue),jet('B',-466,-170,PI,red),jet('C',-428,-168,PI,blue,32),jet('D',-335,-143,-PI/2,red),small('1',-395,-160,PI),small('2',-383,-166,PI),small('3',-640,-160,PI)];
 for(const p of planes)registerDetail31(p,-470,-165,260);
 // Etapa estudio: equipo de rampa y sombra de contacto (materiales compartidos, fusionado por material).
 const shadowM=new B.StandardMaterial('Sombra de contacto avión56',scene);shadowM.diffuseColor=new B.Color3(.05,.06,.07);shadowM.alpha=.32;shadowM.disableLighting=true;
 const ground56=makeDetailGroup('Equipo de rampa56',({box,cylinder,add})=>{
  const spots56=[[-505,-168,PI,38],[-466,-170,PI,38],[-428,-168,PI,32],[-335,-143,-PI/2,38],[-395,-160,PI,9],[-383,-166,PI,9],[-640,-160,PI,9]];
  for(const [px,pz,th,len] of spots56){const c=cosr(th),sn=sinr(th),W=(lx,lz)=>[px+lx*c+lz*sn,pz-lx*sn+lz*c];
   const sh=B.MeshBuilder.CreateGround('Sombra avión56',{width:len*.95,height:len>20?30:12},scene);sh.position.set(px,.045,pz);sh.rotation.y=th+PI/2;add(sh,shadowM);
   for(const [lx,lz] of [[-3,len/2+3],[3,len/2+3],[-len*.42,-2],[len*.42,-2]]){const q=W(lx,lz);const cone=add(B.MeshBuilder.CreateCylinder('Cono de rampa56',{height:.75,diameterTop:.08,diameterBottom:.5,tessellation:12},scene),orange);cone.position.set(q[0],.38,q[1]);const band=cylinder('Banda de cono56',q[0],.45,q[1],.19,.14,line);}
   if(len>20){const q=W(6.5,-6);const cart=box('Carro de equipaje56',q[0],.85,q[1],3.4,1.1,1.7,steel);cart.rotation.y=th;const top=box('Equipaje56',q[0],1.65,q[1],2.8,.55,1.35,blue);top.rotation.y=th;
    for(const dx of [-1.2,1.2])for(const dz of [-.65,.65]){const wq=W(6.5+dx,-6+dz);const wh=cylinder('Rueda de carro56',wq[0],.32,wq[1],.32,.18,wheel);wh.rotation.z=PI/2;}
    const tq=W(0,len/2+6);const tow=box('Barra de remolque56',tq[0],.28,tq[1],.18,.12,5.5,yel);tow.rotation.y=th;
    for(const dx of [-.55,.55]){const cq=W(dx,len/2-3.6);const ch=box('Calzo56',cq[0],.22,cq[1],.5,.42,.7,yel);ch.rotation.y=th;}}}
 });
 registerDetail31(ground56,-470,-165,270);
 stage42.airport54.ground56=true;
 // ---------- Rótulo de neón, banderas y monumento ----------
 const neon=(x,y,z,w,h)=>{const T=new B.DynamicTexture('Neón aeropuerto54',{width:1024,height:Math.round(1024*h/w)},scene,true),ctx=T.getContext(),hh=Math.round(1024*h/w);ctx.clearRect(0,0,1024,hh);ctx.textAlign='center';ctx.textBaseline='middle';ctx.shadowColor='#27b5ff';ctx.shadowBlur=26;ctx.fillStyle='#8be1ff';
  const L=[['Aeropuerto Internacional',.17,'bold '+Math.round(hh*.17)+'px Georgia'],['Augusto C. Sandino',.5,'bold '+Math.round(hh*.30)+'px Georgia'],['Nicaragua Libre',.83,'bold '+Math.round(hh*.26)+'px Georgia']];
  for(const [t,yy,f] of L){ctx.font=f;ctx.fillText(t,512,hh*yy);ctx.fillText(t,512,hh*yy);}
  T.hasAlpha=true;T.update(false);const m=new B.StandardMaterial('Neón aeropuerto54',scene);m.diffuseTexture=T;m.useAlphaFromDiffuseTexture=true;m.emissiveColor=new B.Color3(1,1,1);m.disableLighting=true;m.backFaceCulling=true;
  const pl=B.MeshBuilder.CreatePlane('Rótulo de neón54',{width:w,height:h},scene);pl.position.set(x,y,z);pl.material=m;pl.rotation.z=PI;pl.parent=terminal;pl.isPickable=false;return pl;};
 neon(cx,9.3,cz-14.45,30,9);
 // banderas de Nicaragua (azul-blanco-azul) y monumento de piedra con placa
 const flagTex=new B.DynamicTexture('Bandera54',{width:256,height:160},scene,false),fc=flagTex.getContext();fc.fillStyle='#0b64b8';fc.fillRect(0,0,256,160);fc.fillStyle='#f4f4f4';fc.fillRect(0,54,256,52);fc.fillStyle='#d9b536';fc.beginPath();fc.moveTo(128,62);fc.lineTo(150,98);fc.lineTo(106,98);fc.closePath();fc.fill();flagTex.update(false);
 const flagMat=new B.StandardMaterial('Bandera54',scene);flagMat.diffuseTexture=flagTex;flagMat.emissiveColor=new B.Color3(.35,.35,.35);flagMat.backFaceCulling=false;
 const plaza=makeDetailGroup('Plaza y monumento del aeropuerto54',({box})=>{
  for(const [fx,fz] of [[-410,-258],[-402,-258],[-394,-258],[-546,-258],[-538,-258],[-530,-258]]){box('Asta54',fx,6,fz,.12,12,.12,pole);}
  box('Base de monumento54',-400,.5,-240,4,1,3,stone);box('Pedestal54',-400,2.1,-240,2,2.2,1.6,stone);box('Placa54',-400,2.1,-239.15,1.2,1.1,.06,dark);box('Remate54',-400,3.6,-240,1.4,.8,1.2,stone);
 });
 registerDetail31(plaza,-470,-250,200);
 for(const [fx,fz] of [[-410,-258],[-402,-258],[-394,-258],[-546,-258],[-538,-258],[-530,-258]]){const fl=B.MeshBuilder.CreatePlane('Bandera54',{width:2.6,height:1.6},scene);fl.position.set(fx+1.35,10.8,fz);fl.rotation.z=PI;fl.material=flagMat;fl.parent=plaza;fl.isPickable=false;}
 addWorldBox(-400,-240,4,3);

const later54=[];
 later54.push(()=>{
 const palms=[];
 // ---------- Árboles y palmeras reales del juego ----------
 {const srcs=stage42.sources||[],t0=srcs.find(r=>r.name==='Fuente árbol tropical42 0'),t1=srcs.find(r=>r.name==='Fuente árbol tropical42 1'),pm=srcs.find(r=>r.name==='Fuente palma42');
  let sd=5440;const rnd=()=>{sd=(Math.imul(sd,1664525)+1013904223)>>>0;return sd/4294967296;};
  const plant=(src,x,z,sc)=>{if(!src||!inWorld(x,z)||blocked(x,z,.4,null,true))return;const r=new B.TransformNode('Árbol del aeropuerto54',scene);r.position.set(x,groundAt(x,z),z);r.rotation.y=rnd()*6.28;r.scaling.setAll(sc);for(const m0 of src.getChildMeshes()){const m=m0.createInstance('Árbol aeropuerto54 '+m0.name);m.parent=r;m.setEnabled(true);m.receiveShadows=true;m.isPickable=false;}r.metadata={x31:x,z31:z,r31:150};district31.roots.push(r);addWorldBox(x,z,.35,.35);};
  const plantP=(x,z,sc)=>{if(!inWorld(x,z)||blocked(x,z,.4,null,true))return;palms.push([x,z,sc,rnd()*6.28]);addWorldBox(x,z,.35,.35);};
  for(let x=-282;x>-650;x-=26)plantP(x,-265.6,.85+rnd()*.25);
  for(let x=-290;x>-650;x-=34)plantP(x+6,-284.2,.85+rnd()*.25);
  for(const gx of [-541,-399])for(let i=0;i<5;i++)plant(i%2?t0:t1,gx+(rnd()-.5)*30,-247+(rnd()-.5)*24,.85+rnd()*.5);
  for(let i=0;i<6;i++)plantP(-668+i*20,-232,.9+rnd()*.2);
  for(const [x,z] of [[-505,-226],[-435,-226],[-362,-226],[-355,-196],[-304,-196],[-310,-230],[-630,-216],[-600,-216]])plant(rnd()<.5?t0:t1,x,z,1+rnd()*.3);
  for(let x=-540;x<-380;x+=40)plantP(x,-228.4,.8);
 }
 {const frondM=M('Fronda de palma','#3f9a3a',.9),frond2=M('Fronda seca','#7f9a3a',.9),bark=M('Tronco liso','#8a7a64',.95),nut=M('Coco','#4a3320',.8);
  const pg=makeDetailGroup('Palmeras del aeropuerto54',({box,cylinder,add})=>{
   for(const [x,z,sc,ro] of palms){
    const y0=groundAt(x,z),H=8.2*sc;let ox=0,oz=0,y=y0+H;
    {const tr=add(B.MeshBuilder.CreateCylinder('Tronco de palma54',{height:H,diameterBottom:.62*sc,diameterTop:.36*sc,tessellation:12},scene),bark);tr.position.set(x,y0+H/2,z);
     for(let k=1;k<7;k+=2){const rg=add(B.MeshBuilder.CreateCylinder('Anillo de tronco54',{height:.12,diameter:(.6-k*.035)*sc,tessellation:12},scene),bark);rg.position.set(x,y0+k*H/7,z);}}
    const cx2=x+ox,cz2=z+oz,cy=y;
    for(let q=0;q<8;q++){const a=q/8*6.283+ro,ca=Math.cos(a),sa=Math.sin(a),S=sc*(.62+((q*7)%3)*.07),mt=q%4===3?frond2:frondM;
     const prof=[[0,0,.5],[2.4,.9,1.3],[4.8,.3,1.0],[6.8,-2.2,.1]];
     for(let i=0;i<3;i++){const A=prof[i],Bq=prof[i+1],pt=(r,yy,w,sd)=>[cx2+ca*r*S-sa*w*sd*S/2,cy+yy*S,cz2+sa*r*S+ca*w*sd*S/2];
      const m=hexa([pt(A[0],A[1]-.03,A[2],-1),pt(A[0],A[1]-.03,A[2],1),pt(Bq[0],Bq[1]-.03,Bq[2],1),pt(Bq[0],Bq[1]-.03,Bq[2],-1),pt(A[0],A[1]+.04,A[2],-1),pt(A[0],A[1]+.04,A[2],1),pt(Bq[0],Bq[1]+.04,Bq[2],1),pt(Bq[0],Bq[1]+.04,Bq[2],-1)]);add(m,mt);}}
    for(let q=0;q<2;q++){const a=q*3.14+ro;cylinder('Coco54',cx2+Math.cos(a)*.35*sc,cy-.35*sc,cz2+Math.sin(a)*.35*sc,.17*sc,.3*sc,nut);}
   }
  });
  pg.metadata={...(pg.metadata||{})};registerDetail31(pg,-470,-190,380);}
 // ---------- Carros reales de la ciudad ----------
 const real=[['hilux',-512,-253,PI],['landcruiser',-497,-253,PI],['pulsar',-482,-253,0],['taypan',-457,-253,PI],['hilux',-437,-253,0],['pulsar',-507,-241,0],['taypan',-487,-241,PI],['landcruiser',-462,-241,0],['canonera-abierta',-492,-268.2,PI/2],['mototaxi-roja',-452,-229.8,PI/2],['mototaxi-roja',-446,-229.8,PI/2]];
 if(typeof createVehicle==='function')real.forEach(([n,x,z,h],i)=>{try{const v=createVehicle(n,x,z,h,1500+i);v.traffic=false;}catch(e){stage42.airport54.carErr=String(e);}});
 // ---------- Trabajadores, pasajeros y personal ----------
 if(typeof createPerson==='function'){const crew=[[-500,-187,'x',-503,-487,true],[-466,-186,'x',-470,-452,true],[-430,-186,'x',-434,-420,true],[-455,-175,'z',-181,-163,true],[-495,-149,'x',-500,-480,true],[-445,-190,'z',-193,-181,true],
   [-500,-229.4,'x',-515,-480,false],[-470,-229.4,'x',-480,-440,false],[-440,-229.4,'x',-455,-420,false],[-462,-229.4,'x',-470,-450,false],[-485,-236,'z',-238,-226,false]];
  crew.forEach(([x,z,ax,mn,mx,work],i)=>{try{const p=createPerson(140+i,false,work);p.root.position.set(x,groundAt(x,z),z);p.path={x,z,min:mn,max:mx,axis:ax};p.direction=i%2?1:-1;p.root.rotation.y=ax==='x'?(p.direction>0?-PI/2:PI/2):(p.direction>0?PI:0);p.brain25={state:'walk',lane:ax==='x'?z:x,goal:p.direction>0?mx:mn,wait:0,decision:(i%7)*.035,animation:0,patience:1.5,pace:.96+(i%7)*.06};p.lifeV4Active=true;pedestrians.push(p);}catch(e){stage42.airport54.peopleErr=String(e);}});}
});
 later54.push(()=>{
 // ---------- Equipaje, carritos, escaleras y cintas ----------
 const bagCols=['#b3262b','#1f4e8c','#2f2f2f','#d9a21b','#3a7d3f','#7a3d8f','#d9d9d9','#e26d1f'].map((c,i)=>M('Maleta '+i,c,.7));
 const ops=makeDetailGroup('Equipaje y operación de plataforma54',({box,cylinder})=>{
  const cartTrain=(x0,z0,n)=>{box('Tractor de equipaje54',x0-3.2,.8,z0,2.4,1.1,1.5,hyd);box('Cabina tractor54',x0-3.4,1.6,z0,1.2,.8,1.4,glass);for(const sx of [-1,1])for(const dx of [-.8,.8])cylinder('Llanta54',x0-3.2+dx,.32,z0+sx*.75,.32,.2,wheel).rotation.x=PI/2;
   for(let c=0;c<n;c++){const cx2=x0+c*3.3;box('Carro de equipaje54',cx2,.55,z0,3,.18,1.6,dark);box('Barra de carro54',cx2+1.6,.55,z0,.3,.1,.1,pole);for(const sx of [-1,1])for(const dx of [-1.1,1.1])cylinder('Rueda de carro54',cx2+dx,.2,z0+sx*.7,.2,.1,wheel).rotation.x=PI/2;
    for(let b=0;b<7;b++){const bw=.55+((b*7+c*3)%4)*.1,bh=.4+((b*5)%3)*.1;box('Maleta54',cx2-1+(b%4)*.7,.64+bh/2,z0-.35+(b>3?.7:0),bw,bh,.45,bagCols[(b+c*3)%8]);}}};
  cartTrain(-522,-186.2,3);cartTrain(-432,-186.4,3);
  // escalera de pasajeros y cinta de equipaje
  box('Escalera móvil54',-486,1.2,-183,1.6,.15,4.2,pole).rotation.x=-.5;box('Camión de escalera54',-486,.9,-179.5,2.4,1.4,2.8,line);
  box('Cinta de equipaje54',-512,1.5,-148,1,.2,6,dark).rotation.x=.4;box('Soporte de cinta54',-512,.7,-145.5,1.6,1.1,1.6,hyd);
  for(let b=0;b<4;b++)box('Maleta54',-512,1.35+b*.55,-147-b*1.1,.7,.45,.5,bagCols[b*2%8]).rotation.x=.4;
  // maletas y carritos de pasajeros frente al terminal
  for(let i=0;i<9;i++)box('Maleta de viajero54',-512+i*12.5+((i*5)%3),.35,-229.8,.5,.7,.3,bagCols[i%8]);
 });
 uvFix(ops);registerDetail31(ops,-470,-175,180);
 // ---------- Faros: mástiles de plataforma, luces de pista, baliza de la torre ----------
 const lampM=M('Lámpara encendida','#fff3c8',.4);lampM.emissiveColor=new B.Color3(1,.93,.7);
 const beaconM=M('Baliza roja','#ff2a2a',.4);beaconM.emissiveColor=new B.Color3(1,.1,.1);
 const lights=makeDetailGroup('Faros del aeropuerto54',({box,cylinder})=>{
  for(const [mx,mz] of [[-545,-196],[-500,-196],[-455,-196],[-410,-196],[-545,-142],[-455,-142],[-365,-158],[-600,-182]]){
   const fd=mz<-170?1:-1;cylinder('Base de mástil54',mx,.35,mz,.75,.7,curb);cylinder('Mástil bajo54',mx,5.7,mz,.3,10.6,pole);cylinder('Mástil alto54',mx,15.5,mz,.2,9,pole);
   cylinder('Plataforma de faros54',mx,20.1,mz,1.05,.18,steel);cylinder('Anillo de plataforma54',mx,20.7,mz,1,.08,steel);
   box('Marco de faros54',mx,21.2,mz+fd*.45,4,.16,.16,dark);box('Marco de faros54',mx,22.2,mz+fd*.45,4,.16,.16,dark);box('Soporte de faros54',mx,21.7,mz+fd*.3,.16,1.2,.16,dark);
   for(let q=0;q<4;q++)for(const yy of [21.2,22.2]){const hd=cylinder('Carcasa de foco54',mx-1.5+q,yy,mz+fd*.7,.34,.34,dark);hd.rotation.x=PI/2;const ln=cylinder('Lente de foco54',mx-1.5+q,yy,mz+fd*.9,.28,.06,lampM);ln.rotation.x=PI/2;}}
  for(let x=-680;x<=-318;x+=18)for(const z of [-127,-97]){cylinder('Base de luz de borde54',x,.04,z,.17,.08,steel);cylinder('Luz de borde54',x,.2,z,.11,.24,lampM);}
  for(let k=1;k<=10;k++){const x=-318+k*15;cylinder('Poste de aproximación54',x,.55,-112,.05,1.1,pole);cylinder('Luz de aproximación54',x,1.15,-112,.16,.14,lampM);for(const dz of [-3,-1.5,1.5,3])cylinder('Luz de barra54',x,.12,-112+dz,.09,.14,lampM);}
  for(let x=-668;x<-330;x+=16)for(const z of [-150.4,-135.6]){cylinder('Base de luz de rodaje54',x,.04,z,.12,.08,steel);cylinder('Luz de rodaje54',x,.15,z,.07,.2,lamp);}
  cylinder('Baliza de torre54',-385,38.6,-205,.5,.5,beaconM);cylinder('Pararrayos54',-385,36.9,-205,.05,3,pole);
  for(let x=-540;x<-400;x+=14){cylinder('Foco de fachada54',x,.3,-228.2,.16,.3,lampM);}
 });
 registerDetail31(lights,-480,-180,380);
 if(stage42.addHalo54){for(const [mx,mz] of [[-545,-196],[-500,-196],[-455,-196],[-410,-196],[-545,-142],[-455,-142],[-365,-158],[-600,-182]])stage42.addHalo54(mx,21.7,mz+(mz<-170?.9:-.9),11);stage42.addHalo54(-385,38.6,-205,5);}
 {let on=true,t=0;scene.onBeforeRenderObservable.add(()=>{t+=scene.getEngine().getDeltaTime();if(t>700){t=0;on=!on;beaconM.emissiveColor=on?new B.Color3(1,.1,.1):new B.Color3(.08,0,0);}});}
 // ---------- Malla perimetral texturizada y garita de acceso ----------
 {const mt=new B.DynamicTexture('Malla ciclón54',{width:128,height:128},scene,true),c=mt.getContext();c.clearRect(0,0,128,128);c.strokeStyle='#cfd4d8';c.lineWidth=3;for(let i=-1;i<=4;i++){c.beginPath();c.moveTo(i*32,0);c.lineTo(i*32+128,128);c.stroke();c.beginPath();c.moveTo(i*32+128,0);c.lineTo(i*32,128);c.stroke();}mt.hasAlpha=true;mt.update(false);
  const fm=new B.StandardMaterial('Malla ciclón54',scene);fm.diffuseTexture=mt;fm.useAlphaFromDiffuseTexture=true;fm.backFaceCulling=false;fm.emissiveColor=new B.Color3(.45,.47,.5);fm.alphaCutOff=.4;fm.transparencyMode=B.Material.MATERIAL_ALPHATEST;
  const fenceRoot=new B.TransformNode('Malla perimetral del aeropuerto54',scene);
  const run=(x,z,len,rotY)=>{const pl=B.MeshBuilder.CreatePlane('Malla54',{width:len,height:2.2},scene);pl.position.set(x,1.1,z);pl.rotation.y=rotY;const m=fm.clone('Malla ciclón54 '+len);m.diffuseTexture=mt.clone();m.diffuseTexture.uScale=len/2.2;m.diffuseTexture.vScale=1;m.diffuseTexture.hasAlpha=true;pl.material=m;pl.parent=fenceRoot;pl.isPickable=false;};
  run((X0+X1)/2,-96.4,X1-X0,0);run(X0+.05,-190.5,189,PI/2);run((X0+X1)/2-60,-285.6,X1-X0-120,0);
  fenceRoot.metadata={x31:-478,z31:-190,r31:330};district31.roots.push(fenceRoot);}
 const gate=makeDetailGroup('Garita de acceso del aeropuerto54',({box})=>{
  box('Garita54',-300,1.5,-286.2,3.4,3,2.4,wall);box('Techo de garita54',-300,3.15,-286.2,4.2,.3,3.2,roof);box('Ventana de garita54',-300,1.8,-284.95,2.4,1,.08,glass);
  box('Brazo de barrera54',-300,1.1,-277.6,.12,.12,8,line);box('Franjas de barrera54',-300,1.1,-277.6,.13,.13,1.2,hyd);box('Poste de barrera54',-300,.55,-281.6,.3,1.1,.3,pole);
  box('Arco de entrada54',-312,3.5,-275,.6,7,.6,steel);box('Arco de entrada54',-312,3.5,-275+10.4,.6,7,.6,steel);box('Viga de arco54',-312,7.2,-269.8,.8,.7,11.2,band);
  box('Acera del camino54',-420,.05,-266.4,300,.1,2.4,curb);box('Acera del camino54',-420,.05,-283.6,300,.1,2.4,curb);addWorldBox(-300,-286.2,3.4,2.4);
 });
 uvFix(gate);registerDetail31(gate,-300,-278,120);
});
 later54.push(()=>{
 // ---------- Alambre de púas sobre la malla (frente al lado de Barrio Sandino, oeste y norte) ----------
 {const wire=makeDetailGroup('Alambre de púas54',({box})=>{
   const strands=(x0,z0,len,alongX,out)=>{
    // postes inclinados hacia afuera cada 5 m con 4 hilos y púas
    for(let t=0;t<=len;t+=5){const x=alongX?x0+t:x0,z=alongX?z0:z0+t;
     const ax=alongX?0:out,az=alongX?out:0;
     box('Brazo de púas54',x+ax*.28,2.45,z+az*.28,alongX?.09:.7,.09,alongX?.7:.09,pole).rotation[alongX?'x':'z']=alongX?-out*.5:out*.5;
     box('Poste de púas54',x,2.3,z,.1,.6,.1,pole);}
    for(const [o,y] of [[-.05,2.22],[.3,2.5],[.55,2.74],[-.05,2.58]]){
     const bx=alongX?x0+len/2:x0+out*o,bz=alongX?z0+out*o:z0+len/2;
     box('Hilo de púas54',bx,y,bz,alongX?len:.05,.05,alongX?.05:len,pole);
     for(let t=1;t<len;t+=4){const px=alongX?x0+t:x0+out*o,pz=alongX?z0+out*o:z0+t;
      box('Púa54',px,y,pz,.26,.05,.05,pole).rotation.y=.8;box('Púa54',px,y,pz,.26,.05,.05,pole).rotation.y=-.8;}}
    // espirales de concertina en el hilo bajo
    for(let t=.5;t<len;t+=3.4){const px=alongX?x0+t:x0+out*.1,pz=alongX?z0+out*.1:z0+t;box('Concertina54',px,2.4,pz,.04,.34,.34,pole).rotation[alongX?'y':'x']=.0;}
   };
   const links=(x0,z0,len,alongX)=>{
    for(const y of [.12,1.05,2.1])box('Riel de malla54',alongX?x0+len/2:x0,y,alongX?z0:z0+len/2,alongX?len:.06,.07,alongX?.06:len,pole);
    for(let t=0;t<=len;t+=2.4)box('Alambre vertical54',alongX?x0+t:x0,1.1,alongX?z0:z0+t,.025,2.05,.025,pole);
   };
   links(X0,-96.4,X1-X0,true);links(X0,-285.6,X1-X0-120,true);links(X0,-285.6,189.2,false);
   strands(X0,-96.4,X1-X0,true,1);          // sur: mira hacia Barrio Sandino
   strands(X0-.0,-285.6,X1-X0-120,true,-1); // norte
   strands(X0,-285.6,189.2,false,-1);       // oeste
  });
  registerDetail31(wire,-478,-190,340);}
 // ---------- Nombres y matrículas en los aviones ----------
 {const names=[['VOLCÁN AIR','YN-VAA',planes[0],-505,-168,PI,38],['LAGO XOLOTLÁN','YN-LXB',planes[1],-466,-170,PI,38],['NICA JET','YN-NJC',planes[2],-428,-168,PI,32],['MOMOTOMBO AIR','YN-MAD',planes[3],-335,-143,-PI/2,38]];
  for(const [nm,reg,root,px,pz,th,len] of names){const T=new B.DynamicTexture('Nombre de avión54',{width:1024,height:128},scene,true),c=T.getContext();c.clearRect(0,0,1024,128);c.fillStyle=th===PI&&nm[0]==='V'?'#1f4e8c':'#b8282b';c.font='bold 92px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText(nm,512,66);T.hasAlpha=true;T.update(false);
   const m=new B.StandardMaterial('Nombre de avión54',scene);m.diffuseTexture=T;m.useAlphaFromDiffuseTexture=true;m.emissiveColor=new B.Color3(.85,.85,.85);m.backFaceCulling=true;
   const T2=new B.DynamicTexture('Matrícula54',{width:512,height:96},scene,true),c2=T2.getContext();c2.clearRect(0,0,512,96);c2.fillStyle='#222';c2.font='bold 64px Arial';c2.textAlign='center';c2.textBaseline='middle';c2.fillText(reg,256,50);T2.hasAlpha=true;T2.update(false);
   const m2=new B.StandardMaterial('Matrícula54',scene);m2.diffuseTexture=T2;m2.useAlphaFromDiffuseTexture=true;m2.emissiveColor=new B.Color3(.7,.7,.7);
   const cs=cosr(th),sn=sinr(th),W=(lx,lz)=>[px+lx*cs+lz*sn,pz-lx*sn+lz*cs];
   for(const sdn of [-1,1]){const mk=(mat,w,h,lz,ly)=>{const pl=B.MeshBuilder.CreatePlane('Rótulo54',{width:w,height:h},scene),q=W(sdn*2.0,lz);pl.position.set(q[0],3.9+ly,q[1]);pl.rotation.y=th+(sdn>0?-PI/2:PI/2);pl.rotation.z=PI;pl.material=mat;pl.parent=root;pl.isPickable=false;};
    mk(m,len*.42,len*.42/8,2,.2);mk(m2,5,5*96/512,-len/2+7,.2);}}}
});
 data.places.push(['Aeropuerto Internacional Augusto C. Sandino',-470,-212]);
 applyTex54();
 stage42.airport54.planes=planes.length;
 later54.forEach((fn,i)=>setTimeout(()=>{try{fn();}catch(e){stage42.airport54['err'+i]=String(e);}},1800+i*1500));
 setTimeout(()=>{try{let n=0;const re=/aeropuerto|sandino|barriada|Calles de tierra|Pista y plataformas|Hangares|Servicios y entorno|Faros del/i;for(const m of scene.meshes){if(m.billboardMode||m.skeleton||m.isWorldMatrixFrozen||!re.test(m.name||''))continue;let a=m,ok=true;while(a){if(a.animations&&a.animations.length){ok=false;break;}a=a.parent;}if(!ok)continue;m.freezeWorldMatrix();m.doNotSyncBoundingInfo=true;n++;}stage42.airport54.frozen=n;}catch(e){stage42.airport54.errFreeze=String(e);}},1800+later54.length*1500+3500);
}
