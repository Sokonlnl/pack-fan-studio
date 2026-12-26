uniform sampler2D sky;
uniform float aspect;
uniform float studioMode;
// PRISM_LIBRARY
in vec2 uv;
out vec4 color;
void main(){
 if(studioMode>.5){color=vec4(studioBackdrop(uv,aspect),1.);return;}
 vec2 span=min(vec2(aspect,1./aspect),vec2(1.));
 vec2 coord=uv*span+vec2(.57,.10)*(1.-span);
 color=vec4(orbitLight(texture(sky,vec2(coord.x,1.-coord.y)).rgb),1.);
}
