function detailNormal41(name,size,kind){
 const t=new B.DynamicTexture(name,{width:size,height:size},scene,true),c=t.getContext(),im=c.createImageData(size,size);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const i=(y*size+x)*4;
  // Grano de asfalto: dos octavas de frecuencia entera para que la textura
  // repita sin costuras y el relieve se lea de cerca.
  const grain=kind==='asphalt';
  const dx=grain?Math.sin((x*7+y*3)*Math.PI*2/size)*.32+Math.sin((x*17-y*11)*Math.PI*2/size)*.18:kind==='cloth'?Math.sin(x*1.57)*.15:Math.sin(x*.77+y*1.11)*.018;
  const dy=grain?Math.cos((x*5-y*9)*Math.PI*2/size)*.30+Math.cos((x*13+y*19)*Math.PI*2/size)*.16:kind==='cloth'?Math.cos(y*1.57)*.15:Math.cos(x*1.17-y*.81)*.018;
  const n=1/Math.sqrt(1+dx*dx+dy*dy);im.data[i]=(dx*n*.5+.5)*255;im.data[i+1]=(dy*n*.5+.5)*255;im.data[i+2]=(n*.5+.5)*255;im.data[i+3]=255;
 }c.putImageData(im,0,0);t.update();t.gammaSpace=false;t.wrapU=t.wrapV=B.Texture.WRAP_ADDRESSMODE;t.anisotropicFilteringLevel=8;return t;
}
