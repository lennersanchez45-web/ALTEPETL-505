// Lago Xolotlán: oleaje suave cerca del puerto y rizado tomado de una textura
// sin costuras, para que no se vea rayado ni titile a lo lejos.
function ripple36(){
 const size=256,data=new Uint8Array(size*size*4),waves=[];let seed=4177;
 const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 while(waves.length<28){const kx=Math.round((random()-.5)*30),ky=Math.round((random()-.5)*30),k=Math.hypot(kx,ky);if(k<2)continue;waves.push([kx,ky,random()*Math.PI*2,1/Math.pow(k,1.35)]);}
 const values=new Float32Array(size*size*3),peak=[1e-6,1e-6,1e-6];
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  let sx=0,sz=0,h=0;
  for(const [kx,ky,phase,amp] of waves){const t=(kx*x+ky*y)/size*Math.PI*2+phase,s=Math.sin(t);sx-=amp*kx*s;sz-=amp*ky*s;h+=amp*Math.cos(t);}
  const i=(y*size+x)*3;values[i]=sx;values[i+1]=sz;values[i+2]=h;
  for(let c=0;c<3;c++)peak[c]=Math.max(peak[c],Math.abs(values[i+c]));
 }
 for(let i=0;i<size*size;i++){for(let c=0;c<3;c++)data[i*4+c]=Math.round((values[i*3+c]/peak[c]*.5+.5)*255);data[i*4+3]=255;}
 const texture=B.RawTexture.CreateRGBATexture(data,size,size,scene,true,false,B.Texture.TRILINEAR_SAMPLINGMODE);
 texture.wrapU=texture.wrapV=B.Texture.WRAP_ADDRESSMODE;texture.anisotropicFilteringLevel=4;return texture;
}
function water36(){
 B.Effect.ShadersStore.water36VertexShader=`precision highp float;attribute vec3 position;uniform mat4 worldViewProjection;uniform float time;varying vec3 p;void main(){vec3 q=position;
 float f=(1.-smoothstep(-305.,-292.,q.z))*smoothstep(-587.,-500.,q.z)*smoothstep(-405.,-350.,q.x)*(1.-smoothstep(290.,345.,q.x));
 q.y+=f*(sin(q.x*.14+q.z*.05+time*.8)*.07+sin(q.z*.22-q.x*.09-time*1.1)*.05+sin(q.x*.31+q.z*.17-time)*.03);p=q;gl_Position=worldViewProjection*vec4(q,1.);}`;
 B.Effect.ShadersStore.water36FragmentShader=`precision highp float;varying vec3 p;uniform vec3 cameraPosition,sunDirection,sunColor,horizon36;uniform float time,fogStart36,fogEnd36;uniform sampler2D ripple;
 void main(){vec2 q=p.xz;
 float gust=texture2D(ripple,q/430.+time*vec2(.0019,.0011)).b;float wind=mix(.30,1.,smoothstep(.40,.66,gust));
 vec2 s=(texture2D(ripple,q/41.+time*vec2(.009,.015)).rg*2.-1.)*.085;
 mat2 r1=mat2(.80,.60,-.60,.80),r2=mat2(.28,-.96,.96,.28);
 s+=((texture2D(ripple,r1*q/13.7+time*vec2(-.027,.017)).rg*2.-1.)*r1)*.105*wind;
 s+=((texture2D(ripple,r2*q/4.3+time*vec2(.046,-.055)).rg*2.-1.)*r2)*.070*wind;
 float far=smoothstep(60.,380.,length(cameraPosition-p));s*=1.-far*.65;
 vec3 n=normalize(vec3(-s.x,1.,-s.y)),v=normalize(cameraPosition-p);float nv=max(dot(n,v),.001);
 float fres=min(.74,.025+.975*pow(1.-nv,5.));vec3 r=reflect(-v,n);float up=max(r.y,0.);
 vec3 sky=mix(horizon36*.96,vec3(.15,.31,.46),pow(up,.42));
 sky=mix(sky,horizon36*.66,(1.-smoothstep(.012,.05,up))*step(r.z,0.));
 float offshore=smoothstep(-296.,-352.,p.z);
 vec3 body=mix(vec3(.215,.225,.115),vec3(.050,.158,.165),offshore)*(.86+.30*gust);
 vec3 color=mix(body,sky,fres);
 vec3 halfv=normalize(v+sunDirection);float glint=pow(max(dot(n,halfv),0.),180.);color+=sunColor*glint*.85;
 float beach=step(-263.,p.x)*step(p.x,-181.);float edge=mix(-297.,-293.,beach);float away=edge-p.z;
 float lap=texture2D(ripple,vec2(q.x/23.,time*.035)).b;float broken=texture2D(ripple,q/5.2+vec2(time*.02,time*.055)).b;
 float foam=(1.-smoothstep(0.,.5+lap*1.3,away))*smoothstep(.52,.74,broken);
 foam+=beach*(1.-smoothstep(0.,.55,abs(away-3.4-sin(time*.7+q.x*.11)*1.6)))*smoothstep(.52,.74,broken)*.6;
 color=mix(color,mix(horizon36,vec3(.86,.88,.82),.7),clamp(foam,0.,1.)*.48);
 float haze=smoothstep(fogStart36,fogEnd36*1.5,length(cameraPosition-p));color=mix(color,horizon36,haze*.88);gl_FragColor=vec4(color,1.);}`;
 const mt=new B.ShaderMaterial('water36',scene,{vertex:'water36',fragment:'water36'},{attributes:['position'],uniforms:['worldViewProjection','time','cameraPosition','sunDirection','sunColor','horizon36','fogStart36','fogEnd36'],samplers:['ripple']});mt.backFaceCulling=false;
 mt.setTexture('ripple',ripple36());
 const mesh=B.MeshBuilder.CreateGround('Xolotlan',{width:750,height:300,subdivisions:100},scene);mesh.position.set(-30,-.18,-437);mesh.bakeCurrentTransformIntoVertices();mesh.position.set(0,0,0);mesh.material=mt;mesh.isPickable=false;stage36.water=mt;
 // Aguas lejanas planas: el lago llega hasta el horizonte sin bordes a la vista.
 for(const [x,z,width,height] of [[-652.5,-587,495,600],[622.5,-587,555,600],[-30,-737,750,300]]){const part=B.MeshBuilder.CreateGround('Xolotlan lejano',{width,height,subdivisions:2},scene);part.position.set(x,-.18,z);part.bakeCurrentTransformIntoVertices();part.position.set(0,0,0);part.material=mt;part.isPickable=false;part.freezeWorldMatrix();}
 scene.onBeforeRenderObservable.add(()=>{mt.setFloat('time',time);mt.setVector3('cameraPosition',camera.position);mt.setVector3('sunDirection',sun.direction.negate().normalize());mt.setColor3('sunColor',sun.diffuse);mt.setColor3('horizon36',scene.fogColor);mt.setFloat('fogStart36',scene.fogStart);mt.setFloat('fogEnd36',scene.fogEnd);});
}
