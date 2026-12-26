const zlib=require('node:zlib')

// Closed injection-moulded shells. The profile runs from the inside of the
// window, around the welding flange, over the raised bead and onto the face.
function shell(side){
 const data=[],indices=[],steps=18,ring=4*(steps+1)
 const profile=[
 // radial inset, distance to parting plane, normal in the radial/axial plane
 [.265,.103,0,-1],[.239,.097,-.58,-.81],[.224,.079,-.91,-.41],
 [.220,.058,-1,0],[.220,.028,-1,0],[.210,.012,-.68,-.74],[.194,.005,0,-1],
 [.047,.005,0,-1],[.021,.012,.46,-.89],[.006,.026,.91,-.42],[0,.048,1,0],
 [0,.140,1,0],[.005,.169,.96,.29],[.018,.193,.79,.61],[.038,.212,.53,.85],
 [.062,.222,.21,.98],[.078,.224,0,1],[.098,.222,-.19,.98],
 [.116,.214,-.6,.8],[.126,.204,-.48,.88],[.134,.202,0,1],
 [.149,.208,.63,.77],[.16,.218,.42,.91],[.175,.221,0,1],
 [.190,.218,-.42,.91],[.204,.211,-.49,.87],[.218,.205,0,1],
 [.243,.205,0,1],[.254,.201,-.55,.84],[.266,.194,-.5,.86],[.279,.191,0,1]]
 for(const [inset,z,nr,nz] of profile){
  for(let k=0;k<4;k++){
   const x=[1,-1,-1,1][k]*3.62,y=[1,1,-1,-1][k]*6.32
   for(let j=0;j<=steps;j++){
    const a=(k+j/steps)*Math.PI*.5,c=Math.cos(a),s=Math.sin(a)
    data.push(x+(.38-inset)*c,y+(.38-inset)*s,z*side,c*nr,s*nr,nz*side,side,0)
   }
  }
 }
 for(let k=0;k<profile.length-1;k++)for(let i=0;i<ring;i++){
  const a=k*ring+i,b=k*ring+(i+1)%ring
  indices.push(a,b,a+ring,b,b+ring,a+ring)
 }
 for(const cap of [-1,1]){
  const center=data.length/8,off=cap>0?(profile.length-1)*ring:0
  data.push(0,0,(cap>0?.191:.103)*side,0,0,cap*side,side,0)
  for(let i=0;i<ring;i++){
   const a=off+i,b=off+(i+1)%ring
   indices.push(center,cap>0?a:b,cap>0?b:a)
  }
 }
 if(side<0)indices.reverse()
 return [side>0?'Cover lid':'Cover base','Plastic cover',data,indices]
}
// The fan uses the same geometry, packed into a single indexed draw per
// holder. Draw from the base through the inserts to the clear lid.
function fanBuffers(meshes){
 const verts=[],indices=[]
 const parts=meshes.map(([name,material,d,i])=>{
   const id=material==='04'?1:material==='GEM MT 10'?2:
    material==='Clear cast acrylic'?3:material==='Smoked crystal'?4:
    name==='Cover base'?5:name==='Cover lid'?6:0
   return {id,d,i}
 }).filter(p=>p.id).sort((a,b)=>[0,2,2,1,1,0,3][a.id]-[0,2,2,1,1,0,3][b.id])
 for(const {id,d,i} of parts){
   const start=verts.length/9
   for(let j=0;j<d.length;j+=8)verts.push(...d.slice(j,j+8),id)
   for(const index of i)indices.push(index+start)
 }
 if(verts.length/9>65535)throw Error('Fan index overflow')
 return [new Float32Array(verts),new Uint16Array(indices)].map(a=>Buffer.from(a.buffer).toString('base64'))
}
module.exports=function install(viewer,shader){
 const match=viewer.match(/"mesh":"([A-Za-z0-9+/=]+)"/)
 const meshes=JSON.parse(zlib.gunzipSync(Buffer.from(match[1],'base64')))
 const slot=meshes.findIndex(o=>o[1]==='Optical crown')
 if(slot<0)throw Error('Missing display block')
 meshes.splice(slot,1,shell(1),shell(-1))
 const packed=zlib.gzipSync(JSON.stringify(meshes),{level:9}).toString('base64')
 viewer=viewer.replace(match[0],()=>'"mesh":"'+packed+'"')
 function section(begin,end,replacement){
   const a=viewer.indexOf(begin),b=viewer.indexOf(end,a+begin.length)
   if(a<0||b<a)throw Error('Missing viewer section '+begin)
   viewer=viewer.slice(0,a)+replacement+viewer.slice(b)
 }
 section('flat in float planeID;',String.fromCharCode(96)+'});function ah(',shader)
 // All parts share the same perspective camera and depth buffer. No tray
 // photograph, orthographic composite, or render targets for printed faces.
 section('let u=new In,g=new rn;', 'let E=Uint8Array.from(atob(assets.mesh)',
  'let S=0,C={value:new k},w=ah(f,l,C);'+
  'w["Plastic cover"]=new Mt({vertexShader:ih,fragmentShader:sh,transparent:true,depthWrite:false,blending:oi,blendSrc:ci,blendDst:Vi,uniforms:{signY:l}});')
 section('Le.name=ie,_e==="Optical crown"', 'let M=new _t(1,1,',
  'Le.name=ie;r.add(Le)}')
 section('for(let Ye of[p,m])Ye.setSize(', 'e.setSize(ie,_e,!1)', '')
 section('g.rotation.copy(r.rotation),', 'C.value.copy(s.position)', '')
 section('T.value=C.value.z>0?1:-1;', 'for(let[_e,Pe]of[[D,-1],[M,1]])',
  'r.children.forEach(part=>{if(part.material===w["Plastic cover"])part.renderOrder=(part.name==="Cover lid"?1:-1)*C.value.z>0?3:-3});')
 section(',n.tray=s(ag,',',n}var sg,Ps,rg,ag,og,lg','')
 section('ag=Ps+', 'og=Ps+', '')
 return {viewer:viewer.replaceAll('Optical crown','Plastic cover'),fan:fanBuffers(meshes)}
}
