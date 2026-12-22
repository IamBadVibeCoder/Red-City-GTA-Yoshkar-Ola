import {display} from './retail-fixtures.js'
import {surface} from './retail-surface.js'
import {ink,blue,chrome,pi,red,white,sides} from './sport-floor.js'
import {metronome} from './sport-rhythm.js'

// Original bay horse for the public gallery. The two surfaces share the
// lighting and disposal path with ordinary retail props. The head rocks
// about the poll, without a skinned character, textures or a second light.
const bay=0x9d542e,coat=0x8a4726,shade=0x70361f,black=0x2d1f1b,hoof=0x4c4440,strap=0xa22d39
function pony(room,f){
  let g=surface(room,'Чудо-Кони · гнедая')
  // Successive elliptical sections give the barrel, limbs, neck and head
  // separate dimensions. A narrow taper keeps the knees and hocks readable.
  function loft(list,plane='side',color=coat,n=14){
    let prev
    for(const [x,y,z,rx,rz,c=color] of list){
      const ring=[]
      for(let j=0;j<n;j++){
        const a=pi*j*2/n
        const l=Math.cos(a)*rx,v=rz*Math.sin(a)
        let at
        if(plane==='side')at=[x,y+l,z+v]
        else if(plane==='slant')at=[x+.779*l,y+.627*l,z+v]
        else at=[x+l,y,z-v]
        ring.push(g.point(c,...f.point(...at)))
      }
      if(prev)g.strip(prev,ring)
      prev=ring
    }
  }
  function ellipsoid(x,y,z,a,b,c,color,n=10){
    const paths=[]
    for(let i=0;i<8;i++){
      const angle=(i/7-.5)*pi
      paths.push([x,y+b*Math.sin(angle),z,Math.cos(angle)*a,Math.cos(angle)*c,color])
    }
    loft(paths,'up',color,n)
  }
  loft([[-.826,1.317,0,.081,.082,black],[-.784,1.247,0,.217,.227,shade],[-.632,1.257,0,.319,.342,coat],
    [-.435,1.247,0,.334,.36,bay],[-.145,1.207,0,.341,.342,coat],[.133,1.209,0,.379,.391,bay],
    [.33,1.247,0,.403,.371,bay],[.526,1.286,0,.334,.342,coat],[.683,1.262,0,.212,.244,coat],
    [.723,1.208,0,.086,.084,shade]])
  loft([[.407,1.11,0,.227,.303],[.503,1.31,0,.339,.291],[.597,1.492,0,.289,.218,bay],
    [.696,1.648,0,.256,.187,bay],[.804,1.786,0,.199,.139,coat],[.881,1.892,0,.146,.11,shade],
    [.958,1.934,0,.061,.071,black]],'up')
  loft([[.271,1.526,.054,.03,.056],[.412,1.652,.075,.05,.058],[.579,1.757,.129,.054,.038],
    [.723,1.886,.112,.049,.044],[.846,1.961,.067,.043,.064],[1.004,1.972,.014,.028,.025]],'side',black)
  for(let i=0;i<16;i++){
    const u=i/16,x=.321+u*.566,y=1.593+.411*Math.sin(u*1.316)
    loft([[x,y,.046,.026,.057],[x-.036,y-.098,.123,.037,.042],
      [x-.012,y-.185-.063*Math.sin(i*1.978),.164,.007,.012]],'up',i%3?black:0x44332a,6)
  }
  for(const s of sides){
    const v=s*.207,F=s*.033,H=-s*.093
    loft([[.467,1.374,v,.184,.128,coat],[.511,1.127,v,.172,.143,bay],[.468,.962,v,.129,.093,coat],
      [.464+F,.78,v,.084,.071,shade],[.494+F,.599,v,.058,.056,shade],[.494+F,.52,v,.067,.062,black],
      [.463+F,.429,v,.037,.036,black],[.442+F,.232,v,.035,.038,black],[.446+F,.194,v,.061,.048,black],
      [.483+F,.113,v,.046,.042,s<0?white:black],[.521+F,.063,v,.076,.061,hoof],[.533+F,.012,v,.091,.067,black],
      [.529+F,.01,v,.006,.003,black]],'up')
    loft([[-.546,1.431,v,.173,.124,shade],[-.587,1.235,v,.224,.165,bay],[-.557,1.029,v,.201,.137,coat],
      [-.477,.857,v,.164,.094,shade],[-.548+H*.5,.716,v,.107,.079,shade],[-.638+H,.581,v,.081,.064,black],
      [-.694+H,.518,v,.078,.054,black],[-.662+H,.433,v,.042,.04,black],[-.651+H,.231,v,.042,.037,black],
      [-.64+H,.192,v,.063,.056,s>0?white:black],[-.608+H,.117,v,.048,.049,s>0?white:black],
      [-.576+H,.063,v,.077,.061,hoof],[-.547+H,.011,v,.093,.069,black],[-.54+H,.009,v,.004,.004,black]],'up')
  }
  for(let i=0;i<4;i++){
    const z=(i-1.5)*.041
    loft([[-.697,1.451,z,.044,.032],[-.832,1.346,z,.078,.046],[-.889,1.198,z,.084,.049],
      [-.928,.971,z,.063,.043],[-.944,.727,z,.067,.048],[-.953,.458,z,.077,.037],
      [-.923,.243-i*.016,z,.014,.009]],'up',i%2?0x37221c:black,7)
  }
  // Diffuse contact underneath both pairs of hooves.
  for(const i of [-1,1])ellipsoid(.535*i,.008,0,.247,.006,.393,0x987c5d)
  g.finish()
  g=surface(room,'Чудо-Кони · поворот головы')
  loft([[.827,1.827,0,.025,.023,coat],[.926,1.844,0,.159,.119,coat],[1.024,1.812,0,.198,.151,bay],
    [1.123,1.689,0,.157,.119,bay],[1.193,1.573,0,.106,.091,coat],[1.253,1.506,0,.119,.113,0x614139],
    [1.289,1.459,0,.082,.107,0x433332],[1.304,1.429,0,.041,.067,black],
    [1.314,1.412,0,.003,.001,black]],'slant')
  for(const s of sides){
    const v=.075*s
    loft([[.95,1.936,v,.045,.04],[.893,2.038,1.216*v,.055,.033,shade],
      [.894,2.121,1.54*v,.033,.021,bay],[.899,2.172,1.62*v,.003,.001,black]],'up')
    ellipsoid(.927,2.087,.114*s,.026,.058,.016,black)
    ellipsoid(1.11,1.806,s*.124,.047,.034,.023,0x42241b)
    ellipsoid(1.126,1.807,s*.14,.032,.025,.015,0x201818)
    ellipsoid(1.133,1.819,s*.152,.009,.007,.007,white,6)
    ellipsoid(1.313,1.486,s*.077,.026,.023,.021,0x301f1d)
    loft([[1.014,1.937,s*.109,.014,.019],[.96,1.827,s*.151,.02,.018],
      [1.069,1.727,s*.143,.016,.017],[1.167,1.61,s*.109,.016,.016],
      [1.236,1.551,s*.107,.017,.017]],'up',strap,7)
    ellipsoid(1.222,1.572,.108*s,.031,.034,.014,chrome)
  }
  loft([[1.198,1.582,0,.117,.103],[1.221,1.549,0,.121,.113]],'slant',strap)
  loft([[1.019,1.987,.053,.072,.064],[1.106,1.934,.053,.035,.037],[1.152,1.853,.066,.006,.009]],'up',black)
  g.finish()
  const head=room.extra.at(-1),at=f.point(.931,1.843,0)
  head.geometry.translate(-at[0],-at[1],-at[2])
  head.position.set(...at)
  return head
}

