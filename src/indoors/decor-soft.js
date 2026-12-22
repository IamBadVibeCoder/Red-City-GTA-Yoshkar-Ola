import {Color} from 'three'
import {surface} from './retail-surface.js'
import {css} from './press.js'
import {samples} from './hardware-desk.js'

export const linen=0xefe9d9,ink=0x252b30,wood=0x8c5933,honey=0xac7747,gold=0xd3a455,metal=0xa79e94
export const fabrics=[0x3b7778,0xb06740,0x67673e,0x703949,0x9a8b7b,0x555e72,0x415b69,0xbfa487]
const neutrals=[0xb09e89,0x364554,0x693e4b,0x719081]
const forests=[0xbf8f5a,0x663e27,0xd7c8a9,0x353c3d]
const textile=[
  'Камыш. На набережной такой же зелёный, если успеть до октября.',
  'Медная охра. Пролил чай, и никто не заметил.',
  'Мох. Бабушка говорила, что это расцветка «на годы».',
  'Брусника. Если взять два метра, хватит и на сиденья в такси.'
]
const bed=[
  'Песок. У нас на пляже песок темнее. Особенно в сентябре.',
  'Ночь. Для тех, кто ложится после первой маршрутки.',
  'Слива. Представил, как мама просит к этому ещё и шторы.',
  'Мята. Такой цвет напоминает тёплый чай после смены.'
]
const timber=[
  'Сосна. По виду как на даче, только ещё без следов от мангала.',
  'Орех. Эх, был бы у меня багажник на полметра подлиннее.',
  'Ясень. Осталось решить, кто поднимет на девятый.',
  'Тёмный графит. Сразу захотелось протереть пыль.'
]

// Soft furniture and drapery share a single indexed mesh. Recolouring the
// sample updates only the appropriate vertex range in that same buffer.
export function fabricsFor(room){
  const geom=surface(room,'Экспозиция тканей и мебели')
  const mode=room.profile.mode
  const chair=['classic','kitchen','workshop','timber','fittings','crockery'].includes(mode)
  const sleep=mode==='bedding'||mode==='linen'
  const colors=chair?forests:sleep?neutrals:fabrics.slice(0,4)
  const lines=chair?timber:sleep?bed:textile
  const title=chair?'ДЕРЕВО':sleep?'ТЕКСТИЛЬ':mode==='curtain'?'ДРАПИРОВКА':'ТКАНИ'
  const ids=[]
  const point=(active,c,...v)=>{
    const i=geom.point(active?colors[0]:c,...v)
    if(active)ids.push(i)
    return i
  }
  function finish(){
    geom.finish()
    const mesh=room.scene.getObjectByName('Экспозиция тканей и мебели')
    const attr=mesh.geometry.attributes.color
    const base=ids[0],end=ids[ids.length-1]
    mesh.userData.swatch=ids.length
    const repaint=new Color()
    function changed(_,color){
      repaint.setHex(color)
      for(const i of ids)attr.setXYZ(i,repaint.r,repaint.g,repaint.b)
      attr.clearUpdateRanges()
      if(ids.length)attr.addUpdateRange(3*base,3*(end-base+1))
      attr.needsUpdate=true
    }
    const prompt=chair?'Сменить отделку':sleep?'Сменить цвет покрывала':mode==='curtain'?'Сменить портьеры':'Сменить ткань'
    samples(room,chair?'furniture':'fabric',-room.width*.5,room.depth*.5-1.727,
      {colors,lines,title,prompt,changed})
  }
  return {...geom,point,room,finish}
}

