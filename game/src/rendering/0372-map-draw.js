function mapDraw(c,wide=false){const cv=c.canvas,w=cv.width,h=cv.height,p=driving?current.root.position:player.root.position,scale=wide?null:.87;
 const xx=x=>wide?45+(x+420)/830*(w-90):w/2+(x-p.x)*scale,zz=z=>wide?30+(z+305)/840*(h-60):h/2+(z-p.z)*scale,sx=v=>Math.abs(xx(v)-xx(0)),sz=v=>Math.abs(zz(v)-zz(0));
 const rect=(x0,z0,x1,z1)=>c.fillRect(xx(x0),zz(z0),xx(x1)-xx(x0),zz(z1)-zz(z0));
 // Tierra y agua
 c.fillStyle='#2f4f33';c.fillRect(0,0,w,h);c.fillStyle='#2a6672';c.fillRect(0,0,w,zz(-277));
 c.fillStyle='#c9b27c';rect(-272,-290,-170,-262);c.fillStyle='#ddc98f';rect(-262,-288,-180,-270);
 // Barrios con color propio
 const zones=[['Sandino',-405,17,-259,105,'#4a3d2c'],['Centro',-111,-111,111,111,'#3a4a39'],['Malecón y puerto',-270,-290,-172,-262,null]];
 for(const [n,x0,z0,x1,z1,col] of zones){if(col){c.fillStyle=col;rect(x0,z0,x1,z1);}}
 // Calles: borde oscuro + asfalto + línea central
 const grid=[-185,-111,-37,37,111,185],road=(x0,z0,x1,z1,wd)=>{for(const [col,k] of [['#1d1f1f',1.5],['#7d8080',1],['#a9aca0',.12]]){c.strokeStyle=col;c.lineWidth=wd*k;c.beginPath();c.moveTo(xx(x0),zz(z0));c.lineTo(xx(x1),zz(z1));c.stroke();}};
 const wd=wide?6:10;for(const t of grid){road(t,-259,t,259,wd);road(-259,t,259,t,wd);}
 road(37,259,37,514,wd*.7);road(-405,37,-259,37,wd*.7);road(259,37,397,37,wd*.7);
 // Edificios
 c.fillStyle='#8a9a7c';for(const b of data.buildings){c.fillRect(xx(b.x-b.w/2),zz(b.y-b.d/2),Math.max(2,sx(b.w)),Math.max(2,sz(b.d)));}
 // Rotulado de zonas y agua
 c.textAlign='center';c.font=(wide?'bold 13px':'bold 11px')+' Arial';c.fillStyle='rgba(235,245,250,.75)';c.fillText('LAGO XOLOTLÁN',xx(0),zz(-292));
 if(wide){c.font='bold 12px Arial';c.fillStyle='rgba(255,240,200,.8)';for(const [n,x0,z0,x1,z1] of zones)c.fillText(n.toUpperCase(),xx((x0+x1)/2),zz(z0)-6);}
 // Lugares con rotulado sin solaparse
 const used=[];c.textAlign='left';
 for(const pl of data.places){const X=xx(pl[1]),Z=zz(pl[2]);c.fillStyle='#f0bd5c';c.strokeStyle='#2a1f0e';c.lineWidth=1.5;c.beginPath();c.arc(X,Z,wide?4.5:3.5,0,Math.PI*2);c.fill();c.stroke();
  if(wide){c.font='10px Arial';const tw=c.measureText(pl[0]).width,box=[X+6,Z-12,X+6+tw,Z+1];if(!used.some(u=>box[0]<u[2]&&box[2]>u[0]&&box[1]<u[3]&&box[3]>u[1])){used.push(box);c.lineWidth=3;c.strokeStyle='rgba(0,0,0,.65)';c.strokeText(pl[0],X+6,Z-3);c.fillStyle='#f2f5e6';c.fillText(pl[0],X+6,Z-3);}}}
 if(waypoint){c.strokeStyle='#e0a871';c.lineWidth=2;c.setLineDash([6,5]);c.beginPath();c.moveTo(xx(p.x),zz(p.z));c.lineTo(xx(waypoint.x),zz(waypoint.z));c.stroke();c.setLineDash([]);c.fillStyle='#ffb272';c.beginPath();c.arc(xx(waypoint.x),zz(waypoint.z),5,0,Math.PI*2);c.fill();}
 if(current){c.fillStyle='#65d5d0';c.fillRect(xx(current.root.position.x)-3,zz(current.root.position.z)-3,6,6);}
 c.save();c.translate(xx(p.x),zz(p.z));c.rotate(driving?state.heading:player.root.rotation.y);c.fillStyle='#fff6dd';c.strokeStyle='#000';c.lineWidth=1.5;c.beginPath();c.moveTo(0,-8);c.lineTo(-5,5);c.lineTo(5,5);c.closePath();c.fill();c.stroke();c.restore();
 // Norte y leyenda
 c.font='bold 12px Arial';c.textAlign='center';c.fillStyle='#fff';c.fillText('N ↑',w-24,20);
 if(wide){c.textAlign='left';c.font='10px Arial';c.fillStyle='rgba(0,0,0,.55)';c.fillRect(10,h-46,150,36);c.fillStyle='#f0bd5c';c.fillText('● Lugares',16,h-31);c.fillStyle='#fff6dd';c.fillText('▲ Tú',16,h-17);c.fillStyle='#ffb272';c.fillText('● Destino',86,h-31);c.fillStyle='#65d5d0';c.fillText('■ Vehículo',86,h-17);}
 c.textAlign='left';}
