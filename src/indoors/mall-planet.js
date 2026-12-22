import {mezzanine} from './mezzanine.js'
import {board} from './food-supermarket-front.js'

// The two public levels use one continuous stair flight. The third and fourth
// balustrades give the atrium its real depth. The directory serves the rest.
const both=[-1,1]
const chalk=0xf5ebda,concrete=0xdfd5c7,metal=0x9ea5a8,graphite=0x474843,blue=0xaac6ce
const rise=4.114,top=rise*2,third=rise*3
const left=-3.685,right=4.884,near=9.468,far=-8.621

function lift(r,deck,unit){
  const k=r.kit,z=-r.depth/2,x=0
  k.box(concrete,x,deck.rise+1.905,z+.248,7.17,3.813,.469)
  for(const s of both){
    const u=x+s*1.391
    k.box(graphite,u,deck.rise+1.326,z+.518,1.975,2.652,.158)
    for(const a of both){
      k.box(metal,u+a*.429,deck.rise+1.226,z+.606,.832,2.452,.035)
      k.box(0xc3c7c9,u+a*.679,deck.rise+1.226,z+.636,.058,2.381,.031)
    }
    k.box(graphite,u+s*1.079,deck.rise+1.33,z+.497,.145,.337,.089)
    k.lamp(0xdac5a5,u+s*1.079,deck.rise+1.373,z+.545,.084,.085,.023)
    const right=s>0&&unit
    const name=right?unit.tenant.name+'   ↑   '+unit.tenant.level+' этаж':'Все магазины'
    board(r,name,u,deck.rise+2.94,z+.511,2.321,.445,right?0xce5420:0x433f43,0,'#fff',true)
    r.portals.push({...(right?unit:{title:'Список заведений'}),x:u,z:z+1.421,r:1.291,ground:deck.rise})
  }
  deck.block(x,z+.381,7.18,.762)
  deck.upstairs={x:-1.391,z:z+1.421,ground:deck.rise}
}
function skyline(r){
  const {kit:k,height:h,profile:p}=r
  // Transverse span and roof lattice.
  for(let i=0;i<8;i++){
    const x=(i-3.5)*1.322
    k.lamp(i%2?0xa9d2e8:0xbad8e6,x,h-.219,0,1.292,.093,22.819)
    k.box(graphite,x+.661,h-.367,0,.098,.212,22.819)
  }
  for(let i=0;i<16;i++){
    const z=(i-7.5)*1.486
    k.box(graphite,0,h-.399,z,11,.162,.083)
    for(const a of both){
      k.box(metal,a*2.761,h-.423,z,5.613,.052,.09,0,a*.134)
      k.box(concrete,a*5.369,h-.645,z,.396,.779,.591)
    }
  }
  for(const y of [top,third]){
    for(const a of both){
      const hall=a*p.hall
      const length=(r.width/2-5.058)
      k.box(concrete,a*(r.width/2-length/2),y-.388,0,length,.776,r.depth)
      k.box(chalk,a*(r.width/2-length/2),y-.755,0,length,.102,r.depth)
      k.box(concrete,0,y-.388,a*(r.depth/4+5.669),10.188,.776,r.depth/2-11.338)
      k.box(chalk,hall,y+1.68,0,.143,3.49,r.depth)
      k.box(0x899ca1,hall-a*.094,y+1.193,0,.051,2.241,r.depth)
      for(let j=0;j<20;j++){
        const z=r.depth*((j+.5)/20-.5)
        k.box(0xfaf2db,hall-a*.15,y+1.174,z,.072,2.249,.063)
        k.box(metal,a*5.097,y+.563,z*.694,.054,1.126,.054)
        k.lamp(0xffeed9,a*8.01,y-.815,z,.514,.033,.267)
      }
      for(let i=0;i<9;i++)k.box(metal,(i-4)*1.24,y+.563,a*11.335,.055,1.126,.055)
      for(const h of [.255,.759,1.091]){
        k.box(h>1?graphite:metal,a*5.097,y+h,0,.076,.059,22.676)
        k.box(h>1?graphite:metal,0,y+h,a*11.333,10.188,.059,.069)
      }
      k.lamp(0xffe7c7,a*5.041,y-.651,0,.045,.095,22.658)
      k.lamp(0xffe7c7,0,y-.651,a*11.296,10.155,.095,.045)
    }
  }
}

