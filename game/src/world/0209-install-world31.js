function installWorld31(){installDistrict31();installPort31();installWardrobe31();installVehicleFinish31();installGunStores31();
 for(const m of scene.materials){const key=m.name==='asfalto'?'asphalt_03':m.name==='acera'?'concrete_floor':/^pared\d$|Estuco|Pared residencial|Fachada \d|Local |Bloque de patio31/.test(m.name)?'concrete_wall_003':null,t=surfaceTextures31[key];if(!t)continue;m.albedoTexture=t.diff;m.bumpTexture=t.nor_gl;m.invertNormalMapY=true;m.roughness=.95;m.environmentIntensity=.35;if(m.bumpTexture)m.bumpTexture.level=key==='asphalt_03'?.23:.19;district31.scannedSurfaces=(district31.scannedSurfaces||0)+1;}
 for(const [x,w] of [[-259.5,7],[-235.5,21],[-199,40]])addWorldBox(x,-285.2,w,.08);
 let districtClock57=0,districtX57=1e9,districtZ57=1e9;
 scene.onBeforeRenderObservable.add(()=>{const p=homeMode?current.root.position:driving?current.root.position:player.root.position;
  // Etapa 57: el culling por distancia no necesita correr cada cuadro;
  // se revisa al moverse 4 m o cada 0.35 s, con distancia al cuadrado y
  // setEnabled solo cuando el estado cambia. Misma visibilidad, menos CPU.
  districtClock57+=engine.getDeltaTime()/1000;
  if(districtClock57<.35&&Math.hypot(p.x-districtX57,p.z-districtZ57)<4)return;
  districtClock57=0;districtX57=p.x;districtZ57=p.z;let active=0;
  for(const root of district31.roots){const m=root.metadata,dx=p.x-m.x31,dz=p.z-m.z31,on=!homeMode&&dx*dx+dz*dz<m.r31*m.r31;
   if(root.isEnabled()!==on)root.setEnabled(on);if(on)active++;
   // Etapa 75: celdas de detalle lejanas apagadas aunque la raíz esté activa
   if(on)for(const cm of root.getChildMeshes()){const md=cm.metadata;
    if(md&&md.cx75!==undefined){const ddx=p.x-md.cx75,ddz=p.z-md.cz75,con=ddx*ddx+ddz*ddz<215*215;
     if(cm.isEnabled()!==con)cm.setEnabled(con);}}}
  district31.active=active;district31.checks57=(district31.checks57||0)+1;});}

