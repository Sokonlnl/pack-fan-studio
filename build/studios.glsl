// Studio light patterns shared by previews, the fan and the case compositor.
float filmGrain(vec2 cell){
    return fract(52.982*fract(dot(floor(cell),vec2(.06711,.005837))));
}
// Thin optical fold on a black field. The colour separates both along the
// fold and across its thickness as the two edges converge at the caustic.
vec3 lightRibbon(vec2 uv,float ar,bool low){
    float x=uv.x-.5;
    float bend=low?.105+.84*(x+.04)*(x+.04)+.15*x:
                   .49+.147*sin(x*5.1-.36)+.062*x;
    float slope=low?1.68*(x+.04)+.15:.75*cos(x*5.1-.36)+.062;
    float film=(uv.y-bend)/sqrt(1.+slope*slope/(ar*ar));
    float pinch=.428-x+.017*prismTilt.x;
    float wall=.006+.103*(1.-exp(-13.*pinch*pinch));
    wall*=.79+.23*cos(x*8.-1.43);
    float v=film/wall;
    float hue=.29+.57*softBeam(pinch-.104,.115)+.43*softBeam(x+.345,.128);
    float intensity=.63+.35*cos(10.8*x+3.05);
    float spectrum=hue+.32*v;
    vec3 light=ribbonSpectrum(spectrum)*(.60+.29*softBeam(pinch-.11,.13))*softBeam(v,.69);
    // Tighter outer caustic and a thin violet return on the inside.
    float edge=film-wall*.67;
    float inner=film+wall*.74;
    vec3 upper=ribbonSpectrum(.55+.38*sin(x*12.+.46)+edge*38.);
    vec3 lower=ribbonSpectrum(.47+.38*cos(x*12.)-inner*54.);
    light+=upper*(.67*softBeam(edge,.005)+.21*softBeam(edge,.014));
    light+=lower*(.51*softBeam(inner,.0034)+.13*softBeam(inner,.011));
    light+=vec3(.38,.54,.97)*softBeam(v+.37,1.39)*.15;
    light+=vec3(.65,.84,1.)*softBeam(pinch,.052)*softBeam(film,.012)*.41;
    float fade=smoothstep(-.097,.045,pinch)*(.53+.47*intensity);
    float grain=filmGrain(uv*vec2(ar,1.)*1560.)-.5;
    return clamp(light*fade*(1.+.055*grain)*(1.-smoothstep(.15,.23,abs(film))),0.,1.);
}
// A cusp formed by the two sides of a refracted beam, with the broad
// blue end fading into black and the warm wavelengths near the tip.
vec3 spectralCusp(vec2 uv){
    vec2 p=uv-vec2(.994,.662+.019*prismTilt.y);
    float t=dot(p,vec2(-.539,-.842));
    float v=dot(p,vec2(-.842,.539));
    float width=.003+.659*t*t;
    float d=width-abs(v);
    float range=smoothstep(-.014,.104,t)*(1.-smoothstep(.89,1.37,t));
    float body=smoothstep(-.007,.009,d)*exp(-max(0.,d)*19.);
    float hue=.275+.605*softBeam(t-.145,.13);
    float lens=softBeam(t-.22,.23);
    vec3 tint=mix(ribbonSpectrum(hue+.063*v/width),vec3(.44,.71,1.),.22);
    vec3 c=tint*body*(.37+.60*lens);
    vec3 rim=ribbonSpectrum(.5+.39*cos(11.4*t+v*4.9)+43.*d);
    c+=rim*(.68*softBeam(d,.005)+.17*softBeam(d,.016))*(1.-.66*lens);
    c+=tint*.15*softBeam(d,.035);
    c+=vec3(.22,.4,.77)*.21*softBeam(d-.026,.074);
    return clamp(c*range*(1.+.043*(filmGrain(uv*1630.)-.5)),0.,1.);
}
uniform float spectrumPower;
// A spectral lamp viewed through horizontal cylindrical glass ribs.
vec3 ribbedSpectrum(vec2 uv,float ar){
    float x=(uv.x-.51)*mix(1.,ar,.62);
    float y=1.-uv.y;
    float row=y*16.6;
    float strip=floor(row);
    float f=fract(row);
    float lip=min(f,1.-f);
    float seam=softBeam(lip,.029);
    float bend=sin((f-.5)*2.85);
    float lens=.91+.17*smoothstep(0.,1.,strip)+.33*smoothstep(1.,2.,strip)
             +.33*smoothstep(2.,3.,strip)+.23*smoothstep(3.,4.,strip)
             -.29*smoothstep(5.,7.,strip);
    float sx=x*lens*(1.+.029*bend);
    float sy=y-.009*bend;
    float d=length(vec2(sx,sy));
    vec3 source=mix(vec3(.631,.37,1.),vec3(.52,.61,1.),smoothstep(.016,.205,d));
    source=mix(source,vec3(.35,.86,1.),smoothstep(.12,.31,d));
    source=mix(source,vec3(.45,1.,.88),smoothstep(.30,.375,d));
    source=mix(source,vec3(1.,.94,.28),smoothstep(.35,.413,d));
    source=mix(source,vec3(1.,.32,.14),smoothstep(.399,.456,d));
    float core=1.-smoothstep(.426,.461,d);
    // Amber spill beyond the aperture, and a defocused reflection below.
    float halo=softBeam(max(0.,d-.416),.088);
    float veil=softBeam(x,.25)*softBeam(y-.28,.21);
    float echo=softBeam(x,.21)*softBeam(y-.855,.12);
    float glint=softBeam(x,.117)*softBeam(y-.811,.049);
    vec3 ambient=vec3(.55,.128,.048)*halo+vec3(.11,.14,.24)*veil
               +vec3(.32,.047,.054)*echo+vec3(.387,.164,.104)*glint*(.68+.32*bend);
    vec3 emission=mix(ambient,source+.095*halo,core);
    vec3 base=emission*spectrumPower;
    base*=1.-seam*(.18+.42*smoothstep(.28,.55,y));
    vec3 shine=mix(vec3(.62,.84,1.),vec3(1.,.72,.47),smoothstep(.24,.48,y));
    base+=shine*softBeam(f-.022,.016)*spectrumPower*(.27*core+.045*halo+.34*glint+.11*echo);
    float lit=smoothstep(.001,.045,max(base.r,max(base.g,base.b)));
    return max(base+vec3((filmGrain(uv*1870.)-.5)*.016*lit),vec3(0.));
}
uniform float lensGain;
vec3 blackOptics(vec2 uv,float ar){
    vec2 drift=vec2(.022,.035)*sin(prismTilt.xy);
    vec2 metric=vec2(ar,1.)/min(1.,ar);
    vec2 q=uv+drift;
    vec3 light=vec3(0.);
    if(studioMode<16.5){
        // Soft slit images. There is no ambient pedestal or paper texture.
        light=spectralSlit((q-vec2(.113,.811))*metric,vec2(.018,.12),-.155,1.02);
        light+=spectralSlit((uv-vec2(.914,.888)-drift*.6)*metric,vec2(.031,.035),2.76,1.);
        light+=spectralSlit((uv-vec2(.879,.929)-drift*.6)*metric,vec2(.013,.048),2.76,.30);
        light+=spectralSlit((q-vec2(.874,.224))*metric,vec2(.009,.072),-2.86,.31);
        light+=spectralSlit((uv-vec2(.966,.089)-drift)*metric,vec2(.061,.085),-2.91,.41);
        light+=spectralSlit((q-vec2(.269,.028))*metric,vec2(.029,.052),.24,.18);
    }else if(studioMode<17.5){
        // White source at the left gate, with the ghosts along its optical axis.
        vec2 src=vec2(.024,.181)-drift;
        vec2 delta=uv-src;
        vec2 p=delta*metric;
        float r=length(p);
        float t=delta.x;
        float d=delta.y-.787*t;
        float width=.025+.115*max(t,0.);
        float spread=d/width;
        float fan=softBeam(t-.39,.44)*smoothstep(-.035,.125,t);
        light=ribbonSpectrum(.49+.50*spread)*softBeam(spread,1.02)*fan*.98;
        light+=vec3(.48,.46,.94)*softBeam(spread,2.1)*fan*.22;
        light+=vec3(1.,.76,.52)*softBeam(d+.044*t,.003+.006*abs(t))*softBeam(t,.33);
        light+=vec3(1.,.93,.91)*(1.32*softBeam(r,.042)+.48*softBeam(r,.128));
        light+=vec3(.43,.58,1.)*softBeam(r,.26)*.25;
        light+=vec3(1.,.94,.81)*softBeam(p.y,.003)*softBeam(p.x,.43)*.72;
        // Fine radial diffraction rays under the wider spectral fan.
        float a=atan(p.y,p.x+.00001);
        float blades=pow(abs(cos(7.*a+.23)),23.)+.64*pow(abs(cos(19.*a-.71)),12.);
        light+=vec3(.74,.83,1.)*blades*.49*softBeam(r,.139);
        light+=splinter(p,1.12,.29,.54)*.76+splinter(p,1.28,.24,.54)*.54;
        vec2 axis=vec2(.94,.58);
        light+=lensGhost((delta-.13*axis)*metric,.029,.12)*.68;
        light+=lensGhost((delta-.22*axis)*metric,.063,.16)*.81;
        light+=vec3(.91,.54,.12)*softBeam(length((delta-.228*axis)*metric),.036)*.62;
        light+=lensGhost((delta-.249*axis)*metric,.016,.21)*1.15;
        light+=lensGhost((delta-.464*axis)*metric,.028,.28)*.60;
        light+=lensGhost((delta-.795*axis)*metric,.215,.058)*.46;
        light+=lensGhost((delta-.89*axis)*metric,.052,.21)*.85;
        light+=spectralSlit((delta-.98*axis)*metric,vec2(.103,.14),2.65,.51);
    }else if(studioMode<18.5){
        // In-focus prism fragments and softer echoes at a second depth.
        vec2 a=(q-vec2(.135,.281))*metric;
        light=splinter(a,1.007,.204,1.16)*1.25+splinter(a,-.61,.065,.4)*.49;
        light+=spectralSlit(a,vec2(.033,.092),-.66,.97);
        light+=vec3(.09,.13,.83)*softBeam(length(a),.129)*.46;
        light+=splinter((q-vec2(.262,.508))*metric,1.01,.107,.65)*1.23;
        light+=splinter((q-vec2(.221,.365))*metric,1.06,.047,1.37);
        light+=splinter((q-vec2(.292,.156))*metric,-.32,.067,1.61)*.98;
        light+=splinter((q-vec2(.112,.051))*metric,1.015,.092,.63)*.98;
        light+=splinter((q-vec2(.808,.64))*metric,1.26,.083,.62)*.86;
        light+=splinter((q-vec2(.89,.815))*metric,.92,.043,1.08)*1.14;
        light+=splinter((q-vec2(.95,.347))*metric,-.54,.062,.7)*.79;
        light+=splinter((q-vec2(.78,.11))*metric,.95,.107,.27)*.54;
        vec2 tile=(uv-drift*.65)*metric*4.4;
        vec2 cell=floor(tile);
        float seed=filmGrain(cell);
        vec2 v=fract(tile)-.5+.21*vec2(sin(seed*53.),cos(seed*97.));
        light+=splinter(v,.95+.3*sin(seed*38.),.092+seed*.10,.82)*pow(seed,2.)*.6;
        light+=spectralSlit(v,vec2(.044,.128),-.59,seed*seed*.33);
    }else{
        // Off-axis lens rings. Fade most of the circumference into black.
        vec2 p=(q-vec2(.051,.682))*metric-vec2(.274,0.);
        float d=length(p)-.283;
        float fall=softBeam(p.y-.029,.213)*smoothstep(-.03,.23,-p.x);
        light=ribbonSpectrum(.51+d*18.)*fall*.89+vec3(.34,.38,.88)*softBeam(d,.05)*fall*.38;
        light+=vec3(.79,.93,1.)*softBeam(d-.008,.0028)*fall*.7;
        light+=spectralSlit((q-vec2(.115,.871))*metric,vec2(.013,.078),-.42,.69);
        p=(uv-vec2(.948,.391)-drift)*metric+vec2(.277,0.);
        d=length(p)-.271;
        fall=softBeam(p.x-.198,.155)*smoothstep(-.18,.15,-p.y);
        light+=ribbonSpectrum(.51-d*9.)*fall*.88;
        light+=ribbonSpectrum(.51-(d+.041)*42.)*fall*.88;
        light+=vec3(.27,.37,1.)*softBeam(d,.071)*fall*.37;
        light+=lensGhost((uv-vec2(.884,.279)+drift)*metric,.05,.11)*.61;
        light+=lensGhost((uv-vec2(.83,.349)+drift)*metric,.015,.24)*.75;
        light+=splinter((uv-vec2(.922,.151)-drift)*metric,.58,.116,.72);
    }
    return clamp(light*lensGain,0.,1.);
}
vec3 studioBackdrop(vec2 uv,float ar){
    if(studioMode>15.5)return blackOptics(uv,ar);
    if(studioMode>14.5){
        vec2 d=(uv-vec2(.25,.79))*vec2(mix(1.,ar,.6),1.);
        float pool=exp(-3.6*dot(d,d));
        vec3 graphite=mix(vec3(.039,.045,.059),vec3(.309,.343,.388),pool);
        return graphite+(filmGrain(uv*vec2(ar,1.)*1600.)-.5)*.013;
    }
    if(studioMode>13.5){
        vec2 d=(uv-vec2(.27,1.07))*vec2(mix(1.,ar,.43),1.);
        float pool=exp(-1.13*dot(d,d));
        vec3 paper=mix(vec3(.24,.239,.251),vec3(.954,.948,.935),pool);
        return paper+(filmGrain(uv*vec2(ar,1.)*1560.)-.5)*.029;
    }
    if(studioMode>12.5)return ribbedSpectrum(uv,ar);
    if(studioMode>11.5){
        // Seamless crimson paper, lit from below behind the hand.
        float w=(uv.x-.46)*max(1.,ar);
        float pool=softBeam(w,.66)*softBeam(uv.y-.045,.345);
        float spill=softBeam(w,1.08)*softBeam(uv.y,.56);
        return vec3(.051,.018,.023)+vec3(.81,.007,.002)*pool+
               vec3(.45,.012,.009)*spill+(filmGrain(uv*2400.)-.5)*.026;
    }
    if(studioMode<2.5)return prismStudio(uv,ar);
    if(studioMode>10.5)return spectralCusp(uv);
    if(studioMode>8.5)return lightRibbon(uv,ar,studioMode>9.5);
    vec2 p=(uv-.5)*vec2(ar,1.);
    float x=p.x/max(.47,min(1.,ar)), y=p.y;
    vec2 drift=.024*prismTilt.xy;
    vec3 c;
    if(studioMode<3.5){
        // Cobalt: a diagonal softbox refracted by fluted blue glass.
        float u=(x+.09*y)*23.;
        float flute=fract(u)-.5;
        float d=y-.47*x+.10+.083*sin(x*4.3+drift.x)+drift.y;
        float beam=d+.096*flute+.033*sin(5.2*flute);
        float light=softBeam(beam,.165);
        float bevel=softBeam(flute+.43,.037)+.25*softBeam(flute-.4,.15);
        c=vec3(.008,.014,.055)+vec3(.022,.095,.43)*softBeam(d,.29);
        c+=vec3(.06,.26,.69)*light*(.52+.5*flute);
        c+=vec3(.45,.79,1.)*(.36*softBeam(beam-.035,.042)+.34*bevel)*light;
        c+=vec3(.036,.083,.17)*bevel*softBeam(d,.46);
    }else if(studioMode<4.5){
        // Eclipse: grazing amber corona with a bright spot on the limb.
        vec2 v=p-vec2(.015,.01)-drift;
        float r=length(v), d=r-.420*min(ar,1.);
        float a=atan(v.y,v.x);
        float key=.24+.76*pow(.5+.5*cos(a-2.54),3.);
        float flare=softBeam(a-2.58,.108);
        float hot=softBeam(d,.0036)+.37*softBeam(d,.014);
        float corona=exp(-max(0.,d)*9.)*smoothstep(-.025,.009,d);
        c=vec3(.043,.023,.024)+vec3(.54,.135,.022)*corona*(.74+key);
        c+=vec3(1.,.52,.17)*hot*key+vec3(.79,.29,.063)*softBeam(d,.05)*key;
        c+=vec3(1.,.91,.65)*flare*(softBeam(d,.038)+.63*softBeam(d,.12));
        c+=vec3(.62,.21,.04)*softBeam(d,.007)*softBeam(a+.52,.48);
    }else if(studioMode<5.5){
        // Porcelain: softly flagged daylight spilling onto a cyclorama.
        float cut=.69*x+y-.03+drift.x;
        float window=smoothstep(-.12,.055,cut)-.62*smoothstep(.36,.54,cut);
        float pool=softBeam(x+.14,.6)*softBeam(y+.36,.23);
        c=mix(vec3(.54,.58,.64),vec3(.993,.968,.931),.17+.65*window+.18*pool);
        c+=vec3(.134,.127,.113)*smoothstep(-.28,-.11,y)*softBeam(cut-.2,.28);
        c=mix(c,vec3(.88,.885,.90)+.09*pool,smoothstep(.17,.44,-y)*.84);
        c-=vec3(.29,.28,.26)*softBeam(y+.409,.027)*softBeam(x,.30);
    }else if(studioMode<6.5){
        // Aurora: overlapping veils, fine vertical rays and a distant star field.
        float u=x+.32*y+drift.x;
        float h=y-.115-.121*sin(5.7*u+.72)-.043*sin(u*12.1);
        float ribs=.79+.11*sin(88.*u+sin(u*51.))+.04*cos(205.*u);
        float green=smoothstep(-.043,.018,h)*exp(-max(h,0.)*10.)*ribs;
        float purple=h+.166+.18*sin(4.*u+.13);
        c=vec3(.012,.025,.068)+vec3(.03,.23,.24)*softBeam(h,.19);
        c+=vec3(.11,.83,.51)*green+vec3(.27,.092,.59)*softBeam(purple,.091)*ribs;
        c+=vec3(.08,.04,.17)*softBeam(y+.3,.23);
        vec2 cell=p*106.;
        float star=filmGrain(cell);
        c+=smoothstep(.979,1.,star)*.61*softBeam(length(fract(cell)-.5),.087);
    }else if(studioMode<7.5){
        // Ruby: a pair of narrow red slits and their spill on dark lacquer.
        float d=y+.67*x-.042+drift.x;
        float e=y+.67*x+.222+drift.y;
        float bloom=softBeam(d,.109)+.67*softBeam(e,.053);
        c=vec3(.037,.008,.022)+vec3(.48,.008,.038)*softBeam(d,.29);
        c+=vec3(.79,.034,.075)*bloom+vec3(1.,.24,.19)*(softBeam(d,.015)+softBeam(e,.009));
        c+=vec3(.92,.66,.58)*(softBeam(d,.0035)+.66*softBeam(e,.002));
        c*=.46+.54*smoothstep(.08,.54,abs(x));
    }else{
        // Opal: light diffracting across curved folds of pearlescent film.
        float u=1.6*x+.72*y+drift.x;
        float fold=.24*sin(4.3*u)+.057*cos(9.*u)+y-.42*x;
        float f=fold*6.4+.7*sin(2.4*x+y);
        vec3 tint=.5+.5*cos(f+vec3(.1,2.4,4.1));
        c=vec3(.43,.46,.61)+vec3(.42,.37,.37)*tint;
        c=mix(c,vec3(.98,.94,.91),.61*softBeam(sin(f*.74+.8),.36));
        c+=.16*softBeam(sin(f*.74+.71),.071);
        c*=.85+.15*cos(y*4.-x*2.);
    }
    float edge=smoothstep(.29,.96,length(vec2(x*.91,y)));
    return clamp(c*(1.-edge*.21)+(filmGrain(p*1700.)-.5)*.021,0.,1.);
}
