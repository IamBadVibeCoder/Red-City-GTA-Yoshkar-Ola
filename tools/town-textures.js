import * as T from 'three'
import {canvasTexture,random} from '../src/render/mesh.js'

// Tileable rough surfaces generated entirely in the browser. Physical
// dimensions are applied to the UVs below, so courses line up across bays.
function masonry(kind){
  if(typeof document==='undefined')return null
  const brick=kind==='brick', limestone=kind==='stone'
  const columns=brick?14:limestone?5:3,rows=brick?36:limestone?10:4
  const rnd=random(brick?17485:limestone?883:31792)
  return canvasTexture(768,768,(c,width,height)=>{
    const stepX=width/columns,stepY=height/rows
    c.fillStyle=brick?'#e1d5c7':'#625b56'
    c.fillRect(0,0,width,height)
    for(let i=0;i<rows;i++){
      const y=i*stepY
      for(let j=-1;j<columns;j++){
        const x=(j+(i%2&&kind!=='paving'?.5:0))*stepX
        const base=(brick?149:223)+rnd()*(brick?62:23)
        const gap=brick?1.52:1.04
        const color=(k,v=0)=>'rgb('+[base*k+v,base*k,base*k-v].join(',')+')'
        const gradient=c.createLinearGradient(x,y,x+stepX*.08,y+stepY)
        const tone=brick?(rnd()-.35)*15:4
        gradient.addColorStop(0,color(.73,tone))
        gradient.addColorStop(brick?.086:.028,color(.98,tone))
        gradient.addColorStop(.63,color(.958,tone))
        gradient.addColorStop(1,color(1.05,tone))
        c.fillStyle=gradient
        c.fillRect(x+gap*.5,y+gap*.5,stepX-gap,stepY-gap)
        c.fillStyle='#ffefd070'
        c.fillRect(x+1.4,y+1.7,stepX-3,1)
        c.fillStyle='#291e1341'
        c.fillRect(x+1,y+1,1,stepY-2)
      }
    }
    // Uneven ageing, soot and streaks of rain below the projecting ledges.
    for(let i=0;i<122;i++){
      const x=rnd()*width,y=rnd()*height,r=7+rnd()*84
      c.save();c.translate(x,y)
      c.scale(.33+rnd()*.63,.53+rnd()*1.34)
      const g=c.createRadialGradient(0,0,r*.039,0,0,r)
      g.addColorStop(0,i%5?'#33241227':'#e9d8b63a')
      g.addColorStop(1,i%5?'#37211100':'#e6d3ac00')
      c.fillStyle=g;c.fillRect(-r,-r,r*2,r*2);c.restore()
    }
    for(let i=0;i<56;i++){
      const x=rnd()*width,y=Math.floor(rnd()*rows)*stepY,r=12+rnd()*82
      const g=c.createLinearGradient(x,y,x,y+r)
      g.addColorStop(0,'#2e241a43');g.addColorStop(1,'#30241d00')
      c.fillStyle=g;c.fillRect(x,y,1+rnd()*5,r)
    }
    const a=c.getImageData(0,0,width,height)
    for(let y=0,k=0;y<height;y++)for(let x=0;x<width;x++,k+=4){
      const offset=(rnd()-.5)*(brick?45:33)+Math.sin(x*.31)*Math.cos(y*.28)*4+Math.sin(x*.059+y*.24)*2
      for(let j=0;j<3;j++)a.data[k+j]+=offset
    }
    c.putImageData(a,0,0)
    // An untextured sample for metalwork and glass in the same mesh.
    if(brick){c.fillStyle='#dedede';c.fillRect(0,0,4,4)}
  })
}

