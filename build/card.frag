uniform sampler2D atlas,labels,roughMap;
uniform float tile,phase,isPack;
uniform float closeUp;
uniform float held,stacked;
uniform float sun,metal;
uniform float booster,silverFoil;
uniform vec3 corner,spot,frameSize,artWindow;
uniform float wearLevel,glintLevel;
// PRINT_FOIL
in vec2 pt;
in vec3 toEye;
flat in vec3 U,V,N;
flat in float k;
out vec4 color;
in vec3 faceNormal;
in float localDepth;
in vec2 printUV;
flat in float material;
float bell(float v,float w){return exp(-v*v/(w*w));}
vec3 prism(float x){return .56+.44*cos(vec3(.1,2.1,4.2)+x);}
// All marks live in glass coordinates, with a different seed per print.
vec3 hashCell(vec2 a) {
 vec3 q=fract(a.xyx*vec3(.1031,.1030,.0973));
 q+=dot(q,q.yxz+33.33);
 return fract((q.xxy+q.yxx)*q.zyx);
}
float wearNoise(vec2 q){
 vec2 i=floor(q),f=fract(q);
 f=f*f*(3.-2.*f);
 return mix(mix(hashCell(i).x,hashCell(i+vec2(1,0)).x,f.x),
            mix(hashCell(i+vec2(0,1)).x,hashCell(i+1.).x,f.x),f.y);
}
// A short, tapered groove and occasional parallel scuffs. Integrate the
// specular line across the pixel footprint to keep motion free of sparkle.
float scuffs(vec2 p, vec2 px, vec2 py, float size, float angle, float seed){
 vec2 uv=mat2(.8,.6,-.6,.8)*p/size+vec2(9.3,5.7)*seed;
 vec2 cell=floor(uv);
 vec3 rnd=hashCell(cell);
 vec3 tune=hashCell(cell+47.2);
 vec2 center=(fract(uv)-.5+(rnd.xy-.5)*.48)*size;
 float a=angle+(tune.x-.5)*1.18;
 vec2 axis=vec2(cos(a),sin(a));
 vec2 dir=vec2(-axis.y,axis.x);
 float x=dot(center,axis);
 float y=dot(center,dir)+x*x*(tune.y-.5)*.85;
 float halfLen=size*(.105+.17*rnd.z);
 float taper=1.-smoothstep(.05,1.,abs(x)/halfLen);
 vec2 screenDir=mat2(.8,-.6,.6,.8)*dir;
 float fw=length(vec2(dot(px,screenDir),dot(py,screenDir)));
 float w=.00112+.00078*tune.y;
 float sigma=length(vec2(w,fw*.52));
 float line=bell(y,sigma)+smoothstep(.56,.92,tune.y)*
  (.55*bell(y-.011+.045*x,sigma)+.32*bell(y+.017+.08*x,sigma));
 // Each groove appears at its own threshold. Existing marks never move.
 float threshold=fract(rnd.x*17.37+rnd.y*43.7)*.93;
 float present=smoothstep(threshold,threshold+.07,wearLevel);
 return present*taper*line*w/sigma*(.25+.75*smoothstep(.11,.74,tune.z));
}
// Fractured powdery rubs. The long axis follows the motion of the abrasion.
float rubbedPatch(vec2 p,vec2 span,float angle,float grit){
 vec2 a=vec2(cos(angle),sin(angle));
 vec2 q=vec2(dot(p,a),dot(p,vec2(-a.y,a.x)))/span;
 q.y+=.28*sin(q.x*4.)+.24*q.x*q.x;
 float patchiness=wearNoise(p*vec2(31.,54.));
 float body=1.-smoothstep(.04,1.35,dot(q,q));
 float chip=smoothstep(.48,.79,grit*.71+.29*patchiness);
 return body*(.035+.965*chip)*(.13+1.25*patchiness);
}
float hairline(vec2 p,float radius,float halfLength,float angle,float pixel){
 vec2 tangent=vec2(cos(angle),sin(angle));
 vec2 q=vec2(dot(p,tangent),dot(p,vec2(-tangent.y,tangent.x)));
 float h=length(q-vec2(0.,radius))-radius;
 float fade=1.-smoothstep(.12,1.,abs(q.x)/halfLength);
 float width=length(vec2(.00135,pixel*.56));
 return fade*(1.-smoothstep(.36,.8,abs(q.y)/radius))*
   (bell(h,width)+.46*bell(h+.009-.012*q.x,width))*.00135/width;
}
float abrasion(vec2 p,float pixel,float border){
 if(wearLevel<=0.)return 0.;
 float grit=wearNoise(p*vec2(244.,211.));
 float grit2=wearNoise(p*vec2(86.,113.));
 float broken=.15+.85*smoothstep(.16,.78,grit2);
 float fine=smoothstep(.77-.11*wearLevel,.91,grit*.79+grit2*.21);
 float chalk=rubbedPatch(p-vec2(-.32,1.304),vec2(.364,.065),-.12,grit)
            +rubbedPatch(p-vec2(.43,.96),vec2(.193,.041),.12,grit)
            +rubbedPatch(p-vec2(-.79,.46),vec2(.132,.042),-.69,grit)
            +rubbedPatch(p-vec2(.87,-.32),vec2(.235,.05),1.31,grit)
            +rubbedPatch(p-vec2(-.45,-1.36),vec2(.288,.057),.03,grit);
 float arcs=hairline(p-vec2(.742,.39),.46,.255,-1.24,pixel)
           +hairline(p-vec2(-.612,-.34),.37,.16,.74,pixel)
           +hairline(p-vec2(.54,1.382),.78,.235,-.4,pixel);
 float rubbed=wearNoise(p*5.2)*.46+wearNoise(p*16.7)*.29+grit2*.25;
 float specks=smoothstep(.71-.17*wearLevel,.81-.17*wearLevel,rubbed);
 float masks=chalk*1.7+specks*(.11+.89*grit)*(.41+border)+fine*(.33+.7*border);
 return (masks+arcs*broken)*smoothstep(.0,.45,wearLevel)*(.59+.87*wearLevel)
    *(1.-smoothstep(.006,.021,pixel));
}
// A white strip light split into three finite-width spectral images.
vec3 splitLight(float d,float width,float spread){
 vec3 x=(d+spread*vec3(1.,0.,-1.))/width;
 return exp(-x*x);
}
vec3 studio(vec3 d) {
 float line=dot(d,vec3(.86,-.49,.39));
 float l2=d.x+.29*d.y;
 vec3 r=vec3(.016,.023,.04);
 r+=vec3(.69,.91,1.)*(.55*bell(line-.21,.2)+1.7*bell(line-.23,.027));
 r+=vec3(1.,.85,.7)*(1.75*bell(l2+.45,.058)+.43*bell(d.y-.72,.3));
 r+=vec3(.26,.48,.95)*.68*bell(l2-.43,.17);
 r+=vec3(1.,.87,.84)*1.4*bell(d.z+.53,.13);
 return r;
}
// RIM_DISPERSION
// HAND_LIGHT
// CHROME_LIGHT
// STICKER_PRINT
// BOOSTER_FOIL
void main(){
 vec3 E=normalize(toEye);
 if(booster>.5&&material>10.5){
   color=foilWrapper(E);
   return;
 }
 if(metal>.5&&material>9.5){
   color=vec4(mercuryLight(E),1.);
   return;
 }
 if(held>.5&&material>6.5){
   color=vec4(skinLight(E),1.);
   return;
 }
 vec2 p=pt;
 float light=exp(-.098*pow(abs(k-.5),1.85));
 float fade=(.19+.73*light)*(1.-smoothstep(5.1,8.2,abs(k)));
 if(closeUp>.5||held>.5){
   vec2 delta=(gl_FragCoord.xy/frameSize.xy-spot.xy)*vec2(frameSize.x/frameSize.y,1.);
   float illumination=exp(-dot(delta,delta)/(spot.z*spot.z));
   light=frameSize.z*(.21+1.12*illumination);
   fade=corner.z*(.055+light);
 }
 float beam=p.x*.75-p.y*.56+k*.33+sin(phase*2.)*.46;
 float band=p.y+.27*p.x+.38*k+.4*sin(phase*2.);
 float edgeKey=0.;
 float windowLight=0.;
 float sunVisibility=1.;
 if(sun>.5){
   // Parallel window strips in light space. Each card moves through the
   // same opening and occludes the key on the inserts behind it.
   vec2 plane=(shadowCoord.xy-.5)*16.;
   float slant=.38+.38*(spot.x-.68);
   beam=plane.x-slant*plane.y-3.5*(spot.x-.68)+1.6*(spot.y-.82);
   float width=.18+.60*spot.z;
   float strips=bell(beam-.24,width)+.78*bell(beam+1.09,width*.54)
               +.51*bell(beam-1.65,width*.8);
   sunVisibility=visibility(N);
   float cosine=max(0.,dot(keyDirection,N));
   windowLight=frameSize.z*(.32+.88*cosine)*(.33+1.08*strips);
   light=windowLight*sunVisibility;
   fade=1.-smoothstep(5.8,8.2,abs(k));
 }
 if(stacked>.5){
   float depthFade=exp(-.188*k)*(1.-smoothstep(3.6,7.3,k));
   float visibilityKey=visibility(N);
   light=keyIntensity(worldPoint)*(.36+.74*max(0.,dot(N,keyDirection)));
   fade=depthFade*(.045+min(1.1,light)*(.40+.60*visibilityKey));
   edgeKey=exp(-.123*k)*(1.-smoothstep(3.7,7.3,k))*edgeLevel;
   beam=p.x+.31*p.y+.35*sin(phase-k*.41)-1.88*(spot.x-.5);
   band=p.y-.21*p.x-.38*cos(phase-k*.55);
 }
 if(held>.5){
   float shadow=visibility(N);
   light=keyIntensity(worldPoint)*(.2+.8*max(0.,dot(N,keyDirection)));
   fade=.036+min(1.02,light)*(.18+.82*shadow);
   if(metal>.5)fade=.19+min(.95,light)*(.16+.84*shadow);
   beam=p.x+.32*p.y-.54*sin(phase)-1.7*(spot.x-.5);
   band=p.y-.21*p.x-.48*cos(phase);
 }
 vec3 holo=prism(beam*5.+p.y*2.+phase*2.+k);
 // Card and label are independent, opaque inserts at the centre of the shell.
 if(material<2.5){
   vec2 uv=printUV;
   if(closeUp>.5)uv=artWindow.xy+uv*artWindow.z;
   vec3 ink;
   if(material<1.5){
     vec2 tilePos=vec2(mod(tile,5.),floor(tile/5.));
     vec2 atlasPx=tilePos*vec2(768.,1056.)+vec2(16.,14.)+uv*vec2(736.,1028.);
     vec2 coord=atlasPx/vec2(3840.,2112.);
     if(isPack>.5)coord=(vec2(mod(tile,3.),floor(tile/3.))+uv)/vec2(3.,2.);
     ink=texture(atlas,coord).rgb;
   }else{
     float number=tile+isPack*10.;
     vec2 cell=vec2(mod(number,4.),floor(number/4.));
     ink=texture(labels,(cell+uv)/4.).rgb;
   }
   float sh=1.-.57*smoothstep(-.47,.95,p.x+.31*p.y+.13*sin(phase));
   if(closeUp>.5)sh=.93+.10*bell(beam,.75);
   if(held>.5)sh=.76+.22*bell(beam,.72)+.14*bell(p.y-.5,.89);
   if(stacked>.5)sh=.76+.24*bell(beam,.65)+.105*bell(p.y+.13,1.1);
   vec3 exposed=ink*vec3(.92,.962,1.)*sh;
   exposed*=.81+.245*bell(beam,.64);
   exposed+=.044*vec3(.33,.54,.81);
   if(sun>.5){
     sh=1.;
     vec3 fill=vec3(.252,.301,.384);
     vec3 key=vec3(.935,.93,.907)*light;
     exposed=ink*(fill+key)+vec3(.009,.019,.042);
     exposed+=vec3(.054,.066,.086)*light*bell(beam-.08,.36);
     // Compress highlights on the paper only, keeping edge glints crisp.
     vec3 peak=max(exposed-.75,vec3(0.));
     exposed=min(exposed,vec3(.75))+peak/(1.+3.6*peak);
   }
   if(material<1.5){
     exposed+=holo*(.165*bell(beam+.17,.17)+.052*bell(beam-.43,.25))*(sun>.5 ? .24*light : 1.);
     if(sparkleLevel>0. && abs(k)<4.){
       vec3 H=normalize(E+normalize(vec3(-.46,.35,1.)));
       if(sun>.5)H=normalize(E+keyDirection);
       if(held>.5||stacked>.5)H=normalize(E+normalize(vec3(spot.xy*2.-1.+vec2(.4*sin(phase),.15*cos(phase)),1.)));
       exposed=mix(exposed,printSparkles(uv,vec2(dot(H,U),dot(H,V)),sh*light,ink,exposed),.65);
     }
   }
   color=vec4(exposed*fade,1.);
   return;
 }
 if(!gl_FrontFacing)discard;
 vec3 m=normalize(faceNormal);
 vec3 normal=mat3(U,V,N)*m;
 float co=clamp(dot(normal,E),0.,1.);
 float fresnel=.042+.958*pow(1.-co,5.);
 vec3 reflection=studio(reflect(-E,normal));
 if(spectrumPower>0.)reflection+=spectrumBounce(reflect(-E,normal),normal)*2.4*glintLevel;
 vec3 cool=vec3(.81,.9,1.);
 float ridge=1.-smoothstep(.88,1.,abs(m.z));
 float shine=.17+.64*bell(beam-.53,.49)+.74*bell(band-.21,.33);
 if(sun>.5){
   vec3 ray=reflect(-E,normal);
   vec3 halfVector=normalize(E+keyDirection);
   float hot=pow(max(0.,dot(halfVector,normal)),110.);
   float strip=bell(ray.x-.26*ray.y+.29,.09)+.65*bell(ray.y-.77,.044);
   float top=max(0.,dot(keyDirection,normal));
   reflection=vec3(.036,.067,.127)+vec3(.34,.53,.83)*(.14+.41*strip);
   reflection+=vec3(.94,.98,1.)*(.29*top+1.4*strip+5.6*hot)*windowLight*(.32+.68*sunVisibility);
   if(spectrumPower>0.)reflection+=spectrumBounce(ray,normal)*glintLevel;
   shine=.31+.58*light;
 }
 if(stacked>.5){
   // Long white strip along the left bevel, with a warm return opposite it.
   float grazing=bell(p.x+1.,.105)*(.45+1.6*bell(band-.72,.82)+1.7*bell(p.y-1.62,.18));
   float flash=bell(p.x-.98,.118)*bell(band+.94,.53);
   reflection+=glintLevel*(vec3(.88,.959,1.)*grazing+vec3(1.,.48,.19)*flash*3.42);
   reflection+=glintLevel*vec3(1.,.99,.93)*2.1*pow(max(dot(normal,normalize(E+keyDirection)),0.),80.);
   fade+=edgeKey*(.095+.82*ridge)*(.34+.77*grazing+1.18*flash);
 }
 if(material<4.5){
   float gain=material<3.5?1.:.52;
   vec3 ribs=(cool*(.024+.093*ridge)+reflection*(.07+.19*ridge+.32*fresnel))*gain;
   color=vec4(ribs*fade*(.47+shine),.10+.22*ridge+.32*fresnel);
   return;
 }
 float lid=step(5.5,material);
 vec2 mapUV=.5+p*vec2(.5,-.5)/vec2(1.02,1.7085);
 if(lid<.5)mapUV=1.-mapUV;
 float mapped=dot(texture(roughMap,clamp(mapUV,.001,.999),-.32).rgb,vec3(.299,.587,.114));
 float roughness=wearLevel*(1.-exp(-5.6*max(0.,mapped-.048)));
 vec3 spec=reflection*(fresnel+.34*ridge)*(.38+.55*glintLevel);
 if(sun>.5){
   float glint=bell(beam+.12,.12)+.42*bell(beam-1.29,.23);
   float fleck=hashCell(floor(p*196.)+tile).y;
   spec+=vec3(.82,.921,1.)*glintLevel*windowLight*
     (glint*(.055+1.33*ridge)+smoothstep(.94,1.,fleck)*.13*sunVisibility);
 }
 if(stacked>.5)spec+=vec3(.97,.988,1.)*glintLevel*bell(beam+.26,.12)*(.07+ridge*1.85);
 if(held>.5){
   vec3 H=normalize(E+keyDirection);
   spec+=vec3(1.,.98,.94)*pow(max(0.,dot(H,normal)),180.)*glintLevel*1.24;
   float strip=bell(beam-.76,.083)+.35*bell(beam+.94,.12);
   spec+=glintLevel*(.046+.84*ridge)*vec3(1.,.9,.78)*strip;
   spec+=glintLevel*ridge*(mix(vec3(1.,.23,.074),vec3(.64,.79,1.),metal)*(1.-smoothstep(-.84,.34,p.x))*.68*edgeLevel+
         vec3(1.,.96,.92)*(.23+2.3*bell(beam+.06,.17))*smoothstep(-.3,1.6,p.y));
 }
 spec+=cool*(.011+.065*ridge+.07*bell(beam-.85,.25));
 float alpha=.047+.58*fresnel+.14*ridge+.16*roughness;
 if(lid>.5 && abs(k)<4.){
   vec2 q=p+vec2(1.51,2.47)*tile;
   vec2 px=dFdx(p),py=dFdy(p);
   float edgeWear=smoothstep(.74,1.,max(abs(p.x),abs(p.y)*.59));
   float lines=scuffs(q,px,py,.48,1.32,tile+1.)+.5*scuffs(q,px,py,.235,1.14,tile+14.);
   float chips=abrasion(p*vec2(1.,.88),max(length(px),length(py)),edgeWear);
   spec+=cool*(lines*.76+chips*.49+roughness*.53)*(1.-smoothstep(2.,4.,abs(k)))*shine;
 }
 vec4 spectrum=rimLight(vec3(p/.255,localDepth),vec3(dot(E,U),dot(E,V),dot(E,N)),m,lid*2.-1.,roughness);
 if(sun>.5)spectrum*=.12;
 if(metal>.5){
   spectrum*=.15;
   float contact=(1.-visibility(normal))*lid;
   alpha=mix(alpha,1.,contact*.63);
   spec*=1.-.71*contact;
 }
 spec=spec*(1.-.77*spectrum.a)+2.1*spectrum.rgb;
 alpha=mix(alpha,1.,.85*spectrum.a);
 color=vec4((1.-exp(-spec))*fade,alpha);
 if(decalCount>0. && lid>.5 && m.z>.9 && localDepth>.18){
   vec3 key=held+sun+stacked>.5?keyDirection:normalize(vec3(spot.xy*2.-1.,1.));
   vec3 ray=E+.68*key;
   vec2 tilt=vec2(dot(ray,U),dot(ray,V));
   float gain=fade*(sun>.5?.4+.65*light:1.);
   color=applyStickers(color,mapUV,tilt,gain,0.);
 }
}
