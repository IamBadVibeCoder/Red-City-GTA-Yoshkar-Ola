import {aperture} from '../geo/soviet.js'
import {tileUV} from './district-textures.js'
import {residenceSeed} from './home-lights.js'
import {venueWall,doors,caption,pavement} from './venue-parts.js'
import {side,face,sash,stone,ivory,lead,cream} from './academic-base.js'
import {panel} from './retail-base.js'
import {AC} from './crossroads.js'

// Leninsky 19 and its two continuous wings on Volkova and Sovetskaya.
// The historic two-stage construction explains the offset of the arch.
// Roof junctions are shared by both blocks, even when only one is detailed.
const ochre=0xffe6c4,plaster=0xf9edd6,granite=0x9f846f,iron=0x403531,roof=0x817569
const westRidge=[101.754,15.46,451.031],eastRidge=[194.137,15.46,488.526]
const westTail=[91.827,15.46,476.414],eastTail=[185.19,15.46,511.189]
const archWest=[142.45,15.46,467.15],archEast=[146.85,15.46,468.9]
function ridges(g,b,w){
  const south=b.id===6220||b.id===6221,west=b.id===6221||b.id===6223
  const p=i=>[b.p[i*2],b.h,b.p[i*2+1]]
  const r=west?westRidge:eastRidge
  const q=(a,b,c,d=c)=>g.use('district').quad(roof,a,b,c,d,tileUV(10),.874)
  if(south){
    const t=west?westTail:eastTail
    q(p(0),p(1),r,t)
    q(p(1),p(2),r)
    q(p(2),p(3),t,r)
    q(p(3),p(0),t)
  }else if(west){
    q(p(1),p(2),r,archWest)
    q(p(2),p(3),r)
    q(p(3),p(0),archWest,r)
  }else{
    q(p(0),p(1),r)
    q(p(1),p(2),archEast,r)
    q(p(3),p(0),r,archEast)
    q(p(2),[144.9,b.h,460.7],archWest,archEast)
    q([140,b.h,473.6],p(3),archEast,archWest)
  }
  g.use('plain').horizontal(iron,b,b.h-.031)
  if(!w.detail)return
  for(let u=5;u<w.len-2;u+=10.451){
    w.box(0x968579,u,14.803,-6.412,1.05,2.079,.934)
    w.box(lead,u,15.861,-6.412,1.147,.119,1.115)
  }
}

function cap(w,main){
  const l=w.len,m=l*.5
  w.box(0xb8a387,m,12.875,.051,l+.154,.143,.252)
  w.box(cream,m,13.07,.113,l+.402,.239,.417)
  w.box(ivory,m,13.304,.164,l+.694,.214,.604)
  w.box(lead,m,13.458,.194,l+.721,.085,.697)
  if(main&&w.detail)for(let u=.414;u<l;u+=1.02)w.box(0xe4cfb3,u,13.126,.297,.263,.171,.171)
}

