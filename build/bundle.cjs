const fs=require("fs")
const sources=Object.fromEntries(["card.vert","full.vert","card.frag","blur.frag","sky.frag"].map(n=>[n,fs.readFileSync("build/"+n,"utf8")]))
sources['card.frag']=sources['card.frag'].replace('// HAND_LIGHT',()=>fs.readFileSync('build/hand.glsl','utf8'))
sources['card.frag']=sources['card.frag'].replace('// CHROME_LIGHT',()=>fs.readFileSync('build/mercury.glsl','utf8'))
sources['shadow.frag']='flat in float material;void main(){if(material>2.5&&material<6.5)discard;}'
const optics=fs.readFileSync('build/optics.glsl','utf8')
const post={}
for(const pass of ['highlights','diffuse','finish']){
 const body=(pass==='finish'?optics+'\n':'')+fs.readFileSync('build/'+pass+'.glsl','utf8')
 const result=coord=>pass==='finish'?'applyPass('+coord+')':'vec4(applyPass('+coord+'),1.)'
 sources[pass+'.frag']='in vec2 uv;out vec4 color;\n'+body+'\nvoid main(){color='+result('uv')+';}'
 post[pass]='#define HOLDER_PASS\nvarying vec2 t;\n'+body+'\nvoid main(){gl_FragColor='+result('t')+';}'
}
const hook='Vt||ch(P),requestAnimationFrame(Dt)'
const orbit=fs.readFileSync('build/orbit.glsl','utf8')
const prism=orbit+'\n'+optics+'\n'+fs.readFileSync('build/prism.glsl','utf8')+'\n'+fs.readFileSync('build/studios.glsl','utf8')
sources['sky.frag']=sources['sky.frag'].replace('// PRISM_LIBRARY',()=>prism)
const base=fs.readFileSync('build/Charizard.html','utf8')
const foil=fs.readFileSync('build/foil.glsl','utf8')
const dispersion=fs.readFileSync('build/slab/dispersion.glsl','utf8')
const overhead=fs.readFileSync('build/slab/overhead.glsl','utf8')
const decals=fs.readFileSync('build/stickers.glsl','utf8')
sources['card.frag']=sources['card.frag'].replace('// STICKER_PRINT',()=>decals)
sources['card.frag']=sources['card.frag'].replace('// BOOSTER_FOIL',()=>fs.readFileSync('build/booster.glsl','utf8'))
sources['pick.frag']=`in vec2 pt;in float localDepth;in vec3 faceNormal;flat in float material;
in vec2 printUV;
uniform float cardSlot;
out vec4 color;
void main(){
 bool foil=material>10.5&&material<11.5;
 if(material>6.5&&!foil){color=vec4(0.);return;}
 if(!foil&&(material<5.5||!gl_FrontFacing||faceNormal.z<.9||localDepth<.18))discard;
 vec2 uv=foil?printUV:.5+pt*vec2(.5,-.5)/vec2(1.02,1.7085);
 vec2 f=floor(clamp(uv,0.,1.)*4095.);
 color=vec4(floor(f/16.),dot(mod(f,16.),vec2(16.,1.)),cardSlot+1.)/255.;
}`

