class FrameBudget35 {
 constructor(){this.ratio=1;this.samples=[];this.lastDecision=0;this.good=0;this.decisions=0;this.p50=0;this.p90=0;}
 reset(now=0){this.samples.length=0;this.lastDecision=now;this.good=0;}
 observe(ms,now,target=30){
  if(!Number.isFinite(ms)||ms<2||ms>2000)return null;
  this.samples.push(ms);if(this.samples.length>90)this.samples.shift();
  // Etapa 84: decidir cada ~0.7 s con 8+ muestras. Antes: 1.5 s y pasos de
  // 0.05, tardaba ~10 s en bajar al piso mientras el telefono se trababa.
  if(this.samples.length<8||now-this.lastDecision<700)return null;
  const sorted=this.samples.slice().sort((a,b)=>a-b);this.p50=sorted[Math.floor(sorted.length*.5)];this.p90=sorted[Math.floor(sorted.length*.9)];this.samples.length=0;this.lastDecision=now;
  const budget=1000/target;let next=this.ratio;
  if(this.p50>budget*1.06){const paso=Math.min(.28,Math.max(.06,(this.p50/budget-1)*.55));next=Math.max(.42,this.ratio-paso);this.good=0;}
  else if(this.p90<budget*.88){this.good++;if(this.good>=2){next=Math.min(1.2,this.ratio+.04);this.good=0;}}
  else this.good=0;
  if(Math.abs(next-this.ratio)<.001)return null;this.ratio=next;this.decisions++;return next;
 }
}
