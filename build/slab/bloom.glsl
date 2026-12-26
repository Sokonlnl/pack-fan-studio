uniform vec3 upperSpark,lowerSpark;
uniform float bloomStrength,bloomRadius;
float sparkBloom(vec3 light,vec2 scale){
    if(light.z<.0001)return 0.;
    vec2 dp=(t-.5-.5*light.xy)*scale;
    float r=length(dp);
    float spread=.56+1.1*bloomRadius;
    float halo=.47*exp(-r*18./spread)+.76*exp(-r*75./spread);
    float rays=.17*exp(-abs(dp.x)*20.-abs(dp.y+.056*dp.x)*615.)
              +.095*exp(-abs(dp.y)*29.-abs(dp.x-.18*dp.y)*374.);
    return light.z*(halo+1.45*rays)*bloomStrength*2.65;
}
