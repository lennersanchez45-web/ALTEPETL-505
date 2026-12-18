// Etapa 67: las expresiones se crean una vez (antes: un RegExp nuevo por
// malla y por barrido) y el número de vértices se consulta una sola vez.
// Además, las superficies planas y rótulos de piso (grietas, marcas de
// llanta, alcantarillas, cemento, líneas y reductores viales, cebras,
// reflectores) no proyectan sombra visible: no entran al pase de sombras.
// Las decisiones de la lista son idénticas a las de la etapa 42 para todo
// lo demás; pruebas: tests/v4-traffic-and-animation.cjs (bloque de sombras).
const shadowSkip42=/contact|shadow|Fuente|fuente|sky|Xolotlan|Espuma|Partícula|Disparo|trace|flash|distant_|Suelo|Terreno|Zacate|Trayectoria|Grama|Solar con tierra|Parche de tierra53|Parche de asfalto|Charco53|Arena mojada53|Playa (oeste|este)53|Orilla de arena|Monte57|Junco57|Bache57|Parche de asfalto57|Polvo de borde57|Gravilla de calle57|Desgaste de asfalto54|Grieta de asfalto|Marca de llanta|Desgaste de línea|alcantarilla|Cemento del centro59|Cemento base67|Cemento fundido67|Amarillo vial|Reductor oscuro|Línea amarilla|Bordillo amarillo|Línea blanca de borde|Línea discontinua central|Flecha de aproximación|Punta de flecha|Continuidad de arcén|Separación central discontinua|Rejilla de drenaje|Junta transversal del tablero|Reflector pasivo|Paso peatonal del nivel inferior|Cebra del cruce|Banda guía peatonal/i;
const shadowDetail42=/42|Sapling|Guineo|Casa con muros|Portal con|Vivienda|Detalles de vivienda/i;
function shadowList42(){
 if(!shadow)return;const p=homeMode?(current?.root.position||spawn):driving?current.root.position:player.root.position,list=[],detail=[];
 const distance=quality==='low'?34:quality==='high'?64:48;
 for(const m of scene.meshes){
  if(!m.isEnabled()||!m.isVisible||m.visibility<.4||m.isDisposed())continue;
  const verts=m.getTotalVertices();if(!verts||verts>170000)continue;
  if(shadowSkip42.test(m.name))continue; // Bloque 15 + etapa 67: suelos y marcas planas no proyectan sombra visible
  const b=m.getBoundingInfo().boundingSphere,c=b.centerWorld;if(m.smallDetail||b.radiusWorld<.2)continue;if(!Number.isFinite(c.x+c.y+c.z)||Math.hypot(c.x-p.x,c.z-p.z)>distance+Math.min(b.radiusWorld,28))continue;
  list.push(m);if(shadowDetail42.test(m.name))detail.push(m);
 }
 shadow.getShadowMap().renderList=list;// Con la resolución ya reducida por carga, la sombra se redibuja cuadro por medio.
 const moving=driving&&Math.abs(state.speed)>10;
 shadow.getShadowMap().refreshRate=(stage35.controller?.ratio<.78||quality!=='high')&&!moving?2:1;stage42.shadowCasters=list.length;stage42.detailCasters=detail.length;
}
