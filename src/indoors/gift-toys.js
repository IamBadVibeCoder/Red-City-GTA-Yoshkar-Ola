import {surface} from './retail-surface.js'
import {display} from './retail-fixtures.js'
import {plaque} from './hardware-desk.js'
import {both,walnut,ink,ivory} from './inn-fit.js'
import {study} from './gallery-art.js'

const pi=Math.PI
const paints=[0xad2128,0x184d75,0x2a6a4b,0x983554,0x9a481d]
const gold=0xf2bc59,face=0xf7bd82
// The joint between the two shells is at y=.429. The flowers and the
// printed cheeks lie on the curved body, so they rise with the upper shell.
const outline=[[.0,.141],[.042,.16],[.056,.202],[.123,.246],[.25,.269],[.35,.258],
  [.414,.24],[.429,.236],[.45,.234],[.561,.193],[.651,.175],[.721,.201],
  [.816,.2],[.899,.163],[.972,.093],[1,.001]]
export function doll(m,f,u,y,v,h,shade=0,part=0){
  const n=part?24:12
  const body=paints[shade%5],hood=shade%3===0?ivory:paints[(shade+2)%5]
  function paint(a,t,r,c){
    return m.point(c,...f.point(u+h*r*Math.sin(a),y+t*h,v+h*r*Math.cos(a)))
  }
  let prev
  for(const [t,r] of outline){
    if(part>0&&t<.429||part<0&&t>.429)continue
    const stripe=t===.056||t===.429||t===.651
    const c=stripe?gold:t>.561?hood:body
    const row=[]
    for(let i=0;i<n;i++)row.push(paint(2*pi*i/n,t,r,c))
    if(prev)m.strip(prev,row)
    prev=row
  }
  function mark(a,t,r,c){
    let idx=1
    while(idx<outline.length-1&&t>outline[idx][0])idx++
    const [t0,r0]=outline[idx-1],[t1,r1]=outline[idx]
    return paint(a,t,r0+(t-t0)*(r1-r0)/(t1-t0)+.004+r,c)
  }
  function spot(x,t,w,h,c,depth=.009,count=8){
    const center=mark(x,t,depth,c)
    let last
    for(let i=0;i<=count;i++){
      const a=i*2*pi/count
      const p=mark(x+w*Math.cos(a),t+h*Math.sin(a),depth,c)
      if(i)m.tri(last,center,p)
      last=p
    }
  }
  if(part>=0){
    spot(0,.808,.881,.143,0x532417,.013,16)
    spot(0,.795,.726,.122,face,.019,16)
    for(const s of both){
      spot(s*.358,.837,.188,.009,0x6d331c,.026)
      spot(s*.308,.808,.117,.023,0xffeee0,.029)
      spot(s*.291,.806,.079,.019,ink,.034)
      spot(s*.291+.028,.815,.027,.005,ivory,.036,5)
      spot(s*.441,.754,.132,.026,0xd95643,.035)
    }
    for(let i=-2;i<=2;i++)spot(.082*i,.729+.0033*i*i,.066,.0079,0xc5332a,.035,6)
    spot(0,.603,.123,.023,gold)
    for(const s of both)spot(s*.472,.528,.289,.027,ivory)
  }
  if(part<=0){
    for(let i=0;i<6;i++)spot(.393*Math.sin(pi*i/3),.262+.076*Math.cos(pi*i/3),.189,.048,ivory)
    spot(0,.262,.184,.053,gold,.021)
    for(const s of both)spot(s*.919,.184,.193,.056,0x74a64d)
  }
}

