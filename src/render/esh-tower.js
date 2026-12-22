import {edge} from '../geo/blocks.js'
import {skyWalk} from '../geo/sky-walk.js'
import {Wall} from './masonry.js'
import {venueWall,doors,steps,caption,glint,pavement} from './venue-parts.js'
import {entryFrame,panes} from './arrival-parts.js'
import {tileUV} from './district-textures.js'
import {residenceSeed} from './home-lights.js'

const cement=0x9c988e,iron=0x423e40,soot=0x432e2b,cocoa=0x694238,cream=0xe6d7bf,red=0xa44931
const aluminium=0xb3ada2,sky=0x7798a9,shadow=0x2d333a,stone=0xbdb7a5,ochre=0xdcaf82
const shades=[0xa9a397,0xe3e0d4,0x848582,0x685f55,0xd4cbb8,0x9c998b,0x6a6865]
const long=(x,w)=>[x,w,true],pair=(x,w=1.5)=>[x,w,false]
// The windowless firewalls, thin stair windows and wide glazed loggias
// alternate at different offsets on each of the 25 faces of the tower.
const bays={
  0:[long(3.2,5.239)],1:[long(3.162,5.473)],2:[pair(2.15),long(6.633,5.25)],
  3:[long(4.136,7.218)],4:[pair(2.86)],6:[long(2.217,3.291)],
  8:[pair(3.283)],9:[pair(1.748,1.116),pair(4.422,1.13)],10:[pair(1.941),pair(5.347)],
  11:[pair(3.179,2.13)],13:[long(2.512,4.173),pair(5.96,1.281)],15:[long(1.73,2.236)],
  17:[pair(1.213),pair(3.994)],18:[pair(2.541)],19:[long(2.338,3.27),long(7.094,5.176),long(11.296,2.173)],
  20:[long(8.643,3.234)],21:[pair(2.136),pair(5.678)],22:[pair(3.732),pair(7.421),long(12.481,3.425)],
  23:[long(4.101,6.927)],24:[pair(1.924)]
}
const skin=(i)=>i===7?0xc78e79:i===8||i===17||i===21?0x833e2e:red
function outline(batch,shape,low,top,color,windows=false){
  batch.horizontal(iron,shape,top,4096)
  if(low>0)batch.horizontal(shadow,shape,low,4096)
  for(let i=0;i<shape.p.length/2;i++){
    const e=edge(shape.p,i),w=new Wall(batch,e.x,e.z,e.angle)
    if(!windows||!bays[i]){
      w.rect(windows?skin(i):color,e.length*.5,(top+low)*.5,0,e.length,top-low)
      continue
    }
    // A sub-pixel offset from a flush wall can make one balcony disappear
    // at 750 metres. Split the façade at the two jambs, without overdraw.
    let last=0
    const fill=(a,b,y,h)=>{
      if(b>a)w.rect(skin(i),(a+b)*.5,(y+h)*.5,0,b-a,h-y)
    }
    fill(0,e.length,low,7.1)
    fill(0,e.length,47.26,top)
    for(const [x,width,loggia] of bays[i]){
      const a=x-width*.5,b=x+width*.5
      fill(last,a,7.1,47.26)
      const u=-1-(i&7)*.125,right=u-(loggia?.252:.122)
      batch.quad(loggia?0xbfb5ac:0x848280,w.point(a,7.1),w.point(b,7.1),w.point(b,47.26),
        w.point(a,47.26),[u,0,right,0,right,1.75,u,1.75],.83)
      last=b
    }
    fill(last,e.length,7.1,47.26)
  }
}
// Draw the same six rooflines in the horizon batch. In particular there
// must be daylight between the oversailing hall and the masonry below it.
export function towerDistance(batch,b){
  const [main,base,core,hall,lower,cap]=b.parts
  outline(batch,main,0,main.h,red,true)
  outline(batch,base,0,base.h,ochre)
  outline(batch,core,core.base,core.h,shadow)
  outline(batch,hall,hall.base,hall.h-.41,sky)
  outline(batch,hall,hall.h-.41,hall.h,cream)
  const frame=new Wall(batch,skyWalk.x,skyWalk.z,skyWalk.angle)
  for(const k of [-1,1]){
    frame.bar(cement,[0,49.6,-1.89+6.04*k],[0,52.65,-1.89+10.06*k],.34,4)
    frame.bar(cement,[-.65+6.071*k,49.66,0],[-.65+10.257*k,52.65,0],.34,4)
  }
  for(const a of [lower,cap])outline(batch,a,a.base,a.h,cement)
}
function atlas(w,x,y,d,width,h,seed,color){
  const a=x-width*.5,b=x+width*.5,l=y-h*.5,t=y+h*.5
  w.g.use('district').quad(color,w.point(a,l,d),w.point(b,l,d),w.point(b,t,d),w.point(a,t,d),
    tileUV(20+seed%10,seed),.901)
}
function stack(w,i,[x,width,loggia]){
  const L=width*.5
  if(loggia)w.rect(soot,x,27.305,.047,width+.114,40.93)
  if(loggia)w.rect(0x736962,x,27.29,.078,width,40.72)
  for(let k=0;k<14;k++){
    const y=7.075+k*2.886
    const code=residenceSeed(29722,i,Math.floor(x),k),color=shades[code%7]
    if(!loggia){
      atlas(w,x,y+1.191,.094,width,1.511,code,0xf5ebdf)
      if(w.detail)w.rect(cream,x,y+2.01,.09,width+.343,.136)
    }else{
      w.rect(color,x,y+.442,.093,width,.846)
      const n=width>4.5?2:1,step=width/n
      for(let j=0;j<n;j++)
        atlas(w,x-L+(j+.5)*step,y+1.745,.106,step-.021,1.739,code,color===shades[1]?0xf4eeea:0xb8babb)
      if(!w.detail)continue
      w.rect(cement,x,y+2.74,.117,width+.03,.115)
      if(code%10<7)w.rect(color,x,y+2.016,.134,width,.055)
      const bars=Math.max(2,Math.round(width/1.26))
      for(let j=1;j<bars;j++)w.rect(color,x-L+width*j/bars,y+1.719,.126,.055,1.687)
    }
  }
  if(loggia&&w.detail){
    w.box(iron,x,47.543,.097,width+.186,.101,.251)
    for(const k of [-1,1])w.box(cocoa,x+L*k,27.257,.047,.088,40.724,.195)
  }
}
function shaft(g,b,detail,part){
  const {p,h}=part
  g.use('venue').horizontal(iron,part,h)
  for(let i=0;i<p.length/2;i++){
    const e=edge(p,i),w=venueWall(g,b,detail,e),l=e.length
    const low=b.parts[1].h,high=h-.12
    const tone=i===7?0xffd8d1:i===8||i===21?0xb79283:0xd9b39f
    g.use('brick').quad(tone,w.point(0,low),w.point(l,low),w.point(l,h),w.point(0,h),
      [0,0,l/1.882,0,l/1.882,(h-low)/1.812,0,(h-low)/1.812],.781)
    if(i===7)w.rect(0xbc8872,l/2,(high+low)*.5,.018,l,high-low)
    w.rect(iron,l*.5,high,.021,l,.192)
    w.rect(soot,l*.5,h-2.117,.029,l,.131)
    w.rect(cocoa,l*.5,low+.29,.023,l,.579)
    if(i>=8&&i<=23){
      w.rect(i===8||i===19?0x80786c:cement,l*.5,low*.5,0,l,low)
      w.rect(iron,l*.5,.34,.029,l,.689)
      w.rect(shadow,l*.5,low-.141,.049,l,.263)
      if(detail&&l>5&&![13,18,23].includes(i)){
        w.rect(0x934637,l*.5,1.836,.036,l*.666,2.349)
        panes(w,l*.5,3.88,.063,l*.668,1.394,0x686966,0xb7bdbe,false)
      }
    }
    for(const bay of bays[i]||[])stack(w,i,bay)
    if(!detail)continue
    for(const k of [1,2,3])if(l>7)w.rect(soot,l*.81+k*.171,h-.681,.059,.131,.163)
    if([0,8,11,16,19,21].includes(i)){
      w.cylinder(iron,l-.346,h,-.396,.065,1.63,.036,4)
      w.box(aluminium,l-.357,h+1.254,-.406,.185,.887,.148)
    }
    if(i===13){
      for(const x of [1.01,6.267])w.box(stone,x,3.27,.14,.574,6.55,.463)
      w.rect(cocoa,2.19,1.657,.043,2.23,3.317)
      panes(w,2.692,4.553,.074,3.381,1.375,0x616362,0xa0acb1)
    }
    if(i===10)caption(w,l*.638,5.23,.075,2.441,.406,'ЭШКИНИНА  2','#837e76','#302d29')
  }
}
function lowWing(g,b,detail,part){
  const {p,h}=part
  g.use('venue').horizontal(0x786f65,part,h)
  for(const i of [0,1,2,12,13]){
    const e=edge(p,i),w=venueWall(g,b,detail,e),l=e.length
    w.rect(0x9b624c,l*.5,1.62,0,l,3.25)
    w.rect(0x624638,l*.5,.311,.022,l,.622)
    w.rect(0xdac399,l*.5,4.706,0,l,2.988)
    w.rect(ochre,l*.5,4.774,.022,l,1.62)
    w.rect(cream,l*.5,h-.067,.039,l,.134)
    if(!detail)continue
    if(i===12||i===13){
      w.box(0xd1bb93,l*.5,3.472,.139,l+.049,.583,.333)
      w.rect(0x58453d,l*.5,3.085,.024,l,.207)
      const count=i===12?10:4
      for(let j=0;j<count;j++){
        const x=(j+.5)*l/count
        panes(w,x,4.793,.068,l/count*.843,1.56,0xdbdcd6,0xc0caca)
        if(i!==12||x<9.172||x>20.123)panes(w,x,1.834,.047,1.314,1.481,stone,0x87887c,false)
      }
    }
  }
  if(!detail)return
  const east=venueWall(g,b,detail,skyWalk)
  for(const [a,d,c,h,width] of [[22.84,3.98,22.84,-5.593,8.146],[20.6,1.12,26.838,1.12,8.22],
    [26.3,.597,26.3,8.4,5.427],[15.882,-6.518,19.877,-4.411,4.152]]){
    const [x,,z]=east.point(a,0,d),[u,,v]=east.point(c,0,h)
    g.use('tar').strip(0xe4ddca,x,z,u,v,width,-.035,4.77,.093)
  }
  pavement(east,-21.998,-10,-21.998,26,2.371)
  const portal=entryFrame(g,b.porches[0],detail)
  const ridge=portal.point(0,3.227,.034)
  for(const sign of [-1,1]){
    const a=portal.point(sign,2.642,0),b=portal.point(sign,2.642,1.383),tip=portal.point(0,3.226,1.383)
    portal.batch.quad(0x733738,a,ridge,tip,b)
    portal.batch.quad(0x542a2a,b,tip,portal.point(0,2.64,1.383),b)
    portal.bar(0x352826,[sign,2.643,1.391],[0,3.228,1.391],.046)
  }
  portal.rect(0x543228,0,1.478,.041,1.723,2.822)
  portal.box(0x604e40,1.218,1.631,.104,.471,.634,.132)
  caption(portal,1.218,1.775,.181,.41,.154,'ЭШКИНИНА','#554035','#efebe4')
  caption(portal,1.218,1.527,.181,.351,.23,'2','#554035','#efebe4')
  const centre=b.doors.find(d=>d.tenants[0]?.source==='doverie12')
  if(centre){
    const w=entryFrame(g,centre,detail)
    steps(w,0,centre.stairs,true,0x9c9488)
    doors(w,0,.872,.063,2.655,2.52,0x553f35,0xd1d4c8)
    for(const sign of [-1,1]){
      w.box(0x794834,sign*1.627,2.22,.131,.554,2.898,.369)
      w.box(cream,sign*4.716,3.461,1.784,.062,.059,3.612)
    }
    for(const side of [-1,1]){
      const u=side*4.354
      w.cylinder(0x736353,u,.044,3.323,.049,3.873,.042,6)
      w.box(0x7d462f,side*3.761,.372,.748,1.937,.772,1.449)
      w.box(0x4c6030,side*3.761,.941,.795,1.785,.416,1.012)
    }
    w.box(0xe4cc9d,0,3.984,1.859,9.674,.477,3.718)
    w.rect(iron,0,3.743,3.727,9.665,.068)
    caption(w,0,4.02,3.744,3.661,.368,'Центр «Доверие»','#ece5cd','#396a44')
    pavement(w,-3.736,3.796,3.736,3.796,4.37)
    pavement(w,0,4.034,0,15.77,3.917)
  }
  const skyDoor=b.doors.find(d=>d.tenants[0]?.source==='sky17')
  if(skyDoor){
    const w=entryFrame(g,skyDoor,detail)
    w.rect(0x39312b,0,1.74,.042,6.2,3.5)
    doors(w,0,.082,.097,2.374,2.64,shadow,0xb6b9b1)
    for(const k of [-1,1]){
      w.rect(0x837163,k*1.698,1.569,.063,.732,2.226)
      panes(w,k*1.698,1.564,.085,.59,2.053,cement,0x828580)
      w.box(0x605b56,k*2.761,.237,.248,.779,.485,.436)
    }
    w.box(0x9d9586,0,.065,.361,4.818,.146,.748)
    w.box(0x7d7772,0,3.55,.99,6.246,.31,1.98)
    for(const sign of [-1,1])w.box(stone,sign*2.77,1.706,.178,.668,3.405,.356)
    caption(w,0,3.012,.077,3.186,.438,'СЕДЬМОЕ НЕБО   ↑ 17','#403934','#ede4c4')
    pavement(w,0,0,0,8.438,4.68)
  }
}
function rails(w,l,y,big){
  const n=Math.max(2,Math.round(l/(big?1.67:2.41)))
  const h=big?1.166:.824
  for(const off of [h,h*.683,h*.338]){
    if(!w.detail&&off<h)continue
    w.box(iron,l*.5,y+off,-.136,l+.021,.055,.064)
  }
  for(let j=0;j<=n;j++)
    w.box(iron,l*j/n,y+h*.5,-.136,.045,h,.064)
}
function elevated(g,b,detail,part){
  const {p,base,h}=part
  const batch=g.use('venue')
  batch.horizontal(0x938d80,part,h)
  batch.horizontal(shadow,part,base)
  for(let i=0;i<p.length/2;i++){
    const e=edge(p,i),w=venueWall(g,b,detail,e),l=e.length
    w.rect(aluminium,l*.5,(base+h)*.5,0,l,h-base)
    w.rect(iron,l*.5,base+.186,.019,l,.344)
    glint(w,l*.5,base+1.525,.039,l,2.29,sky)
    const n=Math.max(2,Math.round(l/1.683))
    for(let j=0;j<n;j++)
      w.rect(j%2?0x4a5357:shadow,l*j/n,base+1.525,.097,j%2?.037:.096,2.36)
    w.rect(cream,l*.5,h-.16,.052,l,.314)
    w.box(0x827965,l*.5,h+.088,-.078,l,.186,.193)
    if(detail){
      w.rect(iron,l*.5,h-.372,.062,l,.103)
      w.box(iron,l*.5,base-.034,-.112,l,.081,.235)
      for(let j=0;j<n;j++)
        w.bar(0x534c45,[(j+.5)*l/n,base-.119,0],[(j+.5)*l/n,base-.119,-2.16],.087,4)
    }
    rails(w,l,h,true)
  }
  const main=venueWall(g,b,detail,skyWalk)
  for(const k of [-1,1])for(const x of [-4.56,-.63,3.33]){
    main.bar(0x57524c,[x,49.65,-1.89+6.04*k],[x,52.65,-1.89+10.06*k],.239,5)
    main.bar(0x57524c,[-.65+6.071*k,49.66,x-1.42],[-.65+10.257*k,52.65,x-1.42],.24,5)
  }
  if(!detail)return
  // Split the roof joints at the lift block. A single line passing through
  // the core would be harmless to the GPU but would waste the close pass.
  for(let j=0;j<20;j++){
    const u=-11.61+j*1.126,d=-12.464+j*1.083
    for(const k of [-1,1]){
      main.rect(iron,u,55.711,-1.88+k*11.126,.04,.119)
      main.batch.quad(0x7f796e,main.point(u,55.806,-1.88+k*11.073),
        main.point(u+.027,55.806,-1.88+k*11.073),main.point(u+.027,55.806,-1.88+k*6.183),main.point(u,55.806,-1.88+k*6.183))
      main.batch.quad(0x7f796e,main.point(-.67+k*11.037,55.806,d),
        main.point(-.67+k*11.037,55.806,d+.028),main.point(-.67+k*6.383,55.806,d+.028),main.point(-.67+k*6.383,55.806,d))
    }
  }
}
function crown(g,b,detail,core,lower,cap){
  const batch=g.use('venue')
  outline(batch,core,core.base,core.h,shadow)
  for(const part of [lower,cap]){
    const {p,h,base}=part
    batch.horizontal(cement,part,h)
    batch.horizontal(iron,part,base)
    for(let i=0;i<4;i++){
      const e=edge(p,i),w=venueWall(g,b,detail,e),l=e.length
      w.rect(0x4f5152,l*.5,(h+base)*.5,-.284,l-.56,h-base)
      w.box(0x827b71,l*.5,base+.073,-.303,l,.151,.621)
      w.box(part===cap?cocoa:aluminium,l*.5,h-.104,-.392,l,.214,.79)
      if(!detail)continue
      for(let j=0;j<8;j++){
        w.box(0x69625b,(j+.5)*l/8,base-.108,-.43,.111,.237,.94)
        w.rect(iron,(j+.5)*l/8,base+.736,-.236,.058,1.35)
      }
      if(part===lower)rails(w,l,h,false)
    }
  }
  for(let i=0;i<4;i++){
    const e=edge(core.p,i),w=venueWall(g,b,detail,e),l=e.length
    w.rect(0xb9b4a9,l*.5,57.415,.037,l,3.126)
    w.rect(0x686459,l*.5,56.037,.066,l,.448)
    w.rect(0x78736a,l*.5,58.693,.106,l,.41)
    w.rect(cocoa,l*.5,64.5,.04,l,1.074)
    if(!detail)continue
    for(let j=0;j<9;j++){
      w.rect(0x817b72,j*l/9,57.488,.074,.044,2.539)
      if(i!==2&&j>1&&j<7){
        w.rect(0x40484b,(j+.5)*l/9,57.62,.088,1.264,1.083)
        w.rect(aluminium,(j+.5)*l/9,57.62,.104,.047,1.084)
      }
    }
    if(i===2){
      const x=l*.5
      doors(w,x,skyWalk.ground+.032,.087,1.934,2.446,iron,0x82959c)
      w.box(iron,x,58.349,.398,2.321,.269,.676)
      caption(w,x,58.347,.746,1.961,.206,'В ЗАЛ   ↓ 17','#403934','#ede4c4')
      w.box(0x493e32,x+1.564,57.241,.137,.504,.647,.111)
      caption(w,x+1.564,57.24,.216,.419,.298,'17','#72604c','#f5eede')
    }
    w.cylinder(shadow,1.73,core.h,-1.42,.077,2.21,.041,4)
    w.cylinder(iron,l*.5,core.h,-.439,.042,i===1?4.128:1.291,.021,4)
  }
}
export function towerFacade(g,b,detail){
  const [main,base,core,hall,lower,cap]=b.parts
  shaft(g,b,detail,main)
  lowWing(g,b,detail,base)
  elevated(g,b,detail,hall)
  crown(g,b,detail,core,lower,cap)
}
