uniform float orbitPalette;
// Use the same colour transform on the horizon and the transmitted rays.
vec3 orbitLight(vec3 src){
    if(orbitPalette<.5)return src;
    float blue=max(0.,src.b-src.r);
    float warm=max(0.,src.r-src.b);
    float bright=max(src.b,src.r);
    float intensity=smoothstep(.025,.28,bright);
    if(orbitPalette>1.5){
        // Remap the atmosphere by brightness, keeping the original stars and
        // the white crest. The sharper upper limb falls off faster than the sky below.
        float t=bright;
        float crest=smoothstep(.73,.955,min(src.r,src.b));
        vec3 tint;
        if(orbitPalette<2.5){
            tint=mix(vec3(1.,.008,0.),vec3(1.,.715,0.),smoothstep(.42,.76,t));
            tint=mix(tint,vec3(1.,.947,.018),smoothstep(.74,.93,t));
        }else{
            tint=mix(vec3(.69,0.,1.),vec3(.005,.27,1.),smoothstep(.34,.71,t));
            tint=mix(tint,vec3(.16,.46,1.),smoothstep(.72,.94,t));
        }
        float power=1.-pow(1.-t,1.65);
        return mix(src,mix(tint*power,vec3(1.),crest),intensity);
    }
    vec3 purple=vec3(.67,.29,1.12)*blue;
    vec3 rose=vec3(1.24,.18,.71)*warm;
    vec3 core=vec3(1.18,.62,.98)*min(src.b,src.r);
    core+=vec3(.06,.27,.12)*smoothstep(.72,.99,min(src.r,src.b));
    return mix(src,clamp(purple+rose+core,0.,1.),intensity);
}
