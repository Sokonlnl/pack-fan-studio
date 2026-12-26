uniform float overhead, lampPower, lampRadius;
uniform vec3 lampPosition;
// A white, soft-edged spotlight in world space aimed down the negative Z axis.
float topBeam(vec3 p){
    vec3 delta=lampPosition-p;
    float depth=max(delta.z,.1);
    float radius=lampRadius*(.72+.28*depth/9.);
    float beam=1.-smoothstep(.09,1.,length(delta.xy)/radius);
    return lampPower*beam*beam*min(2.,100./(dot(delta,delta)+20.))*smoothstep(0.,1.,depth);
}
vec3 topPrint(vec3 surface,vec3 p,vec3 normal){
    vec3 dir=normalize(lampPosition-p);
    float key=topBeam(p)*(.22+.78*max(0.,dot(normal,dir)));
    return surface*(.0035+.55*key);
}
