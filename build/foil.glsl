// Specks in the printed foil. Their positions never follow the camera.
uniform float sparkleLevel;
vec3 foilSeed(vec2 p){
 vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));
 q+=dot(q,q.yzx+33.33);
 return fract((q.xxy+q.yzz)*q.zyx);
}
vec3 foilFlakes(vec2 paper,vec2 halfDir,float density,float radius,float rays){
 vec2 grid=paper*density;
 vec3 rnd=foilSeed(floor(grid)+density);
 vec2 p=fract(grid)-.5-(rnd.xy-.5)*(.92-.43*rays);
 vec3 facet=foilSeed(floor(grid).yx+17.37*density);
 // Each facet only sends a narrow range of incident directions to the eye.
 vec2 axis=normalize(facet.xy-.5+vec2(.0001));
 float phase=dot(axis,halfDir)*(.87+1.28*facet.z)+rnd.z;
 float offset=fract(phase+.5)-.5;
 float flash=exp(-offset*offset*(114.+225.*rays));
 float size=radius*(.58+.8*facet.z);
 float dist=dot(p,p)/(size*size);
 float core=exp(-dist);
 float star=0.;
 if(rays>0.){
   vec2 rot=vec2(.97,.24+.24*(facet.x-.5));
   vec2 a=abs(mat2(rot.x,-rot.y,rot.y,rot.x)*p);
   star=exp(-min(a.x,a.y)*99.-length(a)*11.)*1.65+.21*exp(-dist*.07);
 }
 vec3 tint=.53+.47*cos(6.2831853*(facet.y+phase*.42+offset+vec3(0.,.333,.666)));
 return flash*(core*mix(tint,vec3(1.),.36*flash)+tint*star)*(.46+facet.z);
}
vec3 printSparkles(vec2 uv,vec2 halfDir,float light,vec3 dye,vec3 base){
 vec2 paper=uv*vec2(1.,1.397);
 float illumination=.12+.88*smoothstep(.006,.67,light);
 float mask=smoothstep(.025,.23,dot(dye,vec3(.25,.65,.1)));
 vec3 spark=foilFlakes(paper,halfDir,117.,.206,0.)*.74
           +foilFlakes(paper,halfDir,43.,.122,0.)*1.5
           +foilFlakes(paper,halfDir,10.,.045,1.)*4.2;
 // On pale ink, foil replaces part of the diffuse return with spectral light.
 float peak=max(spark.r,max(spark.g,spark.b));
 vec3 spectral=1.32*spark-.75*min(1.,peak*2.)*base;
 return base+spectral*sparkleLevel*mask*illumination;
}
