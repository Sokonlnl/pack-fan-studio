const stickers=(()=>{
 const panel=$('#stickerPanel'),toggle=$('#stickerToggle'),tray=$('#stickerTray'),hint=$('#stickerHint')
 const edit=$('#stickerEdit'),layers=$('#stickerLayers'),scale=$('#stickerScale'),turn=$('#stickerTurn'),holo=$('#stickerHolo')
 const undo=$('#stickerUndo'),clear=$('#stickerClear'),raise=$('#stickerRaise'),set=$('#stickerSet')
 document.body.append(panel)
 const plane=document.createElement('div')
 plane.id='stickerPlane'
 original.after(plane)
 $('#stickerDock').onclick=()=>panel.classList.toggle('opposite')
 const ratio=1.675,limit=16,storeKey='pack.stickers.v1'
 const history=[],cache=new Map(),empty={decalCount:0}
 let layouts={},items=[],active=null,pending=-1,moving=null,atlas=null,tex=null,sent=false,sending=false,dragPrint=null
 try{layouts=JSON.parse(localStorage.getItem(storeKey))||{}}catch{}
 function save(){
   layouts[sceneIndex]=items
   try{localStorage.setItem(storeKey,JSON.stringify(layouts))}catch{}
 }
 function checkpoint(){
   history.push(JSON.stringify(items));if(history.length>36)history.shift()
 }
 function uniforms(slot){
   if(!items.length)return empty
   if(cache.has(slot))return cache.get(slot)
   const list=items.filter(p=>p.slot===slot)
   if(!list.length)return empty
   const decalPose=new Float32Array(limit*3),decalInk=new Float32Array(limit*3)
   list.forEach((p,n)=>{
     decalPose.set([p.x,p.y,p.size/100],3*n)
     decalInk.set([p.angle*Math.PI/180,p.id,+p.holo],3*n)
   })
   const u={decalPose,decalInk,decalCount:list.length}
   cache.set(slot,u);return u
 }
 function bindAtlas(){
   if(!items.length||tex)return
   gl.activeTexture(gl.TEXTURE7)
   tex=texture()
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,atlas??=stickerAtlas())
   gl.generateMipmap(gl.TEXTURE_2D)
   gl.activeTexture(gl.TEXTURE0)
 }
 function post(data,transfer=[]){original.contentWindow.postMessage(data,'*',transfer)}
 async function syncViewer(){
   if(!viewerReady)return
   post({type:'pack-decal-edit',enabled:single&&!panel.hidden})
   if(!single||sending)return
   let bitmap
   if(items.length&&!sent){
     sending=true
     try{bitmap=await createImageBitmap(atlas??=stickerAtlas(),{premultiplyAlpha:'none'})}
     finally{sending=false}
     if(!single){bitmap.close();return}
     sent=true
   }
   const {decalPose:pose,decalInk:ink,decalCount:count}=uniforms(0)
   post({type:'pack-decals',pose:pose||new Float32Array(48),ink:ink||new Float32Array(48),count,bitmap},bitmap?[bitmap]:[])
 }
 function renderEdit(message){
   const selected=!!active&&pending===-1
   edit.hidden=!selected
   undo.disabled=!history.length;clear.disabled=!items.length
   set.textContent=items.length?'Replace with set':'Apply set'
   Array.from(tray.children).forEach((b,i)=>b.setAttribute('aria-pressed',String(i===pending)))
   hint.textContent=message||(pending>=0?'Click the front of a card to place '+stickerCatalog[pending][0]+'.':
     items.length?'Drag a sticker to move it. Pick another to add more.':'Drag a design onto the card, or select it and click to place.')
   if(sceneIndex===7)hint.textContent=hint.textContent.replace('a card','the pack').replace('the card','the pack').replace('the plastic','the pack')
   if(!selected)return
   layers.replaceChildren(...items.map((p,i)=>new Option((i+1)+' · '+stickerCatalog[p.id][0],String(i))))
   layers.value=String(items.indexOf(active))
   holo.setAttribute('aria-pressed',String(active.holo))
   raise.disabled=items.at(-1)===active
   scale.value=active.size;turn.value=active.angle
   scale.nextElementSibling.value=active.size+'%';turn.nextElementSibling.value=active.angle+'°'
 }
 function refresh(){
   dirty=true;cache.clear();syncViewer()
 }
 function update(){refresh();save();renderEdit()}
 function changeScene(){
   items=Array.isArray(layouts[sceneIndex])?layouts[sceneIndex].filter(p=>p&&stickerCatalog[p.id]&&Number.isFinite(p.size)&&Number.isFinite(p.angle)&&Number.isFinite(p.x)&&Number.isFinite(p.y)).slice(0,limit):[]
   history.length=0;active=items.at(-1);pending=-1;moving=null
   refresh();renderEdit()
 }
 function openEditor(on){
   panel.hidden=!on;toggle.setAttribute('aria-expanded',String(on))
   document.body.classList.toggle('decorating',on)
   moving=null;pending=-1;prev=0;dirty=true
   if(on){openLamp(false);openLens(false);toggleGallery(false);renderEdit()}
   else show()
   syncViewer()
 }
 toggle.onclick=()=>openEditor(panel.hidden)
 $('#stickerDone').onclick=()=>openEditor(false)
 for(const b of [lampToggle,lensToggle,trigger])b.addEventListener('click',()=>{if(!panel.hidden)openEditor(false)},true)
 function select(id){
   pending=pending===id?-1:id
   renderEdit()
 }
 function add(id,x,y,slot,size=36,angle=-10){
   const p={id,x,y,slot,size,angle,holo:stickerCatalog[id][1]}
   items.push(p);return p
 }
 function contains(p,hit){
   if(p.slot!==hit.slot)return false
   const x=hit.x-p.x,y=(hit.y-p.y)*ratio,a=p.angle*Math.PI/180
   const u=.5+100*(x*Math.cos(a)+y*Math.sin(a))/p.size
   const v=.5+100*(-x*Math.sin(a)+y*Math.cos(a))/p.size
   if(u<0||v<0||u>=1||v>=1)return false
   const sheet=atlas??=stickerAtlas()
   return sheet.getContext('2d').getImageData((p.id%4+u)*512,(Math.floor(p.id/4)+v)*512,1,1).data[3]>40
 }
 function pointer(action,hit){
   if(panel.hidden)return
   if(action==='up'){moving=null;save();return}
   if(action==='move'){
     if(!moving||!hit||hit.slot!==active.slot)return
     if(!moving.started){checkpoint();moving.started=true;undo.disabled=false}
     active.x=Math.max(.02,Math.min(.98,hit.x-moving.x))
     active.y=Math.max(.012,Math.min(.988,hit.y-moving.y))
     refresh();return
   }
   moving=null
   if(!hit){renderEdit('Place stickers on the front of the plastic, away from the frame.');return}
   if(pending>=0){
     if(items.length>=limit){pending=-1;renderEdit('16 stickers in this scene. Remove one to add another.');return}
     checkpoint()
     active=add(pending,hit.x,hit.y,hit.slot,sceneIndex===3?25:36,items.length%2?12:-12)
     pending=-1;update()
   }else{
     const found=items.findLast(p=>contains(p,hit))
     if(!found){renderEdit('Choose a design first, or drag a sticker already on the card.');return}
     active=found;renderEdit()
   }
   if(action!=='drop')moving={x:hit.x-active.x,y:hit.y-active.y}
 }
 function screenHit(x,y,action='drop'){
   const el=single?original:c,rect=el.getBoundingClientRect()
   const u=(x-rect.left)/rect.width,v=(y-rect.top)/rect.height
   if(single){
     if(viewerReady)post({type:'pack-decal-pick',action,x:u,y:v})
     else renderEdit('Wait for the card to load.')
   }else pointer(action,api.pick?.(u,v))
 }
 window.addEventListener('message',e=>{
   if(single&&e.source===original.contentWindow&&e.data?.type==='pack-decal-hit')pointer(e.data.action,e.data.hit)
 })
 for(const name of ['pointerdown','pointermove','pointerup','pointercancel','dblclick']){
   plane.addEventListener(name,e=>{
     if(panel.hidden)return
     e.stopImmediatePropagation()
     if(name==='dblclick')return
     if(name==='pointerdown')plane.setPointerCapture(e.pointerId)
     if(name==='pointermove'&&(!plane.hasPointerCapture(e.pointerId)||(!single&&!moving)))return
     const action=name==='pointerdown'?'down':name==='pointermove'?'move':'up'
     if(action==='up'&&!single){pointer('up');return}
     screenHit(e.clientX,e.clientY,action)
   },true)
 }
 stickerCatalog.forEach(([name,foil],id)=>{
   const b=document.createElement('button'),thumb=document.createElement('canvas')
   b.title=name+(foil?' · Holographic':' · Matte');b.setAttribute('aria-label',b.title)
   thumb.width=thumb.height=256;drawPrint(thumb.getContext('2d'),id,foil)
   b.append(thumb);tray.append(b)
   b.onpointerdown=e=>{
     b.setPointerCapture(e.pointerId)
     dragPrint={x:e.clientX,y:e.clientY}
   }
   b.onpointermove=e=>{
     if(!dragPrint||!b.hasPointerCapture(e.pointerId))return
     if(!dragPrint.ghost&&Math.hypot(e.clientX-dragPrint.x,e.clientY-dragPrint.y)>6){
       const ghost=dragPrint.ghost=thumb.cloneNode()
       ghost.getContext('2d').drawImage(thumb,0,0)
       ghost.id='stickerGhost';document.body.append(ghost)
       pending=id;renderEdit()
     }
     if(dragPrint.ghost)Object.assign(dragPrint.ghost.style,{left:e.clientX+'px',top:e.clientY+'px'})
   }
   b.onpointerup=e=>{
     if(!dragPrint)return
     if(dragPrint.ghost){dragPrint.ghost.remove();screenHit(e.clientX,e.clientY)}
     else select(id)
     dragPrint=null
   }
   b.onpointercancel=()=>{dragPrint?.ghost?.remove();dragPrint=null}
   b.onclick=e=>{if(!e.detail)select(id)}
 })
 layers.onchange=()=>{active=items[+layers.value];renderEdit()}
 for(const [slider,key] of [[scale,'size'],[turn,'angle']]){
   let adjusting=false
   slider.oninput=()=>{
     if(!active)return
     if(!adjusting){checkpoint();adjusting=true}
     active[key]=slider.valueAsNumber;slider.nextElementSibling.value=slider.value+(key==='size'?'%':'°')
     refresh()
   }
   slider.onchange=()=>{adjusting=false;save();renderEdit()}
 }
 holo.onclick=()=>{checkpoint();active.holo=!active.holo;update()}
 raise.onclick=()=>{checkpoint();items.splice(items.indexOf(active),1);items.push(active);update()}
 $('#stickerDelete').onclick=()=>{if(active){checkpoint();items.splice(items.indexOf(active),1);active=items.at(-1);update()}}
 undo.onclick=()=>{if(history.length){items=JSON.parse(history.pop());pending=-1;active=items.at(-1);update()}}
 clear.onclick=()=>{checkpoint();items=[];active=null;pending=-1;update()}
 set.onclick=()=>{
   checkpoint();items=[];pending=-1
   if(sceneIndex===3){
     add(1,.23,.89,0,36,11);add(2,.13,.15,1,24,-16);add(0,.24,.14,2,29,12)
   }else if(sceneIndex===7){
     add(4,.76,.36,0,29,12);add(0,.235,.66,0,26,-15);add(1,.685,.713,0,36,-9)
   }else{
     const slot=sceneIndex===0?sets[selected].tile(0,Math.floor(sets[selected].count*time+.092*Math.sin(time*Math.PI*6))):0
     const chrome=sceneIndex===6
     add(1,.704,chrome ? .355 : .267,slot,chrome?39:42,14);add(2,.206,.385,slot,31,-17)
     add(11,.765,.669,slot,35,15);add(3,.286,chrome ? .687 : .73,slot,36,-9)
     add(4,.514,chrome ? .757 : .803,slot,28,12)
   }
   active=items.at(-1);update()
 }
 document.addEventListener('keydown',e=>{
   if(panel.hidden)return
   if(e.key==='Escape'){if(pending>=0){pending=-1;renderEdit()}else openEditor(false)}
   if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();undo.click()}
   if(e.key==='Delete'&&pending<0)$('#stickerDelete').click()
 })
 const api={get open(){return !panel.hidden},uniforms,bindAtlas,changeScene,syncViewer}
 return api
})()
