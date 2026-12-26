uniform sampler2D picture,haloMap;
uniform float bloomStrength,vignetteStrength;
uniform float cutout;
uniform float studioMode,frontGain;
#ifdef HOLDER_PASS
uniform sampler2D sceneLight;
#endif
// Lens reflections form in front of the entire exposure. The near ghosts
// move farther than the background and in the opposite direction.
vec3 frontOptics(vec2 uv){
    vec2 size=vec2(textureSize(picture,0));
    float ar=size.x/size.y;
    vec2 p=(uv-.5)*vec2(ar,1.)/min(1.,ar/.72);
    vec2 tilt=sin(prismTilt.xy);
    vec2 q=p-tilt*vec2(.105,.14);
    vec3 light;
    if(studioMode<16.5){
        light=spectralSlit(q-vec2(-.176,.107),vec2(.034,.144),-.47,.92);
        light+=spectralSlit(q-vec2(-.152,.153),vec2(.010,.062),-.47,.42);
        light+=spectralSlit(p+tilt*.076-vec2(.166,-.211),vec2(.049,.097),2.31,.74);
        light+=lensGhost(q-vec2(.104,-.132),.034,.27)*.51;
        light+=lensGhost(q-vec2(.073,-.091),.012,.21)*.42;
    }else if(studioMode<17.5){
        // Continue the dispersed ray of the rear source through the front glass.
        vec2 d=uv-vec2(.024,.181)+tilt*vec2(.022,.035);
        float offset=d.y-.787*d.x;
        float t=offset/(.025+.115*max(0.,d.x));
        float span=softBeam(p.x,.249);
        light=ribbonSpectrum(.49+.50*t)*softBeam(t,1.02)*span*.62;
        light+=vec3(1.,.86,.72)*softBeam(offset+.044*d.x,.004)*span*.48;
        light+=vec3(.33,.46,1.)*softBeam(t,1.75)*span*.22;
        light+=lensGhost(q+vec2(.138,.105),.063,.13)*.94;
        light+=lensGhost(q+vec2(.06,.069),.021,.19)*.81;
        light+=lensGhost(q-vec2(.169,.052),.113,.12)*.44;
    }else if(studioMode<18.5){
        vec2 a=q+vec2(.156,.207);
        light=splinter(a,1.03,.126,.93)*.95+splinter(a,-.54,.039,.53)*.45;
        light+=spectralSlit(a,vec2(.023,.066),-.57,.58);
        light+=splinter(q+vec2(.078,.091),1.02,.052,.62)*.77;
        light+=splinter(p+.072*tilt-vec2(.157,.137),.95,.094,.75)*.83;
        light+=splinter(p+.072*tilt-vec2(.092,.222),1.1,.038,1.32)*.69;
        light+=spectralSlit(q-vec2(.112,-.132),vec2(.01,.041),.84,.48);
    }else{
        vec2 a=q-vec2(-.113,.062);
        float d=length(a)-.316;
        float mask=softBeam(a.x-.156,.204)*smoothstep(.0,.16,-a.y);
        light=ribbonSpectrum(.52-12.5*d)*mask*.71;
        light+=ribbonSpectrum(.5-41.*(d+.032))*mask*.70;
        light+=vec3(.38,.53,1.)*softBeam(d,.075)*mask*.29;
        light+=lensGhost(q-vec2(-.139,.125),.075,.116)*.75;
        light+=lensGhost(q-vec2(-.086,.068),.028,.19)*.57;
    }
    return light;
}
vec4 applyPass(vec2 coord){
    vec4 scene=texture(picture,coord);
    vec3 base=scene.rgb;
    if(bloomStrength>0.){
        vec3 glow=texture(haloMap,coord).rgb;
        glow*=glow;
        float peak=max(base.r,max(base.b,base.g));
        float response=1.-.54*smoothstep(.26,.96,peak);
        #ifdef HOLDER_PASS
        // Hold back light spill over opaque artwork and fine type.
        response*=1.-.52*smoothstep(.976,1.,texture(sceneLight,coord).a);
        #endif
        float gain=bloomStrength*(1.9+3.6*bloomStrength);
        base+=(1.-base)*(1.-exp(-glow*response*gain));
        // Stable sub-code dithering on the halo only, never in the black field.
        float noise=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
        base+=(noise-.5)*smoothstep(.0,.007,max(glow.r,max(glow.g,glow.b))*gain)/255.;
    }
    if(studioMode>15.5&&frontGain>0.){
        vec3 flare=frontOptics(coord);
        base+=(1.-base)*(1.-exp(-frontGain*flare));
    }
    vec2 st=2.*coord-1.;
    float falloff=smoothstep(.14,1.95,dot(st,st));
    base=clamp(base*(1.-.94*vignetteStrength*falloff),0.,1.);
    if(cutout<.5)return vec4(base,1.);
    #ifdef HOLDER_PASS
    float coverage=texture(sceneLight,coord).a;
    #else
    float coverage=scene.a;
    #endif
    // Represent additive light outside the silhouette with the least
    // extra opacity needed to carry it in a straight-alpha PNG.
    float alpha=max(coverage,max(base.r,max(base.g,base.b)));
    return alpha<.5/255.?vec4(0.):vec4(base/alpha,alpha);
}
