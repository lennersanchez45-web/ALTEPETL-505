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
 stage42.sandino54.houses=n;
}
