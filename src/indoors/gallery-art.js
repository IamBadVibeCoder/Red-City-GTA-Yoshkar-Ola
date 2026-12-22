// Original small-format work for the walls. The continuous cityscape is
// painted once when the gallery opens and cut into three cells of the atlas.
// Each visit gets the same composition without downloading image assets.
const pi=Math.PI,tau=2*pi
function ink(c,key){
  let seed=594355+key*47543
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  function rect(color,x,y,w,h){c.fillStyle=color;c.fillRect(x,y,w,h)}
  function oval(color,x,y,w,h,ang=0){
    c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,ang,0,tau);c.fill()
  }
  function poly(color,...p){
    c.fillStyle=color;c.beginPath()
    for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1])
    c.fill()
  }
  function thread(color,x0,y0,x1,y1,w=1){
    c.strokeStyle=color;c.lineWidth=w
    c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);c.stroke()
  }
  function strokes(n,w,h){
    for(let i=0;i<n;i++)rect(rand()>.51?'#eada9763':'#34213547',rand()*w,rand()*h,rand()*6+.7,.41+rand())
  }
  function blend(x,y,x1,y1,colors){
    const g=c.createLinearGradient(x,y,x1,y1)
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v))
    return g
  }
  return {rand,rect,oval,poly,thread,strokes,blend}
}
function city(){
  const canvas=document.createElement('canvas')
  canvas.width=900;canvas.height=321
  const c=canvas.getContext('2d',{alpha:false})
  const {rand,rect,oval,poly,thread,strokes,blend}=ink(c,71)
  rect(blend(4,0,882,108,['#e18e56','#f3c580','#75acbe','#8b739b','#263258']),0,0,900,321)
  rect(blend(0,0,0,214,['#e9b87900','#ffe9b1d9']),0,0,900,212)
  for(let i=0;i<50;i++){
    const x=rand()*908,y=rand()*107,b=rand()*104
    poly(i%2?'#fffbd146':'#cc6f6248',x-b,y+5,x,y-2,x+b,y+1,x+13,y+4)
  }
  oval('#fff1aa',161,85,34,34)
  oval('#fff8d8',751,47,19,19)
  for(let i=0;i<70;i++)rect('#fcdfac',624+rand()*276,rand()*99,1.3,1.8)
  for(let i=0;i<16;i++){
    const x=226+112*rand(),y=65+Math.sin(x*.027)*21+rand()*18,w=4+rand()*5
    poly('#544149',x-w,y-3,x,y+.5,x+w,y-2,x,y+2)
  }
  for(let i=0;i<94;i++){
    const h=12+rand()*54
    rect('#84647573',i*10-5,190-h,15,h+4)
  }
  for(let i=0;i<30;i++){
    const x=i*33+12,h=81+rand()*47
    const base=198,roof=base-h*.6
    const near=x>266&&x<751
    const light=x>581?'#f7d180':'#634453'
    const edge=x>581?'#484267':'#915158'
    rect(near?['#a34e43','#d39058','#954044','#c47551'][i%4]:edge,x,roof,32,base-roof)
    rect(edge,x+21,roof,9,base-roof)
    poly('#3b485f',x,roof,x+13,roof-23,x+20,roof-20,x+33,roof)
    poly('#202945',x+21,roof,x+16,roof-20,x+22,roof-21,x+33,roof)
    rect('#e6ad72',x-1,roof,34,2)
    for(let j=0;j<3;j++)for(let r=0;r<3;r++){
      const u=x+3+10*j,y=roof+6+r*13
      rect(rand()<.21?'#fee48d':light,u,y,4,8)
      rect('#e9c18c',u-1,y+8,6,1)
    }
  }
  // An invented turret on the far bank. Its hands point to twelve.
  for(const [x,y,w] of [[378,84,38],[543,76,45],[595,91,31],[677,111,33]]){
    const mid=x+w/2
    rect('#a44342',x,y,w,195-y)
    rect('#733e4a',x+w*.64,y,w*.36,195-y)
    poly('#334057',x-3,y,mid,y-45,x+w+3,y)
    poly('#192842',mid,y-45,mid+4,y,x+w+3,y)
    rect('#ebbd83',x-2,y,w+4,5)
    rect('#552e36',mid-1,y-59,2,16)
    oval('#f5bf69',mid,y-55,2.4,2.4)
    for(let a=0;a<3;a++){
      rect('#df9255',x+4+8*a,y+40,5,39)
      rect('#ffe0a2',x+4+8*a,y+41,4,10)
    }
    oval('#402a3e',mid,y+21,14,14)
    oval('#ffe8a6',mid,y+21,12,12)
    rect('#64362c',mid-1,y+10,2,13)
  }
  rect('#3a454b',0,194,900,16)
  const river=blend(0,203,40,321,['#364756','#539193','#236579','#14223b'])
  rect(river,0,207,900,114)
  c.globalAlpha=.52
  for(let i=0;i<89;i++){
    const x=rand()*901
    rect(x>500?'#ce695f':'#e5bf74',x,208,3+rand()*7,rand()*73)
  }
  c.globalAlpha=1
  // Floating evening sky reflected between the bridge piers.
  for(let i=0;i<520;i++){
    const x=rand()*910,y=205+rand()*115
    const gleam=Math.abs(154-x)<27+rand()*77||Math.abs(749-x)<12+rand()*22
    rect(gleam?'#fff2a197':i%3?'#1a283f8a':'#d7c18880',x,y,1+rand()*19,1+rand()*1.7)
  }
  // Bridge with four stone arches. Negative space reveals the water.
  for(let i=0;i<4;i++){
    const x=284+i*84
    c.beginPath();c.fillStyle='#48404d'
    c.moveTo(x,176);c.lineTo(x,242);c.lineTo(x+7,242)
    c.bezierCurveTo(x+9,186,x+72,184,x+77,242)
    c.lineTo(x+84,242);c.lineTo(x+84,176);c.fill()
    c.strokeStyle='#bd7448';c.lineWidth=4
    c.beginPath();c.moveTo(x+4,238);c.bezierCurveTo(x+6,180,x+75,181,x+80,238);c.stroke()
    rect('#d3914c',x-9,218,14,22)
  }
  rect('#a7663f',281,175,339,5);rect('#2d2b37',280,174,340,2)
  for(let i=0;i<13;i++){
    const x=291+i*27
    rect('#1a2830',x,146,2,28);oval('#ffe5a0',x+1,145,3,5)
  }
  poly('#493846',0,183,120,204,290,178,292,238,140,278,0,256)
  poly('#d0954d',0,202,196,183,293,174,289,199,0,247)
  poly('#202337',900,197,612,177,612,240,891,286,900,321)
  poly('#625062',900,231,613,176,614,198,906,269)
  for(let i=0;i<17;i++){
    const light=i<11
    const x=light?rand()*145:830+rand()*81,h=79+rand()*113
    const y=243-h,top=x+(rand()-.5)*53
    thread(light?'#855345':'#261f34',x,245,top,y,7)
    thread(light?'#f1deb2':'#90818c',x-2,245,top-3,y,4.2)
    for(let j=0;j<16;j++)rect('#211d32',x+(top-x)*(j/16)-3,245-h*(j/16),3,2)
    for(let j=0;j<64;j++){
      const a=rand()*tau,r=rand()*47
      const color=light?['#f5c537','#cb702c','#973338','#e69d27']:['#9b3141','#392945','#423762','#be6040']
      oval(color[j%4],top+r*Math.cos(a)*.67,y+r*Math.sin(a),1.2+rand()*5,2+rand()*6,a)
    }
  }
  function taxi(x,y,s){
    c.save();c.translate(x,y);c.scale(s,s)
    oval('#151225b0',1,3,35,3.8)
    poly('#731a32',-29,-10,-15,-13,-9,-22,8,-22,18,-13,30,-9,30,0,-29,0)
    rect('#cb4731',-27,-9,56,4)
    rect('#729499',-10,-20,9,7)
    poly('#b2afb1',1,-20,8,-20,15,-13,1,-13)
    for(const i of [-17,18]){oval('#171928',i,0,6,6);oval('#cb9d61',i,0,3,3)}
    rect('#ffd744',-7,-28,13,6);rect('#272131',-6,-27,4,3);rect('#272131',1,-27,4,3)
    rect('#fff6a2',24,-9,6,5)
    c.restore()
  }
  taxi(193,207,.82);taxi(465,171,.71);taxi(769,219,.93)
  for(const x of [712,818]){
    rect('#1b1b2e',x-3,131,5,119)
    rect('#141a2b',x-10,248,20,6)
    oval('#ffe68f',x,123,8,14)
    rect('#2b2332',x-8,108,16,5)
  }
  for(let i=0;i<30;i++){
    const x=613+i*10
    rect('#161e32',x,198+(x-613)*.17,2,19)
  }
  thread('#131b2f',613,198,899,247,2)
  for(let i=0;i<195;i++)oval('#ec922c9c',rand()*221,201+rand()*125,1+rand()*2,1.5,rand()*pi)
  strokes(2400,900,321)
  return canvas
}
export function triptych(){
  let panorama
  return i=>(c,W,H)=>{
    panorama??=city()
    c.drawImage(panorama,i*300,0,300,321,0,0,W,H)
  }
}
const palettes=[
  ['#172241','#354974','#c5413f','#fcaf4d','#ffe693'],
  ['#182c31','#245d5a','#819d58','#dbca67','#f6e8b6'],
  ['#462e49','#783249','#aa4143','#dd895e','#f7da99'],
  ['#28364c','#375478','#65949a','#b0d1d0','#faeee2'],
]
export function study(index){
  return (c,W,H)=>{
    const {rand,rect,oval,poly,thread,strokes,blend}=ink(c,index+3)
    const [deep,mid,bright,warm,cream]=palettes[index%4]
    const theme=index%5
    c.save()
    c.scale(W/156,H/192)
    rect(blend(0,0,150,192,[mid,cream,warm]),0,0,156,192)
    if(theme===0){
      // A river bend through a birch grove.
      oval(cream,102,57,21,21)
      poly(bright,0,77,52,84,132,71,156,78,156,145,0,147)
      poly(mid,0,96,156,80,156,192,0,181)
      for(let i=0;i<91;i++)rect(i%2?bright:warm,rand()*156,88+rand()*112,rand()*14,1.26)
      poly(deep,0,120,107,99,77,119,38,127,99,137,156,113,156,192,0,192)
      for(let j=0;j<8;j++){
        const x=rand()*53,y=rand()*88
        thread(deep,x,122,x+12,y,7);thread(cream,x-1,122,x+11,y,3)
        for(let i=0;i<30;i++)oval(i%5?bright:warm,x+12+rand()*37-17,y+rand()*67-28,3.6,6.1,rand()*pi)
      }
    }else if(theme===1){
      // Winter rowan branches against a patterned jar.
      rect(mid,0,131,156,61)
      for(let i=0;i<17;i++){
        const x=13+rand()*121,y=rand()*65+13
        thread(deep,77,116,x,y,1.4)
        for(let j=0;j<7;j++){
          oval(j%3?bright:'#ce3d3e',x+rand()*20-10,y+rand()*18-8,4,4)
          oval(deep,x+(j-2)*4,y+11,7,2.5,j*.52)
        }
      }
      oval(deep,87,155,67,13)
      oval(cream,78,129,39,42)
      poly(warm,56,91,99,93,105,135,49,135)
      for(const y of [111,142])rect(bright,43,y,69,6.2)
      for(let i=0;i<5;i++)poly(mid,44+14*i,128,50+14*i,118,56+14*i,128,51+14*i,137)
    }else if(theme===2){
      // Two rowing boats. Oars run diagonally across their moorings.
      for(let i=0;i<82;i++)rect(i%3?bright:deep,rand()*156,rand()*195,25*rand(),1.66)
      for(const j of [0,1]){
        c.save();c.translate(49+j*57,71+j*53);c.rotate(j?.36:.92)
        oval(deep,5,6,19,66);oval(cream,1,1,19,61);oval(mid,1,1,16,56)
        for(let i=-1;i<=1;i++)rect(warm,-14,i*24-4,29,6)
        thread(deep,-31,-48,24,51,3.3);thread(cream,-30,-48,25,51,1.7)
        c.restore()
      }
    }else if(theme===3){
      // Ribboned dance costume, drawn from simple interlocking shapes.
      oval(warm,114,42,45,63)
      poly(deep,3,192,21,121,59,101,47,72,37,48,53,21,115,22,123,53,104,121,138,130,156,192)
      poly(cream,47,62,99,61,97,103,84,122,53,107)
      poly(warm,53,103,56,65,84,65,79,79,66,86,75,92,77,112)
      poly(deep,54,76,75,72,66,77);poly(deep,83,71,97,74,89,76)
      thread('#ad3041',66,97,83,98,2.4)
      poly(cream,32,65,59,8,123,17,139,47)
      poly(bright,31,66,44,47,129,32,139,52)
      poly(cream,9,192,24,122,60,114,75,181,99,110,135,129,143,192)
      for(let j=0;j<6;j++){
        oval(bright,30+20*j,148-j%2*4,7,23,.32)
        oval(cream,99+j*4,82+j*.8,1.5,6)
        oval(warm,48+13*j,54-j*2,4.7,5)
      }
    }else{
      // Rural stove and a pair of houses beneath a pale October moon.
      oval(cream,45,43,29,29)
      for(let i=0;i<30;i++)rect(mid,i*6,117-rand()*71,2,103)
      rect(bright,0,112,156,80)
      for(let j=0;j<2;j++){
        c.save();c.translate(54*j+14,105+29*j)
        rect(warm,0,-28,75,46)
        poly(mid,0,-28,20,-52,39,-28,39,18,0,18)
        poly(deep,19,-52,63,-52,81,-28,37,-28)
        rect(deep,45,-67,6,24)
        for(const x of [8,21,49,62])rect(cream,x,-18,8,13)
        c.restore()
      }
      for(let i=0;i<63;i++)rect(mid,rand()*156,158+rand()*34,rand()*26,1)
    }
    strokes(213,156,192)
    c.restore()
  }
}

export function textile(mode=0){
  return (c,W,H)=>{
    const [ground,work,trace]=mode?['#fff2cd','#b53925','#db9429']:['#aa201b','#ffe3bc','#d97c39']
    const {rect,poly}=ink(c,17)
    rect(ground,0,0,W,H)
    for(let y=1;y<H;y+=4)rect('#ffe4b71a',0,y,W,1.1)
    const rows=Math.floor(H/W*3.25)
    for(let j=0;j<rows;j++){
      const y=H*(j+.5)/rows
      for(const sign of [-1,1]){
        rect(work,0,y+sign*W*.093,W,1.9)
        rect(trace,0,y+sign*W*.127,W,1.16)
      }
      for(let i=0;i<6;i++){
        const x=(i+.5)*W/6
        for(const [size,col] of [[.078,work],[.053,ground],[.029,i%2?work:trace]]){
          const s=size*W
          poly(col,x-s,y,x,y-s,x+s,y,x,y+s)
        }
      }
    }
  }
}
