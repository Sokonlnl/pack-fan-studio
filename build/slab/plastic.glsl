flat in float planeID;
varying vec3 X,Y,Z;
uniform sampler2D roughMap;
uniform float wearLevel,glintLevel;
float sq(float x){return x*x;}
// SHARED_WEAR
// RIM_DISPERSION
// TOP_LIGHT
// STICKER_PRINT
void main(){
 vec3 n=normalize(norm),v=normalize(cam-pos);
 float face=planeID;
 float angle=abs(dot(n,v));
 float axial=n.z*face;
 float fresnel=.039+.961*pow(1.-clamp(angle,0.,1.),5.);
 vec3 reflected=mat3(X,Y,Z)*reflect(-v,n);
 float inside=1.-smoothstep(.11,.175,abs(pos.z));
 // Smooth inside faces have no handling marks. The opaque card and label
 // occlude the far shell and retain their own independent depth and lighting.
 if(axial<-.999 && abs(pos.z)<.109){
   gl_FragColor=vec4(vec3(.0003,.00036,.00045)*(.4+fresnel),.012+.18*fresnel);
   return;
 }
 vec2 xy=pos.xy;
 vec2 q=abs(xy)-vec2(3.62,6.32);
 float edge=.38-length(max(q,0.))-min(0.,max(q.x,q.y));
 float exposed=exp(-max(edge,0.)*1.71);
 vec2 st=xy/vec2(4.,4.466667);
 vec2 orientation=vec2(face,1.);
 // Unfold the narrow side walls for continuous, unstretched scratches.
 vec2 outer=sign(xy)*normalize(max(q,0.)+vec2(.00001));
 vec2 surfaceUV=st+outer*max(0.,.191-abs(pos.z))/vec2(4.,4.466667);
 vec2 local=surfaceUV*5.;
 vec2 pane=surfaceUV*orientation;
 // Linear material data in the mould's own coordinates, separate from the foil.
 vec2 mapUV=.5+pane*vec2(.5,-1./3.);
 if(face<0.)mapUV=1.-mapUV;
 float mapped=dot(texture2D(roughMap,clamp(mapUV,.001,.999),-.32).rgb,vec3(.299,.587,.114));
 float rough=wearLevel*(1.-exp(-5.6*max(0.,mapped-.048)));
 vec2 polishUV=local*.205+vec2(3.1,1.7)*orientation;
 vec2 dpdx=dFdx(polishUV),dpdy=dFdy(polishUV);
 float pixel=max(length(dpdx),length(dpdy));
 float grain=wearNoise(polishUV*vec2(143.,91.));
 float worn=smoothstep(.53-.26*wearLevel,.89-.26*wearLevel,wearNoise(polishUV*6.)*.76+wearNoise(polishUV*21.)*.24);
 float rub=(.20+.80*exposed)*worn*wearLevel*2.7;
 float heavy=smoothstep(.36,1.,wearLevel);
 float chips=abrasion(pane,pixel,exposed);
 // GROOVES
 vec2 tilt=normalize(cam).xy*face;
 vec3 blue=vec3(.85,.93,1.);
 float beam=st.x+.44*st.y+1.88*(tilt.x-.44)-1.26*(tilt.y-.01);
 float strip=bell(beam+.58,.34)+.74*bell(beam-.85,.24);
 float grazing=1.-angle;
 float sheen=.18+.44*strip+.34*grazing+.28*exposed+.17*heavy;
 float hotX=st.x+.18+1.66*(tilt.x-.45);
 float high=bell(hotX,.16)*bell(st.y-1.485,.027);
 float low=bell(hotX-.60,.19)*bell(st.y+1.485,.027);
 float rail=1.-smoothstep(.19,.31,edge);
 float flank=1.-smoothstep(.80,1.,axial);
 float width=.08+rough*.42;
 float key=bell(reflected.x+.48+.16*st.y,.096+.10*rough)*bell(reflected.y-.25,.8);
 float fill=bell(reflected.x-.73-.1*st.y,.079+.16*rough)*bell(reflected.y+.29,.85);
 float top=bell(reflected.y-.81,.074)*bell(reflected.x+.26,.69);
 float window=.0007+.0016*strip+glintLevel*(.002*bell(beam,.5)+.003*bell(beam+.19,width)*.08/width+.004*grazing*grazing);
 vec3 rgb=blue*(window+.0018*grain*exposed);
 float band=.03+.59*bell(st.y-.84,.39)+.87*bell(st.y+.96,.38);
 float welded=bell(pos.z,.014);
 rgb+=blue*rail*(.002+.004*grain+.009*flank+.026*grazing)*(1.-.81*welded);
 rgb+=glintLevel*(.21+.79*flank)*(.02+fresnel)*(.08+.92*rail)*
      (blue*(2.5*fill+.78*top)+vec3(1.,.94,.86)*1.85*key);
 rgb+=glintLevel*blue*band*rail*(.14*bell(axial-.5,.16)+.063*bell(axial-.89,.06)+.06*bell(abs(pos.z)-.104,.015));
 float scatter=marks*(.047+.019*exposed+.109*heavy)+rub*(.00075+.0025*grain)*(1.+heavy);
 float catchLight=.18+.47*sheen+glintLevel*(high+low);
 float softbox=bell(beam+.58,.23+.5*rough)+.75*bell(beam-.85,.18+.42*rough);
 float abrasionLight=.028+.06*grazing+glintLevel*(.44*softbox+.14*exposed+.25*(high+low));
 rgb+=blue*(sheen*scatter+chips*catchLight*.22+rough*abrasionLight);
 rgb+=glintLevel*(high*vec3(1.,.85,.61)+low*blue)*.46*(1.-.72*rough);
 float opacity=.042+.86*fresnel+.22*rough+rail*(.09+.21*flank+.16*welded);
 vec4 spectrum=rimLight(pos,v,n,face,rough);
 rgb=rgb*(1.-.77*spectrum.a)+spectrum.rgb;
 opacity=mix(opacity,1.,.85*spectrum.a);
 if(overhead>.5){
   vec3 p=mat3(X,Y,Z)*pos;
   vec3 worldN=mat3(X,Y,Z)*n;
   float upper=topBeam(p);
   vec3 toLamp=normalize(lampPosition-p);
   float facingLamp=max(0.,dot(worldN,toLamp));
   float shine=pow(max(0.,dot(reflected,toLamp)),mix(64.,16.,rough));
   float lip=rail*(.012+.12*flank+.20*fresnel);
   float contact=.003+.002*grain+.25*rough+.12*chips+.08*marks;
   float spec=glintLevel*shine*(.042+.94*flank+.32*fresnel);
   vec3 lit=vec3((contact+lip)*(.27+facingLamp)+spec);
   lit+=spectrum.rgb*.85;
   float rimAmbient=rail*(.0008+.004*flank+.006*fresnel);
   rgb=upper*lit+vec3(rimAmbient+.00055*(.42+grain*.11+rough));
   opacity=.08+.64*fresnel+.15*rail+.18*rough;
 }
 if(spectrumPower>0.){
   rgb+=spectrumBounce(reflected,mat3(X,Y,Z)*n)*glintLevel*(.009+.48*rail*flank+.13*fresnel);
 }
 gl_FragColor=vec4(min(rgb*(1.-.4*inside),vec3(3.)),min(.94,opacity));
 if(decalCount>0. && face>0. && n.z>.9 && pos.z>.18){
   vec3 p=mat3(X,Y,Z)*pos;
   vec3 key=normalize(lampPosition-p);
   vec2 slope=v.xy+overhead*.68*vec2(dot(key,X),dot(key,Y));
   float gain=overhead>.5?sqrt(.008+.75*topBeam(p)*max(.12,dot(key,Z))):.86+.16*strip;
   gl_FragColor=applyStickers(gl_FragColor,mapUV,slope,gain,1.);
 }
}
