// Four-dimensional Catmull-Rom paths: centre in slab coordinates and radius.
// Fuse the variable-radius sweeps before meshing to make continuous fillets.
function loopPaths(){
 const a=[-3.93,5.25,.35,.245],b=[-.61,6.46,.37,.24]
 const c=[4.09,4.96,.26,.185],d=[-3.83,3.47,.36,.23]
 const e=[-.86,3.55,.37,.18],f=[4.02,3.54,.32,.17]
 const g=[-3.95,-3.84,.35,.24],h=[.91,-4.86,.39,.24]
 const i=[4.09,-3.67,.28,.21],j=[-2.43,-6.27,.37,.24]
 return [
   // High loop over the label and the two shoulders.
   [a,[-3.17,5.97,.4,.197],[-1.87,6.38,.39,.165],b,[.52,6.36,.39,.135],
    [2.55,5.99,.36,.128],[3.89,5.71,.35,.204],c,[4.1,4.11,.32,.16],f],
   [a,[-4.15,6.06,.28,.2],[-3.83,6.77,.21,.226],[-2.98,6.89,.23,.17],
    [-1.36,6.83,.24,.134],b],
   [a,[-4.23,4.41,.26,.186],d,[-2.49,3.57,.36,.13],e,[1.66,3.98,.35,.127],
    [3.46,4.33,.36,.142],c],
   [e,[.45,3.06,.37,.146],[1.92,3.07,.34,.121],[3.3,3.29,.34,.136],f],
   // Slightly bowed flanks leave the centre of the illustration open.
   [d,[-4.24,2.19,.16,.188],[-4.11,.38,.14,.13],[-4.22,-1.57,.14,.158],g],
   [f,[4.13,2.36,.11,.152],[4.09,.34,.06,.125],[4.19,-1.98,.16,.17],i],
   [g,[-2.56,-4.19,.39,.156],[-.34,-4.48,.33,.135],h,[2.48,-4.33,.38,.135],i],
   [g,[-4.17,-4.88,.2,.199],[-4.1,-6.43,.18,.195],[-3.78,-6.81,.26,.205],
    j,[-1.34,-6.03,.39,.135],[.22,-5.51,.35,.155],h],
   [h,[1.75,-5.49,.4,.155],[2.75,-6.47,.39,.173],[3.72,-6.68,.22,.24],
    [4.17,-6.16,.18,.171],[4.08,-4.51,.13,.127],i],
   [j,[-1.94,-6.79,.12,.19],[-.4,-6.85,.09,.135],[1.32,-6.78,.06,.155],[3.72,-6.68,.22,.24]],
   // Rear braces curl around the edges of the plastic.
   [[-3.81,6.76,.2,.2],[-3.83,6.68,-.26,.185],[-2.52,5.63,-.34,.156],
    [-.68,5.25,-.33,.134],[2.14,6.49,-.34,.156],[3.56,6.72,-.22,.196],
    [4.08,6.42,.02,.177],[4.11,5.75,.13,.152],c],
   [[-4.23,4.41,.26,.17],[-4.14,4.25,-.24,.17],[-2.86,3.14,-.35,.185],
    [-1.52,3.33,-.33,.123],[.29,4.19,-.34,.188],[1.65,3.37,-.33,.144],
    [3.96,2.54,-.32,.16],[4.13,2.36,.11,.16]],
   [[-2.86,3.14,-.35,.18],[-1.97,1.66,-.34,.14],[-.72,-1.43,-.34,.126],
    [.27,-2.71,-.36,.2],[3.89,-5.93,-.33,.19],[4.17,-6.16,.18,.17]],
   [[.27,-2.71,-.36,.2],[-1.31,-4.23,-.33,.126],[-3.86,-6.32,-.31,.182],
    [-4.1,-6.43,.18,.19]]
 ]
}