export function planetary(r,thirdFloor){
  const k=r.kit
  const deck=mezzanine(r,{x:-5.791,width:2.271,start:6.575,end:-1.888,rise,
    count:25,left,right,near,far,
    slabTrim(a,b,c,d,y){
      if(a<=left&&b>=left||a<=right&&b>=right){
        k.box(0xa6a39f,(a+b)*.5,y+.006,c+.12,b-a,.012,.151)
      }
    },
    rail({ax,az,dx,dz,y,h,d,length,yaw,rake}){
      for(const [color,off,thick] of [[graphite,1.054,.103],[metal,.947,.055],[blue,.63,.078],[metal,.101,.091]]){
        k.box(color,ax+dx/2,y+off+h/2,az+dz/2,length,thick,.091,yaw,rake)
      }
      const n=Math.max(2,Math.ceil(d/1.003))
      for(let i=0;i<=n;i++)k.box(metal,ax+dx*i/n,y+.516+h*i/n,az+dz*i/n,.063,1.028,.058)
      if(!h)return
      k.box(0x595c5d,ax+dx/2,y+.178+h/2,az+dz/2,length,.329,.177,yaw,rake)
      k.box(0xf8f2d6,ax+dx/2,y+.068+h/2,az+dz/2,length,.066,.192,yaw,rake)
    },
    tread(x,z,y,w,d){
      k.box(graphite,x,y/2,z,w,y,d)
      k.box(0x8c9393,x,y-.016,z,w,.032,d)
      k.box(0xc4a965,x,y-.009,z+d*.442,w,.018,.036)
      for(const a of both)k.box(0xc3aa5e,x+a*w*.43,y+.003,z,.034,.009,d)
    },
  })
  const headroom=deck.headroom
  deck.headroom=(x,z,g)=>Math.min(top-.87,headroom(x,z,g))
  deck.labels=['Планета · Справочная','Планета · Лифты и магазины']
  const pane=r.profile.hall
  for(const s of both){
    const x=s*8.256
    for(const z of [-11.31,-4.963,2.517,10.832]){
      k.box(concrete,x,r.height/2,z,.537,r.height,.564)
      k.box(0xa2a39b,x,.154,z,.555,.312,.589)
      k.box(0xa2a39b,x,rise+.154,z,.555,.312,.589)
      k.lamp(0xfff0cc,x-s*.294,3.611,z,.043,.05,.535)
      r.block(x,z,.54,.572)
      deck.block(x,z,.54,.572)
    }
    k.box(chalk,s*pane,rise*.92,0,.232,.632,r.depth)
    k.box(chalk,s*pane,rise+3.457,0,.221,.617,r.depth)
    for(const y of [rise-.3,top-.86]){
      for(let i=0;i<10;i++){
        const z=r.depth*((i+.5)/10-.5)
        for(const x of [6.821,9.791])k.lamp(0xfff4df,x*s,y,z,.537,.049,.67)
      }
    }
    for(const y of [rise-.289,top-.86])for(let i=-1;i<=1;i++)
      k.lamp(0xffecd4,i*2.486,y,s*12.642,.683,.032,.679)
  }
  // Wayfinding falls within the eye line even when a short phone display
  // crops the top of the atrium. Neither landing closes the centre lane.
  k.box(0x413d42,deck.x,2.815,deck.start+.274,2.606,.539,.126)
  board(r,'↑   На второй этаж',deck.x,2.818,deck.start+.342,2.494,.423,0x413d42,0,'#fff',true)
  for(const a of both)k.box(metal,deck.x+a*1.09,3.449,deck.start+.274,.022,.86,.036)
  skyline(r)
  lift(r,deck,thirdFloor)
  return deck
}