// Rounded, slightly swollen cushion with tight seams at top and bottom.
// Twelve bends per ring, six rings, two shallow convex caps.
export function cushion(g,f,u,y,v,w,h,d,c,active=false,tilt=0,roll=0,round=.079){
  const radius=Math.min(round,.334*h,.27*w,.27*d)
  const ca=Math.cos(tilt),sa=Math.sin(tilt),cr=Math.cos(roll),sr=Math.sin(roll)
  function vertex(x,t,z){
    const a=ca*t-sa*z
    return g.point(active,c,...f.point(u+cr*x-sr*a,y+sr*x+cr*a,v+sa*t+ca*z))
  }
  let prev
  for(const [height,inset] of [[-.988,.811],[-.818,.195],[-.542,.003],[.543,0],[.818,.173],[.988,.826]]){
    const t=h*.47*height
    const row=[]
    for(let i=0;i<4;i++){
      const cx=(i===0||i===3?-1:1)*(w*.5-radius),cz=(i<2?-1:1)*(d*.5-radius)
      const r=radius*(1-inset)
      for(let j=0;j<3;j++){
        const a=Math.PI+(i+j*.5)*Math.PI/2
        row.push(vertex(cx+Math.cos(a)*r,t,cz+Math.sin(a)*r))
      }
    }
    if(prev)g.strip(prev,row)
    else{
      const k=vertex(0,-h*.5,0)
      for(let i=0;i<row.length;i++)g.tri(k,row[i],row[(i+1)%row.length])
    }
    prev=row
  }
  const cap=vertex(0,h*.5,0)
  for(let i=0;i<prev.length;i++)g.tri(cap,prev[(i+1)%prev.length],prev[i])
}

export function printWall(f,x,y,z,w,h,seed=1){
  f.box(0x524234,x,y,z,w+.059,h+.06,.043)
  f.label('decor-print'+seed%4,196,118,(c,W,H)=>{
    c.fillStyle=['#a2b8ba','#debc8f','#768891','#e0c290'][seed%4]
    c.fillRect(0,0,W,H)
    c.fillStyle='#ffeca9';c.beginPath();c.arc(42+31*(seed%4),29,18,0,Math.PI*2);c.fill()
    for(let row=0;row<3;row++){
      c.fillStyle=['#b28b6b','#696e6a','#354b4a'][row]
      c.beginPath();c.moveTo(0,H)
      for(let i=0;i<=W;i+=5)c.lineTo(i,47+17*row+12*Math.sin(i*.036+row*2+seed))
      c.lineTo(W,H);c.fill()
    }
    c.fillStyle='#749497';c.fillRect(0,84,W,34)
    for(let i=0;i<48;i++){
      c.fillStyle=i%2?'#62767b':'#b4bda9';c.fillRect(i*37%W,85+(i*17%32),i%7+5,1)
    }
    for(let i=0;i<14;i++){
      const u=(i*167+seed*3)%211,level=34+(i*31)%36
      c.fillStyle=['#925129','#bc8134','#bfab54','#524d38'][i%4]
      c.beginPath();c.moveTo(u,level);c.lineTo(u+7,83);c.lineTo(u-5,83);c.fill()
    }
  },x,y,z+.024,w,h)
}

export function rug(f,u,v,w,d,id,y=.016,hang=false){
  const key=id%4
  const lean=hang?0:-Math.PI*.5
  const pile=fabrics[key],trim=fabrics[key+4]
  f.label('decor-rug'+key,166,224,(c,W,H)=>{
    c.fillStyle=css(trim);c.fillRect(0,0,W,H)
    const diamond=(x,y,n,col)=>{
      c.fillStyle=css(col);c.beginPath();c.moveTo(x,y-n*1.41);c.lineTo(x+n,y)
      c.lineTo(x,y+n*1.41);c.lineTo(x-n,y);c.closePath();c.fill()
    }
    if(key%2){
      for(let j=0;j<=H+12;j+=18)for(let i=-9;i<W+12;i+=24){
        diamond(i+(j/18%2)*12,j,11,pile)
        diamond(i+(j/18%2)*12,j,5,linen)
      }
    }else{
      c.fillStyle=css(pile);c.fillRect(12,12,W-24,H-24)
      for(let i=0;i<6;i++)diamond(W/2,H/2,68-11*i,[trim,linen,pile][i%3])
    }
    for(const n of [4,7,10,14,18]){
      c.strokeStyle=css(n%2?pile:linen);c.lineWidth=n%4===0?2:1;c.strokeRect(n,n,W-2*n,H-2*n)
    }
    for(let i=0;i<301;i++){c.fillStyle='#40392e1b';c.fillRect((i*73)%W,(i*51)%H,9,1)}
  },u,y,v,w,d,true,lean)
  if(hang)f.box(trim,u,y,v-.017,w+.02,d+.02,.027)
}

export function panel(g,f,u,y,v,w,h,c,active=false,lean=0){
  const a=[]
  for(const [i,j] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
    a.push(g.point(active,c,...f.point(u+i*w/2,y+j*h*.5*Math.cos(lean),v+j*h*.5*Math.sin(lean))))
  }
  g.quad(...a)
}
