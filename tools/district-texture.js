import {canvasTexture,random} from '../src/render/mesh.js'

// One 1600² colour atlas for houses and outbuildings. Each texture can tint
// independently because the masonry and the lit sashes are separate quads.
// The bottom six rows contain reduced facades for distant buildings.
const size=160, grid=10
const rndFor=i=>random(17271+9469*i)
const put=(c,fill,x,y,w,h)=>{c.fillStyle=fill;c.fillRect(x,y,w,h)}
function linear(c,x,y,u,v,a,b) {
  const g=c.createLinearGradient(x,y,u,v)
  g.addColorStop(0,a)
  g.addColorStop(1,b)
  return g
}
function wash(c,rnd,n) {
  for(let i=0;i<n;i++){
    const x=rnd()*size,y=rnd()*size
    const l=2+rnd()*24,w=rnd()*9+.7
    put(c,linear(c,x,y,x,y+l,rnd()<.65?'#48372b25':'#ffecd429','#52463200'),x,y,w,l)
  }
}
function boarding(c,rnd,round){
  const n=round?14:20,h=size/n
  put(c,'#615348',0,0,size,size)
  for(let i=0;i<n;i++){
    const y=h*i,k=round?rnd()*35-17:rnd()*18-8
    const light=c.createLinearGradient(0,y,0,y+h)
    for(const [a,r,g,b] of round?[[0,74,63,54],[.085,135,125,116],[.283,233,220,200],
      [.478,223,214,199],[.737,177,163,148],[.915,117,107,98],[1,84,66,56]]:
      [[0,85,81,75],[.124,186,174,157],[.322,223,217,206],[.791,238,233,225],[.924,247,241,233],[1,133,126,116]])
      light.addColorStop(a,'rgb('+(r+k)+','+(g+k)+','+(b+k)+')')
    put(c,light,0,y,size,h+.07)
    for(let j=0;j<(round?21:8);j++){
      const x=rnd()*size-21,z=y+h*(.15+.68*rnd()),w=7+rnd()*56,dy=(rnd()-.5)*1.3
      c.beginPath();c.moveTo(x,z)
      c.bezierCurveTo(x+.23*w,z+.5*dy,x+.57*w,z+dy*1.72,x+w,z+.278*dy)
      c.strokeStyle=j%3?'#3e2e2131':'#fff3d941'
      c.lineWidth=.394+rnd()*.578;c.stroke()
    }
    if(i%3===1){
      const x=rnd()*131+14,z=y+.515*h
      for(let j=1;j<=4;j++){
        c.beginPath();c.ellipse(x,z,.69+j*j*.405,.483+j*.418,-.039,0,Math.PI*2)
        c.lineWidth=.464;c.strokeStyle='#4b301959';c.stroke()
        if(j===1){c.fillStyle='#77554185';c.fill()}
      }
    }
    if(!round||i%4===0){
      const x=(i%2===0?37:126)+rnd()*3
      put(c,'#5040347d',x,y+h*.54,1.56,1.31)
      put(c,'#ffffff95',x,y+h*.511,1.21,.721)
    }
  }
  for(let i=0;i<18;i++){
    const x=rnd()*size,z=rnd()*size,l=5+rnd()*24
    const g=c.createLinearGradient(x,z,x,z+l)
    g.addColorStop(0,'#46382524')
    g.addColorStop(1,'#46382500')
    put(c,g,x,z,.7+rnd()*2.2,l)
  }
}
function masonry(c,id) {
  const rnd=rndFor(id)
  put(c,id===7?'#847969':'#e7e4dc',0,0,size,size)
  if(id<2||id===7) {
    const n=id===7?8:28,m=id===7?5:12
    const h=size/n,w=size/m
    for(let i=0;i<n;i++)for(let j=-1;j<m;j++) {
      const x=(j+i%2*.5)*w,y=i*h
      const k=(id===0?153:id===1?184:161)+rnd()*(id===0?69:56)
      const tone=id===0?rnd()*25:id===7?-5:9
      put(c,'rgb('+(k+tone)+','+k+','+(k-tone)+')',x+.37,y+.285,w-.74,h-.57)
      put(c,'#53433553',x+.45,y+.55,w-.89,.74)
      put(c,'#fff9ee38',x+.53,y+h-1.11,w-.91,.71)
    }
  } else if(id===2||id===3||id===6) {
    const prefab=id===2
    put(c,linear(c,0,0,3,size,'#c7c6ba','#fff9ec'),0,0,size,size)
    if(prefab){
      put(c,linear(c,0,0,5,0,'#5b554d','#d5d4cb'),0,0,5,size)
      put(c,linear(c,0,0,0,7,'#6a605b','#ddd9d2'),0,0,size,7)
      put(c,'#f1f0eb',157,0,3,160)
      put(c,'#998e80',0,158,160,1.56)
      put(c,'#f4ead8',0,157,160,.94)
    }
    for(let i=0;i<12;i++){
      const x=rnd()*160,y=rnd()*160,l=8+rnd()*64
      const g=c.createRadialGradient(x,y,0,x,y,l)
      g.addColorStop(0,i%3?'#41393317':'#fdedda30')
      g.addColorStop(1,'#30292500')
      put(c,g,x-l,y-l,2*l,2*l)
    }
    if(id===6){
      for(const x of [3,83])for(const y of [6,85])put(c,'#53483778',x,y,3,3)
      put(c,'#887f7266',0,79,160,1.88)
    }
  }else if(id===4||id===5){
    boarding(c,rnd,id===4)
  }else if(id===9){
    const n=24,h=size/n
    for(let j=0;j<n;j++) {
      const y=j*h
      const g=linear(c,0,y,0,y+h,'#fffdf9','#bdb7aa')
      put(c,g,0,y,size,h+.21)
      put(c,'#41352b5b',0,y,size,.893)
      for(let k=0;k<8;k++)put(c,k%3?'#53413425':'#fff4d544',rnd()*160,y+rnd()*h,rnd()*46,1)
    }
  }else if(id===13){
    for(let j=0;j<20;j++)for(let i=-1;i<12;i++){
      const x=i*14+j%2*7,y=j*8
      put(c,linear(c,x,y,x+13,y,'#bfb3a0','#f9f4e3'),x,y,14,8)
      put(c,'#36291f88',x,y,14,1.63)
    }
  }else {
    const n=id===11?7:id===12?15:23,step=size/n
    for(let i=0;i<n;i++){
      const x=i*step
      const g=linear(c,x,0,x+step,0,'#837f79','#d4cfc5')
      g.addColorStop(id===11?.116:.71,'#faf6e9')
      put(c,g,x,0,step+.25,160)
      if(id!==12)put(c,'#48443f4a',x,0,.7,160)
    }
    if(id===14){
      for(const x of [1,79,157])put(c,'#63594b',x,0,3,160)
      for(const y of [8,136,157])put(c,'#77695b',0,y,160,2)
      put(c,'#39302b',80,84,7,9)
      put(c,'#ebe2d3',67,22,25,11)
      put(c,'#84796a',3,20,155,1.37)
    }
  }
  wash(c,rnd,id===3?84:id===2?23:11)
}

