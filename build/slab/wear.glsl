    // Local coordinates on the six polished faces, independent of the print.
    vec2 polishUV=local*.205+vec2(3.1,1.7)*orientation+axis.xy*4.33;
    vec2 dpdx=dFdx(polishUV), dpdy=dFdy(polishUV);
    float grain=wearNoise(polishUV*vec2(143.,91.));
    float worn=smoothstep(.53-.26*wearLevel,.89-.26*wearLevel,noise(polishUV*6.)*.76+noise(polishUV*21.)*.24);
    float rub=(.20+.80*exposed)*worn*wearLevel*2.7;
    float heavy=smoothstep(.36,1.,wearLevel);
    vec2 pane=local*.20*orientation;
    float footprint=max(length(dpdx),length(dpdy));
    float chips=abrasion(pane,footprint,exposed);
    float marks=scuffs(polishUV,dpdx,dpdy,.52,1.24,2.)
               +.56*scuffs(polishUV,dpdx,dpdy,.36,-.59,7.)
               +(.15+.86*exposed)*scuffs(polishUV,dpdx,dpdy,.215,.26,11.)
               +.60*scuffs(polishUV,dpdx,dpdy,.287,-1.42,17.)
               +.36*scuffs(polishUV,dpdx,dpdy,.159,.54,37.);
    if(heavy>0.){
        marks+=heavy*(.9*scuffs(polishUV,dpdx,dpdy,.67,.84,23.)
              +.84*scuffs(polishUV,dpdx,dpdy,.27,.94,31.)
              +.55*scuffs(polishUV,dpdx,dpdy,.192,-.43,13.));
    }
    marks*=(.48+.38*exposed+.33*worn)*(1.07+1.32*wearLevel);
    float rough=planeID>.5?.031:.004+(.093+.062*exposed)*sq(surface.b);
    rough+=wearLevel*(.008+.021*grain)+rub*(.009+.022*grain)+.045*marks+.057*chips;