export function nesting(room,m){
  const x=room.width*.5,z=.867,f=display(room,x,z,-pi*.5)
  f.box(walnut,0,.373,.658,1.323,.746,.919)
  f.box(0xcc9b5b,0,.774,.658,1.409,.067,.976)
  plaque(f,0,.562,1.127,.864,.209,'Мастерская',0x773c2b)
  f.block(0,.656,1.424,.972)
  f.box(0xedcca4,0,1.654,.093,1.769,2.638,.185)
  for(const s of both)f.box(walnut,s*.844,1.659,.193,.083,2.696,.084)
  f.lamp(0xffedb5,0,2.898,.208,1.713,.039,.037)
  const h=1.054
  doll(m,f,0,.807,.669,h,0,-1)
  // A small sliding spindle fixed to the painted display lifts the lid.
  // Its lower tip is hidden inside the dome even at full extension.
  f.rod(gold,0,1.249,.669,.489,.019,.489)
  f.box(walnut,0,2.833,.512,.129,.117,.721)
  f.rod(walnut,0,3.151,.669,.095,.638,.095)
  f.rod(ink,0,2.735,.669,.081,.179,.081)
  f.rod(gold,0,2.628,.669,.059,.139,.059)
  for(const s of both)doll(m,f,s*.453,.807,.742,.425,s<0?2:4)
  function piece(size,seed,part,name){
    const g=surface(room,name)
    doll(g,f,0,.807,.669,size,seed,part)
    if(part>0){
      for(let i=0;i<8;i++){
        const ring=(j,dy)=>{
          const a=j*pi/4
          return g.point(0x9b6b34,...f.point(.013*Math.cos(a),dy,.669+.013*Math.sin(a)))
        }
        g.quad(ring(i,1.836),ring(i,2.619),ring(i+1,2.619),ring(i+1,1.836))
      }
    }
    g.finish()
    return room.extra.at(-1)
  }
  const cap=piece(h,0,1,'Верхняя половина')
  const core=piece(.467,1,0,'Внутри матрёшки')
  core.visible=false
  const lines=[
    'Маленькая внутри работает диспетчером. Слышит все разговоры, а снаружи ни звука.',
    'На донышке синим «От продавца не прячьте. Я здесь до восьми».',
    'Мастер хотел сделать ещё одну поменьше, но её уже нельзя было бы найти.',
  ]
  let t=7,index=0,game
  const o={x:x-2.014,z,ground:0,get prompt(){return t<5.75?'Закрыть матрёшку':'Открыть матрёшку'},read(g){
    if(g?.room?.alarm)return 'Мастерская закрыта'
    game=g
    if(t>=5.75){
      t=0;index++
      if(g?.settings?.audio&&!globalThis.document?.hidden)g.sound?.fx?.('click')
    }else{
      t=Math.max(t,5.75-Math.min(t,1.361))
      return 'Кто последним закрыл, тот и самый большой.'
    }
    return lines[(index-1)%lines.length]
  }}
  const ease=a=>{a=Math.max(0,Math.min(1,a));return a*a*(3-2*a)}
  function reset(){
    game=null
    t=7
    cap.position.y=0
    core.visible=false
  }
  room.objects=[o]
  room.demonstration={advance(dt,p){
    if(t>=5.75)return
    if(game?.room?.alarm||p.ragdoll||Math.hypot(p.x-o.x,p.z-o.z)>1.55)return reset()
    t+=dt
    const a=Math.min(t,5.75-t)
    cap.position.y=.648*ease(a/1.211)
    core.visible=a>.269
    core.position.y=.443*ease((a-.417)/.918)
  },stop:reset}
  room.drill=(c,p)=>{
    if(t>5.742||game?.room?.alarm||p.ragdoll||p.speed>.72)return false
    // Keep both faces beside the centred subtitles and the action pad.
    c.position.set(x-3.091,1.774,z-.821)
    c.lookAt(x-.681,1.993,z-(c.aspect>1.92?1.321:1.04))
    c.fov=Math.min(84,54*Math.max(1,1.63/c.aspect))
    return true
  }
}

// In the gallery itself the original studies serve as prints, shown in a
// denser salon arrangement than the work hung for the main exhibition.
export function miniatures(f,u,y,v,w,h,id){
  const tone=id%3===0?0xc99a50:id%2?walnut:0x492b18
  f.box(0x291f16,u,y,v,w,h,.058)
  f.box(tone,u,y,v+.036,w-.018,h-.018,.027)
  f.box(0xe5cc98,u,y,v+.049,w-.069,h-.069,.013)
  f.label('study'+id,156,192,study(id),u,y,v+.058,w-.106,h-.106)
}
export function artsSalon(room,m){
  const f=display(room,10.223,9.951,pi)
  f.box(walnut,0,1.671,-.183,6.136,3.342,.362)
  f.box(0xffefd7,0,1.66,.018,6.072,3.32,.036)
  for(let i=0;i<38;i++)f.box(0xe7d0ac,(i-18.5)*.156,1.66,.041,.045,3.31,.009)
  for(let i=0;i<7;i++){
    let y=.946
    for(let j=0;j<3;j++){
      const h=[.686,.483,.728][(i+j)%3]
      miniatures(f,(i-3)*.797,y+h*.5,.087,.764,h,(i*3+j)%16)
      y+=h+.024
    }
  }
  plaque(f,0,3.089,.1,3.189,.346,'Художественный салон',0x783c28)
  f.box(walnut,0,.387,.784,5.628,.774,.72)
  f.box(0xdeae80,0,.807,.783,5.71,.067,.767)
  f.block(0,.37,6.14,1.565)
  for(const s of both){
    f.box(ink,s*1.729,1.019,.823,1.817,.357,.399)
    for(let i=0;i<5;i++){
      const x=s*1.729+(i-2)*.347
      miniatures(f,x,1.278,.724,.405,.599,(i+(s===1?10:4))%16)
      miniatures(f,x-.026,1.219,.867,.318,.458,(i+(s===1?3:7))%16)
    }
  }
  for(const s of [-1,0,1])doll(m,f,s*.349,.842,.913,s?.448:.614,s+1)
}
