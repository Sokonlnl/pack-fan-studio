uniform sampler2D layer;
uniform float idx,aspect;
uniform float closeUp,fan,sun,metal;
in vec2 uv;
out vec4 color;
void main(){
 vec2 dims=vec2(textureSize(layer,0));
 vec2 pos=(uv-.5)*vec2(aspect,1.);
 float v=1.-smoothstep(.29,1.15,length(pos))*.76;
 if(fan>.5||metal>.5){
   vec4 sharp=texelFetch(layer,ivec2(gl_FragCoord.xy),0);
   color=vec4(sharp.rgb*mix(v,1.,max(sun,metal)),sharp.a);
   return;
 }
 float def=abs(idx-.1);
 float r=min(21.,.58+.68*pow(def,1.69))*dims.y/840.;
 float lod=clamp(log2(r*.74),0.,5.);
 vec4 val=textureLod(layer,uv,lod);
 if(r>.68){
   vec4 orig=val;
   vec2 stepV=vec2(.89,.18)*r/dims.y;
   for(int i=0;i<6;i++){
     val+=textureLod(layer,uv+stepV/vec2(aspect,1.),lod);
     stepV=mat2(.5,.8660254,-.8660254,.5)*stepV;
   }
   val=mix(orig,val/7.,smoothstep(.68,1.48,r));
 }
 if(closeUp>.5)v=1.-.37*smoothstep(.33,1.17,length((uv-.5)*2.));
 color=vec4(val.rgb*v,val.a);
}