export function riding(room){
  const k=room.kit,x=room.width/2,d=room.depth
  const side=display(room,3.291,0,-pi/2)
  const half=d*.5-1.625
  room.block((x+3.291)*.5,0,x-3.137,2*half)
  k.box(0xc9a37b,(x+3.291)*.5,-.029,0,x-3.286,.095,2*half)
  for(const s of sides){
    const rear=display(room,x,s*3.413,-pi/2)
    for(let i=0;i<13;i++){
      rear.box(i%2?0xa58355:0xc49161,0,.136+i*.151,.105,6.809,.143,.126)
    }
  }
  for(const s of sides){
    const z=s*half
    for(const a of [.448,1.071]){
      side.box(white,0,a,0,2*half,.092,.093)
      k.box(white,x*.5+1.655,a,z,x-3.226,.099,.085)
    }
    for(let j=0;j<5;j++)side.box(white,j*half*.25*s,.679,0,.131,1.311,.123)
    for(let j=0;j<3;j++){
      const X=6.11+2.886*j
      k.box(white,X,.657,z,.126,1.31,.126)
    }
  }
  // Blue, white and green practice rails in a sand-coloured indoor arena.
  for(const s of sides){
    const f=display(room,8.314,3.557*s,s>.5?.471:-.293)
    for(const j of sides){
      f.box(white,j*1.748,.68,0,.093,1.341,.091)
      f.box(white,j*1.748,.084,0,.257,.131,.693)
      f.box(s<0?red:blue,j*1.748,1.288,0,.196,.112,.192)
    }
    for(let j=0;j<11;j++)for(const y of [.23,.561,.886]){
      f.rod(j%2?(s>0?blue:0x307952):white,(j-5)*.307,y,0,.104,.312,.104,0,pi/2)
    }
  }
  const f=display(room,5.386,-1.074,-2.772)
  const horse=pony(room,f)
  const back=display(room,0,-d/2)
  for(const x of [-7,6,9]){
    back.box(0xebe5db,x,3.761,.418,3.063,4.889,.084)
    back.box(0x9aaab0,x,3.774,.517,2.792,4.627,.096)
    back.box(0xeaebd9,x,3.812,.588,.074,4.671,.095)
    for(const y of [2.763,4.349,5.29])back.box(white,x,y,.593,2.802,.077,.086)
  }
  metronome(room,1.782,x-3.272)
  const advance=room.demonstration.advance
  let t=0
  room.demonstration.advance=(dt,player)=>{
    advance(dt,player)
    t+=dt
    const sniff=(.5+.5*Math.sin(t*.776))**6
    const turn=Math.hypot((player?.x??0)-4.12,(player?.z??0)+.33)<2.842?.151:0
    horse.rotation.z=.257*sniff-.063+.023*Math.sin(2.197*t)
    horse.rotation.y+=(turn+.07*Math.sin(t*.836)-horse.rotation.y)*Math.min(1,dt*2)
  }
}
