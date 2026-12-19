// Directo desde el vehículo: no llamar fleetSnapshot25() aquí, porque su
// pool reutilizado es el mismo array que guarda trafficFrameCache25 y una
// segunda llamada mutaría la caché del frame en curso.
function vehicleMovement27(v){return {x:v.root.position.x,z:v.root.position.z,heading:v.heading,speed:v===current&&driving?state.speed:v.traffic?v.trafficSpeed||0:0,active:!!v.traffic};}
