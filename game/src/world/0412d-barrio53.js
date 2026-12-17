// Etapa 53: calles de tierra con variedad (parches de suelo, charcos, piedras) y
// vegetación de barrio (buganvilias, arbustos con flores, macetas) sin luces ni texturas nuevas.
function installBarrio53(){
 if(stage42.barrio53)return;stage42.barrio53={groups:0};
 let seed=5309;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
 const patch=['#e8ddcf','#f0e6d8','#c9c0b3','#d9c9b5','#f4ece0'].map((c,i)=>{const m=pbr('Parche de tierra53 '+i,c,.99);surface42(m,'brown_mud_dry',2.7,c);return m;});
 const puddle=pbr('Charco53','#3b4d55',.12,0),stone=pbr('Piedra suelta53','#8c8a83',.95),
  leaves=['#3f7a3a','#2f6b3f','#5a8f3a'].map((c,i)=>pbr('Arbusto53 '+i,c,.9)),
  flowers=['#c2185b','#e8590c','#f2c200','#f4f1ea','#9c27b0'].map((c,i)=>pbr('Flor53 '+i,c,.8)),
  pot=pbr('Maceta53','#b4572f',.9);
 const zones=[{x:-391,z:66,w:5,d:47},{x:-284,z:66,w:5,d:47},{x:-337,z:97,w:112,d:4}];
 for(const [zi,z0] of zones.entries()){
  const root=makeDetailGroup('Detalle de tierra53 '+zi,({box,cylinder,add})=>{
   const n=Math.round(z0.w*z0.d/9)+8;
   for(let i=0;i<n;i++){const x=z0.x+(rnd()-.5)*z0.w,z=z0.z+(rnd()-.5)*z0.d,y=groundAt(x,z);
    const k=rnd();
    if(k<.55)box('Parche de suelo53',x,y+.082,z,.8+rnd()*2.2,.012,.8+rnd()*2.4,patch[Math.floor(rnd()*patch.length)]);
    else if(k<.72)cylinder('Charco53',x,y+.09,z,.5+rnd()*.8,.012,puddle);
    else for(let s=0;s<3;s++)box('Piedra suelta53',x+(rnd()-.5)*.8,y+.11,z+(rnd()-.5)*.8,.1+rnd()*.14,.08+rnd()*.07,.1+rnd()*.14,stone);}
   // vegetación: arbustos con flores y macetas a los lados de la calle
   const m=Math.round((z0.w>10?z0.w/9:z0.d/7));
   for(let i=0;i<m;i++){const horizontal=z0.w>10,t=(i+.5)/m-.5,x=horizontal?z0.x+t*z0.w:z0.x+(i%2?1:-1)*(z0.w/2+.9),z=horizontal?z0.z+(i%2?1:-1)*(z0.d/2+.9):z0.z+t*z0.d,y=groundAt(x,z);
    if(blocked(x,z,.5,null,true))continue;
    const r=.45+rnd()*.35,bush=add(B.MeshBuilder.CreateSphere('Arbusto53',{diameter:r*2,segments:6},scene),leaves[Math.floor(rnd()*3)]);bush.position.set(x,y+r*.7,z);bush.scaling.y=.8;
    const fl=flowers[Math.floor(rnd()*flowers.length)];for(let f=0;f<7;f++){const a=rnd()*6.283,e=.3+rnd()*.6,fm=add(B.MeshBuilder.CreateSphere('Flor53',{diameter:.13,segments:3},scene),fl);fm.position.set(x+Math.cos(a)*r*.85,y+r*(.7+e*.6),z+Math.sin(a)*r*.85);}
    if(i%3===0)cylinder('Maceta53',x+r+.3,y+.2,z,.2,.4,pot);}
  });
  for(const m of root.getChildMeshes())if(m.material?.metadata?.surface42&&m.getTotalVertices())projectUV34(m,m.material.metadata.worldScale);
  registerDetail31(root,z0.x,z0.z,Math.max(z0.w,z0.d)*.6+60);stage42.barrio53.groups++;
 }
}
