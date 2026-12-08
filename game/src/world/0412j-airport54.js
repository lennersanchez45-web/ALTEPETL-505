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
  tank=M('Tanque','#d9d9d2',.6,.3),wheel=M('Llanta','#18191b',.9);
 // paneles solares con cuadrícula
 const panel=M('Panel solar','#1d3358',.35,.4);
 {const t=new B.DynamicTexture('Cuadrícula solar54',{width:256,height:256},scene,false),c=t.getContext();c.fillStyle='#1b2f55';c.fillRect(0,0,256,256);c.strokeStyle='#8fa8d0';c.lineWidth=2;for(let i=0;i<=8;i++){c.beginPath();c.moveTo(i*32,0);c.lineTo(i*32,256);c.stroke();c.beginPath();c.moveTo(0,i*32);c.lineTo(256,i*32);c.stroke();}t.update(false);panel.albedoTexture=t;panel.albedoColor=new B.Color3(1,1,1);}
 const carCols=['#161616','#b3262b','#d9d9d9','#2f4b7a','#7c7f84','#e8e8e8','#1c3d2a','#8a5a2b'].map((c,i)=>M('Carro '+i,c,.35,.35));
 const X0=-690,X1=-266,cx=-470,cz=-212;
 // Texturas del juego (asfalto, concreto, pasto, muro) proyectadas en coordenadas de mundo.
 const uvScale=new Map([[asph,6],[apron,5],[grassM,4],[wall,4],[hang,4],[curb,3]]);
 for(const [m,sc] of uvScale)m.metadata={...(m.metadata||{}),uv54:sc};
 const texTries={n:0};
 function applyTex54(){
  const T=stage42.textures||{};let pending=false;
  const put=(mat,fam,sc,tint)=>{if(T[fam]?.diff)surface42(mat,fam,sc,tint);else pending=true;};
  put(asph,'asphalt_02',6,'#b4b7ba');put(apron,'concrete_pavement',5,'#d2d2cc');put(grassM,'aerial_grass_rock',4,'#86c24f');put(curb,'concrete_pavement',3,'#e0ded6');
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
  box('Césped base54',-478,.008,-190,424,.012,188,grassM);
  // jardines con pasto verde
  for(const gx of [-541,-399]){box('Jardín54',gx,.03,-247,36,.05,30,grassM);}
  box('Jardín frente54',cx,.03,-262.5,110,.05,3,grassM);
  box('Jardín del camino54',-590,.03,-262,140,.05,12,grassM);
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
  const tx=-385,tz=-205;box('Fuste de la torre54',tx,15,tz,5,30,5,wall);box('Cabina de control54',tx,31.5,tz,10,3.4,10,glass);box('Techo de torre54',tx,33.7,tz,11.5,.6,11.5,roof);box('Antena54',tx+3,36.6,tz+3,.15,5,.15,pole);box('Base de torre54',tx,.4,tz,7,.8,7,band);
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
  // bus amarillo
  box('Bus54',-492,1.9,-268.2,11,2.5,2.6,bus);box('Ventanas del bus54',-492,2.3,-266.9,9.8,.9,.08,dark);box('Ventanas del bus54',-492,2.3,-269.5,9.8,.9,.08,dark);box('Franja del bus54',-492,1.2,-266.88,11,.2,.05,dark);
  for(const wx of [-495,-489])for(const wz of [-266.9,-269.5])box('Llanta bus54',wx,.55,wz,1.1,1.1,.3,wheel);
 });
 uvFix(lot);
 registerDetail31(lot,-470,-245,170);
 // ---------- Hangares, tanques, cercas, luces ----------
 const yard=makeDetailGroup('Hangares y cerca del aeropuerto54',({box,cylinder})=>{
  for(const hx of [-610,-572]){const hz=-198,w=32,d=22,h=8;
   box('Hangar54',hx,h/2,hz,w,h,d,hang);
   for(const s of [-1,1]){const r=box('Techo de hangar54',hx,h+1.1,hz+s*d*.25,w+1,.3,d*.52,roof);r.rotation.x=-s*.12;}
   box('Portón de hangar54',hx,3.4,hz-d/2-.08,22,6.8,.2,dark);addWorldBox(hx,hz,w,d);}
  for(let k=0;k<3;k++){cylinder('Tanque de combustible54',-650+k*6,3.1,-215,2.5,6.2,tank);}addWorldBox(-644,-215,18,6);
  for(let x=X0;x<=X1;x+=10){box('Poste de cerca54',x,1,-285.5,.12,2,.12,pole);box('Poste de cerca54',x,1,-96.5,.12,2,.12,pole);}
  box('Malla54',(X0+X1)/2,1,-96.5,X1-X0,1.8,.04,mesh);
  for(let z=-285;z<=-96;z+=10)box('Poste de cerca54',X0,1,z,.12,2,.12,pole);
  box('Malla54',X0,1,-190.5,.04,1.8,189,mesh);
  for(let x=-675;x<-318;x+=24)for(const z of [-128.4,-95.6]){box('Luz de pista54',x,.2,z,.18,.4,.18,yel);}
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
  for(let x=-670;x<-325;x+=12)for(const z of [-150.5,-135.5])box('Luz azul54',x,.18,z,.2,.36,.2,lamp);
  box('Cabina PAPI54',-350,.4,-122,6,.8,1,hang);
 });
 uvFix(env);
 registerDetail31(env,-480,-190,380);
 // ---------- Aviones ----------
 const jet=(id,px,pz,th,livery,len=38)=>makeDetailGroup('Avión '+id,({box,cylinder,add})=>{
  const c=cosr(th),s=sinr(th),W=(lx,lz)=>[px+lx*c+lz*s,pz-lx*s+lz*c];
  const put=(m,lx,lz,ry=0)=>{const p=W(lx,lz);m.position.x=p[0];m.position.z=p[1];m.rotation.y=th+ry;return m;};
  const R=1.9,y0=3.1;
  const f=cylinder('Fuselaje54',0,y0,0,R,len,fuse);f.rotation.x=PI/2;put(f,0,0);
  const noseM=add(B.MeshBuilder.CreateCylinder('Morro54',{height:5,diameterTop:.5,diameterBottom:R*2,tessellation:20},scene),fuse);noseM.rotation.x=PI/2;noseM.position.y=y0;put(noseM,0,len/2+2.5);
  const tail=add(B.MeshBuilder.CreateCylinder('Cola54',{height:8,diameterTop:.9,diameterBottom:R*2,tessellation:20},scene),fuse);tail.rotation.x=-PI/2;tail.position.y=y0+.5;put(tail,0,-len/2-4);
  put(box('Parabrisas54',0,y0+.55,0,2.4,.55,.5,dark),0,len/2+3.4);
  for(const sd of [-1,1]){
   for(let q=0;q<Math.floor(len*.62/1.1);q++)put(box('Ventanilla54',0,y0+.55,0,.05,.38,.52,dark),sd*(R+.03),len*.31-q*1.1-.5);
   put(box('Ventana de cabina54',0,y0+.7,0,.05,.4,.9,dark),sd*(R*.9),len/2+1.6);
   put(box('Vientre54',0,y0-R+.15,0,R*1.4,.4,len*.8,pole),0,0);
   put(box('Franja de librea54',0,y0-.3,0,.05,.45,len*.9,livery),sd*(R+.04),0);
   const wing=box('Ala54',0,y0-.9,0,16,.34,5.2,fuse);put(wing,sd*(R+8),-.5,sd*.42);
   put(box('Punta de ala54',0,y0-.3,0,.3,1.6,2,livery),sd*(R+15.4),-4.5);
   const eng=cylinder('Turbina54',0,y0-2.0,0,.95,3.8,pole);eng.rotation.x=PI/2;put(eng,sd*(R+5.3),1.6);
   const cone=cylinder('Entrada de turbina54',0,y0-2.0,0,.55,.3,dark);cone.rotation.x=PI/2;put(cone,sd*(R+5.3),3.6);
   put(box('Estabilizador54',0,y0+1.1,0,6.5,.26,2.6,fuse),sd*(R+2.2),-len/2-2.2,sd*.3);
  }
  put(box('Deriva54',0,y0+3.9,0,.38,5.4,4.8,livery),0,-len/2-2.6).rotation.x=-.22;
  put(box('Puerta54',0,y0+.1,0,.06,1.9,1.1,dark),-R-.03,len/2-3.5);put(box('Puerta de carga54',0,y0+.1,0,.06,1.6,1.4,line),R+.03,-len/2+9);
  put(box('Cenefa de cola54',0,y0+2.2,0,.42,.7,4.9,fuse),0,-len/2-2.8).rotation.x=-.22;
  for(const [lx,lz,rr] of [[0,len/2-3,.34],[-1.6,-1,.5],[1.6,-1,.5]]){put(box('Pata de tren54',0,y0-1.7,0,.2,1.7,.2,pole),lx,lz);const wl=cylinder('Rueda54',0,.55,0,rr,.5,wheel);wl.rotation.z=PI/2;put(wl,lx,lz);}
  const across=Math.abs(s)>.7;addWorldBox(px,pz,across?len:4.4,across?4.4:len);const wp=W(0,-.5);addWorldBox(wp[0],wp[1],across?5.5:34,across?34:5.5);
 });
 const small=(id,px,pz,th)=>makeDetailGroup('Avioneta '+id,({box,cylinder})=>{
  const c=cosr(th),s=sinr(th),W=(lx,lz)=>[px+lx*c+lz*s,pz-lx*s+lz*c];
  const put=(m,lx,lz)=>{const p=W(lx,lz);m.position.x=p[0];m.position.z=p[1];m.rotation.y=th;return m;};
  const f=cylinder('Fuselaje avioneta54',0,1.5,0,.65,8,fuse);f.rotation.x=PI/2;put(f,0,0);
  put(box('Ala avioneta54',0,2.5,0,11,.15,1.7,red),0,.8);put(box('Cola54',0,1.8,0,3,.12,1.1,fuse),0,-3.8);put(box('Deriva54',0,2.3,0,.12,1.5,1.1,red),0,-3.8);
  put(box('Hélice54',0,1.5,0,.12,2.3,.18,dark),0,4.3);put(box('Parabrisas54',0,1.9,0,1.1,.5,.5,glass),0,1.4);
  for(const sd of [-1,1])put(cylinder('Rueda54',0,.3,0,.25,.2,wheel),sd*1.1,1.2).rotation.z=PI/2;put(cylinder('Rueda54',0,.3,0,.2,.2,wheel),0,3.2).rotation.z=PI/2;
  addWorldBox(px,pz,11,8);
 });
 const planes=[jet('A',-505,-168,PI,blue),jet('B',-466,-170,PI,red),jet('C',-428,-168,PI,blue,32),jet('D',-335,-143,-PI/2,red),small('1',-395,-160,PI),small('2',-383,-166,PI),small('3',-640,-160,PI)];
 for(const p of planes)registerDetail31(p,-470,-165,260);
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

 // ---------- Árboles y palmeras reales del juego ----------
 {const srcs=stage42.sources||[],t0=srcs.find(r=>r.name==='Fuente árbol tropical42 0'),t1=srcs.find(r=>r.name==='Fuente árbol tropical42 1'),pm=srcs.find(r=>r.name==='Fuente palma42');
  let sd=5440;const rnd=()=>{sd=(Math.imul(sd,1664525)+1013904223)>>>0;return sd/4294967296;};
  const plant=(src,x,z,sc)=>{if(!src||!inWorld(x,z)||blocked(x,z,.4,null,true))return;const r=new B.TransformNode('Árbol del aeropuerto54',scene);r.position.set(x,groundAt(x,z),z);r.rotation.y=rnd()*6.28;r.scaling.setAll(sc);for(const m0 of src.getChildMeshes()){const m=m0.createInstance('Árbol aeropuerto54 '+m0.name);m.parent=r;m.setEnabled(true);m.receiveShadows=true;m.isPickable=false;}r.metadata={x31:x,z31:z,r31:150};district31.roots.push(r);addWorldBox(x,z,.35,.35);};
  for(let x=-282;x>-650;x-=15)plant(pm,x,-265.6,.85+rnd()*.25);
  for(let x=-290;x>-650;x-=19)plant(pm,x+6,-284.2,.85+rnd()*.25);
  for(const gx of [-541,-399])for(let i=0;i<5;i++)plant(i%2?t0:t1,gx+(rnd()-.5)*30,-247+(rnd()-.5)*24,.85+rnd()*.5);
  for(let i=0;i<6;i++)plant(pm,-668+i*20,-232,.9+rnd()*.2);
  for(const [x,z] of [[-505,-226],[-435,-226],[-362,-226],[-355,-196],[-304,-196],[-310,-230],[-630,-216],[-600,-216]])plant(rnd()<.5?t0:t1,x,z,1+rnd()*.3);
  for(let x=-540;x<-380;x+=22)plant(pm,x,-228.4,.8);
 }
 // ---------- Carros reales de la ciudad ----------
 const real=[['hilux',-512,-253,PI],['landcruiser',-497,-253,PI],['pulsar',-482,-253,0],['taypan',-457,-253,PI],['hilux',-437,-253,0],['pulsar',-507,-241,0],['taypan',-487,-241,PI],['landcruiser',-462,-241,0],['mototaxi-roja',-452,-229.8,PI/2],['mototaxi-roja',-446,-229.8,PI/2]];
 if(typeof createVehicle==='function')real.forEach(([n,x,z,h],i)=>{try{const v=createVehicle(n,x,z,h,1500+i);v.traffic=false;}catch(e){stage42.airport54.carErr=String(e);}});
 // ---------- Trabajadores, pasajeros y personal ----------
 if(typeof createPerson==='function'){const crew=[[-500,-187,'x',-503,-487,true],[-466,-186,'x',-470,-452,true],[-430,-186,'x',-434,-420,true],[-455,-175,'z',-181,-163,true],[-495,-149,'x',-500,-480,true],[-445,-190,'z',-193,-181,true],
   [-500,-229.4,'x',-515,-480,false],[-470,-229.4,'x',-480,-440,false],[-440,-229.4,'x',-455,-420,false],[-462,-229.4,'x',-470,-450,false],[-485,-236,'z',-238,-226,false]];
  crew.forEach(([x,z,ax,mn,mx,work],i)=>{try{const p=createPerson(140+i,false,work);p.root.position.set(x,groundAt(x,z),z);p.path={x,z,min:mn,max:mx,axis:ax};p.direction=i%2?1:-1;p.root.rotation.y=ax==='x'?(p.direction>0?-PI/2:PI/2):(p.direction>0?PI:0);p.brain25={state:'walk',lane:ax==='x'?z:x,goal:p.direction>0?mx:mn,wait:0,decision:(i%7)*.035,animation:0,patience:1.5,pace:.96+(i%7)*.06};p.lifeV4Active=true;pedestrians.push(p);}catch(e){stage42.airport54.peopleErr=String(e);}});}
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
 const lights=makeDetailGroup('Faros del aeropuerto54',({box})=>{
  for(const [mx,mz] of [[-545,-196],[-500,-196],[-455,-196],[-410,-196],[-545,-142],[-455,-142],[-365,-158],[-600,-182]]){box('Mástil de faro54',mx,10,mz,.45,20,.45,pole);box('Cabezal de faros54',mx,20.4,mz,3.4,.5,1,dark);for(let q=0;q<4;q++)box('Foco54',mx-1.2+q*.8,20.1,mz-.55,.55,.4,.15,lampM);}
  for(let x=-680;x<=-318;x+=18)for(const z of [-127,-97])box('Luz de borde de pista54',x,.22,z,.3,.44,.3,lampM);
  for(let k=1;k<=10;k++)box('Luz de aproximación54',-318+k*15,.5,-112,.4,1,.4,lampM);
  for(let x=-668;x<-330;x+=16)for(const z of [-150.4,-135.6])box('Luz de rodaje54',x,.2,z,.3,.4,.3,lamp);
  box('Baliza de torre54',-385,37.4,-205,1,.6,1,beaconM);
  for(let x=-540;x<-400;x+=14)box('Foco de fachada54',x,.4,-228.2,.5,.25,.25,lampM);
 });
 registerDetail31(lights,-480,-180,380);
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
 // ---------- Nombres y matrículas en los aviones ----------
 {const names=[['VOLCÁN AIR','YN-VAA',planes[0],-505,-168,PI,38],['LAGO XOLOTLÁN','YN-LXB',planes[1],-466,-170,PI,38],['NICA JET','YN-NJC',planes[2],-428,-168,PI,32],['MOMOTOMBO AIR','YN-MAD',planes[3],-335,-143,-PI/2,38]];
  for(const [nm,reg,root,px,pz,th,len] of names){const T=new B.DynamicTexture('Nombre de avión54',{width:1024,height:128},scene,true),c=T.getContext();c.clearRect(0,0,1024,128);c.fillStyle=th===PI&&nm[0]==='V'?'#1f4e8c':'#b8282b';c.font='bold 92px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText(nm,512,66);T.hasAlpha=true;T.update(false);
   const m=new B.StandardMaterial('Nombre de avión54',scene);m.diffuseTexture=T;m.useAlphaFromDiffuseTexture=true;m.emissiveColor=new B.Color3(.85,.85,.85);m.backFaceCulling=true;
   const T2=new B.DynamicTexture('Matrícula54',{width:512,height:96},scene,true),c2=T2.getContext();c2.clearRect(0,0,512,96);c2.fillStyle='#222';c2.font='bold 64px Arial';c2.textAlign='center';c2.textBaseline='middle';c2.fillText(reg,256,50);T2.hasAlpha=true;T2.update(false);
   const m2=new B.StandardMaterial('Matrícula54',scene);m2.diffuseTexture=T2;m2.useAlphaFromDiffuseTexture=true;m2.emissiveColor=new B.Color3(.7,.7,.7);
   const cs=cosr(th),sn=sinr(th),W=(lx,lz)=>[px+lx*cs+lz*sn,pz-lx*sn+lz*cs];
   for(const sdn of [-1,1]){const mk=(mat,w,h,lz,ly)=>{const pl=B.MeshBuilder.CreatePlane('Rótulo54',{width:w,height:h},scene),q=W(sdn*2.0,lz);pl.position.set(q[0],3.9+ly,q[1]);pl.rotation.y=th+(sdn>0?-PI/2:PI/2);pl.rotation.z=PI;pl.material=mat;pl.parent=root;pl.isPickable=false;};
    mk(m,len*.42,len*.42/8,2,.2);mk(m2,5,5*96/512,-len/2+7,.2);}}}
 data.places.push(['Aeropuerto Internacional Augusto C. Sandino',-470,-212]);
 applyTex54();
 stage42.airport54.planes=planes.length;
}
