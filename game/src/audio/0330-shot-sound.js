// Sonidos de armas y golpes sintetizados: ruido filtrado más un golpe grave.
// Suenan más bajo, y desde su lado, según la distancia a la cámara.
function noise31(from,to,duration,level,pan=0,delay=0,type='lowpass'){
 const c=audio.ctx,t=c.currentTime+delay;
 if(!audio.white){
  const buffer=c.createBuffer(1,c.sampleRate,c.sampleRate),data=buffer.getChannelData(0);let seed=9127;
  for(let i=0;i<data.length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;data[i]=seed/2147483648-1;}
  audio.white=buffer;
 }
 const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain(),p=c.createStereoPanner();
 s.buffer=audio.white;f.type=type;f.frequency.setValueAtTime(from,t);f.frequency.exponentialRampToValueAtTime(Math.max(40,to),t+duration);
 g.gain.setValueAtTime(Math.max(.0011,level),t);g.gain.exponentialRampToValueAtTime(.001,t+duration);p.pan.value=pan;
 s.connect(f);f.connect(g);g.connect(p);p.connect(audio.master);s.start(t,(audio.events.shots||0)%7*.07,duration+.02);
 s.onended=()=>{s.disconnect();f.disconnect();g.disconnect();p.disconnect();};
}
function gunSound31(kind,position){
 startAudio();if(!audio)return;
 let volume31=1,pan=0;
 if(position&&camera){
  const d=position.subtract(camera.position),distance=d.length(),right=camera.getDirection(B.Axis.X);
  volume31=1/(1+(distance/16)**2);pan=clamp(B.Vector3.Dot(d,right)/Math.max(1,distance),-.85,.85);
  if(volume31<.02)return;
 }
 const hit=(freq,to,duration,level,type)=>tone(freq,to,duration,Math.max(.0011,level*volume31),type,pan);
 const noise=(from,to,duration,level,delay,type)=>noise31(from,to,duration,level*volume31,pan,delay,type);
 audio.events.shots=(audio.events.shots||0)+1;audio.events[kind]=(audio.events[kind]||0)+1;
 if(kind==='pistol'){noise(6500,500,.14,.55);hit(170,45,.15,.30,'triangle');noise(1400,180,.45,.14,.03);}
 else if(kind==='rifle'){noise(8500,800,.10,.60);hit(230,55,.11,.24,'square');noise(1800,200,.38,.15,.02);}
 else if(kind==='empty')noise(3200,2600,.035,.18,0,'bandpass');
 else if(kind==='reload'){noise(2400,1800,.05,.22,0,'bandpass');noise(1500,900,.09,.20,.55,'bandpass');noise(3400,2200,.05,.28,1.05,'bandpass');}
 else if(kind==='metal'){hit(2300,850,.16,.12,'square');noise(5200,2400,.08,.30,0,'bandpass');}
 else if(kind==='wall'){noise(2200,300,.12,.30);}
 else if(kind==='body'){noise(600,120,.13,.35);hit(110,50,.10,.14,'sine');}
 else if(kind==='crash'){noise(3200,120,.55,.55);hit(95,28,.40,.30,'triangle');noise(6000,2500,.20,.20,.08,'bandpass');}
}
function shotSound(kind='pistol',position=null){gunSound31(kind,position);}
