async function loadTexture(src,invert=false){
 if(ligero88())src=await reducir97(src);
 const previous=scene.useDelayedTextureLoading;let t,resolve48,reject48;const ready48=new Promise((resolve,reject)=>{resolve48=resolve;reject48=reject;});ready48.catch(()=>{});
 try{scene.useDelayedTextureLoading=true;t=new B.Texture(src,scene,false,invert,B.Texture.TRILINEAR_SAMPLINGMODE,()=>resolve48(),(_,e)=>{const message=String(e?.message||e||'Textura inválida');startup48.textureErrors.push(message);reject48(Error(message));});}
 finally{scene.useDelayedTextureLoading=previous;}
 t.startupReady48=ready48;t.gammaSpace=true;t.wrapU=t.wrapV=B.Texture.WRAP_ADDRESSMODE;t.anisotropicFilteringLevel=8;return t;
}

// Etapa 97: en modo ligero las texturas grandes del paquete se cargan a 512 px
// (mismo color, un cuarto de memoria). El asfalto y la tierra del usuario no pasan por aquí.
async function reducir97(src){
 if(!src.startsWith('./assets/stream/'))return src;
 try{const img=await createImageBitmap(await(await fetch(src)).blob()),k=512/Math.max(img.width,img.height);
  if(k>=1){img.close();return src;}
  const c=document.createElement('canvas');c.width=Math.round(img.width*k);c.height=Math.round(img.height*k);
  c.getContext('2d').drawImage(img,0,0,c.width,c.height);img.close();return c.toDataURL('image/webp',.92);
 }catch(e){return src;}
}
