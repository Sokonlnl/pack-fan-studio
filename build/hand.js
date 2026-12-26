// Swept anatomical sections in centimetres in the case coordinate system.
// Sections specify centre, transverse radius and dorsal/palmar radius.
function handGeometry(){
 const verts=[],indices=[]
 const sub=(a,b)=>a.map((v,j)=>v-b[j])
 const unit=a=>{const d=Math.hypot(...a)||1;return a.map(x=>x/d)}
 const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x]
 function sweep(knots,axis,part,scale=1){
   const rings=[],n=64
   function at(t){
     const i=Math.floor(t),f=t-i
     const [a,b,c,d]=[-1,0,1,2].map(j=>knots[Math.min(knots.length-1,Math.max(0,i+j))])
     return b.map((v,j)=>v+.5*f*(c[j]-a[j]+f*(2*a[j]-5*v+4*c[j]-d[j]+f*(3*(v-c[j])+d[j]-a[j]))))
   }
   const steps=(knots.length-1)*9
   let distance=0,last
   for(let i=steps;i>=0;i--){
     const t=i/9,k=at(t),p=k.slice(0,3)
     if(last)distance+=Math.hypot(...sub(p,last))
     last=p
     const d=unit(sub(at(t+.01).slice(0,3),at(t-.01).slice(0,3)))
     const front=unit(cross(d,axis)),side=cross(front,d)
     const row=[]
     for(let j=0;j<n;j++){
       const a=(j/n-.5)*2*Math.PI, y=distance/scale
       let x=Math.sin(a),z=Math.cos(a)
       if(part!==7){
         const square=Math.pow(Math.abs(x)**2.45+Math.abs(z)**2.45,-1/2.45)
         const fold=y-1.88-.10*x*x
         const crease=.035*Math.exp(-fold*fold*310)+.019*Math.exp(-((fold-.13)**2)*320)
         x*=square;z*=square
         if(z>0)z-=crease*z*z
         // Flatten the fingernail bed and add a raised cuticle.
         const nail=Math.pow(Math.abs(a/.805),3.6)+Math.pow(Math.abs((y-.669)/.548),3.6)
         if(nail<2.4)z+=.039*Math.exp(-nail*1.7)-.014*Math.exp(-((nail-1)**2)*8)
       }
       row.push([...p.map((v,l)=>v+side[l]*k[3]*x+front[l]*k[4]*z),a,y])
     }
     rings.unshift(row)
   }
   const start=verts.length/9
   for(let i=0;i<=steps;i++)for(let j=0;j<=n;j++){
     const row=rings[i],v=row[j%n],u=verts.length/9
     const along=sub(rings[Math.min(steps,i+1)][j%n],rings[Math.max(0,i-1)][j%n])
     const around=sub(row[(j+1)%n],row[(j+n-1)%n])
     const normal=unit(cross(along,around))
     verts.push(v[0],v[1],v[2],...normal,j===n?Math.PI:v[3],1-v[4],part)
     if(i<steps&&j<n)indices.push(u,u+n+1,u+1,u+1,u+n+1,u+n+2)
   }
   if(start>65535)throw Error('Hand mesh index limit')
 }
 // Wrist, heel of palm, then the metacarpals hidden behind the sleeve.
 sweep([[6.4,-23,-4,3.8,2.8],[4.1,-14,-3.3,3.16,2.25],[2.1,-9.7,-2.7,2.73,1.81],
   [1.18,-8.1,-2.45,2.68,1.7],[.57,-7.05,-2.17,3.31,1.77],[.25,-5.95,-2.01,3.81,1.72],
   [.08,-4.2,-1.83,4.1,1.52],[-.1,-2.4,-1.76,4.05,1.42],[-.37,-.95,-1.64,3.81,1.28],
   [-.67,.02,-1.61,3.25,1.02],[-1.15,.61,-1.69,2.12,.68],[-1.63,.99,-1.72,.02,.02]],[-1,0,0],7)
 function finger(y,s,reach,bend){
   const tx=-4+reach
   const knots=[[-1.6,.08,-1.72,.73,.7],[-2.98,.18,-1.52,.91,.87],
     [-4.13,.32,-1.06,.91,.84],[-4.66,.29,-.34,.86,.75],[-4.77,.19,.48,.826,.755],
     [-4.54,.04,.95,.793,.71],[-4.18,-.12,1.03,.754,.732],
     [tx-.68,-bend+.24,.922,.752,.673],[tx-.32,-bend+.095,.877,.703,.601],
     [tx-.093,-bend+.019,.86,.476,.428],[tx,-bend,.85,.024,.022]]
   sweep(knots.map(([x,h,z,w,r])=>[x,y+h*s,.21+(z-.21)*s,w*s,r*s]),[0,1,0],8,s)
 }
 finger(.03,.98,1.26,.56)
 finger(-1.85,1.01,1.84,.51)
 finger(-3.64,.942,1.57,.315)
 finger(-5.23,.785,.97,.105)
 sweep([[.98,-6.7,-2.02,1.45,1.25],[2.57,-5.6,-1.75,1.55,1.4],
   [3.82,-4.4,-1.08,1.22,1.11],[4.64,-3.06,-.49,1.04,.93],
   [4.81,-2.11,.33,1.02,.92],[4.41,-1.34,.94,.954,.801],
   [3.99,-.72,1.01,.918,.768],[3.69,-.27,.973,.846,.716],
   [3.53,-.03,.966,.614,.563],[3.46,.085,.96,.027,.029]],[-1,-.48,0],9,1.23)
 if(verts.length/9>65535)throw Error('Hand mesh too dense')
 return [new Float32Array(verts),new Uint16Array(indices)]
}
