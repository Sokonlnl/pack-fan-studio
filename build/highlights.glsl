uniform sampler2D picture;
#ifdef HOLDER_PASS
uniform sampler2D sceneLight;
#endif
float brightest(vec3 c){ return max(c.r,max(c.g,c.b)); }
vec3 luminous(vec3 c){
    float value=mix(brightest(c),dot(c,vec3(.213,.715,.072)),.28);
    return c*c*smoothstep(.59,.98,value);
}
vec3 applyPass(vec2 coord){
    vec2 d=.5/vec2(textureSize(picture,0));
    vec3 a=texture(picture,coord-d).rgb;
    vec3 b=texture(picture,coord+d).rgb;
    vec3 c=texture(picture,coord+vec2(d.x,-d.y)).rgb;
    vec3 e=texture(picture,coord+vec2(-d.x,d.y)).rgb;
    vec3 pooled=.25*(luminous(a)+luminous(b)+luminous(c)+luminous(e));
    #ifdef HOLDER_PASS
    // The linear scene still contains the unclipped reflections and coverage.
    // This keeps a bright background behind the window from lighting the rim.
    vec4 raw=texture(sceneLight,coord);
    float power=brightest(raw.rgb);
    float housing=smoothstep(.005,.075,raw.a)*(1.-smoothstep(.965,1.,raw.a));
    vec3 tint=raw.rgb/max(.0001,power);
    float rim=1.-exp(-6.4*max(0.,power-.023));
    float foil=smoothstep(.75,1.95,power);
    return pooled*mix(.12,.22,step(.995,raw.a))
         +tint*(housing*rim*.97+.33*foil);
    #else
    // The fan arrives precomposited. Favour thin highlights over broad whites.
    vec2 off=vec2(d.x*9.,d.y*9.);
    vec3 nearField=.25*(texture(picture,coord+off).rgb+texture(picture,coord-off).rgb
          +texture(picture,coord+vec2(off.x,-off.y)).rgb+texture(picture,coord+vec2(-off.x,off.y)).rgb);
    float contrast=brightest(.25*(a+b+c+e)-nearField);
    return pooled*(.245+.75*smoothstep(.045,.44,contrast));
    #endif
}