function opening(c,x,y,w,h,kind){
  c.beginPath()
  c.moveTo(x,y+h)
  if(kind===1||kind===3){
    const rise=kind===1?w*.5:w*.27
    c.lineTo(x,y+rise)
    c.ellipse(x+w*.5,y+rise,w*.5,rise,0,Math.PI,0)
  }else if(kind===2){
    c.lineTo(x,y+w*.65)
    c.quadraticCurveTo(x,y+w*.29,x+w/2,y)
    c.quadraticCurveTo(x+w,y+w*.29,x+w,y+w*.65)
  }else{
    c.lineTo(x,y);c.lineTo(x+w,y)
  }
  c.lineTo(x+w,y+h)
  c.closePath()
}
function glazing(){
  if(typeof document==='undefined')return null
  return canvasTexture(1536,2048,c=>{
    const seed=random(625767)
    const w=384,h=512
    const box=(color,x,y,W,H)=>{
      c.fillStyle=color;c.fillRect(x,y,W,H)
    }
    const tone=(x,y,n,m,colors)=>{
      const g=c.createLinearGradient(x,y,n,m)
      colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g
    }
    for(let i=0;i<16;i++){
      c.save()
      c.translate(i%4*w,Math.floor(i/4)*h)
      const kind=i%4,variant=Math.floor(i/4)
      // Outer shadow sits behind the carved surrounds.
      opening(c,14,18,356,479,kind)
      c.fillStyle='#594236';c.fill()
      opening(c,8,7,358,489,kind)
      c.fillStyle=tone(0,20,60,395,['#f8e9d8','#dfc8a9','#dfccb4']);c.fill()
      if(kind){
        c.save();c.clip()
        c.strokeStyle='#9e8b73';c.lineWidth=1.5
        for(let j=0;j<=12;j++){
          c.beginPath();c.moveTo(w*.492,w*.431)
          c.lineTo(w*.492+279*Math.cos(Math.PI*j/12),w*.431-279*Math.sin(Math.PI*j/12));c.stroke()
        }
        c.restore()
      }
      for(let j=0;j<4;j++)for(const x of [9,336]){
        box('#a49079',x,226+j*67,29,1.3);box('#f9efdc',x,227.5+j*67,29,2.1)
      }
      opening(c,36,39,302,431,kind)
      c.fillStyle=tone(20,0,w,70,['#695140','#c8ae8a','#473d35']);c.fill()
      opening(c,48,53,278,401,kind)
      c.fillStyle='#2e2925';c.fill()
      opening(c,60,68,254,376,kind)
      c.save();c.clip()
      const a=[['#2b363d','#666560','#343537','#292425'],['#252323','#4e4b46','#2b2627','#242328'],
        ['#292c33','#4c4a4b','#715b49','#383739'],['#394046','#70665b','#635a54','#2e2827']][variant]
      box(tone(79,98,173,401,a),45,10,287,462)
      const bright=variant===2
      if(bright){
        box(tone(113,72,171,427,['#f5bf7d87','#e9af688b','#b88e5144']),47,74,291,397)
        const glow=c.createRadialGradient(147,171,14,147,171,132)
        glow.addColorStop(0,'#ffe5b1ca');glow.addColorStop(1,'#efb87500')
        box(glow,44,32,331,401)
        box('#d7af7e7e',70,169,22,209)
        box('#2925228c',217,298,72,122)
        for(let k=0;k<4;k++)box('#b2865940',221,307+k*26,65,21)
      }
      if(variant===0){
        const y=145+seed()*115
        box('#e9d9c247',32,34,299,y)
        for(let j=38;j<y+32;j+=8)box('#201a1b40',34,j,282,3.8)
      }else{
        for(let j=0;j<7;j++)for(const x of [60,264])box('#f3d9b21c',x+6.6*j,35,3.8,388)
      }
      const cols=variant===1?3:2,y=kind===2?230:186
      const bar=(x,y,a,b)=>{
        box('#15141683',x+2.5,y+3,a+3,b+3)
        box('#332722',x,y,a,b)
        box('#715847',x,y,1.7,b)
        box('#72523a',x,y,a,2.4)
      }
      for(let j=1;j<cols;j++)bar(55+j*254/cols,28,12,421)
      bar(52,y,277,13)
      if(variant===3)bar(52,325,277,8)
      // Reflected strip of cloudy sky and internal shading under the lintel.
      c.fillStyle=tone(0,43,0,202,['#0f1014dd','#0a080729','#ddcdb705'])
      c.fillRect(40,23,294,204)
      c.restore()
      box('#fbedd7',2,473,372,16);box('#b2a08a',2,489,372,13)
      c.restore()
    }
  },false)
}
export function garden(){
  const map=typeof document==='undefined'?null:canvasTexture(384,384,(c,w,h)=>{
    const rand=random(8244)
    c.fillStyle='#b9ac8a';c.fillRect(0,0,w,h)
    for(let i=0;i<38000;i++){
      const x=w*rand(),y=h*rand()
      c.strokeStyle=['#7b734d85','#97835c82','#d2cdac8f','#575e3954','#67633754'][i%5]
      c.lineWidth=.41+rand()*1.74
      c.beginPath();c.moveTo(x,y);c.lineTo(x+rand()*4-2,y+rand()*7-2);c.stroke()
    }
    for(let i=0;i<72;i++){
      const x=w*rand(),y=h*rand()
      c.fillStyle=i%2?'#c7985477':'#9d573e8d'
      c.beginPath();c.ellipse(x,y,1+rand()*3,1+rand()*2,rand()*3,0,Math.PI*2);c.fill()
    }
  })
  return new T.MeshLambertMaterial({vertexColors:true,map,side:T.DoubleSide})
}

export function draw(kind){
  const texture=kind==='glazing'?glazing():kind==='garden'?garden().map:masonry(kind)
  return texture.image.toDataURL('image/webp',kind==='glazing'?.96:.92)
}
