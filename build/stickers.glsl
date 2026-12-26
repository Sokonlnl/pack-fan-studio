uniform sampler2D decalAtlas;
uniform float decalCount;
uniform vec3 decalPose[16],decalInk[16];
// Premultiplied output. Coordinates are in slab widths, with +Y down.
vec4 applyStickers(vec4 base,vec2 uv,vec2 lightAngle,float brightness,float linearSpace){
 vec2 paper=uv*vec2(1.,1.675);
 vec2 dx=dFdx(paper),dy=dFdy(paper);
 for(int i=0;i<16;i++){
   if(float(i)>=decalCount)break;
   vec3 pose=decalPose[i],style=decalInk[i];
   float a=style.x;
   mat2 rot=mat2(cos(a),-sin(a),sin(a),cos(a))/pose.z;
   vec2 t=rot*(paper-pose.xy*vec2(1.,1.675))+.5;
   if(any(greaterThan(abs(t-.5),vec2(.5))))continue;
   vec2 grid=vec2(4.,3.);
   vec2 coord=(vec2(mod(style.y,4.),floor(style.y/4.))+t)/grid;
   vec2 gx=rot*dx/grid,gy=rot*dy/grid;
   vec4 texel=textureGrad(decalAtlas,coord,gx,gy);
   vec2 offset=rot*vec2(.0015,.004)/grid;
   float shadow=textureGrad(decalAtlas,coord-offset,gx*2.,gy*2.).a;
   base=vec4(base.rgb*(1.-.49*shadow),mix(base.a,1.,shadow*.45));
   if(texel.a<.002)continue;
   float edge=max(0.,texel.a-textureGrad(decalAtlas,coord-offset*.46,gx,gy).a);
   float grit=hashCell(floor(t*246.)).x;
   float bend=.016*sin(t.y*19.+t.x*4.)+.014*cos(t.x*28.+t.y*7.);
   float sweep=t.x*.74+t.y*.37+lightAngle.x*1.14-lightAngle.y*.84+bend;
   float shine=pow(max(0.,cos(7.*sweep)),24.);
   vec3 ink=texel.rgb;
   if(style.z>.5){
     float h=sweep*8.+length(t-vec2(.21,.83))*3.15+grit*.25+style.y*.62;
     vec3 foil=.54+.46*cos(h+vec3(.0,4.19,2.09));
     float spark=step(.94,grit)*pow(max(0.,cos(h*3.+grit*90.)),10.);
     ink=ink*(.46+.64*foil)+smoothstep(.17,.91,max(ink.r,max(ink.g,ink.b)))*(.23*foil+.36*shine+.5*spark);
   }else ink+=.052*shine;
   ink=ink*(.976+.048*grit)+edge*.24;
   ink*=clamp(brightness,.04,1.12);
   if(linearSpace>.5)ink=pow(max(ink,vec3(0.)),vec3(2.2));
   base=mix(base,vec4(ink,1.),texel.a);
 }
 return base;
}