sources['card.frag']=sources['card.frag'].replace('// RIM_DISPERSION',()=>dispersion)
sources['card.frag']=sources['card.frag'].replace('// PRINT_FOIL',()=>foil)
if(!base.includes(hook))throw Error("Missing viewer entry point")
// Preserve silhouette coverage in the original viewer's temporal accumulator.
// Constant-alpha blending leaves the fourth channel available for coverage.
const patches=[
 ['float caseLight(){return mouldLight(L,frame,56.71*V);}',overhead+'\nfloat caseLight(){return mouldLight(L,frame,56.71*V);}'],
 ['gl_FragColor=vec4(vec3(.956,.968,1.)*value,0.);',`if(overhead>.5){
        vec3 p=P-vec3(0.,8.34,0.);
        float rim=1.-abs(dot(n,v));
        float spec=pow(max(0.,dot(r,normalize(lampPosition-p))),18.);
        gl_FragColor=vec4(vec3((.013+.095*rim+.39*spec)*topBeam(p)+.001*rim),0.);
    }else gl_FragColor=vec4(vec3(.956,.968,1.)*value,0.);`],
 ['gl_FragColor=vec4(c,1.);\n}`;oh=', 'if(overhead>.5)c=topPrint(c,P-vec3(0.,8.34,0.),n);gl_FragColor=vec4(c,1.);\n}`;oh='],
 ['r.rotation.set(we.tilt,we.yaw,et?0:.002,"YZX")','L.overhead.value&&!et?r.rotation.set(we.tilt,we.yaw,-.505,"ZYX"):r.rotation.set(we.tilt,we.yaw,et?0:.002,"YZX")'],
 ['uniform bool foil;',foil+'\nuniform bool foil;'],
 ['foil:r==="04",grade:', 'sparkleLevel:r==="04"?.65:0,foil:r==="04",grade:'],
 ['    gl_FragColor=vec4(col,1.);\n}`,ag=Ps+',`    if(sparkleLevel>0.){
        vec3 halfDir=normalize(normalize(key-P)+eye())*frame;
        col=printSparkles(t,halfDir.xy,light,dye,col);
    }
    if(overhead>.5)col=topPrint(pow(dye,vec3(1.12))+.24*col,q,n);
    gl_FragColor=vec4(col,1.);
}`+'`' +',ag=Ps+'],
 ['yaw:-.475,tilt:-.095,zoom:1','yaw:-.69,tilt:-.315,zoom:1.09'],
 [hook,fs.readFileSync('build/slab/adapter.js','utf8').replace('__POST_SHADERS__',()=>JSON.stringify(post))+'\n'+hook],
 ['canvas:i,alpha:!1,preserveDrawingBuffer:!!Vt','canvas:i,alpha:!0,premultipliedAlpha:!1,preserveDrawingBuffer:!!Vt'],
 ['<button id="save"','<button id="uhd" aria-pressed="false" title="Export a 4K PNG · 3840 px on the long edge">4K</button><button id="saveAlpha" title="Save a transparent PNG" aria-label="Save a transparent PNG">Transparent PNG</button><button id="save"'],
 ['async function h(f){if(!(l||r.open)){l=n.disabled=s.disabled=!0','const alphaButton=document.getElementById("saveAlpha");alphaButton.onclick=()=>h(false,true);async function h(f,transparent=false){if(!(l||r.open)){l=n.disabled=s.disabled=alphaButton.disabled=!0'],
 ['let u=i();if(f)try','let high=document.getElementById("uhd").getAttribute("aria-pressed")==="true",u=i(transparent,high);if(f)try'],
 ['l=n.disabled=s.disabled=!1,c()','l=n.disabled=s.disabled=alphaButton.disabled=!1,c()'],
 ['async function P(){ae=!0','async function P(transparent=false,high=false){ae=!0'],
 ['Pe=_e?2560:3200','Pe=high?3840:_e?2560:3200'],
 ['ye(ne,Ye,_e?1536:2048,0),Tt();','ye(ne,Ye,_e?1536:2048,0),Tt();if(i.width!==ne||i.height!==Ye||e.getContext().drawingBufferWidth!==ne||e.getContext().drawingBufferHeight!==Ye)throw Error("PNG size unavailable");'],
 ['ve(Se);return new Promise((y,x)=>i.toBlob','ve(Se);if(transparent)presentFrame(true);return new Promise((y,x)=>i.toBlob'],
 ['let g=document.createElement("a");g.href=URL.createObjectURL(await u),g.download="Charizard.png",g.click(),setTimeout(()=>URL.revokeObjectURL(g.href),3e4)', 'parent.postMessage({type:"pack-png",blob:await u,high,transparent,name:document.title},"*")'],
 ['</head>', '<style>#uhd{border:1px solid #ffffff52;font:bold 12px Arial;border-radius:16px;height:30px;margin:0 4px}#uhd[aria-pressed=true]{background:#f3f3f5;color:#101013}@media(max-width:520px){nav button{padding:0 6px}#copy{font-size:0;gap:0}#copy svg{display:block}}@media(max-width:360px){nav div{max-width:94vw;flex-wrap:wrap;justify-content:center}}</style></head>'],
 ['vec4(texture2D(frame,t).rgb,weight)','texture2D(frame,t)'],
 ['blendSrc:_s,blendDst:Vi','blendSrc:ic,blendDst:sc'],
 ['K.value=1/(ce+1)','z.children[0].material.blendAlpha=1/(ce+1)'],
 ['e.render(B,V),e.setRenderTarget(null),e.render(N,V)','e.render(B,V),positionSparks(),presentFrame()'],
 ['e.setRenderTarget(null),e.render(N,V),Vt&&','presentFrame(),Vt&&'],
 ['uniform sampler2D beauty, mirror;', 'uniform sampler2D beauty, mirror, horizon; uniform float skyOn, studioMode, overhead, cutout;\n'+prism+'\n'+fs.readFileSync('build/slab/bloom.glsl','utf8')],
 ['vec3 c=base+reflection+glow*.0016;', 'vec3 c=base+(1.-cutout)*(1.-overhead)*(1.-skyOn)*(1.+step(.5,studioMode)*.52)*reflection+glow*.0016;'],
 ['#include <colorspace_fragment>\n}`,ev=',`// The output is now an intermediate display-space texture.
    gl_FragColor.rgb=mix(1.055*pow(c,vec3(1./2.4))-.055,12.92*c,lessThanEqual(c,vec3(.0031308)));
    if(cutout<.5 && studioMode>.5){
        float cover=clamp(texture2D(beauty,t).a,0.,1.);
        vec3 env=studioBackdrop(t,pixel.y/pixel.x);
        gl_FragColor.rgb+=env*(1.-cover)*(1.-gl_FragColor.rgb);
    }else if(cutout<.5 && skyOn>.5){
        float ar=pixel.y/pixel.x;
        vec2 span=min(vec2(ar,1./ar),vec2(1.));
        vec2 coord=t*span+vec2(.57,.10)*(1.-span);
        float cover=clamp(texture2D(beauty,t).a,0.,1.);
        gl_FragColor.rgb+=orbitLight(texture2D(horizon,coord).rgb)*(1.-cover);
    }
    vec2 scale=vec2(pixel.y/pixel.x,1.)*size/20.3;
    vec3 halation=vec3(1.,.81,.4)*sparkBloom(upperSpark,scale)
                 +vec3(.72,.87,1.)*sparkBloom(lowerSpark,scale);
    gl_FragColor.rgb+=(1.-overhead)*halation*(1.-gl_FragColor.rgb);
}`+'`,ev='],
 ['</style></head>', '#saveAlpha{font-size:12px;white-space:nowrap;background:#ffffff14}@media(max-width:1860px) and (min-width:581px){nav{top:122px}}@media(max-width:390px){nav button{padding:0 5px}#copy{font-size:0;gap:0}#copy svg{display:block}} </style></head>']
]
let viewer=base.replace(/\r\n/g,'\n')
for(const [needle,replacement] of patches){
  if(viewer.split(needle).length!==2)throw Error('Invalid viewer hook: '+needle)
  viewer=viewer.replace(needle,()=>replacement)
}
const marks=fs.readFileSync('build/slab/wear.glsl','utf8')
const plastic=fs.readFileSync('build/slab/plastic.glsl','utf8')
 .replace('// STICKER_PRINT',()=>decals)
 .replace('// TOP_LIGHT',()=>overhead)
 .replace('// RIM_DISPERSION',()=>dispersion)
 .replace('// SHARED_WEAR',()=>sources['card.frag'].slice(sources['card.frag'].indexOf('float bell('),sources['card.frag'].indexOf('vec3 studio(')))
 .replace('// GROOVES',()=>marks.slice(marks.indexOf('float marks='),marks.indexOf('float rough=')))
