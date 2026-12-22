import {display} from './retail-fixtures.js'
import {pi,claret,cream,ink,metal,walnut,gold,pine,rail,demo,pivot,sides} from './collection-kit.js'

// Deterministic brush strokes. A unique painting is rasterised once into
// the same atlas as the tickets when the room opens.
function brushes(g,n){
  const random=()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)
  function dab(x,y,a,b,c,r=0){
    g.fillStyle=c
    g.beginPath()
    g.ellipse(x,y,a,b,r,0,2*pi)
    g.fill()
  }
  return {random,dab}
}

export function painting(g,W,H,theme=0){
  const {random,dab}=brushes(g,617*theme+21)
  const dusk=theme===3||theme===4
  const sky=g.createLinearGradient(0,0,0,H)
  sky.addColorStop(0,dusk?'#332951':'#7096ae')
  sky.addColorStop(.572,dusk?'#f59d61':'#f6dbaa')
  sky.addColorStop(.649,'#6d7770')
  sky.addColorStop(1,dusk?'#566275':'#395e69')
  g.fillStyle=sky;g.fillRect(0,0,W,H)
  for(let i=0;i<136;i++){
    const x=random()*W,y=random()*H*.48
    dab(x,y,W*.217*random(),H*.021*random(),'#fff7cb3a',-.029)
  }
  dab(W*.651,H*.296,H*.11,H*.11,dusk?'#ffe899':'#fff6dc')
  const strokes=['#29454e','#391f26','#926236','#a34e28','#cf7131']
  for(let j=0;j<82;j++){
    const x=j*W/82,y=H*(.583-.067*random()-.058*Math.sin((x+.4)*.073))
    g.fillStyle=strokes[0];g.fillRect(x,y,W/40,.636*H-y)
    for(let i=0;i<10;i++){
      const c=strokes[Math.floor(random()*4.99)]
      dab(x+W*.061*random(),y+random()*H*.073,.026*W*random(),.054*H*random(),c)
    }
  }
  if(theme>1)for(let i=0;i<11;i++){
    const x=i*.094*W,y=(i===3?.289:.472-.113*random())*H
    g.fillStyle=i%2?'#9c4c34':'#893c25'
    g.fillRect(x,y,.086*W,.613*H-y)
    g.fillStyle='#252b3b'
    g.beginPath();g.moveTo(x-.006*W,y)
    g.lineTo(x+.043*W,y-H*(i===3?.202:.092));g.lineTo(x+.093*W,y);g.fill()
    g.fillStyle='#ffcd68'
    for(let j=0;j<2;j++)for(let q=0;q<2;q++)g.fillRect(x+(.018+j*.037)*W,y+(.032+q*.067)*H,W*.013,H*.039)
    if(i===3)dab(x+.043*W,y+.063*H,.042*H,.042*H,'#fee39b')
  }
  if(theme===1){
    // Birches on the far bank for the exhibition backdrop.
    for(let i=0;i<24;i++){
      const x=random()*W,h=.531+random()*.2
      g.fillStyle=i%2?'#46382b':'#d7c6a9'
      g.fillRect(x,0,random()*W*.017,H*h)
      for(let j=0;j<17;j++){
        const c=['#7b5427','#ca7221','#d68c3b','#d9b656','#556444'][Math.floor(random()*5)]
        dab(x+W*.113*(random()-.5),H*.358*random(),W*.016*random(),H*.046*random(),c,.581)
      }
    }
  }
  for(let i=0;i<377;i++){
    const x=random()*W,y=(.65+random()*.35)*H
    dab(x,y,.049*W*random(),.009*H*random(),x>.562*W&&x<.717*W?'#ffe5ab9a':'#ffeeca46')
  }
  for(const s of sides){
    const x=W*(.52+s*.404)
    g.save()
    g.translate(x,H*.962)
    g.rotate(-.108*s)
    g.fillStyle='#29232b';g.fillRect(-6,-H*.867,12,H*.871)
    for(let i=0;i<275;i++){
      const v=-random()*H*.74-H*.22
      const u=(random()-.5)*W*.291
      dab(u,v,random()*W*.036,random()*H*.033,strokes[Math.min(4,Math.floor(random()*2.57+2))],.513)
    }
    g.restore()
  }
}

