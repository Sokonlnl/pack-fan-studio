uniform vec3 prismTilt;
vec3 spectralSlit(vec2 delta, vec2 radius, float angle, float focus){
    vec2 axis=vec2(cos(angle),sin(angle));
    vec2 p=vec2(dot(delta,axis),dot(delta,vec2(-axis.y,axis.x)))/radius;
    p.x+=.17*p.y*p.y;
    float width=1.+.12*p.y+.12*p.y*p.y;
    float dx=p.x/width;
    vec3 band=(p.y-vec3(-.49,.07,.56))*vec3(1.65,2.95,1.95);
    vec3 spectrum=exp(-band*band);
    float core=exp(-dx*dx*1.55);
    float halo=exp(-dx*dx*.18-p.y*p.y*.34);
    float spread=exp(-p.y*p.y*.64);
    return (spectrum*(core*.84+halo*.18)+vec3(.065,.078,.12)*halo*spread)*focus;
}

float softBeam(float d,float radius){
    float t=d/radius;
    return exp(-t*t);
}

vec3 ribbonSpectrum(float wavelength){
    vec3 a=(wavelength-vec3(.81,.54,.26))/vec3(.235,.192,.227);
    return exp(-a*a)+vec3(.27,.018,.33)*softBeam(wavelength-.035,.139)
                     +vec3(.11,.025,.25)*softBeam(wavelength-1.075,.137);
}

// Defocused images of the aperture, with a brighter coloured rim.
vec3 lensGhost(vec2 p,float radius,float softness){
    vec2 q=p/radius;
    float d=length(q);
    float aperture=1.-smoothstep(1.-softness,1.+softness,d);
    vec3 tint=ribbonSpectrum(.5+.36*q.y-.23*q.x);
    float edge=softBeam(d-.94,softness+.043);
    return tint*(.17*aperture+edge*(.36+.28*clamp(q.x,-1.,1.)))
         +vec3(.17,.19,.38)*softBeam(d,1.24);
}
// Diffraction along a single bevel. A narrow white line sits between
// the longer dispersed rays and the broader blue-violet glow.
vec3 splinter(vec2 p,float angle,float size,float width){
    vec2 a=vec2(cos(angle),sin(angle));
    vec2 q=vec2(dot(p,a),dot(p,vec2(-a.y,a.x)))/size;
    float t=q.x,v=q.y/width;
    float glow=softBeam(t,.68)*softBeam(v,.145);
    float streak=softBeam(t,1.32)*softBeam(v,.012+.012*abs(t));
    float core=softBeam(t,.245)*softBeam(v,.04);
    vec3 split=ribbonSpectrum(.49+.49*t+2.9*q.y);
    vec3 fringe=ribbonSpectrum(.5+3.2*q.y-.21*t);
    return split*streak*.85+fringe*glow*.42+vec3(1.,.98,.95)*core*1.7
          +vec3(.08,.13,.56)*softBeam(t,.54)*softBeam(v,.34)*.52;
}