const model=require('./slab/plastic.cjs')(viewer,plastic)
const bridge=`<script>addEventListener('keydown',e=>{
 if(!e.altKey&&!e.ctrlKey&&!e.metaKey&&/^[1-8]$/.test(e.key))parent.postMessage({type:'scene-key',index:Number(e.key)-1},'*')
})</script>`
viewer=model.viewer.replace('<head>',`<head><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; connect-src data: blob:">`+bridge)
// Only publish the runtime files. Keep the offline build self-contained.
const web=process.argv.includes('--web')
const site='web/pack-fan-studio'
if(web)fs.mkdirSync(site,{recursive:true})
function asset(name,data){
 if(!web)return data.toString('base64')
 fs.writeFileSync(site+'/'+name,data)
 return './'+name
}
const embedded=path=>asset(path.replaceAll('/','-'),fs.readFileSync(path))
const page=fs.readFileSync("build/layout.html","utf8")
  .replace("__STICKER_CSS__",()=>fs.readFileSync("build/stickers.css","utf8"))
  .replace("__STICKER_UI__",()=>fs.readFileSync("build/stickers.html","utf8"))
  .replace("__STICKERS__",()=>['stickers-art.js','stickers.js'].map(n=>fs.readFileSync('build/'+n,'utf8')).join('\n'))
  .replace("__SOURCES__",()=>JSON.stringify(sources))
  .replace("__PACK__",()=>embedded("build/original-series/atlas.png"))
  .replace("__ATLAS__",()=>embedded("build/atlas.png"))
  .replace("__LABELS__",()=>embedded("build/slab/labels.png"))
  .replace("__HOLDER__",()=>JSON.stringify(model.fan))
  .replace("__HORIZON__",()=>embedded("build/slab/horizon.png"))
  .replace("__HAND__",()=>fs.readFileSync("build/hand.js","utf8"))
  .replace("__MERCURY__",()=>fs.readFileSync("build/mercury.js","utf8"))
  .replace("__BOOSTER__",()=>fs.readFileSync("build/booster.js","utf8"))
  .replace("__BOOSTER_PRINT__",()=>embedded("build/booster-print.png"))
  .replace("__ROUGHNESS__",()=>embedded("Case-Roughness.png"))
  .replace("__REFERENCE__",()=>embedded("build/slab/rough-reference.png"))
  .replace("__NAMES__",()=>fs.readFileSync("build/slab/names.json","utf8"))
  .replace("__CHARIZARD__",()=>asset('slab.html',Buffer.from(viewer)))
fs.writeFileSync(web?site+'/index.html':"Pack-Fan.html",page)