function flowers(g,W,H,seed){
  const {dab,random}=brushes(g,16+seed)
  const bg=g.createLinearGradient(0,0,W,H)
  bg.addColorStop(0,'#2a3840');bg.addColorStop(1,'#699996')
  g.fillStyle=bg;g.fillRect(0,0,W,H)
  dab(W*.4,H*.881,W*.381,H*.058,'#333844')
  for(let j=0;j<12;j++){
    const x=(random()*.654+.172)*W,y=(.139+random()*.332)*H
    g.strokeStyle='#4b622d';g.lineWidth=4
    g.beginPath();g.moveTo(W*.481,H*.701);g.lineTo(x,y);g.stroke()
    for(let a=0;a<15;a++){
      const b=a*2*pi/15
      dab(x+Math.cos(b)*W*.077,y+Math.sin(b)*W*.077,W*.024,W*.057,
        ['#ed863b','#f4be21','#f9d263','#f89139'][Math.floor(4*random())],b-pi/2)
    }
    dab(x,y,W*.048,W*.048,'#533128')
    for(let i=0;i<52;i++)
      dab(x+(random()-.5)*W*.062,y+(random()-.5)*W*.062,1,.972,'#f6c43b')
  }
  dab(W*.48,H*.736,W*.176,H*.162,'#ecc587')
  g.fillStyle='#cd8b52';g.fillRect(W*.363,H*.586,W*.229,H*.058)
  dab(W*.415,H*.751,W*.027,H*.083,'#f3deaa',.207)
  dab(W*.376,H*.721,W*.007,H*.053,'#fff5ce',.207)
}

export function canvas(f,u,y,width,variant=0,depth=.141){
  const flower=variant===5||variant===6
  const height=width*(flower?1.137:.66)
  f.box(walnut,u,y,depth,width+.166,height+.166,.092)
  f.box(gold,u,y,depth+.052,width+.093,height+.091,.025)
  f.box(cream,u,y,depth+.066,width+.044,height+.047,.028)
  f.label('painting-'+variant,flower?165:282,flower?214:185,
    (g,W,H)=>flower?flowers(g,W,H,variant):painting(g,W,H,variant),u,y,depth+.082,width,height,true)
  f.box(cream,u+.378*width,y-height*.5-.224,depth+.036,.286,.116,.017)
  for(let j=0;j<3;j++)f.box(ink,u+.378*width,y-height*.5-.208-.023*j,depth+.046,.147,.008,.006)
}

export function gallery(room){
  const f=display(room,room.width*.5,.176,-pi/2)
  f.box(0xbcb7a3,0,1.559,.179,7.611,3.012,.192)
  canvas(f,-2.628,1.644,1.327,5,.31)
  canvas(f,2.658,1.644,1.283,6,.31)
  canvas(f,0,1.687,2.462,3,.328)
  f.block(0,.229,7.63,.414)
  // Two moving shutters, painted as fragments of a second bank. Opening
  // them reveals a night scene behind the same aperture.
  const pieces=[]
  for(const s of sides){
    const panel=pivot(room,f,'Два берега · створка '+s,s*1.243,1.689,.454,a=>{
      const x=-s*.616
      a.box(walnut,x,0,0,1.231,1.663,.053)
      a.box(0x606b85,x,0,.033,1.149,1.574,.018)
      a.box(0x243b51,x,-.486,.049,1.149,.601,.014)
      a.rod(gold,-s*1.149,0,.076,.059,.172,.051)
      for(let i=0;i<9;i++){
        const u=x+(i-4)*.126,h=.39+.292*Math.sin(i+3*s)
        a.box(i%2?0xa95234:0x9f653a,u,-.194+h/2,.067,.117,h,.019)
        for(let j=0;j<4;j++)a.box(cream,u,-.139+.067*j*h,.079,.047,.021,.012)
        for(let j=0;j<7;j++)a.box(i%2?0x5c8791:gold,u,-.23-.059*j,.067,.083,.013,.008)
      }
    })
    pieces.push([s,panel])
  }
  const lines=['«Два берега». Днём дома смотрят друг на друга, вечером на воду.','Стоит погасить окна, и на реке станет на один город меньше.']
  let done=0
  const o=demo(room,f,2.526,'Раскрыть диптих',lines,1.18,(t,n)=>{
    const u=(1-Math.cos(pi*t))/2
    const ratio=n%2?u:1-u
    for(const [s,mesh] of pieces)mesh.rotation.y=f.yaw+s*ratio*1.903
    if(t===1){done=n;o.prompt=done%2?'Закрыть диптих':'Раскрыть диптих'}
  })
  f.block(0,.945,2.914,1.727)
  const a=display(room,-room.width*.5,0,pi/2)
  canvas(a,-2.65,1.618,2.41,2)
  canvas(a,.044,1.571,1.39,5)
  canvas(a,2.596,1.682,2.326,0)
  a.block(0,.125,7.96,.237)
  rail(a,1.097,6.826)
  a.block(0,.69,6.97,1.329)
  room.objects.push({x:-room.width/2+2.261,z:-.067,ground:0,prompt:'Прочесть этикетку',
    caption:'«Подсолнухи». В мастерской не нашлось вазы. Зато из столовой принесли свободный молочник.'})
}