function stucco(w,main){
  // Align the stucco bands at the cornice. The old strips overlapped
  // by 121 mm, particularly visible on the untrimmed courtyard side.
  const fold=w.b.suburbHome==='folds53'
  const sovetskaya=main&&w.b.id===6220&&fold
  const lower=sovetskaya?0xd89a94:ochre,upper=sovetskaya?0xe9cd84:plaster
  const n=Math.max(Math.round(w.len/4.636),1)
  for(let j=0;j<n;j++){
    const u=(j+.5)*w.len/n
    face(w,main?lower:0xe9d8bd,u,fold?3.26125:3.291,0,w.len/n+.004,fold?6.7115:6.771,3,.917)
    face(w,main?upper:0xe8dbc4,u,fold?9.95475:9.924,0,w.len/n+.004,fold?6.6755:6.737,3,.962)
    face(w,sovetskaya?0x90392d:granite,u,.217,.022,w.len/n+.003,.493,7,.712)
  }
  if(main){
    const m=w.len*.5
    w.box(0xc5ac90,m,6.617,.024,w.len+.049,.148,.116)
    w.box(cream,m,6.711,.077,w.len+.174,.137,.216)
    if(w.detail){
      for(let y=.74;y<6.57;y+=.431)w.rect(sovetskaya?0xefcbc0:0xf6e2c6,m,y,.016,w.len,sovetskaya?.034:.019)
      w.box(0xc1a78c,m,3.734,.021,w.len+.05,.145,.176)
    }
  }
  cap(w,main)
}
function pilaster(w,u){
  w.box(ivory,u,9.718,.083,.392,6.076,.206)
  if(!w.detail)return
  for(const [y,h] of [[6.88,.18],[12.713,.167]]){
    w.box(0xcfbfa3,u,y-.083,.147,.453,.093,.239)
    w.box(cream,u,y,.137,.554,h,.273)
  }
}
function apartment(w,u,i,level,j,ornament){
  const y=1.941+3.163*level
  const wide=level===0?1.294:1.381,high=level===0?1.86:level===2?1.847:1.71
  const k=residenceSeed(w.b.id,i,j,level)
  if(ornament&&level===3){
    w.arch(stone,u,y-.983,.044,1.702,2.144,.638)
    w.arch(cream,u,y-.963,.056,1.649,2.081,.617)
    w.arch(0x423e35,u,y-.817,.069,1.409,1.789,.512)
  }
  const arch=ornament&&level===3
  const yy=arch?y-.139:y
  face(w,k%8===0?0xc2b3a5:0xeee7d4,u,yy,.084,wide,arch?1.469:high,20+k%10,.893,k)
  if(!w.detail)return
  w.rect(0xf7edd5,u,yy-high*.497,.096,wide+.135,.074)
  if(ornament){
    if(level<3)w.box(ivory,u,yy+high*.5+.08,.098,wide+.391,.144,.171)
    w.box(0xdac6a6,u,yy-high*.5-.061,.084,wide+.383,.101,.192)
  }
  if(k%11===1&&level>0)AC(w,u-.958,yy-.834,.073)
}
function archOpening(g,b,detail){
  const s=b.spans[0],y=s.base,t=6.548
  const a=aperture(s,0),e=aperture(s,1)
  const pt=(o,theta,top=false)=>{
    const u=o.r*Math.cos(theta)
    return [o.x+u*o.c,top?t:y+o.r*Math.sin(theta),o.z+u*o.s]
  }
  const stonework=g.use('venue')
  const n=18
  for(let i=0;i<n;i++){
    const f=i*Math.PI/n,k=(i+1)*Math.PI/n
    stonework.quad(i%3===1?0xab9a81:0xb8a88f,pt(a,f),pt(a,k),pt(e,k),pt(e,f),undefined,.714)
    for(const o of [a,e])stonework.quad(ochre,pt(o,f),pt(o,k),pt(o,k,true),pt(o,f,true))
  }
  for(const o of [a,e]){
    const sec=o===a?-1:1,angle=Math.atan2(o.s*sec,o.c*sec)
    const w=venueWall(g,b,detail,{...o,angle})
    const width=o.r*2
    face(w,plaster,0,(t+b.h)/2,0,width+.009,b.h-t,3,.936)
    for(const height of [8.263,11.429]){
      sash(w,0,height,.021,1.467,1.884,2,0xa9b8b8,true)
    }
    w.ring(0x998365,0,y,.034,o.r+.363,o.r,n,0,Math.PI)
    w.ring(ivory,0,y,.069,o.r+.312,o.r+.052,n,0,Math.PI)
    w.box(cream,0,6.729,.082,width+.45,.184,.236)
    w.box(cream,0,13.173,.115,width+.179,.441,.611)
    w.box(lead,0,13.444,.157,width+.25,.071,.721)
    w.box(0xe5cfaa,0,6.377,.108,.41,.612,.319)
    w.box(cream,0,6.544,.249,.538,.156,.168)
    for(const i of [-1,1]){
      const x=i*(o.r+.138)
      w.box(ivory,x,y*.5,.062,.293,y,.163)
      w.box(cream,x,y-.029,.082,.438,.191,.209)
      w.box(granite,x,.215,.081,.423,.534,.199)
      if(sec<0){
        pilaster(w,i*(o.r+.477))
        if(detail){
          const u=i*(o.r+.876)
          w.box(iron,u,3.426,.179,.331,.225,.261)
          w.rect(0xffe4a8,u,3.415,.337,.256,.141)
        }
      }
    }
    if(!detail)continue
    for(let i=1;i<n;i++){
      const v=i*Math.PI/n,q=r=>[r*Math.cos(v),y+r*Math.sin(v),.094]
      w.bar(0xbda88a,q(o.r+.062),q(o.r+.311),.016,4)
    }
    if(sec<0){
      caption(w,o.r+1.984,3.255,.156,1.158,.236,'ЛЕНИНСКИЙ ПРОСПЕКТ','#213d65')
      caption(w,o.r+2.802,3.255,.156,.363,.271,'19','#213d65')
    }
  }
}