function face(c,id,wide=false) {
  const rnd=rndFor(id), trim=id%11===2?'#b39a79':id%5===1?'#dad2c5':'#f1efe6'
  const panes=wide?5+Math.floor(rnd()*2):2+Math.floor(rnd()*1.23)
  const lit=id%5===2||id%10===8
  const gap=wide?2.54:4.83, ww=147/panes
  put(c,'#584b42',0,0,160,160)
  put(c,trim,2.5,4,155,152)
  for(let i=0;i<panes;i++){
    const x=6+i*ww,w=ww-gap
    c.save();c.beginPath();c.rect(x,10,w,140);c.clip()
    put(c,linear(c,x,0,x,160,lit?'#b18c60':'#526273',lit?'#c29779':'#252728'),x,0,w,160)
    if(rnd()<.8) {
      const y=55+rnd()*35
      put(c,rnd()<.5?'#bba08a62':'#8d877f59',x,y,w,124)
      for(let y1=y+6;y1<130;y1+=18)
        for(let x1=x+(y1-y)*.06;x1<x+w;x1+=wide?14:22)put(c,'#333a477b',x1,y1,wide?7:13,11)
    }
    if(rnd()<.64) {
      const t=rnd()*w*.87+w*.1
      const x1=i%2?x+w-t:x
      put(c,['#c382608c','#cdb09b91','#c9cecd9a','#dbcfbba6'][Math.floor(rnd()*4)],x1,0,t,152)
      for(let k=0;k<t;k+=wide?2.5:5.1)put(c,'#43312945',x1+k,0,wide?1.33:2.4,151)
    }
    if(rnd()<.27){
      const h=14+rnd()*99
      put(c,id%3?'#bab6aba8':'#6844348d',x,0,w,h)
      for(let j=12;j<h;j+=5)put(c,'#504f4c51',x,j,w,1.49)
    }
    if(!wide&&rnd()<.6){
      const r=5.1+rnd()*7
      put(c,'#ad795c',x+11,137,r,10)
      for(let j=0;j<11;j++)put(c,j%3?'#4c613c':'#6d7848',x+11+r*.5+rnd()*14-8,132-rnd()*10,3.8,7.8)
    }
    put(c,linear(c,0,8,2,53,'#242630b1','#2c384000'),x,0,w,53)
    if((rnd()<.41&&!wide)||id===26||id===34)put(c,trim,x,wide?35:48,w,4.52)
    put(c,'#2d282537',x,0,gap*.873,152)
    c.restore()
  }
  put(c,'#777367',0,155,160,5)
  put(c,'#ebe9dc',0,152,160,3)
}

