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
 for(let i=0;i<7;i++){const m=new B.StandardMaterial('Anillo53 '+i,scene);m.disableLighting=true;m.emissiveColor=new B.Color3(.95,.98,1);m.diffuseColor=B.Color3.Black();m.opacityTexture=ringTex;m.backFaceCulling=false;m.disableDepthWrite=true;m.alpha=0;
  const d=B.MeshBuilder.CreateGround('Anillo de agua53',{width:1,height:1},scene);d.material=m;d.isPickable=false;d.position.y=-.16;d.setEnabled(false);state.rings.push({mesh:d,mat:m,age:9});}
 const baseGround=groundAt,baseWorld=inWorld;
 const onPier=(x,z)=>Math.abs(x+222)<2.6&&z<-276&&z>-312;
 const inWade=(x,z)=>x>X0&&x<X1&&z<Z0&&z>Z2&&!onPier(x,z);
 groundAt=function(x,z){if(inWade(x,z)){const t=clamp((Z0-z)/(Z0-Z1),0,1),edge=clamp(Math.min(1,(x-X0)/6,(X1-x)/6),0,1),deep=z<Z1?DEEP+(SWIM-DEEP)*clamp((Z1-z)/4,0,1):DEEP,b=baseGround(x,Z0+.01);return b*(1-t)+deep*t*edge+(1-edge)*t*b;}return baseGround(x,z);};
 inWorld=function(x,z){return inWade(x,z)||(x>X0&&x<=-270&&z>=-288&&z<-262)||(x>=108&&x<344&&z>-295.5&&z<-262)||baseWorld(x,z);};
 {const bm=B.MeshBuilder.CreateSphere('Boya de límite de nado53',{diameter:.7,segments:8},scene),bmat=new B.StandardMaterial('Boya de nado53',scene);bmat.diffuseColor=new B.Color3(.95,.45,.1);bmat.emissiveColor=new B.Color3(.35,.14,.03);bm.material=bmat;bm.isPickable=false;bm.position.set(X0+6,-.12,Z2-1.2);bm.freezeWorldMatrix();for(let x=X0+18;x<X1-4;x+=12){const c=bm.createInstance('Boya de límite de nado53');c.position.set(x,-.12,Z2-1.2);c.isPickable=false;c.freezeWorldMatrix();}}
 const walk0=GAIT.walkSpeed,run0=GAIT.runSpeed;let clock=0,drop=0;
 scene.onBeforeRenderObservable.add(()=>{
  const dt=Math.min(engine.getDeltaTime()/1000,.1);clock+=dt;
  foams.forEach((m,i)=>{const ph=clock*.55+i*2.1,s=Math.sin(ph),push=.5+.5*s;m.alpha=clamp(.15+.85*push,0,1)*(.75-i*.1);foamTex.vOffset=0;foamTex.uOffset=clock*.01;});
  const rider=!!stage42.boats53?.boat,p=playing&&!driving&&!rider?player.root.position:null;let depth=0,swim=0;
  if(p&&inWade(p.x,p.z)){depth=clamp((Z0-p.z)/(Z0-Z1),0,1);swim=clamp((Z1-p.z)/5,0,1);}
  state.swim+=(swim-state.swim)*(1-Math.exp(-dt*5));
  // Nado: cuerpo tumbado sobre el agua, más lento, con brazadas de la animación de caminar.
  if(p&&state.swim>.01){player.root.rotation.x=-1.2*state.swim;}else if(!rider&&player.root.rotation.x!==0&&Math.abs(player.root.rotation.x)<1.3){player.root.rotation.x=0;}
  state.wade+=(depth-state.wade)*(1-Math.exp(-dt*6));
  const f=1-state.wade*.42+state.swim*.5;GAIT.walkSpeed=walk0*f;GAIT.runSpeed=run0*f;
  drop-=dt;
  if(p&&state.wade>.04&&(frameMoveSpeed||0)>.35&&drop<=0){drop=.32;const ring=state.rings.reduce((a,b)=>b.age>a.age?b:a);ring.age=0;ring.mesh.position.set(p.x,-.16,p.z);ring.mesh.setEnabled(true);}
  for(const r of state.rings){if(r.age>=2)continue;r.age+=dt;const k=r.age/1.4;r.mesh.scaling.setAll(.5+k*2.4);r.mat.alpha=Math.max(0,.75*(1-k));if(r.age>=1.4)r.mesh.setEnabled(false);}
 });
}