// Four open corner clips, connected by an asymmetric, forked spine.
function branchPaths(){
 const a=[-3.8,6.48,.26,.164],b=[3.78,6.5,.27,.164]
 const c=[-3.77,-6.5,.26,.174],d=[3.78,-6.5,.27,.166]
 const p=[-3.03,3.39,.33,.133],q=[2.44,3.65,.34,.136]
 const v=[-1.57,-4.65,.35,.15],t=[1.47,-4.07,-.34,.14]
 const clips=[a,b,c,d].map(corner=>{
   const x=Math.sign(corner[0]),y=Math.sign(corner[1])
   return [[3*x,6.73*y,.2,.074],[3.53*x,6.74*y,.19,.109],corner,
     [4.03*x,6.27*y,.07,.144],[4.04*x,5.95*y,-.13,.102],[4*x,5.63*y,-.17,.075]]
 })
 return [
   ...clips,
   [a,[-3.77,5.54,.29,.102],[-3.54,4.06,.31,.094],p,
    [-1.97,3.36,.32,.096],[1.08,3.55,.32,.09],q,[3.07,4.39,.32,.106],b],
   [q,[3.3,3.18,.3,.09],[4.01,2.74,.24,.139],[4.09,2.7,-.08,.119],
    [3.77,2.92,-.32,.1],[2.03,3.83,-.32,.116]],
   [p,[-2.9,2.06,.32,.096],[-2.58,.05,.32,.085],[-1.97,-3.12,.33,.098],v],
   [c,[-3.26,-6.09,.32,.106],[-2.36,-5.16,.32,.09],v,
    [.02,-5.12,.32,.095],[2.55,-5.99,.33,.093],d],
   // Reverse side braces meet the ends of the clips around the corners.
   [[-4.04,5.95,-.13,.1],[-3.34,5.47,-.33,.101],[-.93,4.4,-.33,.092],
    [2.03,3.83,-.32,.116],[3.28,5.24,-.33,.092],[4.04,5.95,-.13,.1]],
   [[2.03,3.83,-.32,.116],[1.95,1.9,-.32,.09],[1.61,-2.33,-.32,.093],t],
   [[-4.04,-5.95,-.13,.1],[-3.09,-5.66,-.32,.091],[.17,-4.55,-.32,.095],t,
    [2.55,-4.69,-.32,.092],[4.04,-5.95,-.13,.1]]
 ]
}

// A continuous molten rim, pooling in the corners and pulling into drops.
function wavePaths(){
 const a=[-3.83,6.29,.2,.34],b=[3.78,6.4,.23,.31]
 const c=[3.89,-6.16,.21,.35],d=[-3.7,-6.42,.2,.33]
 return [
   [a,[-3.18,6.6,.23,.29],[-1.64,6.66,.19,.165],[.16,6.46,.24,.22],
    [1.51,6.45,.29,.39],[2.72,6.62,.18,.215],b,
    [4.05,5.38,.14,.245],[3.79,3.46,.26,.36],[4.04,1.71,.11,.18],
    [4.11,.02,.04,.22],[3.83,-1.65,.21,.378],[3.67,-2.44,.3,.266],
    [3.97,-4.48,.16,.174],c,[3.14,-6.6,.21,.345],[1.56,-6.66,.14,.163],
    [.16,-6.41,.23,.262],[-1.41,-6.16,.29,.394],[-2.82,-6.53,.18,.236],d,
    [-4.04,-5.6,.13,.25],[-3.76,-4.12,.22,.32],[-3.95,-2.1,.16,.193],
    [-4.09,.02,.04,.195],[-3.79,1.92,.2,.342],[-3.68,3.21,.27,.285],
    [-4.02,4.99,.15,.176],a],
   // Different lengths and neck widths keep the meniscus asymmetric.
   [[1.51,6.45,.29,.36],[1.25,6.13,.36,.235],[1.13,5.71,.36,.116],[1.09,5.35,.4,.185]],
   [[3.79,3.46,.26,.32],[3.26,3.62,.32,.237],[2.46,3.66,.32,.122],[1.68,3.54,.4,.199]],
   [[-3.68,3.21,.27,.246],[-3.34,2.83,.33,.205],[-3.16,2.19,.34,.127],[-3.07,1.67,.41,.227]],
   [[3.83,-1.65,.21,.332],[3.4,-1.94,.34,.22],[3.07,-2.42,.34,.108],[2.91,-2.91,.38,.165]],
   [[-3.76,-4.12,.22,.29],[-3.42,-4.56,.33,.18],[-3.26,-5.21,.35,.128],
    [-2.62,-5.83,.34,.169],[-1.41,-6.16,.29,.315]],
   // The rolled lip returns around the sides and grips the back.
   [a,[-3.97,6.39,-.16,.28],[-3.33,6.54,-.34,.25],[-.9,6.26,-.34,.17],
    [1.39,6.05,-.37,.27],[3.69,6.48,-.27,.237],b],
   [c,[4,-6.21,-.19,.277],[3.08,-6.45,-.34,.245],[.33,-6.22,-.32,.18],
    [-1.7,-6.41,-.33,.25],[-3.66,-6.48,-.24,.237],d],
   [[-4.09,.02,.04,.19],[-3.9,.46,-.28,.211],[-2.75,1.07,-.34,.164],
    [-.14,1.74,-.38,.272],[2.21,1.09,-.34,.15],[3.96,.41,-.27,.205],[4.11,.02,.04,.21]]
 ]
}

