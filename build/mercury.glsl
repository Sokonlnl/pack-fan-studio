// Reflection of a photographic studio. Coordinates are relative to the
// light, so the reflected panels travel over the Y-junctions when tilted.
float panel(float x,float radius,float softness){
  float w=length(vec2(softness,min(.44,.63*fwidth(x))));
  return smoothstep(-radius-w,-radius+w,x)-smoothstep(radius-w,radius+w,x);
}
uniform float metalScratches;
// Long polishing trails follow the sweep of the metal. The transverse
// coordinate is independent of length, keeping the grooves hair-thin.
vec2 scoreMetal(vec2 p,vec2 dx,vec2 dy,float facing,vec2 pitch,float seed){
  vec2 grid=p/pitch+vec2(seed,seed*.392);
  grid.x+=hashCell(vec2(floor(grid.y),seed)).x;
  vec3 a=hashCell(floor(grid)+seed);
  vec3 b=hashCell(floor(grid)-seed-7.4);
  float span=.24+.18*b.x;
  float u=(fract(grid.x)-.5+.12*(a.x-.5))/span;
  float bend=.25*(b.y-.5);
  float slant=.33*(a.z-.5);
  float v=(fract(grid.y)-.5+.22*(a.y-.5)+slant*u+bend*(u*u-.36))*pitch.y;
  float tip=1.-smoothstep(.36,1.,abs(u));
  float activeMark=smoothstep(b.z*.91,b.z*.91+.09,metalScratches);
  float lineWidth=(.0037+.0041*a.y)*(.38+.62*tip);
  vec2 grad=vec2((slant+2.*bend*u)*pitch.y/(pitch.x*span),1.);
  float footprint=length(vec2(dot(dx,grad),dot(dy,grad)));
  float sigma=length(vec2(lineWidth,.50*footprint));
  float bevel=lineWidth*1.42*facing;
  float groove=bell(v,sigma);
  float lip=bell(v-bevel,sigma);
  float drag=v-.018-.006*u;
  float pair=.51*smoothstep(.64,.94,a.x)*(1.-smoothstep(.24,.84,abs(u-.09)));
  groove+=pair*bell(drag,sigma);
  lip+=pair*bell(drag-bevel,sigma);
  float pressure=.74+.26*sin(6.*u+seed+a.y*8.);
  float flare=.79+.56*abs(facing)+.43*bell(u+.26,.18);
  return vec2(groove,lip*flare)*tip*pressure*activeMark*lineWidth/sigma;
}
// A nick has a dark recessed centre and a polished crescent facing the key.
// Integrate both across the footprint so small pits fade instead of flickering.
vec2 nick(vec2 uv,vec2 key,float pitch,float pixel,float amount){
  vec2 grid=uv/pitch;
  vec3 seed=hashCell(floor(grid));
  vec2 d=(fract(grid)-.5+.55*(seed.xy-.5))*pitch;
  float gate=smoothstep(seed.z*.96,seed.z*.96+.04,amount);
  float radius=pitch*(.036+.092*pow(fract(seed.x*23.8),3.));
  float w=length(vec2(radius,.49*pixel));
  vec2 q=d/w;
  vec2 lip=q+.68*key;
  float catchLight=exp(-dot(lip,lip)*1.52);
  return vec2(catchLight,exp(-dot(q,q)*.94))*gate*radius*radius/(w*w);
}
// Object-space projections, blended on the rounded sides and junctions.
vec4 silverWear(vec2 p,vec2 key){
  vec2 dx=dFdx(p),dy=dFdy(p);
  float px=max(.0001,max(length(dx),length(dy)));
  float patina=wearNoise(p*3.9)*.63+wearNoise(p*10.8)*.37;
  float grit=wearNoise(p*53.7)-.5;
  float mask=smoothstep(.28,.79,patina);
  float density=metalScratches*(.21+.43*mask);
  vec2 marks=nick(p,key,.176,px,density*.56)
           +nick(p+3.7,key,.081,px,density*.42)*1.24;
  float fine=grit*(1.-smoothstep(.018,.052,px));
  return vec4(mask,fine,marks.x,marks.y);
}
// Bounce colour off the actual print where a curved lip faces inwards.
vec3 reflectPrint(vec3 p,vec3 ray,vec3 studioColor,float rough){
  if(ray.z>=-.015||p.z<.06)return studioColor;
  float travel=(.055-p.z)/ray.z;
  vec2 uv=(p.xy+travel*ray.xy+vec2(0.,1.265))/vec2(6.3,-8.8)+.5;
  vec2 inset=min(uv,1.-uv);
  float cover=smoothstep(-.024,.036,min(inset.x,inset.y))*(1.-smoothstep(2.,7.,travel));
  vec2 coord=(vec2(mod(tile,5.),floor(tile/5.))*vec2(768.,1056.)+vec2(16.,14.)
              +clamp(uv,.036,.964)*vec2(736.,1028.))/vec2(3840.,2112.);
  if(isPack>.5)coord=(vec2(mod(tile,3.),floor(tile/3.))+clamp(uv,.058,.942))/vec2(3.,2.);
  if(booster>.5){
    if(silverFoil>.5)return studioColor;
    uv=.5+(p.xy+travel*ray.xy)/vec2(7.8,-13.4);
    inset=min(uv,1.-uv);
    cover=smoothstep(-.035,.044,min(inset.x,inset.y))*(1.-smoothstep(2.,7.,travel));
    coord=clamp(uv,.015,.985)*vec2(.5,1.);
  }
  vec3 printColor=textureLod(atlas,coord,2.1+rough*2.3).rgb;
  return mix(studioColor,printColor*(.37+.61*min(1.,keyIntensity(worldPoint))),.91*cover);
}
vec3 mercuryLight(vec3 eyeDir){
  vec3 pos=vec3(pt/.255,localDepth);
  mat3 frame=mat3(U,V,N);
  vec3 localN=normalize(faceNormal);
  vec3 weight=localN*localN;
  weight*=weight;
  weight/=dot(weight,vec3(1.));
  vec3 lamp=keyDirection*frame;
  vec4 wear=weight.x*silverWear(pos.yz+1.72,lamp.yz)
           +weight.y*silverWear(pos.zx-2.73,lamp.zx)
           +weight.z*silverWear(pos.xy,lamp.xy);
  vec2 dx=dFdx(printUV),dy=dFdy(printUV);
  // Reject triangles that bridge different branches of the casting.
  float seam=1.-smoothstep(.14,.48,length(vec2(dx.x,dy.x)));
  vec3 across=dFdx(pos)*dx.y+dFdy(pos)*dy.y;
  float rake=dot(lamp,across)/max(length(across),.000001);
  vec2 scores=scoreMetal(printUV,dx,dy,rake,vec2(2.91,.157),12.15)
             +scoreMetal(printUV,dx,dy,rake,vec2(1.97,.119),5.61)*.86
             +scoreMetal(printUV,dx,dy,rake,vec2(1.43,.183),29.07)*.64;
  scores*=seam*(.4+.6*abs(localN.z));
  // Keep the polished valleys smooth. The pits and scores still scatter light.
  float rough=clamp(metalScratches*(.025+.26*wear.x)+wear.w*.79+scores.x*.46,0.,1.);
  // Subtle waviness of cast metal under the polished surface.
  vec3 wave=vec3(wearNoise(pos.yz*2.7),wearNoise(pos.zx*3.1),wearNoise(pos.xy*2.9))-.5;
  vec3 n=normalize(frame*(localN+wave*.024+vec3(wear.y,wear.y*-.73,wear.y*.35)*(.009+.10*rough)));
  vec3 ray=reflect(-eyeDir,n);
  vec3 axis=normalize(cross(vec3(0.,1.,0.),keyDirection));
  vec3 up=cross(keyDirection,axis);
  vec3 r=normalize(vec3(dot(ray,axis),dot(ray,up),dot(ray,keyDirection))+.036*worldPoint);
  float blur=.024+.23*rough;
  float az=atan(r.x,r.z);
  float y=r.y+.24*r.x;
  float x=az+.34*r.y;
  float key=panel(x+.16,.20+.32*spot.z,blur)*panel(y-.185,.42,blur);
  float high=panel(y-.73,.156,blur);
  float side=panel(x+1.62,.32,blur)*panel(y-.012,.78,blur);
  float farSide=panel(x-1.57,.21,blur)*panel(y+.19,.65,blur);
  float lower=panel(r.y+.86,.085,blur);
  float rim=pow(1.-abs(dot(n,eyeDir)),3.);
  vec3 white=vec3(.985,.993,1.);
  vec3 blue=vec3(.69,.81,1.);
  float strength=frameSize.z*(.5+.67*glintLevel);
  // A silver reflector with a dark flag above it creates a sweeping
  // horizon. Keep this in reflection space so it moves with the light.
  float horizon=r.y+.12*r.x-.08*r.z;
  float sweep=panel(horizon+.49,.26,blur);
  float gradient=smoothstep(-.77,-.21,horizon);
  vec3 col=vec3(.009,.012,.018);
  col+=mix(blue*.085,white*.88,gradient)*sweep*(.58*strength+.42*edgeLevel);
  col+=blue*(.34*bell(y-.60,.245)+.19*bell(x+1.42,.44))*strength;
  col+=white*strength*(key*(.84+.62*bell(x+.08,.33))+
       (.62+.62*bell(x+.8,1.32))*high);
  col+=edgeLevel*(white*(side*(1.16+.46*r.y)+farSide*(1.28-.49*r.y))+blue*(lower*.94+rim*.62));
  // Slim strip boxes on the shoulders of the curved metal.
  float strip=panel(x-.89,.055,blur)*panel(y-.04,.81,blur);
  float rail=panel(abs(az)-2.36,.29,blur)*panel(y,.80,blur);
  col+=white*(1.24*strength*strip+edgeLevel*rail*(.55+.53*bell(y-.24,.44)));
  col=reflectPrint(pos,ray*frame,col,rough);
  col+=spectrumBounce(ray,n)*.76;
  float shadow=visibility(n);
  float facing=clamp(dot(n,keyDirection),0.,1.);
  float scatter=(.19+.81*facing)*min(1.55,strength+.34*edgeLevel);
  col*=mix(.43,1.,shadow);
  col=mix(col,vec3(.28,.29,.31)*scatter,.18*rough);
  col+=white*scatter*(.032*rough+wear.y*(.024+.18*rough))*sqrt(metalScratches*.5);
  col*=1.-.83*min(1.,wear.w);
  col+=white*wear.z*(.39+2.62*scatter)*(.33+glintLevel);
  float reflected=dot(col,vec3(.213,.715,.072));
  col*=1.-.91*min(1.,scores.x*1.29);
  col+=white*scores.y*(.38+1.13*scatter)*(.41+glintLevel)
        *(1.-.82*smoothstep(.21,.9,reflected));
  return min(col,vec3(.86))+.14*(1.-exp(-max(col-.86,vec3(0.))*7.14));
}
