// Etapa 53: radio de vehículos. Suena solo al conducir carros y camionetas (no motos ni caponera).
// Emisoras con la música original del autor y frases de locutor entre canciones.
function installRadio53(){
 if(stage42.radio53)return;
 const st=stage42.radio53={station:0,on:false,want:false};
 const stations=[{n:'Cumbia',t:['cumbia']},{n:'Palo de Mayo',t:['palo1','palo2']},{n:'Reggaetón',t:['reggaeton']},{n:'Rap tumbado',t:['rap']},{n:'Synthwave',t:['synthwave']},{n:'Rock',t:['rock']},{n:'Apagada',t:[]}];
 const voices=Array.from({length:14},(_,i)=>'voz'+String(i+1).padStart(2,'0')),cars=['hilux','landcruiser','pulsar','taypan'],cache=new Map();
 try{const s=parseInt(localStorage.getItem('radio53'),10);if(s>=0&&s<stations.length)st.station=s;}catch(e){}
 // Los audios se piden por red (web) o salen del propio archivo (HTML portátil), solo al usarlos.
 const load=name=>{if(cache.has(name))return cache.get(name);const p=(async()=>{
  try{const r=await fetch('assets/radio/'+name+'.mp3');if(r.ok)return URL.createObjectURL(await r.blob());}catch(e){}
  const el=document.getElementById('radio53-'+name);if(el){const b=atob(el.textContent.trim()),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return URL.createObjectURL(new Blob([u],{type:'audio/mpeg'}));}
  cache.delete(name);return null;})();cache.set(name,p);return p;};
 const music=new Audio(),voice=new Audio();music.preload=voice.preload="auto";st.music=music;st.voice=voice;
 let token=0,lastVoice=-1,trackIndex=0,dropTimer=0,fade=0;
 const BASE=.85,DUCK=.22;
 const ramp=(to,ms=900)=>{cancelAnimationFrame(fade);const from=music.volume,t0=performance.now();const f=()=>{const k=Math.min(1,(performance.now()-t0)/ms);music.volume=Math.max(0,Math.min(1,from+(to-from)*k));if(k<1)fade=requestAnimationFrame(f);};f();};
 const say=async()=>{let i;do i=Math.floor(Math.random()*voices.length);while(i===lastVoice&&voices.length>1);lastVoice=i;const my=token,u=await load(voices[i]);if(!u||my!==token)return;
  ramp(DUCK,500);voice.src=u;voice.volume=1;voice.onended=()=>{if(my===token)ramp(BASE,1400);};try{await voice.play();}catch(e){ramp(BASE,300);}};
 const play=async(announce)=>{const my=++token,s=stations[st.station];clearTimeout(dropTimer);if(!s.t.length){stop();return;}
  const name=s.t[trackIndex%s.t.length],u=await load(name);if(!u||my!==token)return;
  music.src=u;music.volume=announce?DUCK:BASE;music.onended=()=>{trackIndex++;play(true);};
  try{await music.play();}catch(e){return;}if(my!==token)return;
  if(announce)say();
  const schedule=()=>{const d=music.duration;if(!(d>0))return;dropTimer=setTimeout(()=>{if(my===token&&!music.paused)say();},d*1000*(.35+Math.random()*.25));};
  if(music.duration>0)schedule();else music.onloadedmetadata=schedule;};
 const stop=()=>{token++;clearTimeout(dropTimer);cancelAnimationFrame(fade);music.pause();voice.pause();};
 const btn=document.createElement('button');btn.type='button';btn.id='radio53';btn.hidden=true;
 const style=document.createElement('style');style.textContent='#radio53{position:fixed;left:10px;top:calc(env(safe-area-inset-top,0px) + 160px);z-index:30;padding:7px 12px;border-radius:18px;border:1px solid #ffffff45;background:#0d1b26cc;color:#f4e7c6;font:600 13px system-ui,Arial,sans-serif;touch-action:manipulation;-webkit-tap-highlight-color:transparent}#radio53[hidden]{display:none}#radio53.off{color:#b8c0c8}';
 document.head.appendChild(style);document.body.appendChild(btn);
 const label=()=>{btn.textContent='📻 '+stations[st.station].n;btn.classList.toggle('off',!stations[st.station].t.length);};
 btn.onclick=e=>{e.stopPropagation();st.station=(st.station+1)%stations.length;trackIndex=0;try{localStorage.setItem('radio53',st.station);}catch(x){}label();if(st.want)play(false);};
 btn.addEventListener('pointerdown',e=>e.stopPropagation());label();
 scene.onBeforeRenderObservable.add(()=>{
  const want=!!(driving&&current&&cars.includes(current.name)&&!homeMode);
  if(want===st.want)return;st.want=want;btn.hidden=!want;
  if(want){if(stations[st.station].t.length){if(music.src&&music.paused&&!music.ended){music.volume=BASE;music.play().catch(()=>{});}else play(true);}}
  else{music.pause();voice.pause();token++;clearTimeout(dropTimer);}
 });
}