function mercuryGeometry(style=0,wrapper=false){
 let paths=[loopPaths,branchPaths,wavePaths][style]()
 // Move the spline knots before surfacing to retain round rail sections.
 if(wrapper)paths=paths.map(path=>path.map(([x,y,z,r])=>{
   const h=Math.abs(y),s=Math.sign(y)
   const start=y>0?3.12:4.38
   const distance=y>0?3.03:1.44
   const raise=style===2?0:distance*Math.min(h/start,1)*Math.max(0,(6.88-h)/(6.88-start))
   const spine=style===1&&z<-.25&&x>1.4&&x<2.1 ? (3.51-x)*.94 : 0
   const grip=style===1&&x<0&&x>-3.5&&z>.24 ? Math.max(0,3.59+x)*.96 : 0
   if(style===2 && y>5 && y<6.45 && x>0 && x<1.51)y+=(6.45-y)*.56
   return [x*(.964+.036*Math.min(1,h/6.6))-grip+spine,y+s*raise,z*1.68,r]
 }))
 const step=.044,nx=style===2?230:218,ny=style===2?350:338,nz=style===2?56:48,stride=nx*ny
 const field=new Float32Array(stride*nz).fill(1),local=new Float32Array(field.length).fill(1)
 const touched=[],blend=[.44,.39,.45][style]
 // Reuse the print UV channel for distance along and across a polished rail.
 // Bucket the spline segments so the surface only searches nearby bends.
 const buckets=new Map()
 const bin=(x,y,z)=>x+64*y+4096*z
 let arc=0
 for(const path of paths){
   arc+=8
   let prev=path[0]
   for(let k=1;k<path.length;k++){
     const [p,q,r,s]=[path[k-2]||prev,path[k-1],path[k],path[k+1]||path[k]]
     const count=Math.ceil(Math.hypot(r[0]-q[0],r[1]-q[1],r[2]-q[2])*9)
     for(let part=1;part<=count;part++){
       const t=part/count
       const next=q.map((v,m)=>v+.5*t*(r[m]-p[m]+t*(2*p[m]-5*v+4*r[m]-s[m]+t*(3*(v-r[m])+s[m]-p[m]))))
       const [x,y,z,radius]=prev,[dx,dy,dz,dr]=next.map((v,m)=>v-prev[m])
       const inv=1/(dx*dx+dy*dy+dz*dz)
       const length=1/Math.sqrt(inv)
       const segment={x,y,z,dx,dy,dz,inv,radius,dr,arc,length}
       const bx=Math.floor((x+dx*.5)*1.5),by=Math.floor((y+dy*.5)*1.5),bz=Math.floor((z+dz*.5)*1.5)
       for(let i=bx-1;i<=bx+1;i++)for(let j=by-1;j<=by+1;j++)for(let k=bz-1;k<=bz+1;k++){
         const key=bin(i,j,k)
         if(!buckets.has(key))buckets.set(key,[])
         buckets.get(key).push(segment)
       }
       arc+=length
       const bounds=[nx,ny,nz].map((n,m)=>{
         const margin=(Math.max(radius,next[3])+.54)/step
         return [Math.max(0,Math.floor(n/2+Math.min(prev[m],next[m])/step-margin)),
                 Math.min(n-1,Math.ceil(n/2+Math.max(prev[m],next[m])/step+margin))]
       })
       for(let w=bounds[2][0];w<=bounds[2][1];w++){
         const Z=(w-nz/2)*step-z
         for(let v=bounds[1][0];v<=bounds[1][1];v++){
           const Y=(v-ny/2)*step-y,off=w*stride+v*nx
           for(let u=bounds[0][0];u<=bounds[0][1];u++){
             const X=(u-nx/2)*step-x,id=off+u
             const l=Math.min(1,Math.max(0,(dx*X+dy*Y+dz*Z)*inv))
             const distance=Math.sqrt((X-dx*l)**2+(Y-dy*l)**2+(Z-dz*l)**2)-radius-dr*l
             if(distance>=local[id]||distance>.54)continue
             if(local[id]===1)touched.push(id)
             local[id]=distance
           }
         }
       }
       prev=next
     }
   }
   for(const id of touched){
     const t=Math.max(0,blend-Math.abs(field[id]-local[id]))
     field[id]=Math.min(field[id],local[id])-t*t/(4*blend)
     local[id]=1
   }
   touched.length=0
 }
 // Resolve saddle faces near a tangent by filling the closer outside sample.
 // Otherwise two diagonally touching lobes would share a four-way edge.
 const axes=[1,nx,stride]
 for(let pass=0;pass<2;pass++)for(let n=stride;n<field.length-stride-nx-1;n++){
   if(Math.abs(field[n])>.11)continue
   for(let k=0;k<3;k++){
     const m=n+axes[k],l=n+axes[(k+1)%3],o=m+l-n
     if((field[n]<0)===(field[o]<0)&&(field[m]<0)===(field[l]<0)&&(field[n]<0)!==(field[m]<0)){
       const a=field[n]<0?m:n,b=field[n]<0?l:o
       field[field[a]<field[b]?a:b]=-.0001
     }
   }
 }
 // Surface nets. Each cell intersecting the isosurface owns one vertex.
 const offsets=[0,1,nx,nx+1,stride,stride+1,stride+nx,stride+nx+1]
 const delta=[1,nx,stride],corners=new Int32Array(field.length),vertices=[],faces=[]
 for(let w=1;w<nz-2;w++)for(let v=1;v<ny-2;v++)for(let u=1;u<nx-2;u++){
   const id=w*stride+v*nx+u
   if(Math.abs(field[id])>.3)continue
   let x=0,y=0,z=0,count=0
   for(let k=0;k<8;k++)for(let axis=0;axis<3;axis++){
     if(k&(1<<axis))continue
     const n=id+offsets[k],a=field[n],b=field[n+delta[axis]]
     if((a<0)===(b<0))continue
     const t=a/(a-b)
     x+=(k&1)+(axis===0?t:0)
     y+=((k>>1)&1)+(axis===1?t:0)
     z+=(k>>2)+(axis===2?t:0)
     count++
   }
   if(!count)continue
   x/=count;y/=count;z/=count
   let vx=0,vy=0,vz=0
   for(let k=0;k<8;k++){
     const weight=(k&1?x:1-x)*(k&2?y:1-y)*(k&4?z:1-z)
     const n=id+offsets[k]
     vx+=weight*(field[n+1]-field[n-1])
     vy+=weight*(field[n+nx]-field[n-nx])
     vz+=weight*(field[n+stride]-field[n-stride])
   }
   const inv=1/Math.hypot(vx,vy,vz),a=corners[id]=vertices.length/9
   const X=(u+x-nx/2)*step,Y=(v+y-ny/2)*step,Z=(w+z-nz/2)*step
   let along=0,across=0,best=Infinity
   const near=buckets.get(bin(Math.floor(X*1.5),Math.floor(Y*1.5),Math.floor(Z*1.5)))
   for(const seg of near||[]){
     const rx=X-seg.x,ry=Y-seg.y,rz=Z-seg.z
     const t=Math.max(0,Math.min(1,(rx*seg.dx+ry*seg.dy+rz*seg.dz)*seg.inv))
     const d=Math.sqrt((rx-t*seg.dx)**2+(ry-t*seg.dy)**2+(rz-t*seg.dz)**2)-seg.radius-t*seg.dr
     if(d>=best)continue
     best=d
     along=seg.arc+t*seg.length
     across=(ry*seg.dx-rx*seg.dy)/seg.length
   }
   vertices.push(X,Y,Z,vx*inv,vy*inv,vz*inv,along,1-across,10)
   for(let axis=0;axis<3;axis++){
     if((field[id]<0)===(field[id+delta[axis]]<0))continue
     const m=delta[(axis+1)%3],n=delta[(axis+2)%3]
     const b=corners[id-m],c=corners[id-m-n],d=corners[id-n]
     if(field[id]<0)faces.push(a,b,c,a,c,d)
     else faces.push(a,d,c,a,c,b)
   }
 }
 return [new Float32Array(vertices),new Uint32Array(faces)]
}
