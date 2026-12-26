uniform float prismLevel;
uniform float spectrumPower;
// Directional response of the polished ridges to the spectral strip light.
vec3 spectrumBounce(vec3 ray,vec3 normal){
 float y=.5+.5*ray.y;
 float spread=exp(-2.4*ray.x*ray.x);
 float lines=.68+.32*cos(104.3*y);
 vec3 tint=mix(vec3(1.,.24,.08),vec3(.24,.88,1.),smoothstep(.34,.77,y));
 tint=mix(tint,vec3(.64,.33,1.),smoothstep(.74,.97,y));
 float upper=smoothstep(-.45,.8,normal.y);
 return tint*spread*lines*spectrumPower*(.16+.84*upper);
}
// Sample the separated red, green and blue images of a strip light.
// Width is in model units. Integrate across the pixel at grazing angles.
vec3 dispersedStrip(float d,float separation,float width,float pixelSpan){
 vec3 rays=vec3(d)+separation*vec3(1.,.055,-1.);
 float footprint=length(vec2(width,.44*pixelSpan));
 vec3 q=rays/footprint;
 return exp(-q*q)*width/footprint;
}
vec4 rimLight(vec3 point,vec3 eyeDir,vec3 localNormal,float side,float wear){
 vec2 q=abs(point.xy)-vec2(3.62,6.32);
 float inset=.38-length(max(q,0.))-min(0.,max(q.x,q.y));
 float footprint=min(.16,fwidth(inset));
 float wallPixel=min(.16,fwidth(point.z));
 if(inset>.52||prismLevel*glintLevel<=0.)return vec4(0.);
 vec2 uv=point.xy/vec2(4.,6.7);
 vec2 view=eyeDir.xy*side;
 float front=smoothstep(-.12,.22,eyeDir.z*side);
 float oblique=1.-abs(eyeDir.z);
 float outward=localNormal.z*side;
 float wall=1.-smoothstep(.006,.048,inset);
 // Refraction shifts the light along the raised lip as the case rotates.
 vec2 ray=refract(-eyeDir,vec3(0.,0.,side),1./1.49).xy;
 float run=uv.x*.77+uv.y*.89+.95*ray.x-.78*ray.y;
 float lightA=bell(run+.53,.30);
 float lightB=bell(run+1.48,.26);
 float lightC=bell(run-.83,.27);
 float intensity=.002+.89*lightA+.37*lightB+.48*lightC;
 float incidence=dot(uv,view);
 float split=(.040+.077*oblique+.019*lightA)*(.34+.66*sqrt(intensity));
 float line=.21+.047*incidence+.038*sin(run*3.2)+.024*(1.-outward);
 float blur=.029+.031*oblique+.035*wear+.022*lightA;
 vec3 inner=dispersedStrip(inset-line,split,blur,footprint);
 vec3 echo=dispersedStrip(inset-.067-.009*incidence,.023,.016+.015*wear,footprint);
 vec3 flank=dispersedStrip(point.z*side-.101-.04*incidence,.051,.035+.018*wear,wallPixel);
 float hotspot=bell(run+.28,.105)+bell(run+.76,.10)+.65*bell(run-.84,.095);
 vec3 core=vec3(.86,.94,1.)*bell(inset-line-.055,.049+.026*wear)*hotspot*3.8;
 vec3 spectral=front*(inner+.19*echo+core)*smoothstep(.11,.19,abs(point.z))
              +wall*flank*(.21+.70*oblique);
 float strength=glintLevel*prismLevel*intensity*(.59+.94*oblique)*(1.-.52*wear);
 vec3 radiance=spectral*strength;
 float reflection=max(radiance.r,max(radiance.g,radiance.b));
 return vec4(radiance,1.-exp(-5.1*reflection));
}
