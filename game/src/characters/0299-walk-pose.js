function walkPose(person,speed,dt){
 if(!person?.v4)return;
 // Etapa 67: suavizado Idle/Walk/Run. La velocidad se filtra y los umbrales
 // tienen histéresis, así el clip no parpadea al rozar 0,08 o 2,5 m/s, y la
 // velocidad del clip sigue a la del cuerpo (pasos que no patinan).
 const g=person.gait67||(person.gait67={v:0,clip:'Idle'});
 const k=dt>0?1-Math.exp(-dt*7):1;g.v+=(Math.abs(speed)-g.v)*k;
 let clip=g.clip;
 if(clip==='Idle'){if(g.v>.20)clip=g.v>2.7?'Run':'Walk';}
 else if(clip==='Walk'){if(g.v<.06)clip='Idle';else if(g.v>2.75)clip='Run';}
 else if(g.v<2.30)clip=g.v<.06?'Idle':'Walk';
 g.clip=clip;
 const ratio=clip==='Walk'?Math.max(.7,Math.min(1.35,g.v/1.4))
  :clip==='Run'?Math.max(.8,Math.min(1.3,g.v/3.6)):1;
 originalV4.setClip(person,clip,true,ratio);
 const playing=person.v4.playing;
 if(playing&&Math.abs((playing.speedRatio||1)-ratio)>.02)playing.speedRatio=ratio;
}
