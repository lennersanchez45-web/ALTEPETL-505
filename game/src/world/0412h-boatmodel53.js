// Casco y cubierta realistas para lanchas y pangas (proa siempre hacia +z local).
function buildBoat53(root,spec){
 for(const c of root.getChildren().slice())c.dispose();
 const {L,W,H,D,floor}=spec,N=28;
 const mk=(n,c,r,m)=>{const x=pbr(n+spec.key,c,r,m||0);x.backFaceCulling=false;x.twoSidedLighting=true;return x;};
 const top=mk('Costado de casco53 ',spec.top,.55),bottom=mk('Obra viva de casco53 ',spec.bottom,.7),wood=pbr('Madera de lancha53 '+spec.key,'#a07a4c',.85),dark=pbr('Madera oscura de lancha53 '+spec.key,'#4a331f',.85),trim=pbr('Moldura de lancha53 '+spec.key,spec.trim||'#f1efe8',.5),steel=pbr('Acero de lancha53','#8d949a',.35,.7),black=pbr('Goma de lancha53','#1b1d1f',.8),glass=pbr('Vidrio de lancha53','#2b4658',.12,.1),red=pbr('Motor rojo de lancha53','#b6322a',.5,.2),fuel=pbr('Bidón de lancha53','#c9302c',.6),rope=pbr('Cabo de lancha53','#cdbd90',.95);
 glass.alpha=.82;const roofM=pbr('Toldo de lancha53 '+spec.key,spec.roof||'#e7e7e2',.6);
 const beamAt=t=>Math.max(.035,W/2*(t<.5?.84+.16*Math.sin(t/.5*Math.PI/2):Math.pow(Math.cos((t-.5)/.5*Math.PI/2),.62)));
 const keelAt=t=>-D+(t>.45?(D+.12)*Math.pow((t-.45)/.55,1.8):0);
 const sheerAt=t=>H+.2*H*Math.pow(t,2.2);
 const zAt=t=>L*(t-.5);
 const P=(t)=>{const b=beamAt(t),k=keelAt(t),s=sheerAt(t),h=s-k;return {P0:[0,k],P1:[.58*b,k+.1*h],P2:[.9*b,k+.5*h],P3:[1.03*b,s]};};
 const skin=(name,rowsAt,mat)=>{const pos=[],idx=[],nor=[];let width=0;for(let i=0;i<=N;i++){const row=rowsAt(i/N);width=row.length;for(const [x,y] of row)pos.push(x,y,zAt(i/N));}
  for(let i=0;i<N;i++)for(let n=0;n<width-1;n++){const q=i*width+n;idx.push(q,q+width,q+width+1,q,q+width+1,q+1);}
  B.VertexData.ComputeNormals(pos,idx,nor);const m=meshData(name,pos,nor,null,idx,null,mat,root);return m;};
 skin('Fondo del casco53',t=>{const p=P(t);return [[-p.P2[0],p.P2[1]],[-p.P1[0],p.P1[1]],p.P0,p.P1,p.P2];},bottom);
 skin('Costado izquierdo53',t=>{const p=P(t);return [[-p.P3[0],p.P3[1]],[-p.P2[0],p.P2[1]]];},top);
 skin('Costado derecho53',t=>{const p=P(t);return [p.P2,p.P3];},top);
 // Espejo de popa (transom) cerrado.
 {const p=P(0),ring=[[-p.P3[0],p.P3[1]],[-p.P2[0],p.P2[1]],[-p.P1[0],p.P1[1]],p.P0,p.P1,p.P2,p.P3],pos=[0,(p.P3[1]+p.P0[1])/2,zAt(0)],idx=[],nor=[];for(const [x,y] of ring)pos.push(x,y,zAt(0));for(let n=1;n<ring.length;n++)idx.push(0,n,n+1);B.VertexData.ComputeNormals(pos,idx,nor);meshData('Espejo de popa53',pos,nor,null,idx,null,top,root);}
 // Cubierta de proa cerrada.
 {const t0=.8,pos=[],idx=[],nor=[],n=8;for(let i=0;i<=n;i++){const t=t0+(1-t0)*i/n,p=P(t);pos.push(-p.P3[0],p.P3[1]-.015,zAt(t),p.P3[0],p.P3[1]-.015,zAt(t));if(i<n){const q=i*2;idx.push(q,q+2,q+3,q,q+3,q+1);}}B.VertexData.ComputeNormals(pos,idx,nor);meshData('Cubierta de proa53',pos,nor,null,idx,null,spec.kind==='panga'?wood:trim,root);}
 const g=makeDetailGroup('Equipo de lancha53 '+spec.key,({box,cylinder,tube,add})=>{
  // Bordas (regala) a lo largo de todo el costado y tira de proa.
  for(const side of [-1,1]){const path=[];for(let i=0;i<=22;i++){const t=.0+i/22,p=P(t);path.push(V(side*p.P3[0],p.P3[1]+.02,zAt(t)));}tube('Regala53',path,.032,spec.kind==='panga'?dark:trim);}
  // Piso, bancas y detalles de cubierta.
  const fl=floor,wAt=t=>2*.88*beamAt(t);
  box('Piso de tablas53',0,fl-.02,zAt(.38),wAt(.7),.05,L*.62,wood);
  for(const [t,hh] of spec.thwarts)box('Banca53',0,fl+hh,zAt(t),wAt(t)*.98,.06,.34,spec.kind==='panga'?wood:trim);
  for(let k=-2;k<=2;k++)box('Tabla del piso53',k*.13,fl+.005,zAt(.38),.012,.012,L*.62,dark);
  // Motor fuera de borda sobre el espejo de popa.
  const zs=zAt(0)-.12,ty=H+.1;box('Soporte del motor53',0,H-.02,zs+.1,.46,.08,.14,dark);cylinder('Capota del motor53',0,ty+.2,zs,.17,.36,red);box('Tapa del motor53',0,ty+.4,zs,.3,.05,.34,black);cylinder('Eje del motor53',0,ty-.52,zs,.045,1.2,steel);box('Pie del motor53',0,-D-.25,zs,.12,.26,.3,steel);box('Hélice53',0,-D-.28,zs-.14,.5,.05,.1,steel);tube('Palanca del timón53',[V(0,ty+.28,zs+.2),V(0,ty+.2,zs+.85),V(.0,ty+.3,zs+1.2)],.02,black);
  if(spec.kind!=='panga'){const cz=zAt(.22)+.78,cy=fl+.5;box('Consola53',.0,cy-.12,cz,.62,.62,.42,trim);box('Tablero53',0,cy+.2,cz-.05,.58,.05,.34,black);cylinder('Eje volante53',0,cy+.3,cz-.1,.05,.14,steel);const ring=[];for(let q=0;q<=12;q++){const an=q/12*Math.PI*2;ring.push(V(Math.cos(an)*.17,cy+.42+Math.sin(an)*.12*.8,cz-.16-Math.sin(an)*.1));}tube('Volante53',ring,.018,black);box('Parabrisas53',0,cy+.45,cz+.12,.6,.28,.02,pbr('Parabrisas lancha53','#9ec5d6',.1,0));}
  if(spec.kind==='panga'){box('Bidón53',.42,fl+.2,zAt(.12),.3,.4,.2,fuel);cylinder('Tapón53',.42,fl+.42,zAt(.12),.04,.05,black);box('Red de pesca53',-.1,fl+.1,zAt(.74),.75,.2,.8,pbr('Red53','#b9a97c',.95));}
  // Cornamusa y cabo de proa; defensas de llanta.
  box('Cornamusa53',0,sheerAt(.9)+.02,zAt(.9),.2,.04,.07,steel);const c=B.MeshBuilder.CreateTorus('Cabo de proa53',{diameter:.4,thickness:.06,tessellation:16},scene);c.position.set(0,sheerAt(.86)+.05,zAt(.86));add(c,rope);
  if(spec.kind!=='panga')for(const side of [-1,1])for(const t of [.3,.55]){const d=B.MeshBuilder.CreateTorus('Defensa53',{diameter:.34,thickness:.11,tessellation:16},scene);const p=P(t);d.position.set(side*(p.P3[0]-.04),H-.2,zAt(t));d.rotation.z=Math.PI/2;add(d,black);}
  if(spec.kind!=='panga'){
   // Toldo con postes; cabina cerrada en la lancha grande.
   const rw=W*.86,rl=L*(spec.cabin?.58:.5),rz=zAt(spec.cabin?.52:.42);
   for(const side of [-1,1])for(const t of spec.cabin?[.3,.78]:[.2,.62]){cylinder('Poste de toldo53',side*W*.4,fl+.95,zAt(t),.025,1.8,steel);}
   box('Toldo53',0,fl+1.9,rz,rw,.07,rl,roofM);box('Faldón del toldo53',0,fl+1.84,rz,rw*.98,.05,rl*.97,trim);
   if(spec.cabin){const cw=W*.66,cl=L*.28,cz=zAt(.66);box('Cabina53',0,fl+.72,cz,cw,1.4,cl,trim);box('Parabrisas53',0,fl+1.0,cz+cl/2+.01,cw*.9,.6,.035,glass);for(const side of [-1,1])box('Ventanas53',side*(cw/2+.01),fl+1.02,cz,.035,.52,cl*.84,glass);box('Puerta53',0,fl+.55,cz-cl/2-.01,.7,1.0,.035,dark);}
   cylinder('Mástil de proa53',0,sheerAt(.97)+.65,zAt(.97),.025,1.3,steel);
  }
 });
 g.parent=root;
 for(const m of g.getChildMeshes()){m.unfreezeWorldMatrix();m.computeWorldMatrix(true);m.refreshBoundingInfo&&m.refreshBoundingInfo();m.alwaysSelectAsActiveMesh=false;}
 return {sheerAt,floorTop:floor+.04};
}
