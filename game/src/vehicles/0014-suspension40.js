function suspension40(v){
 if(v.bike||!v.parts.body)return;
 const body=v.parts.body;if(!v.bodyRest40)v.bodyRest40=body.rotation.clone();
 // En los modelos V4 la carrocería está girada -90°: sus ejes van cambiados.
 const pitch=state.chassisPitch||0,roll=state.lean||0;
 body.rotation.x=v.bodyRest40.x+(v.v4?roll:pitch);body.rotation.z=v.bodyRest40.z+(v.v4?-pitch:roll);
}
