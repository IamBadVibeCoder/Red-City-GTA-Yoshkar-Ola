// Original diffuse textures for the short street-facing walls of garages,
// depots and production halls. Offline only, using the browser's 2D canvas.
import {random} from '../src/render/mesh.js'

const cells=5,size=240
const c=document.createElement('canvas').getContext('2d',{willReadFrequently:true})
let rnd
function box(color,x,y,w,h){
  c.fillStyle=color
  c.fillRect(x,y,w,h)
}
function grad(x,y,X,Y,...colors){
  const g=c.createLinearGradient(x,y,X,Y)
  colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v))
  return g
}
function line(color,width,...coords){
  c.strokeStyle=color
  c.lineWidth=width
  c.beginPath()
  c.moveTo(coords[0],coords[1])
  for(let i=2;i<coords.length;i+=2)c.lineTo(coords[i],coords[i+1])
  c.stroke()
}
function oval(color,x,y,w,h){
  c.fillStyle=color
  c.beginPath()
  c.ellipse(x,y,w,h,0,0,2*Math.PI)
  c.fill()
}
function flecks(n,x,y,w,h,scale=1){
  for(let i=0;i<n;i++){
    const u=x+w*rnd(),v=y+h*rnd(),t=scale*(rnd()**3*3+.4)
    oval(rnd()<.53?'#24181451':'#e5e3d348',u,v,t*.94,t*rnd()*.8)
  }
}
function rust(x,y,len=1){
  const n=1+Math.floor(rnd()*4)
  for(let j=0;j<n;j++){
    const start=x+rnd()*3
    const l=7+rnd()*len*54
    box(grad(0,y,0,y+l,'#67381ab5','#98502567','#a8522200'),start,y,.43+2.7*rnd(),l)
    oval('#572f1d88',start,y,rnd()*2.2,rnd()*1.7)
  }
}
function brick(red,garage){
  const nx=garage?13:19,ny=garage?34:49
  const w=256/nx,h=256/ny
  box(red?'#94705d':'#7d776d',0,0,256,256)
  for(let j=0;j<ny;j++){
    const z=j*h
    for(let i=-1;i<nx;i++){
      const x=w*(i+(j%2)*.5),k=165+51*rnd()
      const a=red?k*.97:k,b=red?k*.565:k*.979,d=red?k*.393:k*.91
      const u=x+rnd()*.32
      box('rgb('+a+','+b+','+d+')',u,z+.16,w-.64,h-.62)
      box('#ffffdf49',u,z+.23,w-.66,.49)
      if(rnd()<.14)box('#2b282027',u,z+1,w*rnd(),1.7)
    }
  }
  for(let i=0;i<55;i++){
    const x=rnd()*256,y=rnd()*256
    box(grad(x,y,x+14,y+35,'#fdf8d92e','#50433400'),x,y,4+rnd()*24,19+rnd()*36)
  }
}
function base(type){
  if(type<2)brick(type===1,false)
  else if(type===2){
    box('#c1bdb5',0,0,256,256)
    for(let i=0;i<5;i++){
      const y=i*51.2
      box(grad(1,y,1,y+51,'#736d62','#c5c1b7','#c5c2b9','#d3cfc5','#c6c1b9','#bcb7ac'),0,y,256,51.2)
      box('#665e53',0,y,256,1)
      for(let j=0;j<13;j++)oval('#59473a35',rnd()*256,y+rnd()*51,rnd()*5,rnd()*1.7)
      if(i%2)line('#62554788',.7,30,y,26,y+17,30,y+22,22,y+35)
    }
    for(const x of [3,248]){
      box('#777167',x,0,1.4,256)
      box('#d7d0bc',x+2,0,2,256)
    }
  }else{
    for(let i=0;i<32;i++){
      const x=8*i
      box(grad(x,0,x+8,0,'#677680','#a2b2bc','#d3d9d3','#dde4e3','#ccd5d6','#727c80'),x,0,8,256)
      for(const y of [16,104,199]){
        oval('#484647',x+3.5,y,.86,.88)
        if(rnd()<.062)rust(x+3,y,.8)
      }
    }
    for(const y of [29,212]){
      box('#53697c',0,y,256,7)
      box('#38434b',0,y+7,256,1.22)
    }
  }
  box(grad(0,227,0,255,'#5e544c','#918376','#514b42'),0,227,256,29)
  box('#dbd4bf80',0,228,256,1.1)
  flecks(198,0,229,256,25)
  for(let i=0;i<5;i++)rust(rnd()*256,rnd()*5,.83)
}
function wallLamp(x,y){
  box('#211f1d62',x-11,y,24,8)
  box('#323736',x-10,y-4,20,7)
  box('#dcc79d',x-8.5,y-2,17,4)
  box('#f0d7b6',x-8,y-2,14.4,1.5)
  for(let j=-1;j<2;j++)box('#4c5352',x+j*5,y-3,1,6)
}
function slats(x,y,w,h,n){
  box('#433f3a',x-1.6,y-1.7,w+3.2,h+3.4)
  box('#373838',x,y,w,h)
  for(let i=0;i<n;i++){
    const v=y+h*i/n
    box('#a29e94',x,v,w,h/n*.524)
    box('#d8d1c4',x,v,w,.59)
  }
}
const colors=['#864e3d','#757c73','#436079','#465d48','#494e51','#898b86','#9e714c','#407777']
function garage(id){
  brick(id===3||id===6,true)
  const top=30+(id%4)*4,color=colors[id]
  // Painted brick surround, weathered concrete lintel and bitumen roll.
  box('#44312848',8,top-12,239,254-top)
  box('#938a7b',6,top-11,244,10)
  box('#cdc3ad',7,top-10,242,1.4)
  box('#2f2c29',12,top-1,232,256-top)
  box(color,17,top+3,222,247-top)
  for(let i=0;i<2;i++){
    const x=17+i*111
    box(grad(x,0,x+111,0,'#211d1a42','#f3e5b90f','#18161727','#f4e3da0f','#100e0b62'),x,top+3,111,247-top)
    for(let j=0;j<7;j++){
      const y=top+8+rnd()*163
      box('#15191d13',x+rnd()*42,y,65*rnd(),.64+rnd())
    }
    if(id===1||id===5){
      for(let k=0;k<12;k++) {
        const u=x+9.2*k
        box('#11141d37',u,top+3,1.4,246-top)
        box('#f4ebde27',u+1.4,top+3,1,246-top)
      }
    }else{
      const cover=grad(x,top,x,119,'#06040440','#ffffff10','#23170800')
      box(cover,x,top+3,111,120-top)
      line('#1b161663',.92,x+4,top+98,x+55,top+97,x+110,top+98)
      if(id===0||id===4){
        line('#120e0e57',2.4,x+7,top+12,x+6,234,x+103,234,x+103,top+13,x+7,top+12)
        line('#efdbc43b',.9,x+9,top+14,x+8,232,x+102,232)
      }
    }
    for(const y of [top+26,222]){
      const u=i?237:16
      box('#201c19',u-4,y-8,8,16)
      box('#938878',u-2.6,y-7,1.8,14)
      rust(u-2,y+7,1)
    }
  }
  if(id%3!==2){
    const x=id%2?34:141,w=74,y=top+28
    box('#1c1917',x-1.5,y-2,w+3,236-y)
    box(color,x+1,y+1,w-2,231-y)
    box('#fff9ec29',x+2,y+1,w-3,1.5)
    box('#342d28',x+1,y+74,9,16)
    box('#b79973',x+2,y+77,7,3)
    for(const h of [y+18,207])box('#3d312c',x+w-2,h,4,10)
    rust(x+3,y+82,.57)
  }
  line('#111211',2.4,128,top+2,128,249)
  line('#d8b88b55',1,130,top+3,130,249)
  box('#25221e',119,144,19,14)
  box('#5a4d3e',120,141,16,13)
  box('#c1b999',126,145,3.8,4.2)
  rust(123,153,1)
  box(grad(0,top,0,top+16,'#080807a3','#25140400'),13,top,230,18)
  for(let j=0;j<36;j++){
    const x=18+rnd()*220,y=242+rnd()*5
    rust(x,y-rnd()*8,.6)
    if(rnd()<.47)rust(x,top+4,rnd())
  }
  flecks(283,17,top+3,222,245-top,.83)
  flecks(312,17,218,222,28,1.31)
  if(id%2)slats(186,11,26,12,4)
  else wallLamp(117,16)
  if(id===2||id===7){
    box('#d8ccaa',44,76,45,19)
    box('#b75530',46,79,41,3)
    for(let i=0;i<3;i++)box('#554f44',48,85+i*2.7,35-i*3,.86)
  }
}
function windowBay(kind,high){
  const n=kind===2?3:kind===3?4:5,m=high?5:3
  const x=kind%2?34:27,y=high?52:85,w=256-2*x,h=high?131:68
  const paint=['#d7cdb5','#ede5cd','#837c6e','#d1d6d2'][kind]
  box('#6253437d',x-11,y-4,w+20,h+15)
  box('#262b2c',x-6,y-6,w+12,h+12)
  box(paint,x-3,y-2,w+6,h+5)
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){
    const u=x+i*w/n,v=y+j*h/m
    box('#493f3a',u,v,w/n-1.6,h/m-1.4)
    const glass=grad(0,y,0,y+h,'#394753','#7e8d95','#566777','#344351','#202a32')
    box(glass,u+1,v+1,w/n-3.2,h/m-3.2)
    if(rnd()<.11)box('#2b272f61',u+1,v+1,w/n-3.2,h/m-3.2)
    if(rnd()<.12)box('#f3dfb845',u+1,v+1,w/n-3.2,h/m-3.2)
    if(j===m-2&&rnd()<.6)box('#F1dfb99b',u+5,v+3,w/n-9,1.66)
    if(j===m-1&&rnd()<.2)box('#90857689',u+1,v+1,w/n-3.2,h/m-3.2)
    if(rnd()<.11)rust(u-1,v+h/m,.6)
  }
  box(grad(0,y,0,y+19,'#00091480','#10142000'),x-4,y,w+8,19)
  box('#534a42',x-8,y+h+4,w+16,4.7)
  box('#bbb59f',x-9,y+h+3,w+18,2.1)
  for(const u of [x+3,x+w-14])rust(u,y+h+8,.68)
  if(!high){
    slats(81,31,96,23,7)
    if(kind===1||kind===0){
      line('#342d2998',1.8,0,193,23,194,41,194,94,195,169,194,256,193)
      slats(142,202,52,15,4)
    }
  }
}
function loadingBay(kind){
  const coat=['#586168','#795447','#695f53','#546e86'][kind]
  const top=81,w=159
  box('#322f2c',41,top-5,w+14,254-top)
  box(coat,48,top,w,250-top)
  box(grad(48,0,207,0,'#2c221f33','#fdf7e31f','#241c180b','#110e0d38'),48,top,w,250-top)
  if(kind>=2){
    for(let i=0;i<15;i++){
      const y=top+i*11
      box('#29252258',48,y,w,1.5)
      box('#fff7e142',48,y+2,w,1.1)
    }
    for(let i=0;i<4;i++){
      box('#2f3131',59+i*35,149,29,18)
      box('#7a8c94',60+i*35,151,27,13)
    }
  }else{
    for(const x of [51,129]){
      box('#2a25229d',x-2,top,3,250-top)
      box('#d7ba8645',x+2,top,1,250-top)
      for(let j=0;j<2;j++){
        line('#33271e64',1.9,x+5,top+7+j*81,x+71,top+7+j*81,x+71,top+77+j*81)
      }
    }
    for(const x of [46,207])for(const y of [101,224])box('#262221',x-3,y,6,11)
    box('#2a2723',122,183,16,11)
    box('#a4927c',124,184,9,4)
  }
  for(const x of [36,209]){
    box('#d4a84e',x,190,10,57)
    for(let j=0;j<5;j++)line('#2a221f',4.6,x,198+j*10,x+10,193+j*10)
  }
  wallLamp(128,55)
  box('#3a3531',32,71,193,6)
  box('#b2a28a',34,71,189,1.7)
  box(grad(1,76,1,105,'#11100ead','#120e0c00'),30,76,200,30)
  rust(34,76,.8);rust(217,76,.5)
  for(let i=0;i<9;i++)rust(58+rnd()*139,top+5,rnd())
  slats(170,28,44,21,5)
  flecks(250,44,193,160,50,.72)
}
function texture(id){
  rnd=random(240615+id*197)
  if(id<8)garage(id)
  else{
    const kind=id%4
    base(kind)
    if(id>=12&&id<16||id>=20&&id<24)windowBay(kind,id<16)
    if(id>=16&&id<20)loadingBay(kind)
    if(id===24)slats(21,27,214,199,22)
  }
  box(grad(0,0,0,20,'#25160e86','#48382c00'),0,0,256,20)
  box(grad(0,205,0,256,'#25160e00','#3d271f22','#221b176a'),0,205,256,51)
  for(let i=0;i<120;i++){
    const x=rnd()*256,y=256-rnd()**3*37
    box('#6c49342e',x,y,rnd()*5+1,256-y)
  }
  flecks(240,0,0,256,256,.91)
}
export function draw(){
  c.canvas.width=c.canvas.height=size*cells
  for(let i=0;i<cells*cells;i++){
    c.save()
    c.translate(i%cells*size,Math.floor(i/cells)*size)
    c.beginPath();c.rect(0,0,size,size);c.clip();c.scale(size/256,size/256)
    texture(i)
    c.restore()
  }
  const pixels=c.getImageData(0,0,c.canvas.width,c.canvas.height)
  rnd=random(11898)
  for(let i=0;i<pixels.data.length;i+=4){
    const tint=(rnd()+rnd()-.993)*21
    for(let j=0;j<3;j++)pixels.data[i+j]+=tint
  }
  c.putImageData(pixels,0,0)
  return c.canvas.toDataURL('image/webp',.837)
}
