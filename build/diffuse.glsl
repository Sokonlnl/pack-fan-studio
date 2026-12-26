uniform sampler2D picture;
uniform float bloomRadius;
// Normalized tent filtering at four spatial scales. The centre sample
// keeps narrow rims continuous even when the outer halo is very broad.
vec3 spreadLight(vec2 uv,vec2 pixel,float level){
    float lod=max(0.,level);
    vec2 r=pixel*exp2(lod)*1.12;
    vec2 x=vec2(r.x,0.),y=vec2(0.,r.y);
    return .25*textureLod(picture,uv,lod).rgb
          +.125*(textureLod(picture,uv+x,lod).rgb+textureLod(picture,uv-x,lod).rgb
                +textureLod(picture,uv+y,lod).rgb+textureLod(picture,uv-y,lod).rgb)
          +.0625*(textureLod(picture,uv+r,lod).rgb+textureLod(picture,uv-r,lod).rgb
                +textureLod(picture,uv+x-y,lod).rgb+textureLod(picture,uv-x+y,lod).rgb);
}
vec3 applyPass(vec2 coord){
    vec2 dims=vec2(textureSize(picture,0));
    float base=log2(min(dims.x,dims.y)*.0035);
    float radius=3.15*bloomRadius;
    vec3 glow=.29*spreadLight(coord,1./dims,base-.5+.35*radius)
          +.31*spreadLight(coord,1./dims,base+.26+.72*radius)
          +.25*spreadLight(coord,1./dims,base+1.02+radius)
          +.15*spreadLight(coord,1./dims,base+2.15+1.13*radius);
    // Preserve low-intensity gradients on the RGBA8 fallback as well.
    return sqrt(max(glow,vec3(0.)));
}