function sourceTile(c,i,x,y,w,h) {
  const col=i%grid,row=Math.floor(i/grid)
  c.drawImage(c.canvas,col*size+1,row*size+1,size-2,size-2,x,y,w,h)
}
function doorTile(c,id) {
  masonry(c,id===15?12:8)
  const steel=id===16
  put(c,steel?'#384746':'#705345',1,1,158,158)
  put(c,steel?'#50605e':'#8f6c52',5,4,150,152)
  put(c,steel?'#364445':'#6f594a',11,9,138,142)
  if(steel) {
    put(c,'#243131',104,4,3.4,151)
    put(c,'#161c1a',114,56,19,30)
    put(c,'#34c78f',116,59,15,4)
    for(let j=0;j<12;j++)put(c,'#b2b3a5',118+j%3*4,68+Math.floor(j/3)*4,2,2)
  }else{
    for(let x=14;x<145;x+=14)put(c,'#41302065',x,9,2,142)
    put(c,'#b69774',17,39,120,7)
    put(c,'#b69774',17,122,120,7)
  }
  put(c,'#c5bfaf',91,69,4.37,18)
  wash(c,rndFor(id),31)
}

function shopWindow(c,id) {
  const rnd=rndFor(id)
  put(c,linear(c,0,0,0,160,'#705a3d','#382f2a'),0,0,160,160)
  for(let i=0;i<5;i++){
    const y=49+i*17
    put(c,'#886d51',0,y,160,4)
    for(let x=0;x<160;x+=9){
      const h=7+rnd()*8
      const color=['#f1e2bb','#994630','#c78546','#c05d46','#d3c87a','#657754'][Math.floor(rnd()*6)]
      put(c,color,x,y-h,7,h)
      put(c,'#fffae4b7',x,y-h*.753,7,h*.342)
    }
  }
  for(const x of [19,119])put(c,'#ffeac2',x,18,34,2.1)
  put(c,linear(c,0,0,0,160,'#a8c9da9c','#152a3866'),0,0,160,160)
  put(c,'#23334255',0,40,160,80)
  for(let j=0;j<4;j++)for(let i=0;i<4;i++)put(c,'#cad7db3d',i*44,j*20+49,24,12)
  if(id===17){
    put(c,'#fff2dc',30,46,99,31)
    for(let j=0;j<6;j++)put(c,'#746a5d',37,51+4*j,j?77:49,1.3)
    put(c,'#872e20',60,47,38,2.2)
  }
  put(c,'#47392f',0,108,160,4.4)
  put(c,'#c8d2cf',0,109,160,1.2)
  put(c,'#e5e2c7',id===17?149:7,72,5.9,27)
  put(c,'#ffe397',8,82,13,5)
}

function paint(c){
  for(let i=0;i<100;i++){
    c.save();c.translate((i%grid)*size,Math.floor(i/grid)*size)
    c.beginPath();c.rect(0,0,size,size);c.clip()
    if(i<=14)masonry(c,i)
    else if(i===15||i===16)doorTile(c,i)
    else if(i===17||i===18)shopWindow(c,i)
    else if(i<40)face(c,i,i>=30)
    else{
      const k=i%10,t=Math.floor(i/10)-4
      sourceTile(c,[0,2,3,4,9,8][t],0,0,size,size)
      const m=k%3,wide=t===5
      const width=wide?127:t===3?54:m===1?97:76,height=wide?51:t===3?91:82
      const x=80-width/2,y=80-height/2
      put(c,'#281e1b4c',x-6,y-4,width+12,height+14)
      sourceTile(c,(wide?30:20)+k,x,y,width,height)
      put(c,'#f9f6ec',x-4,y+height,width+8,4)
      if(t===3||t===4) {
        put(c,'#ebe5d6',x-6,y-5,width+12,7)
        for(const v of [x-6,x+width])put(c,'#e1ddc9',v,y+2,6,height+4)
      }
    }
    c.restore()
  }
  const pixels=c.getImageData(0,0,c.canvas.width,c.canvas.height),data=pixels.data
  const rnd=random(186996)
  for(let k=0;k<data.length;k+=4) {
    const dev=(rnd()-.5)*34
    data[k]+=dev;data[k+1]+=dev;data[k+2]+=dev
  }
  c.putImageData(pixels,0,0)
}


export function draw(){
  return canvasTexture(size*grid,size*grid,paint,false).image.toDataURL('image/webp',.94)
}
