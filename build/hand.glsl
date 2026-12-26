uniform highp sampler2DShadow shadowMap;
uniform float edgeLevel;
uniform vec3 keyDirection;
in vec3 worldPoint,shadowCoord;
float visibility(vec3 n){
    vec3 q=shadowCoord;
    if(any(greaterThan(abs(q.xy-.5),vec2(.49))))return 1.;
    q.z-=.00115+.0024*(1.-abs(dot(n,keyDirection)));
    float sum=0.;
    for(int i=0;i<12;i++){
        float a=2.39996*float(i);
        vec2 d=vec2(cos(a),sin(a))*(.00074*sqrt(float(i)+.5));
        sum+=texture(shadowMap,q+vec3(d,0.));
    }
    return sum/12.;
}
float keyIntensity(vec3 p){
    vec2 target=(spot.xy-.5)*vec2(18.,16.);
    vec2 off=p.xy-target;
    return frameSize.z*(.14+1.34*exp(-dot(off,off)/pow(spot.z*14.,2.)));
}
vec3 skinLight(vec3 E){
    vec3 n=normalize(mat3(U,V,N)*faceNormal);
    float a=printUV.x,y=printUV.y;
    float nail=0.,cuticle=0.,crease=0.,tip=0.;
    if(material>7.5){
       float d=pow(abs(a/.805),3.6)+pow(abs((y-.669)/.548),3.6);
       nail=1.-smoothstep(.78,1.01,d);
       cuticle=bell(d-1.,.21);
       tip=nail*(1.-smoothstep(.194,.246,y+.056*a*a));
       float fold=y-1.88-.1*sin(a)*sin(a);
       crease=(bell(fold,.04)+.52*bell(fold-.13,.026)+.23*bell(fold+.115,.018))*bell(a,1.08);
    }
    float pores=hashCell(gl_FragCoord.xy).z-.5;
    float facing=max(0.,dot(n,E));
    float rim=pow(1.-facing,2.2);
    float incidence=dot(n,keyDirection);
    float key=keyIntensity(worldPoint);
    float shadow=visibility(n);
    float wrap=clamp((incidence+.24)/1.24,0.,1.);
    float scattering=bell(incidence,.38);
    vec3 dye=mix(vec3(.30,.153,.107),vec3(.377,.215,.162),nail);
    dye+=vec3(.075,.071,.059)*tip;
    float specular=pow(max(0.,dot(n,normalize(E+keyDirection))),mix(37.,105.,nail));
    float spill=key*key/(1.+key*.43);
    vec3 c=vec3(.013,.009,.012)+dye*(.018+.36*wrap*spill*(.09+.91*shadow));
    c+=vec3(.048,.009,.003)*scattering*spill;
    c+=vec3(.94,.83,.73)*specular*spill*shadow*(.062+.19*nail+.14*rim);
    // Two narrow strips behind the collector separate the hand from the set.
    vec3 edge=normalize(vec3(sign(worldPoint.x)*.89,.19,-.45));
    float red=max(0.,dot(n,edge));
    c+=edgeLevel*vec3(1.,.142,.022)*pow(red,2.45)*(1.04+1.97*rim);
    c+=edgeLevel*vec3(.73,.37,.195)*pow(max(0.,dot(n,normalize(E+edge))),48.)*.205;
    c+=vec3(.17,.13,.105)*rim*max(0.,n.y)*key;
    if(spectrumPower>0.)c+=spectrumBounce(reflect(-E,n),n)*rim*.85;
    return c*(1.-.27*crease-.21*cuticle)*(1.+pores*.12);
}
