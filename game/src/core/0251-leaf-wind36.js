class LeafWind36 extends B.MaterialPluginBase{
 constructor(material){super(material,'LeafWind36',150,{LEAFWIND36:true});this.strength=.65;this._enable(true);}
 getClassName(){return 'LeafWind36';}
 prepareDefines(d){d.LEAFWIND36=true;}
 getUniforms(){return {ubo:[{name:'leafTime36',size:1,type:'float'},{name:'leafStrength36',size:1,type:'float'}],vertex:'uniform float leafTime36;uniform float leafStrength36;'};}
 bindForSubMesh(u){u.updateFloat('leafTime36',time);u.updateFloat('leafStrength36',this.strength);}
 getCustomCode(type){return type==='vertex'?{CUSTOM_VERTEX_UPDATE_POSITION:`#ifdef LEAFWIND36
 // Ráfagas lentas: la hoja no se mece con amplitud constante, respira con el viento.
 float gust36=.74+.26*sin(leafTime36*.37+positionUpdated.x*.023+positionUpdated.z*.019);
 float leaf36=sin(positionUpdated.x*1.13+positionUpdated.z*.74+leafTime36*1.9);
 positionUpdated.x+=leaf36*.05*leafStrength36*gust36;
 positionUpdated.z+=sin(positionUpdated.z*.87+leafTime36*1.4)*.026*leafStrength36*gust36;
 positionUpdated.y+=sin(positionUpdated.x*.61+positionUpdated.z*.43+leafTime36*2.3)*.012*leafStrength36*gust36;
 #endif`}:null;}
}
