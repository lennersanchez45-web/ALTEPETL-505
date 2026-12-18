// Playa del Malecón: arena con grano y ondas, orilla mojada, espuma que va y viene
// y un tramo poco profundo por el que se puede caminar con el agua a las rodillas.
function installBeach53(){
 if(stage42.beach53)return;const state=stage42.beach53={wade:0,rings:[]};
 const X0=-700,X1=-184,Z0=-287,Z1=-304,Z2=-352,DEEP=-.62,SWIM=-.3;state.swim=0;
 const rng=(seed=5331)=>()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 // Arena: base dorada, manchas suaves, ondas del viento, granos y conchitas.
 const mkSand=nm=>{const t=new B.DynamicTexture(nm,{width:512,height:512},scene,true),c=t.getContext(),r=rng();
  c.fillStyle='#d8bf89';c.fillRect(0,0,512,512);
  for(let i=0;i<70;i++){const s=30+r()*60,x=s+r()*(512-2*s),y=s+r()*(512-2*s),g=c.createRadialGradient(x,y,0,x,y,s);const light=r()>.5;g.addColorStop(0,light?'#f1dfb440':'#a8895a16');g.addColorStop(1,'#00000000');c.fillStyle=g;c.fillRect(x-s,y-s,s*2,s*2);}
  c.lineWidth=1;for(let k=0;k<26;k++){const y0=k*20+r()*10;c.strokeStyle=k%2?'#f4e6c012':'#9b7e5212';c.beginPath();for(let x=0;x<=512;x+=8)c.lineTo(x,y0+Math.sin(x*.045+k)*3.2+Math.sin(x*.13+k*2)*1.2);c.stroke();}
  for(let i=0;i<40000;i++){const q=r();c.fillStyle=q<.4?'#f6e8c640':q<.75?'#a98b5c48':'#7a6240450';c.fillRect(r()*512,r()*512,1+(r()>.8),1);}
  for(let i=0;i<40;i++){c.fillStyle=r()>.5?'#fbf4e2':'#e9c9b0';c.fillRect(r()*512,r()*512,2+r()*2,1+r()*2);}
  t.update();t.wrapU=t.wrapV=B.Texture.WRAP_ADDRESSMODE;t.anisotropicFilteringLevel=4;return t;},sandTex=mkSand('Arena fina53');
 const sand=assetMats.sand;if(sand){const old=sand.albedoTexture;sandTex.uScale=old?.vScale||9;sandTex.vScale=old?.uScale||28;sand.albedoTexture=sandTex;sand.albedoColor=B.Color3.White();}
 const shore=scene.getMaterialByName('Orilla de arena oscura');if(shore){const t=sandTex.clone();t.uScale=38;t.vScale=7;shore.albedoTexture=t;shore.albedoColor=new B.Color3(.92,.88,.80);}
 // Franja de arena mojada que se oscurece hacia el agua.
 const gradient=(stops,w=8,h=128)=>{const t=new B.DynamicTexture('Degradado orilla53',{width:w,height:h},scene,false),c=t.getContext(),g=c.createLinearGradient(0,0,0,h);for(const [p,col] of stops)g.addColorStop(p,col);c.fillStyle=g;c.fillRect(0,0,w,h);t.update();t.getAlphaFromRGB=true;t.wrapU=t.wrapV=B.Texture.CLAMP_ADDRESSMODE;return t;};
 const plane=(name,x0,x1,z0,z1,y,mat)=>{const m=B.MeshBuilder.CreateGround(name,{width:x1-x0,height:z1-z0},scene);m.position.set((x0+x1)/2,y,(z0+z1)/2);m.material=mat;m.isPickable=false;m.freezeWorldMatrix();return m;};
 const wet=new B.StandardMaterial('Arena mojada53',scene);wet.diffuseColor=new B.Color3(.30,.24,.15);wet.specularColor=new B.Color3(.25,.25,.22);wet.specularPower=40;
 wet.opacityTexture=gradient([[0,'#000'],[.5,'#555'],[1,'#c8c8c8']]);wet.backFaceCulling=false;wet.zOffset=-2;
 plane('Arena mojada53',X0-4,X1+4,-287.2,-277,.018,wet);
 // Playa oeste: arena corrida desde el puerto hacia el oeste, sin paredes invisibles.
 const westMat=new B.StandardMaterial('Playa oeste53',scene),westTex=mkSand('Arena oeste53');westTex.uScale=(-266-X0)/14;westTex.vScale=4;westMat.diffuseTexture=westTex;westMat.specularColor=new B.Color3(.05,.05,.04);
 plane('Playa oeste53',X0,-266,-288,-262,.03,westMat);
 const eastMat=new B.StandardMaterial('Playa este53',scene),eastTex=mkSand('Arena este53');eastTex.uScale=236/14;eastTex.vScale=4;eastMat.diffuseTexture=eastTex;eastMat.specularColor=new B.Color3(.05,.05,.04);
 plane('Playa este53',108,344,-295.5,-271,.07,eastMat);
 // Espuma: tres franjas que avanzan y se retiran con la marea de olas.
 const foamTex=(()=>{const t=new B.DynamicTexture('Espuma53',{width:512,height:64},scene,false),c=t.getContext(),r=rng(77);c.clearRect(0,0,512,64);
  for(let i=0;i<1400;i++){const y=22+(r()-.5)*(r()*r()*52),x=r()*512;c.fillStyle=`rgba(255,255,250,${.18+r()*.5})`;c.beginPath();c.arc(x,y,.8+r()*2.6,0,6.3);c.fill();}
  c.strokeStyle='rgba(255,255,250,.55)';c.lineWidth=2;c.beginPath();for(let x=0;x<=512;x+=6)c.lineTo(x,32+Math.sin(x*.05)*5+Math.sin(x*.17)*2);c.stroke();
  t.update();t.hasAlpha=true;t.wrapU=B.Texture.WRAP_ADDRESSMODE;t.wrapV=B.Texture.CLAMP_ADDRESSMODE;t.uScale=6;return t;})();
 const foams=[];for(let i=0;i<3;i++){const m=new B.StandardMaterial('Espuma de ola53 '+i,scene);m.disableLighting=true;m.emissiveColor=new B.Color3(1,1,.97);m.diffuseColor=B.Color3.Black();m.opacityTexture=foamTex;m.backFaceCulling=false;m.zOffset=-3;m.disableDepthWrite=true;foams.push(m);
  plane('Espuma de ola53 '+i,X0-4,X1+4,-288.6-i*.0,-286.2,.03+i*.002,m);}
 // Anillos que se abren en el agua al caminar.
 const ringTex=(()=>{const t=new B.DynamicTexture('Anillo de agua53',{width:128,height:128},scene,false),c=t.getContext();c.clearRect(0,0,128,128);c.strokeStyle='#fff';c.lineWidth=5;c.beginPath();c.arc(64,64,52,0,6.3);c.stroke();c.lineWidth=2;c.beginPath();c.arc(64,64,36,0,6.3);c.stroke();t.update();t.hasAlpha=true;return t;})();
 for(let i=0;i<18;i++){const m=new B.StandardMaterial('Anillo53 '+i,scene);m.disableLighting=true;m.emissiveColor=new B.Color3(.95,.98,1);m.diffuseColor=B.Color3.Black();m.opacityTexture=ringTex;m.backFaceCulling=false;m.disableDepthWrite=true;m.alpha=0;
  const d=B.MeshBuilder.CreateGround('Anillo de agua53',{width:1,height:1},scene);d.material=m;d.isPickable=false;d.position.y=-.16;d.setEnabled(false);state.rings.push({mesh:d,mat:m,age:9});}
 const baseGround=groundAt,baseWorld=inWorld;
 const onPier=(x,z)=>Math.abs(x+222)<2.6&&z<-276&&z>-312;
 // Lago completo: toda el agua del Xolotlán se puede nadar (playa oeste, malecón, muelle y costa este).
 const edgeC=x=>x<108?-297.2:x<360?-299:-292.5,ZMIN=-560,XMAX=560;
 const inWest=(x,z)=>x>X0&&x<X1&&z<Z0&&z>ZMIN&&!onPier(x,z);
 const inEast=(x,z)=>x>=X1&&x<XMAX&&z<edgeC(x)&&z>ZMIN&&!onPier(x,z);
 const inWade=(x,z)=>inWest(x,z)||inEast(x,z);
 groundAt=function(x,z){
  if(inWest(x,z)){const t=clamp((Z0-z)/(Z0-Z1),0,1),edge=clamp((x-X0)/6,0,1),deep=z<Z1?DEEP+(SWIM-DEEP)*clamp((Z1-z)/4,0,1):DEEP,b=baseGround(x,Z0+.01);return b*(1-t)+deep*t*edge+(1-edge)*t*b;}
  if(inEast(x,z)){const e=edgeC(x),t=clamp((e-z)/2.5,0,1),b=Math.min(baseGround(x,e+.02),0);return b*(1-t)+SWIM*t;}
  return baseGround(x,z);};
 inWorld=function(x,z){return inWade(x,z)||(x>X0&&x<=-270&&z>=-288&&z<-262)||(x>=108&&x<344&&z>-295.5&&z<-262)||baseWorld(x,z);};
 state.inWade=inWade;
 // ---------- efectos de agua: gotas, anillos y estela ----------
 const dropMat=new B.StandardMaterial('Gota de agua53',scene);dropMat.disableLighting=true;dropMat.emissiveColor=new B.Color3(.92,.97,1);dropMat.diffuseColor=B.Color3.Black();dropMat.alpha=.8;
 const drops=[];{const src=B.MeshBuilder.CreateSphere('Gota de agua53',{diameter:.1,segments:5},scene);src.material=dropMat;src.isPickable=false;src.setEnabled(false);
  for(let i=0;i<110;i++){const d=src.createInstance('Gota de agua53');d.isPickable=false;d.setEnabled(false);drops.push({m:d,vx:0,vy:0,vz:0,life:0});}}
 const WATERY=-.1;let dropIdx=0;
 const spawnDrop=(x,y,z,vx,vy,vz,life=.9,sc=1)=>{const d=drops[dropIdx++%drops.length];d.m.position.set(x,y,z);d.vx=vx;d.vy=vy;d.vz=vz;d.life=life;d.m.scaling.setAll(sc);d.m.setEnabled(true);};
 const ringAt=(x,z,max=2.4,life=1.4,a=.75)=>{const ring=state.rings.reduce((q,w)=>w.age>q.age?w:q);ring.age=0;ring.max=max;ring.life=life;ring.a=a;ring.mesh.position.set(x,-.14,z);ring.mesh.scaling.setAll(.4);ring.mesh.setEnabled(true);};
 const queue=[];
 const splash=(x,z,power=1)=>{
  for(let k=0;k<4;k++)queue.push({t:k*.1,fn:()=>ringAt(x,z,2.6+k*1.5*power,1.3+k*.3,.85-k*.12)});
  for(let i=0;i<46;i++){const a=Math.random()*6.283,sp=(.6+Math.random()*2.2)*power;spawnDrop(x+Math.cos(a)*.2,WATERY,z+Math.sin(a)*.2,Math.cos(a)*sp,2.2+Math.random()*3.8*power,Math.sin(a)*sp,.9+Math.random()*.4,.7+Math.random()*1.3);}
  for(let i=0;i<16;i++){const a=Math.random()*6.283;spawnDrop(x,WATERY,z,Math.cos(a)*.35,4.5+Math.random()*3.5*power,Math.sin(a)*.35,1.2,1.4+Math.random());}
 };
 const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t);};
 state.stroke=0;state.dive=null;state.glide=0;state.prev={depth:0,swim:0};state.fx=0;state.fx2=0;let strokeSpeed=0;
 // Brazadas de crol y entrada de clavado con las manos (IK sobre los brazos del personaje).
 const humanWalkBefore=humanWalk;
 humanWalk=function(p,speed,dt){humanWalkBefore(p,speed,dt);
  if(!p.hero||p.far||!(state.swim>.35||state.dive))return;
  const yaw=p.root.rotation.y,h=p.root.scaling.y,f=V(-Math.sin(yaw),0,-Math.cos(yaw)),r=V(Math.cos(yaw),0,-Math.sin(yaw)),a=clamp(-p.root.rotation.x,0,2.4),base=p.root.position,
   S=base.add(f.scale(1.42*h*Math.sin(a))).add(V(0,1.42*h*Math.cos(a),0)),air=state.dive&&state.dive.phase==='air';
  for(const side of ['l','r']){const sign=side==='r'?1:-1,ph=state.stroke+(side==='r'?0:Math.PI);let t;
   if(air){t=S.add(f.scale(.85*h)).add(r.scale(sign*.1*h));}
   else{const reach=.5+.55*Math.cos(ph),lift=.4*Math.sin(ph);t=S.add(f.scale(reach*h)).add(r.scale(sign*(.22+.06*Math.sin(ph))*h)).add(V(0,lift*h-.14,0));}
   solveHand30(p,side,t);}
 };
 const walk0=GAIT.walkSpeed,run0=GAIT.runSpeed;let clock=0,drop=0,quiet=0;
 scene.onBeforeRenderObservable.add(()=>{
  const dt=Math.min(engine.getDeltaTime()/1000,.1);clock+=dt;
  foams.forEach((m,i)=>{const ph=clock*.55+i*2.1,s=Math.sin(ph),push=.5+.5*s;m.alpha=clamp(.15+.85*push,0,1)*(.75-i*.1);foamTex.vOffset=0;foamTex.uOffset=clock*.01;});
  const rider=!!stage42.boats53?.boat,p=playing&&!driving&&!rider?player.root.position:null;let depth=0,swim=0;
  if(p&&inWade(p.x,p.z)){
   if(inWest(p.x,p.z)){depth=clamp((Z0-p.z)/(Z0-Z1),0,1);swim=clamp((Z1-p.z)/5,0,1);}
   else{const g=-groundAt(p.x,p.z);depth=clamp(g/.3,0,1);swim=clamp((g-.12)/.18,0,1);}
  }
  // Clavado: al entrar al agua desde el malecón, el muelle o un salto, el personaje se lanza de cabeza.
  if(p&&!state.dive&&inWade(p.x,p.z)){
   const fromHeight=depth>.12&&p.y>groundAt(p.x,p.z)+.4,steepEntry=inEast(p.x,p.z)&&depth>.08&&state.prev.swim<.05;
   if((steepEntry||fromHeight)&&state.prev.depth<.5&&(frameMoveSpeed||0)>.3||fromHeight&&state.prev.depth<.5){
    state.dive={t:0,phase:'air'};if(vertical<2.6&&!fromHeight)vertical=2.9;}
  }
  state.prev.depth=depth;state.prev.swim=state.swim;
  state.swim+=(swim-state.swim)*(1-Math.exp(-dt*5));
  const d=state.dive;let pitch=0;
  if(d){d.t+=dt;
   if(d.phase==='air'){pitch=-2.05*smooth(d.t/.55);
    if(p&&d.t>.18&&p.y<=groundAt(p.x,p.z)+.04){d.phase='under';d.t=0;state.glide=1;splash(p.x+(-Math.sin(player.root.rotation.y))*.5,p.z+(-Math.cos(player.root.rotation.y))*.5,1.1);}
    else if(d.t>2){state.dive=null;}}
   else{pitch=-(2.05+(1.2-2.05)*smooth(d.t/.7));if(d.t>.9)state.dive=null;}
   if(!p)state.dive=null;
  }
  // Nado natural: cabeceo suave, cuerpo tumbado, brazadas y patada.
  if(state.dive)player.root.rotation.x=pitch;
  else if(p&&state.swim>.01){player.root.rotation.x=-1.2*state.swim+Math.sin(clock*1.6)*.05*state.swim;}
  else if(!rider&&player.root.rotation.x!==0&&Math.abs(player.root.rotation.x)<2.2){player.root.rotation.x=0;}
  state.wade+=(depth-state.wade)*(1-Math.exp(-dt*6));
  state.glide=Math.max(0,state.glide-dt*1.3);
  // Etapa 57: nado más rápido y con salida digna.
  // - Correr nadando = crol rápido; caminar = nado tranquilo.
  // - Saltar en agua profunda = salto de delfín con impulso hacia adelante.
  // - Junto al muelle, empujar hacia él trepa a la pasarela sin quedarse pegado.
  if(p&&state.swim>.55&&vertical>2.2&&!state.dive){
   state.dive={t:0,phase:'air'};state.glide=1.4;
   const yaw57=player.root.rotation.y;
   player.moveX+=-Math.sin(yaw57)*2.6;player.moveZ+=-Math.cos(yaw57)*2.6;
   splash(p.x,p.z,.7);
  }
  if(p&&state.wade>.3&&Math.abs(p.x+222)<5.6&&p.z<-276&&p.z>-312){
   const toward=(player.moveX||0)*( -222-p.x);
   if(Math.abs(p.x+222)>2.4&&toward>0){
    p.x+=(-222-p.x)*Math.min(1,dt*2.2);
    p.y+=(.36-p.y)*Math.min(1,dt*3.2);
    if(Math.abs(p.x+222)<=3.4){p.x=-222;p.y=.36;vertical=0;state.swim=0;state.wade=0;player.root.rotation.x=0;}
   }
  }
  const f=1-state.wade*.42+state.swim*.72+state.glide*1.25+(state.dive&&state.dive.phase==='air'?.7:0);GAIT.walkSpeed=walk0*f;GAIT.runSpeed=run0*f;
  const mv=frameMoveSpeed||0;strokeSpeed+=((state.swim>.3&&mv>.25?6.2:2.0)-strokeSpeed)*(1-Math.exp(-dt*4));state.stroke+=dt*strokeSpeed;
  // anillos y estela
  drop-=dt;
  if(p&&state.wade>.04&&mv>.35&&drop<=0){drop=state.swim>.3?.24:.32;ringAt(p.x,p.z,state.swim>.3?1.8:2.4,state.swim>.3?1.1:1.4,.7);}
  if(p&&state.swim>.5){
   const yaw=player.root.rotation.y,fx=-Math.sin(yaw),fz=-Math.cos(yaw);
   state.fx-=dt;if(mv>.3&&state.fx<=0){state.fx=.4;ringAt(p.x-fx*.9,p.z-fz*.9,3.4,1.9,.32);}
   state.fx2-=dt;if(state.fx2<=0){state.fx2=mv>.3?.3:1.1;
    const rx=Math.cos(yaw),rz=-Math.sin(yaw),side=Math.sin(state.stroke)>0?1:-1;
    if(mv>.3){for(let i=0;i<4;i++)spawnDrop(p.x+fx*1.1+rx*side*.3,WATERY,p.z+fz*1.1+rz*side*.3,rx*side*(.4+Math.random()*.7)+(Math.random()-.5)*.4,1.4+Math.random()*1.4,rz*side*(.4+Math.random()*.7)+(Math.random()-.5)*.4,.55,.7+Math.random()*.6);
     for(let i=0;i<2;i++)spawnDrop(p.x-fx*.6+(Math.random()-.5)*.5,WATERY,p.z-fz*.6+(Math.random()-.5)*.5,-fx*.5,.8+Math.random()*.8,-fz*.5,.5,.6);}
    else ringAt(p.x,p.z,1.5,1.7,.35);}
  }
  for(let i=queue.length-1;i>=0;i--){const q=queue[i];q.t-=dt;if(q.t<=0){q.fn();queue.splice(i,1);}}
  for(const g of drops){if(g.life<=0)continue;g.life-=dt;g.vy-=9.8*dt;const m=g.m.position;m.x+=g.vx*dt;m.y+=g.vy*dt;m.z+=g.vz*dt;if(m.y<WATERY&&g.vy<0||g.life<=0){g.life=0;g.m.setEnabled(false);if(m.y<WATERY&&Math.random()<.25)ringAt(m.x,m.z,.7,.6,.4);}}
  for(const r of state.rings){const life=r.life||1.4;if(r.age>=life)continue;r.age+=dt;const k=r.age/life;r.mesh.scaling.setAll(.4+k*(r.max||2.4));r.mat.alpha=Math.max(0,(r.a||.75)*(1-k));if(r.age>=life){r.mesh.setEnabled(false);r.age=9;}}
 });
}
