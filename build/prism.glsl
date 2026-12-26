// Coordinates in units of screen height. Curved, soft slit images dispersed
// into overlapping red, green and blue bands, each with a wider halo.
vec3 prismStudio(vec2 uv,float ar){
    vec2 p=(uv-.5)*vec2(ar,1.);
    float span=min(ar,1.32);
    float width=min(1.,ar*1.22);
    vec2 shift=prismTilt.xy*vec2(.031,.057);
    vec3 c=vec3(.081,.082,.091)+vec3(.030,.034,.045)*exp(-dot(p,p)*3.6);
    c*=1.-.34*smoothstep(.36,.84,length(p));
    c+=spectralSlit(p-vec2(-.356*span,.257)-shift,vec2(.017*width,.116),-.167,.89);
    c+=spectralSlit(p-vec2(.407*span,.319)+shift*.68,vec2(.022*width,.030),2.77,.92);
    c+=spectralSlit(p-vec2(.372*span,.354)+shift*.62,vec2(.017*width,.049),2.77,.24);
    c+=spectralSlit(p-vec2(.458*span,.488)-shift,vec2(.024*width,.015),2.42,.68);
    c+=spectralSlit(p-vec2(-.434*span,.461)+shift*.54,vec2(.022*width,.104),.41,.13);
    c+=spectralSlit(p-vec2(.367*span,-.291)+shift*.36,vec2(.010*width,.065),-2.85,.17);
    c+=spectralSlit(p-vec2(.482*span,-.416)-shift*.52,vec2(.059*width,.079),-2.96,.27);
    c+=spectralSlit(p-vec2(-.237*span,-.451)+shift,vec2(.022*width,.046),.26,.083);
    vec2 foot=(p-vec2(0.,-.418))/vec2(.32,.026);
    c+=vec3(.034,.039,.051)*exp(-dot(foot,foot));
    // Fine matte texture, fixed to the backdrop.
    vec2 cell=floor(p*1650.);
    float grain=fract(52.982*fract(dot(cell,vec2(.06711,.005837))));
    return c+(grain-.5)*.012;
}