const shops={
  961:['Доброланч','#35564a',0x325c40,21,3.672],
  962:['МТС','#c71a24',0xb9191c,20,2.922],
  963:['ВСЕИНСТРУМЕНТЫ.РУ','#f1f0ea',0xb72322,23,6.294,'#a82524'],
  964:['ИНТЕРИО','#46423b',0x47443d,9,5.296],
  965:['ЛЁД И ПЛАМЕНЬ','#285579',0x326795,20,6.216]
}
function shop(w,x,id){
  const [label,bg,tone,tile,width,ink]=shops[id]
  const end=id===961||id===962
  const h=2.591
  if(end){
    w.box(0xd5c4a6,x,2.831,.126,2.601,.199,.384)
    w.batch.quad(ivory,w.point(x-1.304,2.921,.29),w.point(x+1.304,2.921,.29),w.point(x,3.591,.29),w.point(x,3.591,.29))
    for(const k of [-1,1])w.bar(stone,[x+k*1.418,2.913,.314],[x,3.671,.314],.112,6)
    for(const k of [-1,1])w.box(ivory,x+k*1.121,1.381,.109,.219,2.867,.274)
  }
  doors(w,x,0,.131,1.913,h,0xd3cabb,0xd0d5d3)
  if(!end)w.box(lead,x,2.638,.386,2.787,.131,.973)
  const z=end?3.099:3.156
  w.box(tone,x,z,end?.43:.162,width+.113,.581,.281)
  caption(w,x,z,end?.588:.332,width,.541,label,bg,ink)
  if(id===963)w.rect(0xa41f1f,x,z-.297,.328,width,.073)
  if(w.detail){
    w.rect(cream,x+1.269,1.548,.161,.387,.421)
    w.rect(tone,x+1.268,1.614,.173,.329,.082)
    for(let k=0;k<4;k++)w.rect(iron,x+1.26,1.515-k*.041,.188,.269,.012)
    if(id===964)caption(w,x,2.713,.893,2.381,.209,'СТУДИЯ ДИЗАЙНА','#49433e')
  }
  for(const k of [-1,1]){
    const u=x+k*(end?2.283:2.706)
    if(u<1||u>w.len-1.027)continue
    w.arch(0xbdae97,u,.534,.028,1.923,2.36,.196)
    panel(w,k>0&&tile>=16?tile+8:tile,u,1.639,.073,1.725,2.069,0xfffcf4)
    if(w.detail)display(w,id,u,tone)
    w.rect(iron,u,1.629,.112,.083,2.173)
    w.rect(0x554435,u,2.251,.116,1.811,.067)
    w.box(ivory,u,.515,.085,1.996,.128,.214)
    if(w.detail){
      w.rect(iron,u-.852,1.639,.113,.063,2.099)
      w.rect(iron,u+.852,1.639,.113,.063,2.099)
      w.box(tone,u,2.693,.084,1.911,.091,.171)
    }
  }
}
// A shallow shop-window layer sits between the illuminated room and
// the mullions. It also distinguishes shops sharing a retail atlas cell.
function display(w,id,u,tone){
  const put=(c,x,y,l,h,d=.088)=>w.rect(c,u+x,y,d,l,h)
  put(0x664c39,0,.689,1.724,.254)
  for(const k of [-1,1]){
    const x=k*.429
    if(id===964){
      // A hanging fan of furnishing samples.
      for(let j=0;j<4;j++){
        const a=x-.219+j*.156
        put([0xbc9972,0x927c6a,0xb6b8ae,0x677278][j],a,1.385+j*.053,.147,1.205)
        put(0x5b4538,a,2.065+j*.053,.153,.036)
      }
    }else if(id===965){
      // Front-loading washers with recessed drums.
      put(0xddd8cc,x,1.218,.678,.825)
      put(0xafafa6,x,1.533,.676,.128,.097)
      put(0x373a38,x+.134,1.53,.237,.061,.101)
      w.ring(0x818384,u+x,1.164,.092,.218,0,9)
      w.ring(0x2d3539,u+x,1.164,.096,.183,0,9)
    }else if(id===962){
      for(const y of [1.124,1.573]){
        put(tone,x,y-.137,.774,.042)
        for(let j=-1;j<2;j++){
          put(iron,x+j*.193,y,.126,.236)
          put(j===0?0x537895:0x88706b,x+j*.193,y,.092,.196,.1)
        }
      }
    }else if(id===963){
      for(const y of [1.015,1.447]){
        put(0x3d4749,x,y,.728,.336)
        put(tone,x,y+.066,.669,.068,.095)
        put(0x56493a,x,y+.209,.251,.058)
        put(0xc5c9b0,x+.209,y-.076,.169,.069,.096)
      }
    }else{
      put(0xd0ab7c,x,.983,.701,.318)
      put(0x674433,x,1.087,.719,.141,.096)
      for(let j=-1;j<2;j++)put(0xd8d4c6,x+j*.169,1.213,.131,.163)
    }
  }
}
function edgeDoors(w){
  const {edge:e}=w,p=[]
  for(const d of w.b.doors){
    if(d.nx*e.nx+d.nz*e.nz<.968)continue
    const u=(d.x-e.x)*e.nz-(d.z-e.z)*e.nx
    if(u>0&&u<w.len)p.push({d,u})
  }
  return p
}
function tunnelWall(w){
  const m=w.len*.5
  for(let i=0;i<5;i++){
    face(w,0xd6c6ab,(i+.5)*w.len/5,1.92,.004,w.len/5+.002,3.905,3,.661)
    face(w,0x8e7563,(i+.5)*w.len/5,.187,.017,w.len/5+.002,.461,7,.534)
  }
  if(w.detail){
    w.box(0x7d6b64,m,2.697,.036,w.len,.057,.046)
    for(const u of [2.83,w.len-2.833]){
      w.box(iron,u,3.186,.071,.542,.244,.094)
      w.rect(0xe9ccb2,u,3.175,.127,.502,.163)
    }
  }
}
export function volkovQuarter(g,b,detail){
  const west=b.id===6221||b.id===6223,wing=b.id===6221||b.id===6220
  const primary=wing?west?2:0:1
  const main=side(g,b,detail,b.p,primary)
  ridges(g,b,main)
  if(b.id===6222)archOpening(g,b,detail)
  for(let i=0;i<4;i++){
    if(i===(wing?1:west?2:0))continue
    const street=i===primary,w=street?main:side(g,b,detail,b.p,i)
    if(!wing&&i===(west?0:2)){
      tunnelWall(w)
      continue
    }
    stucco(w,street)
    const records=edgeDoors(w)
    const n=Math.floor(w.len/2.917),pitch=w.len/n
    for(let j=0;j<n;j++){
      const u=pitch*(j+.5)
      const serial=(wing?west:!west)?j:n-j-1
      const ornament=street&&serial<3
      for(let level=0;level<4;level++){
        if(level===0&&records.some(r=>Math.abs(u-r.u)<(r.d.extra?1.88:4.584)))continue
        apartment(w,u,i,level,j,ornament)
      }
    }
    if(street){
      const start=(wing?west:!west)?0:w.len,dir=start===0?1:-1
      for(const x of [.324,3*pitch-.122])pilaster(w,start+dir*x)
      for(const x of [3*pitch+.272,w.len*.681]){
        const u=start+dir*x
        if(!records.some(r=>Math.abs(u-r.u)<3.618))w.cylinder(lead,u,.025,.151,.067,13.286,.066,6)
      }
      const width=wing?west?7.141:6.368:6.837
      pavement(w,-.224,width*.5,w.len+.221,width*.5,width+.113,0xc3b192,-.006)
      if(detail&&wing){
        const x=start+dir*1.072
        caption(w,x,3.347,.191,1.074,.211,west?'улица Волкова':'Советская улица','#32476b')
        caption(w,x,3.077,.19,.542,.265,west?'147':'154','#32476b')
      }
    }else if(records.length)pavement(w,-.141,1.378,w.len+.161,1.378,2.86,0xb7aa96,-.012)
    for(const r of records)if(shops[r.d.id])shop(w,r.u,r.d.id)
  }
}
