function sky36(){
 B.Effect.ShadersStore.sky36VertexShader='precision highp float;attribute vec3 position;uniform mat4 world;uniform mat4 worldViewProjection;varying vec3 p;void main(){p=(world*vec4(position,1.)).xyz;gl_Position=worldViewProjection*vec4(position,1.);}';
 B.Effect.ShadersStore.sky36FragmentShader=`precision highp float;varying vec3 p;uniform vec3 cameraPosition,sunDirection,sunColor,horizon36;uniform float time,night36;
 vec2 hash2(vec2 q){vec3 a=fract(vec3(q.xyx)*vec3(.1031,.1030,.0973));a+=dot(a,a.yzx+33.33);return fract((a.xx+a.yz)*a.zy)*2.-1.;}
 float noise(vec2 q){vec2 k=floor(q),f=fract(q),u=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(dot(hash2(k),f),dot(hash2(k+vec2(1.,0.)),f-vec2(1.,0.)),u.x),mix(dot(hash2(k+vec2(0.,1.)),f-vec2(0.,1.)),dot(hash2(k+vec2(1.)),f-vec2(1.)),u.x),u.y)*.5+.5;}
 float fbm(vec2 q,int n){float a=.5,t=0.,w=0.;mat2 r=mat2(.8,.6,-.6,.8);for(int i=0;i<5;i++){if(i>=n)break;t+=noise(q)*a;w+=a;q=r*q*2.03+7.1;a*=.5;}return t/w;}
 float cloud(vec2 q,int n){q+=vec2(fbm(q*.6,3),fbm(q*.6+31.7,3))*.9;return fbm(q,n);}
 void main(){vec3 d=normalize(p-cameraPosition);float h=max(d.y,0.);vec3 c=mix(horizon36,mix(vec3(.62,.74,.84),vec3(.30,.50,.72),pow(h,.43)),smoothstep(0.,.16,h));float s=max(dot(d,sunDirection),0.);c+=sunColor*pow(s,32.)*.14;c+=sunColor*smoothstep(.99998,.999991,s)*1.4;if(night36>.001&&d.y>.02){vec2 sp=d.xz/(d.y+.38)*260.;vec2 cell=floor(sp),fc=fract(sp)-.5;float r=fract(sin(dot(cell,vec2(127.1,311.7)))*43758.5453);float star=smoothstep(.988,1.,r)*smoothstep(.42,0.,length(fc));float tw=.62+.38*sin(time*2.1+r*90.);c+=vec3(.86,.92,1.)*star*tw*night36*.85*smoothstep(.02,.16,d.y);}if(d.y>.02){vec2 q=d.xz/(d.y+.22)*1.05+vec2(time*.0022,time*.0007);float v=cloud(q,5);float dens=smoothstep(.43,.56,v);
 vec2 toSun=normalize(sunDirection.xz+vec2(.001))*.10;float v2=cloud(q+toSun,3);float shade=clamp(.86+(v-v2)*6.,.45,1.);
 float edge=smoothstep(.43,.50,v)*(1.-smoothstep(.50,.62,v));
 vec3 top=mix(vec3(1.,.98,.94),sunColor*.9+vec3(.2),.35),base=mix(vec3(.82,.86,.90),horizon36*.95,.3);
 vec3 lit=mix(base,top,shade);lit+=sunColor*edge*pow(s,4.)*.35;lit=mix(lit,horizon36*.9,smoothstep(.0,.14,.14-d.y)*.8);
 float cover=dens*smoothstep(.02,.16,d.y);c=mix(c,lit,cover*.88);}
 gl_FragColor=vec4(c,1.);}`;
 const sphere=B.MeshBuilder.CreateSphere('sky',{diameter:1800,segments:24,sideOrientation:B.Mesh.BACKSIDE},scene);sphere.infiniteDistance=true;sphere.isPickable=false;
 const mt=new B.ShaderMaterial('sky36',scene,{vertex:'sky36',fragment:'sky36'},{attributes:['position'],uniforms:['world','worldViewProjection','cameraPosition','sunDirection','sunColor','horizon36','time','night36']});mt.backFaceCulling=false;mt.disableDepthWrite=true;sphere.material=mt;stage36.sky=mt;
 scene.onBeforeRenderObservable.add(()=>{const d=sun.direction.negate().normalize();stage36.sunDirection=d.asArray();mt.setVector3('sunDirection',d);mt.setVector3('cameraPosition',camera.position);mt.setColor3('sunColor',sun.diffuse);mt.setColor3('horizon36',scene.fogColor);mt.setFloat('time',time);mt.setFloat('night36',($('lighting')&&$('lighting').value!=='dia')?1:0);});
}
