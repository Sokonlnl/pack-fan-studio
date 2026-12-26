uniform float aspect,idx,phase,yaw,mag;
uniform float closeUp;
uniform float lensDistance,anchorDepth,cameraPerspective;
uniform vec3 anchor,corner,angles;
uniform float held,stacked;
uniform float sun,metal;
uniform float lightPass,pitch;
uniform vec3 keyDirection;
out vec3 worldPoint,shadowCoord;
layout(location=0) in vec3 position;
layout(location=1) in vec3 normal;
layout(location=2) in vec2 texcoord;
layout(location=3) in float part;
out vec3 faceNormal;
out float localDepth;
out vec2 printUV;
flat out float material;
out vec2 pt;
out vec3 toEye;
flat out vec3 U,V,N;
flat out float k;
void main(){
  k=idx;
  float t=phase;
  vec3 n=normalize(vec3(.575,.724,.409));
  vec3 u=normalize(vec3(.46,.036,-.886));
  vec3 v=normalize(cross(n,u));
  u=cross(v,n);
  float ang= -.167*k + .047*sin(t*2.);
  vec3 c=n*k*(.746+.022*sin(t)) + vec3(.364,.365,0.);
  float a=.081*sin(t)+yaw;
  mat3 ry=mat3(cos(a),0.,-sin(a),0.,1.,0.,sin(a),0.,cos(a));
  U=ry*(u*cos(ang)+v*sin(ang)); V=ry*(v*cos(ang)-u*sin(ang)); N=ry*n;
  c=ry*c;
  pt=position.xy*.255;
  material=part;
  faceNormal=normal;
  localDepth=position.z;
  printUV=vec2(texcoord.x,1.-texcoord.y);
  worldPoint=vec3(0.);
  shadowCoord=vec3(0.);
  if(stacked>.5){
    // Seven copies of the same rigid slab, viewed with a long lens.
    float roll=-.12+.022*sin(t),tilt=-.44+.034*sin(t-.2),bank=-1.066+.032*sin(t);
    vec3 right=vec3(cos(roll),sin(roll),0.);
    vec3 up=vec3(-right.y,right.x,0.);
    vec3 xAxis=right*cos(tilt)+vec3(0.,0.,sin(tilt));
    vec3 yAxis=up*cos(bank)+cross(xAxis,up)*sin(bank);
    float twist=-.038*k+.013*sin(t-.58*k);
    float ax=.36*yaw,ay=pitch;
    mat3 orbit=mat3(cos(ax),0.,-sin(ax),0.,1.,0.,sin(ax),0.,cos(ax))*
               mat3(1.,0.,0.,0.,cos(ay),sin(ay),0.,-sin(ay),cos(ay));
    U=orbit*(xAxis*cos(twist)+yAxis*sin(twist));
    V=orbit*(yAxis*cos(twist)-xAxis*sin(twist));
    N=cross(U,V);
    vec3 stepVec=vec3(-.56,-2.43,-3.5);
    vec3 center=vec3(1.19,2.12,0.)+stepVec*1.67+
                orbit*(stepVec*(k-1.67)+vec3(0.,.14*sin(t-.79*k),0.));
    worldPoint=center+mat3(U,V,N)*position;
    vec3 across=normalize(cross(vec3(0.,1.,0.),keyDirection));
    vec3 rise=cross(keyDirection,across);
    vec3 rel=worldPoint+vec3(0.,4.,7.);
    vec3 shadow=vec3(dot(rel,across),dot(rel,rise),-dot(rel,keyDirection))/vec3(19.,19.,32.);
    shadowCoord=shadow*.5+.5;
    if(lightPass>.5){gl_Position=vec4(shadow,1.);return;}
    float eye=100./cameraPerspective;
    toEye=vec3(0.,0.,eye)-worldPoint;
    float wide=smoothstep(.67,1.32,aspect);
    float scale=.098*mag*min(1.,aspect/.71)*(1.+.139*wide);
    vec2 clip=worldPoint.xy*scale*eye/vec2(aspect,1.)+vec2(-.016,.092*wide)*toEye.z;
    gl_Position=vec4(clip,0.,toEye.z);
    return;
  }
  if(held>.5){
    float r=.323+.013*sin(t),b=.19+yaw+.054*sin(t),h=-.072+pitch+.038*cos(t);
    if(metal>.5){
      r=-.042+.021*sin(t);
      b=.36+yaw+.165*sin(t);
      h=.075+pitch+.061*cos(t);
    }
    mat3 pose=mat3(cos(r),sin(r),0.,-sin(r),cos(r),0.,0.,0.,1.)*
      mat3(cos(b),0.,-sin(b),0.,1.,0.,sin(b),0.,cos(b))*
      mat3(1.,0.,0.,0.,cos(h),sin(h),0.,-sin(h),cos(h));
    U=pose[0];V=pose[1];N=pose[2];
    worldPoint=pose*position;
    toEye=vec3(0.,0.,33.)-worldPoint;
    vec3 across=normalize(cross(vec3(0.,1.,0.),keyDirection));
    vec3 rise=cross(keyDirection,across);
    vec3 shadow=vec3(dot(worldPoint,across),dot(worldPoint,rise),-dot(worldPoint,keyDirection))/vec3(12.,12.,22.);
    shadowCoord=shadow*.5+.5;
    if(lightPass>.5){gl_Position=vec4(shadow,1.);return;}
    float scale=33.*mag/9.68*min(1.,aspect/.65);
    vec2 clip=worldPoint.xy*scale/vec2(aspect,1.)+vec2(-.022,.103)*toEye.z;
    if(metal>.5)clip=worldPoint.xy*33.*mag/8.48*min(1.,aspect/.66)/vec2(aspect,1.);
    gl_Position=vec4(clip,toEye.z*1.4-44.,toEye.z);
    return;
  }
  if(closeUp>.5){
    // A thin sleeve around the print, without the grading compartment.
    vec3 q=position;
    if(part<1.5) q.xy=vec2(q.x,q.y+1.265)*vec2(3.86/3.15,6.49/4.4);
    else if(part<4.5){gl_Position=vec4(2.,2.,0.,1.);return;}
    pt=q.xy*.255;
    bool nearCard=lensDistance>0.;
    vec3 a=angles+vec3(.022*sin(t+idx),yaw*.51+.034*cos(t+idx),.032*sin(t-idx))*(nearCard?.46:1.);
    vec3 right=vec3(cos(a.x),sin(a.x),0.);
    vec3 up=vec3(-right.y,right.x,0.);
    U=cos(a.y)*right+vec3(0.,0.,sin(a.y));
    V=up*cos(a.z)+cross(U,up)*sin(a.z);
    if(nearCard){
      // The long side now recedes towards the upper left.
      vec3 previous=U;
      U=-V;
      V=previous;
    }
    N=cross(U,V);
    // Use a shifted perspective so each inner corner stays in frame.
    vec3 offset=(pt.x-corner.x*1.02)*U+(pt.y-corner.y*1.7085)*.837*V+q.z*.091*N;
    float focal=nearCard?lensDistance:9.;
    vec2 pin=anchor.xy+vec2(.009*cos(t+idx),.013*sin(t+idx));
    vec2 origin=(pin-.5)*vec2(2.,-2.);
    float size=anchor.z*min(aspect,1.83)*mag;
    // Place the three calibrated sleeves in the same camera space.
    float depth=anchorDepth*(1.-offset.z/focal);
    vec2 xy=origin*depth+offset.xy*size*anchorDepth/vec2(aspect,1.);
    // Dolly and compensate focal length about the shared depth-one plane.
    float w=1.+(depth-1.)*cameraPerspective;
    gl_Position=vec4(xy,0.,w);
    toEye=vec3(-offset.xy,w*focal/(anchorDepth*cameraPerspective));
    return;
  }
  vec3 world=c+pt.x*U+pt.y*V+position.z*.255*N;
  if(sun>.5){
    worldPoint=world;
    vec3 across=normalize(cross(vec3(0.,1.,0.),keyDirection));
    vec3 rise=cross(keyDirection,across);
    vec3 shadow=vec3(dot(world,across),dot(world,rise),-dot(world,keyDirection))/vec3(8.,8.,10.);
    shadowCoord=shadow*.5+.5;
    if(lightPass>.5){gl_Position=vec4(shadow,1.);return;}
  }
  float eye=15.;
  toEye=vec3(0.,0.,eye)-world;
  float zoom=mag*min(1.,aspect/1.22)*(1.+.035*sin(t));
  gl_Position=vec4(world.xy*eye*zoom/vec2(2.54*aspect,2.54),0.,toEye.z);
}
