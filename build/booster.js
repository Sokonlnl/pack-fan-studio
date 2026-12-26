// A folded foil envelope. Two continuous skins meet along the side folds
// and are heat-welded together above and below the enclosed stack of cards.
function boosterGeometry(){
 const nx=168,ny=270,row=nx+1,face=row*(ny+1)
 const data=new Float32Array(2*face*9),tri=[]
 const {sin,cos,abs,exp,sqrt}=Math
 function smooth(a,b,x){const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)}
 const gauss=(d,w)=>exp(-(d*d)/(w*w))
 for(let j=0;j<=ny;j++){
   const v=j/ny,y=(v-.5)*13.4,ay=abs(y),seal=smooth(5.78,6.14,ay)
   for(let i=0;i<=nx;i++){
     const u=i/nx,x=(u-.5)*8,ax=abs(x)
     const edge=smooth(2.86,3.94,ax),end=smooth(4.38,6.13,ay)
     const rib=sin(31*x)+.36*sin(58*x)
     const slit=.011*sin(4*x+y)+.006*sin(17*x)+.024*cos(x*1.6+y)
     const xx=x*(.967+.033*end)+edge*(.011*sin(5*y+x)+.006*sin(y*12)+.028*sin(1.5*y))*(1-seal)
     const yy=y-Math.sign(y)*smooth(6.49,6.7,ay)*(slit+.032+.015*sin(4*x+.7*y))
     const height=.263+.044*cos(x*.74)*cos(y*.39)
     const round=sqrt(Math.max(0,1-(ax/4)**16))
     const stack=height*(1-.77*edge)*(1-end)*round
     // Tension creases radiate from each corner of the rigid insert.
     const corner=ay-4.39,tip=ax-3.13,tilt=Math.sign(x*y)
     const gathers=(gauss(tip-.38*corner,.075)-.63*gauss(tip-.38*corner+.13,.092)
                  +.7*gauss(tip+.57*corner,.082)-.52*gauss(tip+.56*corner-.16,.087)
                  +.65*gauss(tip+1.4*corner,.12))*gauss(corner,.88)*gauss(tip,.92)
     const ruffle=(.033*sin(5*x+1.4*sin(2*y))+.018*cos(13*x-3*y)+.011*sin(26*x+y))*(.55+.45*cos(2.8*x-y))
     const sideFold=(.014*sin(2*y+5*x+1.6*cos(y*3))+.007*sin(y*7-x*3)+.014*cos(1.3*y+x*11))*edge
     const corrugation=.004*rib*seal
     const seamLine=ay+.015*sin(x*2.2)+.016*sin(x*5.8+y)
     const weld=.048*gauss(seamLine-6.19,.055)-.026*gauss(seamLine-6.29,.043)+.037*gauss(seamLine-6.36,.045)+.013*gauss(ay-6.59,.05)
     const crease=.014*sin(x*2.7+.53*sin(.95*y)+.38*y)+.008*cos(x*4.94-.82*y)+.006*sin(4.27*y+3*x)
     const bow=.043*sin(.77*x+y*.4)+.024*sin(y*.66-x*1.11)
     const mid=bow+corrugation+weld+sideFold+(1-seal)*(.062*gathers+ruffle*gauss(ay-5.56,.66)+crease)
     for(let side=0;side<2;side++){
       const sign=side?-1:1,id=side*face+j*row+i,o=id*9
       const seam=side?(.058*smooth(-.62,-.52,x)*(1-smooth(.52,.61,x))+.038*gauss(x-.50,.06))*(1-.48*seal):0
       const z=mid+sign*(.015+stack+seam+round*(1-end)*(.011*sin(x*5.1+y*1.46+side)+.009*cos(y*1.6+tilt*edge)))
       data.set([xx,yy,z,0,0,0,u,v,11+side],o)
       if(i<nx&&j<ny){
         const a=id,b=id+1,c=id+row,d=c+1
         if(side)tri.push(a,c,b,b,c,d)
         else tri.push(a,b,c,b,d,c)
       }
     }
   }
 }
 // Smooth normals follow the folds rather than the print.
 for(let side=0;side<2;side++)for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
   const id=side*face+j*row+i,o=id*9
   const l=i?o-9:o,r=i<nx?o+9:o,b=j?o-row*9:o,t=j<ny?o+row*9:o
   let x=-(data[r+2]-data[l+2])/(data[r]-data[l])
   let y=-(data[t+2]-data[b+2])/(data[t+1]-data[b+1])
   const inv=(side?-1:1)/Math.hypot(x,y,1)
   data[o+3]=x*inv;data[o+4]=y*inv;data[o+5]=inv
 }
 function stitch(a,b){tri.push(a,a+face,b,b,a+face,b+face)}
 for(let i=0;i<nx;i++){stitch(i,i+1);stitch(ny*row+i+1,ny*row+i)}
 for(let j=0;j<ny;j++){stitch((j+1)*row,j*row);stitch(j*row+nx,(j+1)*row+nx)}
 return [data,new Uint32Array(tri)]
}
function boosterReverse(silver){
 const canvas=document.createElement('canvas')
 canvas.width=1280;canvas.height=1920
 const ctx=canvas.getContext('2d')
 const blue=ctx.createLinearGradient(0,0,1280,1800)
 blue.addColorStop(0,'#1c0622');blue.addColorStop(.43,'#872467');blue.addColorStop(1,'#1d0437')
 ctx.fillStyle=blue;ctx.fillRect(0,0,1280,1920)
 ctx.fillStyle='#ad3982'
 for(let i=0;i<19;i++)ctx.fillRect(0,275+i*7,1280,2)
 ctx.save();ctx.translate(110,491);ctx.rotate(-.27);ctx.scale(1.48,1.48);drawPrint(ctx,0);ctx.restore()
 function type(s,x,y,h,color='#fff'){
   ctx.font='900 '+h+'px Arial';ctx.fillStyle=color;ctx.fillText(s,x,y,405)
 }
 if(!silver){type('XY',750,560,118,'#ffdb74');type('PHANTOM FORCES',752,625,55)
 type('GENGAR',752,705,35,'#ffa4df')
 
 type('10 ADDITIONAL',752,995,46);type('GAME CARDS',752,1053,46)
 }else{ctx.fillStyle='#31353a';ctx.fillRect(0,0,1280,1920);ctx.save();ctx.translate(786,730);ctx.scale(1.23,1.23);drawPrint(ctx,0);ctx.restore()}
 type('Pokémon',130,1290,80,'#ffcf20');type('TRADING CARD GAME',130,1342,30)
 type(silver?'SILVER SERIES':'PHANTOM FORCES',130,1520,27,'#b4c9ff')
 type('COLLECTOR MOCKUP',130,1565,27,'#b4c9ff')
 ctx.fillStyle='white';ctx.fillRect(750,1270,390,235)
 ctx.fillStyle='#111'
 for(let x=773;x<1119;){let w=2+(x*13%8);ctx.fillRect(x,1290,w,152);x+=w+3+(x%6)}
 type('0   0 0 6 1 5 1   0 0 0 1 1   0',780,1483,21,'#171726')
 ctx.fillStyle=silver?'#151719':'#320936';ctx.fillRect(548,0,188,1920)
 ctx.fillStyle=silver?'#888a8e':'#d66eae';ctx.fillRect(553,0,4,1920);ctx.fillRect(721,0,4,1920)
 ctx.save();ctx.translate(654,1100);ctx.rotate(-Math.PI/2);type('P O K É M O N',0,0,30,'#b1d2ff');ctx.restore()
 return canvas
}
