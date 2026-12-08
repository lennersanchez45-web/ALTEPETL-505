// Etapa 54: Aeropuerto Internacional Augusto C. Sandino en el terreno vacío al oeste del Puerto Salvador Allende.
function installAirport54(){
 if(stage42.airport54)return;stage42.airport54={ok:true};
 const a=assetMats,PI=Math.PI;
 const asph=pbr('Asfalto de aeropuerto54','#3a3d3f',.97),apron=pbr('Losa de plataforma54','#77797a',.95),line=pbr('Pintura de pista54','#eeeeea',.9),
  yel=pbr('Pintura amarilla54','#e0b72e',.9),wall=pbr('Terminal blanca54','#e9e6dc',.88),band=pbr('Franja terminal54','#2b5d8a',.8),
  glass=pbr('Vidrio de terminal54','#5f93b8',.1,.15),dark=pbr('Marco oscuro54','#25292d',.7),roof=pbr('Techo terminal54','#b9bcbc',.8),
  fuse=pbr('Fuselaje54','#f2f2ee',.45,.2),blue=pbr('Librea azul54','#1f4e8c',.5,.2),red=pbr('Librea roja54','#b8282b',.5,.2),
  hang=pbr('Hangar54','#8f9aa0',.75,.3),pole=pbr('Poste54','#777c80',.6,.4),orange=pbr('Manga de viento54','#e8721c',.9),
  grassM=pbr('Pasto aeropuerto54','#6b8f46',.98),mesh=pbr('Cerca perimetral54','#8d9296',.7,.5);
 const X0=-690,X1=-266;
 // ---------- Pista, calle de rodaje, plataforma y accesos ----------
 const ground=makeDetailGroup('Pista y plataformas del aeropuerto54',({box})=>{
  box('Camino de acceso54',(X0+X1)/2+60,.017,-275,X1-X0-120,.03,12,asph);
  for(let x=-640;x<-270;x+=14)box('Raya del camino54',x,.036,-275,5,.01,.25,yel);
  box('Estacionamiento54',-470,.017,-247,110,.03,30,asph);
  for(let i=0;i<22;i++){box('Raya de plaza54',-520+i*5,.036,-252,.14,.01,4.2,line);box('Raya de plaza54',-520+i*5,.036,-242,.14,.01,4.2,line);}
  box('Plataforma54',-470,.02,-168,150,.03,44,apron);
  box('Calle de rodaje54',-500,.017,-143,380,.03,14,asph);
  box('Enlace de rodaje54',-470,.017,-143,16,.03,44,asph);
  box('Pista54',-500,.017,-112,380,.03,30,asph);
  for(let x=-675;x<-315;x+=18)box('Eje de pista54',x,.036,-112,9,.01,.5,line);
  for(const s of [-1,1]){const tx=s<0?-680:-320;for(let k=-5;k<=5;k++)if(k)box('Umbral54',tx+(s<0?1:-1)*5,.036,-112+k*2.4,10,.01,1.2,line);}
  for(const z of [-126.2,-97.8])for(let x=-680;x<-318;x+=4)box('Borde de pista54',x,.036,z,3,.01,.35,line);
  for(let x=-640;x<-330;x+=20)box('Eje de rodaje54',x,.036,-143,8,.01,.3,yel);
  box('Raya de parada54',-470,.036,-190.6,150,.01,.35,yel);
  box('Pasto del aeropuerto54',-480,.006,-205,420,.01,6,grassM);
 });
 registerDetail31(ground,-480,-180,330);
 // ---------- Terminal ----------
 const terminal=makeDetailGroup('Terminal del aeropuerto54',({box})=>{
  const cx=-470,cz=-212,w=100,d=28,h=12;
  box('Cuerpo de terminal54',cx,h/2,cz,w,h,d,wall);
  box('Franja azul54',cx,h-1.2,cz-d/2-.05,w+.2,1.6,.15,band);
  box('Cristalera norte54',cx,3.4,cz-d/2-.06,w-6,5.2,.12,glass);
  box('Cristalera sur54',cx,3.4,cz+d/2+.06,w-6,5.2,.12,glass);
  box('Ventanas superiores54',cx,8.3,cz-d/2-.06,w-6,2.2,.12,glass);
  box('Ventanas superiores54',cx,8.3,cz+d/2+.06,w-6,2.2,.12,glass);
  box('Techo terminal54',cx,h+.25,cz,w+2,.5,d+2,roof);
  box('Marquesina de entrada54',cx,6.3,cz-d/2-3.4,56,.5,6.4,roof);
  for(let i=0;i<8;i++)box('Columna de marquesina54',cx-24.5+i*7,3.1,cz-d/2-6,.5,6.2,.5,pole);
  for(let i=0;i<3;i++){const bx=cx-24+i*24;box('Pasarela de embarque54',bx,3.6,cz+d/2+7,3,3,14,wall);box('Cabina de pasarela54',bx,3.6,cz+d/2+15.2,4.2,3.3,2.4,dark);}
  // torre de control
  const tx=-385,tz=-205;box('Fuste de la torre54',tx,15,tz,5,30,5,wall);box('Cabina de control54',tx,31.5,tz,10,3.4,10,glass);box('Techo de torre54',tx,33.7,tz,11.5,.6,11.5,roof);box('Antena54',tx+3,36.6,tz+3,.15,5,.15,pole);box('Base de torre54',tx,.4,tz,7,.8,7,band);
  addWorldBox(cx,cz,w,d);addWorldBox(tx,tz,6,6);
 });
 registerDetail31(terminal,-440,-212,200);
 // ---------- Hangares, tanques, cercas, luces ----------
 const yard=makeDetailGroup('Hangares y cerca del aeropuerto54',({box,cylinder})=>{
  for(const hx of [-610,-572]){const hz=-198,w=32,d=22,h=8;
   box('Hangar54',hx,h/2,hz,w,h,d,hang);
   for(const s of [-1,1]){const r=box('Techo de hangar54',hx,h+1.1,hz+s*d*.25,w+1,.3,d*.52,roof);r.rotation.x=-s*.12;}
   box('Portón de hangar54',hx,3.4,hz-d/2-.08,22,6.8,.2,dark);addWorldBox(hx,hz,w,d);}
  for(let k=0;k<3;k++){cylinder('Tanque de combustible54',-650+k*6,3.1,-215,5,6.2,pbr('Tanque54','#d9d9d2',.6,.3));}addWorldBox(-644,-215,18,6);
  for(let x=X0;x<=X1;x+=10){box('Poste de cerca54',x,1,-285.5,.12,2,.12,pole);box('Poste de cerca54',x,1,-96.5,.12,2,.12,pole);}
  box('Malla54',(X0+X1)/2,1,-96.5,X1-X0,1.8,.04,mesh);
  for(let z=-285;z<=-96;z+=10)box('Poste de cerca54',X0,1,z,.12,2,.12,pole);
  box('Malla54',X0,1,-190.5,.04,1.8,189,mesh);
  for(let x=-675;x<-318;x+=24)for(const z of [-128.4,-95.6]){box('Luz de pista54',x,.2,z,.18,.4,.18,yel);}
  box('Mástil de manga54',-330,3,-136,.12,6,.12,pole);box('Manga de viento54',-329,5.6,-136,2.4,.7,.7,orange);
 });
 registerDetail31(yard,-480,-190,330);
 // ---------- Aviones ----------
 const jet=(root,cx,cz,th,livery,len=40)=>makeDetailGroup('Avión '+root,({box,cylinder})=>{
  const c=Math.cos(th),s=Math.sin(th),W=(lx,lz)=>[cx+lx*c+lz*s,cz-lx*s+lz*c];
  const put=(m,lx,lz,ry=0)=>{const p=W(lx,lz);m.position.x=p[0];m.position.z=p[1];m.rotation.y=th+ry;return m;};
  const f=cylinder('Fuselaje54',0,3.3,0,4,len,fuse);f.rotation.x=PI/2;put(f,0,0);
  const nose=cylinder('Morro54',0,3.3,0,2.6,4,fuse);nose.rotation.x=PI/2;put(nose,0,len/2+1.6);
  put(box('Parabrisas54',0,3.7,0,2.2,.6,.4,dark),0,len/2+2.4);
  for(const sd of [-1,1]){put(box('Ventanillas54',sd*2.02,3.9,0,.05,.5,len*.6,dark),0,2);put(box('Franja de librea54',sd*2.03,3.1,0,.05,.5,len*.9,livery),0,0);
   const wing=box('Ala54',0,2.6,0,17,.35,6.5,fuse);put(wing,sd*9.5,1,sd*-.3);
   put(cylinder('Turbina54',0,1.5,0,1.9,3.6,pole),sd*7.2,3.4).rotation.x=PI/2;
   put(box('Estabilizador54',0,4.2,0,6,.25,2.6,fuse),sd*3.6,-len/2+1,sd*-.2);}
  put(box('Deriva54',0,6.6,0,.4,6,5,livery),0,-len/2+1.4).rotation.x=-.18;
  for(const [lx,lz,hh] of [[0,len/2-5,1.2],[-2,-1,1.2],[2,-1,1.2]]){put(cylinder('Tren de aterrizaje54',0,.9,0,.5,1.8,dark),lx,lz);put(cylinder('Llantas54',0,.45,0,1,.6,dark),lx,lz).rotation.z=PI/2;}
  const across=Math.abs(s)>.7;addWorldBox(cx,cz,across?len:5,across?5:len);addWorldBox(...W(0,1),across?7:36,across?36:7);
 });
 const small=(root,cx,cz,th)=>makeDetailGroup('Avioneta '+root,({box,cylinder})=>{
  const c=Math.cos(th),s=Math.sin(th),W=(lx,lz)=>[cx+lx*c+lz*s,cz-lx*s+lz*c];
  const put=(m,lx,lz)=>{const p=W(lx,lz);m.position.x=p[0];m.position.z=p[1];m.rotation.y=th;return m;};
  const f=cylinder('Fuselaje avioneta54',0,1.5,0,1.4,8,fuse);f.rotation.x=PI/2;put(f,0,0);
  put(box('Ala avioneta54',0,2.5,0,11,.15,1.7,red),0,.8);put(box('Cola54',0,1.8,0,3,.12,1.1,fuse),0,-3.8);put(box('Deriva54',0,2.3,0,.12,1.5,1.1,red),0,-3.8);
  put(box('Hélice54',0,1.5,0,.12,2.3,.18,dark),0,4.3);put(box('Parabrisas54',0,1.9,0,1.1,.5,.5,glass),0,1.4);
  for(const sd of [-1,1])put(cylinder('Rueda54',0,.3,0,.5,.2,dark),sd*1.1,1.2).rotation.z=PI/2;put(cylinder('Rueda54',0,.3,0,.4,.2,dark),0,3.2).rotation.z=PI/2;
  addWorldBox(cx,cz,11,8);
 });
 const planes=[jet('A',-505,-170,PI,blue),jet('B',-466,-172,PI,red),jet('C',-428,-170,PI,blue,32),jet('D',-335,-143,-PI/2,red),small('1',-395,-160,PI),small('2',-383,-166,PI),small('3',-640,-160,PI)];
 for(const p of planes)registerDetail31(p,-470,-165,260);
 // ---------- Letreros ----------
 const mkSign=(lines,x,y,z,w,h)=>{const hh=Math.round(1024*h/w),tex=new B.DynamicTexture('Letrero aeropuerto54',{width:1024,height:hh},scene,false),ctx=tex.getContext();ctx.fillStyle='#14365a';ctx.fillRect(0,0,1024,hh);ctx.fillStyle='#f4f1e6';const fs=Math.floor(hh/(lines.length+.6));ctx.font='bold '+fs+'px Arial';ctx.textAlign='center';ctx.textBaseline='middle';lines.forEach((t,i)=>ctx.fillText(t,512,hh*(i+.6)/(lines.length+.6)));tex.update(false);const m=new B.StandardMaterial('Letrero aeropuerto54',scene);m.diffuseTexture=tex;m.emissiveColor=new B.Color3(.35,.35,.35);m.backFaceCulling=true;const pl=B.MeshBuilder.CreatePlane('Letrero aeropuerto54',{width:w,height:h},scene);pl.position.set(x,y,z);pl.material=m;pl.rotation.z=Math.PI;pl.parent=terminal;pl.isPickable=false;return pl;};
 mkSign(['AEROPUERTO INTERNACIONAL','AUGUSTO C. SANDINO'],-470,10.1,-226.4,44,4.6);
 data.places.push(['Aeropuerto Internacional Augusto C. Sandino',-470,-212]);
 stage42.airport54.planes=planes.length;
}
