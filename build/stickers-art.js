// Die cuts in a 256-unit square, rendered at high resolution for the print atlas.
const stickerCatalog=[
 ['Poké Ball',false],['Kanto League',true],['Thunderbolt',false],
 ['Mew',true],['Rare pull',true],['Fire Energy',false],
 ['Master Ball',true],['Surf',false],['Grass Energy',false],
 ['Pokédex',true],['Psychic Energy',true],['HP boost',false]
]
function drawPrint(g,id,proof=false){
 const black='#14111e',white='#fffdf4',red='#ff3928',gold='#ffdb21'
 const foil=g.createLinearGradient(0,220,210,15)
 ;['#9b91ec','#eaeaff','#97ebf8','#fff4ac','#ff9dcc','#b096fc','#bdefff'].forEach((c,i)=>foil.addColorStop(i/6,c))
 const silver=proof?foil:'#e7e8ff'
 const fill=(color,stroke,width=4)=>{
   g.fillStyle=color;g.fill()
   if(stroke){g.lineWidth=width;g.strokeStyle=stroke;g.stroke()}
 }
 const path=(s,...cols)=>{let p=new Path2D(s);g.fillStyle=cols[0];g.fill(p)
   if(cols[1]){g.lineWidth=cols[2]||4;g.strokeStyle=cols[1];g.stroke(p)}}
 const dot=(x,y,r,...cols)=>{g.beginPath();g.arc(x,y,r,0,2*Math.PI);fill(...cols)}
 const box=(x,y,w,h,r,...cols)=>{g.beginPath();g.roundRect(x,y,w,h,r);fill(...cols)}
 const type=(s,x,y,size,w,color=black,font='Arial Black, Arial',weight=900)=>{
   g.save();g.translate(x,y);g.textBaseline='middle';g.textAlign='center'
   g.font=weight+' '+size+'px '+font;g.scale(w/g.measureText(s).width,1)
   g.fillStyle=color;g.fillText(s,0,0);g.restore()
 }
 const star=(x,y,r,n,col,inner=.48)=>{
   g.beginPath()
   for(let i=0;i<n*2;i++){let a=Math.PI*i/n,d=i%2?r*inner:r;g.lineTo(x+d*Math.sin(a),y-d*Math.cos(a))}
   g.closePath();fill(col)
 }
 const flower=(n,col)=>{
   g.beginPath()
   for(let j=0;j<600;j++){
     const a=j*Math.PI/300,r=105+10*Math.cos(n*a)
     g.lineTo(128+r*Math.sin(a),128-r*Math.cos(a))
   }
   g.closePath();fill(col)
 }
 const ring=(text,r,size,col,start=0)=>{
   g.save();g.translate(128,128);g.rotate(start)
   for(const ch of text){type(ch,0,-r,size,size*.62,col,'Arial');g.rotate(2*Math.PI/text.length)}
   g.restore()
 }
 g.lineJoin='round';g.lineCap='round'
 if(id===0||id===6){
   dot(128,128,112,white);dot(128,128,104,black);dot(128,128,95,white)
   path('M33 123A95 95 0 0 1 223 123Z',id===0?red:'#6a30ce')
   if(id===6){
     path('M38 96Q42 66 82 45Q91 94 38 96M218 96Q214 66 174 45Q165 94 218 96','#ff52ad')
     type('M',128,66,47,50,white)
   }else path('M57 86Q62 61 99 50Q77 65 57 86',white)
   box(29,119,198,18,1,black);dot(128,128,42,black);dot(128,128,30,white)
   dot(128,128,21,white,black,4)
   path('M68 184Q144 247 210 158Q161 260 68 184','#ccd2e2')
 }
 if(id===1){
   box(10,52,236,152,16,silver)
   g.save();g.globalCompositeOperation='destination-out'
   for(let j=0;j<10;j++){dot(29+j*22,52,6,black);dot(29+j*22,204,6,black)}
   g.restore()
   box(22,68,212,120,7,'transparent',black,2)
   type('KANTO',127,110,85,190)
   type('L E A G U E',128,166,29,138,black,'Arial')
   star(42,165,12,4,black);star(214,165,12,4,black)
 }
 if(id===2){
   flower(12,gold)
   ring('ELECTRIC  ✦  10,000 VOLTS  ✦  ',83,18,black,.04)
   path('M136 56L78 138L121 134L107 199L180 111L137 116L165 56Z',black)
 }
 if(id===3){
   const body='M57 86L51 30Q51 17 65 25L106 53Q132 47 151 53L191 24Q202 17 203 30L199 85Q222 124 199 153Q184 176 151 180Q137 190 112 181Q72 176 55 154Q31 124 57 86Z'
   path(body,'#ffb9db',white,16);path(body,'#ffb9db',black,5)
   path('M54 136Q78 161 124 162Q184 164 201 131Q194 173 147 177Q131 187 113 178Q67 171 54 136','#e680bd')
   for(let i=0;i<2;i++){g.save();if(i){g.translate(256,0);g.scale(-1,1)}
     path('M78 115Q73 87 90 91Q102 93 103 133Q80 137 78 115',white,black,4)
     path('M82 109Q77 89 91 94Q99 98 100 126Q84 128 82 109','#146aff',black,2)
     dot(89,101,5,white);g.restore()}
   path('M119 146Q128 152 137 146Q129 157 119 146',black)
   box(56,182,144,51,24,white)
   type('MEW',113,207,36,81);type('151',178,207,22,32,black,'Arial')
   star(219,73,22,4,white,.29);star(34,161,16,4,white,.28)
 }
 if(id===4){
   star(128,128,119,20,silver,.84)
   dot(128,128,95,'transparent',black,3);dot(128,128,69,black)
   ring('ULTRA RARE  •  ULTRA RARE  •  ',82,17,black,.1)
   star(128,125,60,5,silver,.46)
 }
 if(id===5){
   const fire='M124 16Q182 47 177 105L207 72Q247 164 204 205C165 252 72 242 45 194Q17 144 71 92L79 128Q121 86 124 16Z'
   path(fire,'#ff4815',white,14);path(fire,'#ff4815',black,5)
   path('M136 92Q129 118 100 147L92 136Q60 171 93 200Q122 222 157 206Q197 183 175 140L157 156Q167 119 136 92',gold)
   type('006',128,180,42,71)
 }
 if(id===7){
   box(11,62,234,132,65,'#1455fc',white,8)
   path('M28 141Q70 147 87 107Q119 63 170 89Q119 88 132 132Q124 108 104 139Q69 170 28 141','#62e5f9')
   g.save();g.translate(128,129);g.transform(1,-.12,-.26,1,0,0);type('SURF',0,0,87,181,white);g.restore()
   type('HM 03    •    WATER',128,174,14,109,white,'Arial')
 }
 if(id===8){
   g.beginPath();g.ellipse(128,128,92,115,0,0,Math.PI*2);fill('#b1fc47',white,7)
   path('M88 165Q40 84 184 53Q211 184 99 172L80 195L73 190L144 99Q104 131 88 165Z','#074632')
   type('GRASS',135,205,29,93,'#074632')
 }
 if(id===9){
   path('M13 52H207L244 89V204H13Z',silver)
   dot(218,83,8,black)
   type('POKÉDEX',109,92,49,166)
   for(let x=26;x<232;){const w=(x*19%7)+1;box(x,122,w,43,0,black);x+=w+2+x%3}
   type('0001    –    0151    /    KANTO',128,184,17,205,black,'monospace')
 }
 if(id===10){
   flower(8,'#ce9afe')
   dot(128,128,84,'transparent',black,3)
   path('M49 128Q127 31 207 128Q128 226 49 128',black)
   dot(128,128,39,silver);dot(128,128,26,black);star(139,116,15,4,white,.3)
   star(128,64,12,4,black);star(128,192,12,4,black)
 }
 if(id===11){
   star(128,128,119,13,'#ff5438',.75)
   type('HP',128,96,48,83);type('+120',126,151,75,167,white)
 }
}
function stickerAtlas(){
 const canvas=document.createElement('canvas')
 canvas.width=2048;canvas.height=1536
 const g=canvas.getContext('2d')
 stickerCatalog.forEach((_,i)=>{
   g.save();g.translate(i%4*512,Math.floor(i/4)*512);g.scale(2,2);drawPrint(g,i);g.restore()
 })
 return canvas
}
