// Installed inside the supplied viewer after its materials and controls are ready.
{
 const front=w['04'].uniforms, back=w.Indigo.uniforms
 const grade=w['GEM MT 10'].uniforms, seal=w.Seal.uniforms
 const swaps=[]
 const quality=document.getElementById('uhd')
 quality.onclick=()=>{
   const on=quality.getAttribute('aria-pressed')!=='true'
   quality.setAttribute('aria-pressed',String(on))
   parent.postMessage({type:'pack-quality',on},'*')
 }
 e.setClearAlpha(0)
 L.overhead={value:0}
 L.cutout={value:0}
 const lamp={overhead:L.overhead,lampPosition:{value:new k(-1,6,9)},lampPower:{value:1},lampRadius:{value:8.5}}
 for(const material of Object.values(w))Object.assign(material.uniforms,lamp)
 const defaults=[{...le},{yaw:-.45,tilt:.12,zoom:.97}]
 const poses=defaults.map(pose=>({...pose}))
 L.horizon={value:null}
 L.skyOn={value:0}
 L.orbitPalette={value:0}
 L.studioMode={value:10}
 L.spectrumPower={value:0}
 L.lensGain={value:1}
 L.prismTilt=C
 L.upperSpark={value:new k}
 L.lowerSpark={value:new k}
 const shaders=__POST_SHADERS__
 // Keep the halo in half-float where available. A value well below 1/255
 // still matters when a broad reflection falls off into a black background.
 const rgbTarget=type=>new _t(1,1,{type,depthBuffer:false})
 const picture=rgbTarget(It),highlights=rgbTarget(t),halo=rgbTarget(t)
 highlights.texture.generateMipmaps=true
 highlights.texture.minFilter=hi
 const fx={bloomStrength:{value:.72},bloomRadius:{value:.58},vignetteStrength:{value:.44}}
 L.bloomStrength=fx.bloomStrength
 L.bloomRadius=fx.bloomRadius
 function passScene(name,input,extra={}){
   const scene=new In
   const material=new Mt({
     uniforms:{picture:{value:input.texture},...extra},
     vertexShader:N.children[0].material.vertexShader,fragmentShader:shaders[name],
     depthTest:false,depthWrite:false
   })
   scene.add(new Ct(new vn(2,2),material))
   return scene
 }
 const extract=passScene('highlights',picture,{sceneLight:L.beauty})
 const diffuse=passScene('diffuse',highlights,{bloomRadius:fx.bloomRadius})
 fx.frontGain={value:1}
 const finish=passScene('finish',picture,{...fx,studioMode:L.studioMode,prismTilt:C,cutout:L.cutout,sceneLight:L.beauty,haloMap:{value:halo.texture}})
 function drawPass(scene,target){
   e.setRenderTarget(target)
   e.render(scene,V)
 }
 // Reuse the same post-processing for motion, accumulated frames and PNGs.
 var presentFrame=(transparent=false)=>{
   L.cutout.value=transparent?1:0
   const width=M.width,height=M.height
   picture.setSize(width,height)
   drawPass(N,picture)
   if(fx.bloomStrength.value>0){
     highlights.setSize(Math.ceil(width/2),Math.ceil(height/2))
     halo.setSize(Math.ceil(width/4),Math.ceil(height/4))
     drawPass(extract,highlights)
     drawPass(diffuse,halo)
   }
   drawPass(finish,null)
 }
 const printUniforms=w['Optical crown'].uniforms
 Object.assign(printUniforms,{
   decalCount:{value:0},decalAtlas:{value:null},
   decalPose:{value:new Float32Array(48)},decalInk:{value:new Float32Array(48)},
   roughMap:{value:null},
   horizon:L.horizon, skyOn:L.skyOn, orbitPalette:L.orbitPalette, skyPixel:L.pixel, skySize:L.size,
   studioMode:L.studioMode, spectrumPower:L.spectrumPower, wearLevel:{value:.20}, glintLevel:{value:.7}, prismLevel:{value:.82}
 })
 // Use the same edge positions as the optical shader and project the two
 // highlights through the current camera, including zoom and PNG framing.
 var positionSparks=()=>{
   const view=C.value
   const face=Math.sign(view.z)
   const x=-.18-1.66*(view.x*face-.45)
   function place(target,u,y){
     target.set(4*u,y,.222*face).applyQuaternion(r.quaternion).add(r.position).project(s)
     target.z=.26*w['Optical crown'].uniforms.glintLevel.value*
        Math.min(1,Math.max(0,(1-Math.abs(u))*7))*Math.abs(view.z)
   }
   place(L.upperSpark.value,x,6.62)
   place(L.lowerSpark.value,x+.60,-6.62)
 }
 // Convert a screen ray into the local coordinates of the outer plastic lid.
 function pickSticker(action,x,y){
   const inv=r.quaternion.clone().invert()
   const origin=s.position.clone().sub(r.position).applyQuaternion(inv)
   const ray=new k(x*2-1,1-y*2,0).unproject(s).sub(s.position).applyQuaternion(inv)
   const p=origin.clone().addScaledVector(ray,(.191-origin.z)/ray.z)
   const hit=origin.z>.191 && ray.z<0 && Math.abs(p.x)<4 && Math.abs(p.y)<6.7
   parent.postMessage({type:'pack-decal-hit',action,hit:hit?{x:.5+p.x/8,y:.5-p.y/13.4,slot:0}:null},'*')
 }
 window.addEventListener('message',evt=>{
   const msg=evt.data
   if(evt.source!==parent)return
   if(msg?.type==='pack-decal-pick'){pickSticker(msg.action,msg.x,msg.y);return}
   if(msg?.type==='pack-decal-edit'){
     document.querySelector('nav').style.visibility=msg.enabled?'hidden':''
     return
   }
   if(msg?.type==='pack-decals'){
     if(msg.bitmap){
       const tex=f.polish.clone()
       tex.source=new f.polish.source.constructor(msg.bitmap)
       tex.colorSpace='';tex.flipY=false;tex.generateMipmaps=true
       tex.minFilter=hi;tex.anisotropy=4;tex.needsUpdate=true
       printUniforms.decalAtlas.value=tex
     }
     printUniforms.decalCount.value=msg.count
     printUniforms.decalPose.value=msg.pose
     printUniforms.decalInk.value=msg.ink
     q=true
     return
   }
   if(msg?.type==='pack-quality'){
     quality.setAttribute('aria-pressed',String(!!msg.on))
     return
   }
   if(msg?.type==='pack-lighting'){
     const next=msg.top?1:0
     lamp.lampPosition.value.set(msg.x,msg.y,msg.distance)
     lamp.lampPower.value=msg.power
     lamp.lampRadius.value=msg.radius
     q=true
     if(next===L.overhead.value)return
     poses[L.overhead.value]={...we,aligned:et}
     L.overhead.value=next
     o.y=next?8.08:7.46
     le={...defaults[next]}
     const {aligned,...pose}=poses[next]
     et=!!aligned
     we={...pose};Xe={...pose}
     Ae=false
     q=true
     return
   }
   if(msg?.type==='pack-roughness'){
     const map=w['Optical crown'].uniforms.roughMap
     const canvas=document.createElement('canvas')
     canvas.width=msg.bitmap.width;canvas.height=msg.bitmap.height
     canvas.getContext('2d').drawImage(msg.bitmap,0,0)
     msg.bitmap.close()
     const tex=f.polish.clone()
     tex.source=new f.polish.source.constructor(canvas)
     tex.colorSpace=''
     tex.flipY=false
     tex.generateMipmaps=true
     tex.minFilter=hi
     tex.anisotropy=4
     tex.needsUpdate=true
     map.value?.dispose()
     map.value=tex
     q=true
     return
   }
   if(msg?.type==='pack-lens'){
     L.lensGain.value=msg.lensGain
     fx.frontGain.value=msg.frontGain
     fx.bloomStrength.value=msg.bloom
     fx.bloomRadius.value=msg.radius
     fx.vignetteStrength.value=msg.vignette
     if(!ae&&!q&&i.dataset.ready)presentFrame()
     return
   }
   if(msg?.type==='pack-wear'){
     front.sparkleLevel.value=msg.sparkles
     w['Optical crown'].uniforms.wearLevel.value=msg.level
     w['Optical crown'].uniforms.glintLevel.value=msg.glints
     w['Optical crown'].uniforms.prismLevel.value=msg.prism
     q=true
     return
   }
   if(msg?.type==='pack-spectrum'){
     L.spectrumPower.value=msg.power
     q=true
     return
   }
   if(msg?.type!=='pack-sky')return
   L.spectrumPower.value=msg.spectrumPower||0
   if(msg.image){
     const canvas=document.createElement('canvas')
     canvas.width=msg.image.width;canvas.height=msg.image.height
     canvas.getContext('2d').drawImage(msg.image,0,0)
     msg.image.close()
     const tex=f.polish.clone()
     tex.source=new f.polish.source.constructor(canvas)
     tex.flipY=true
     tex.needsUpdate=true
     L.horizon.value?.dispose()
     L.horizon.value=tex
   }
   L.skyOn.value=msg.mode===1&&L.horizon.value?1:0
   L.orbitPalette.value=msg.orbitPalette
   L.studioMode.value=msg.mode>=2?msg.mode:0
   q=true
 })
 function replacePrint(uniforms,bitmap,source){
   if(!bitmap){ uniforms.ink.value=source; return }
   const canvas=document.createElement('canvas')
   canvas.width=bitmap.width;canvas.height=bitmap.height
   canvas.getContext('2d').drawImage(bitmap,0,0)
   bitmap.close()
   const tex=source.clone()
   tex.source=new source.source.constructor(canvas)
   tex.needsUpdate=true
   swaps.push(tex)
   uniforms.ink.value=tex
 }
 window.addEventListener('message',evt=>{
   const msg=evt.data
   if(evt.source!==parent||msg?.type!=='pack-insert')return
   for(const tex of swaps)tex.dispose()
   swaps.length=0
   replacePrint(front,msg.art,f.charizard)
   replacePrint(grade,msg.label,f.label)
   replacePrint(seal,msg.rear,f.seal)
   replacePrint(back,msg.back,f.reverse)
   front.foil.value=!msg.art
   document.title=msg.name
   q=true
   parent.postMessage({type:'pack-visible',index:msg.index},'*')
 })
 parent.postMessage({type:'pack-ready'},'*')
}
