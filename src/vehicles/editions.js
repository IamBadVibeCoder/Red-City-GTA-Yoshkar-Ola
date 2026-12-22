import { Color } from 'three'
import { shade } from '../render/mesh.js'
import fleet from './fleet.json' with {type:'json'}

const trim=0x171b20,steel=0x818b93,nickel=0xc2c3bd

// Fittings from tools/vehicles-parts.py. Three reserved face materials
// are replaced here so that all cars share one shader and no extra draws.
function insert(b,name,paint){
  const {p,f}=fleet[name]
  const coats={0x150000:paint,0x250000:shade(paint,1.3),0x350000:shade(paint,.62)}
  const c=new Color()
  for(let i=0;i<f.length;i+=4){
    const first=b.pos.length/3,mat=f[i]
    c.setHex(coats[mat]??mat)
    for(let k=1;k<4;k++){
      const n=f[i+k]*3
      b.vertex(p[n],p[n+1],p[n+2],c)
    }
    b.idx.push(first,first+1,first+2)
  }
}

function tag(b,role,c,x,y,z,w,h){
  b.quad(c,[x-w,y-h,z],[x+w,y-h,z],[x+w,y+h,z],[x-w,y+h,z],[role,0,role,0,role,1,role,1])
}
function round(b,c,x,y,z,r,inside,role=0,n=12){
  const p=(j,r)=>[x+r*Math.cos(j*Math.PI*2/n),y+r*Math.sin(j*Math.PI*2/n),z]
  for(let i=0;i<n;i++) b.quad(c,p(i,r),p(i+1,r),p(i+1,inside),p(i,inside),
    [role,0,role,0,role,1,role,1])
}

// A returning delivery truck is empty. On the outward leg the boxes
// sit on timber slats with two webbing straps tightened over the load.
function parcels(b,low){
  const width=.52,height=.404,depth=.638
  for(let i=0;i<3;i++){
    const x=(i-1)*.534
    for(const z of [1.124,1.781]){
      const box=(i+(z>1.3?1:0))%3
      const color=[0xb8976d,0x927351,0xa48664][box]
      if(low)b.box(color,x,1.294,z,width,height*2,depth)
      else{
        b.box(0x887151,x,1.086,z,width,height,depth)
        b.box(color,x,1.496,z,width,height,depth)
        b.box(0xbaa17d,x,1.698,z,.074,.005,depth+.005)
        for(const s of [-1,1]){
          const end=z+s*.321
          tag(b,0,0x896a46,x,1.639,end,.036,.059)
          if(z>1.3&&s===1){
            tag(b,0,0xbfb8a5,x+.103,1.492,end,.085,.067)
            tag(b,0,0x564f49,x+.111,1.536,end+.002,.066,.007)
            for(let k=0;k<8;k++){
              const shade=k%2===0?.003:.005
              tag(b,0,0x484742,x+.039+k*.012,1.477,end+.002,shade,.021)
            }
          }
        }
        if(i!==1){
          const sign=i===0?-1:1, side=x+sign*.262
          for(const j of [0,1]){
            const u=z-.235+j*.046
            const pt=(d,t)=>[side,t,u+d]
            b.quad(0x4a4030,pt(-.007,1.463),pt(.007,1.463),pt(.007,1.534),pt(-.007,1.534))
            b.quad(0x4a4030,pt(-.018,1.526),pt(.018,1.526),pt(0,1.552),pt(0,1.552))
          }
        }
      }
    }
  }
  for(const z of [1.102,1.754]){
    const tan=0xa35025
    b.box(tan,0,1.707,z,1.605,.012,.074)
    for(const s of [-1,1]){
      const mid=s*.802,edge=s*.936
      b.quad(tan,[mid,1.713,z-.036],[mid,1.713,z+.036],[edge,1.288,z+.036],[edge,1.288,z-.036])
      if(!low)b.box(0x585450,s*.866,1.506,z,.015,.076,.084)
    }
  }
}

export function cargo(b,paint,low){
  if(paint%3===2)parcels(b,low)
  if(!low){
    insert(b,'tipper',paint)
    return
  }
  b.box(trim,0,.574,1.434,1.108,.238,1.976)
  b.box(trim,0,.743,1.547,1.896,.197,1.797)
  b.box(0x736658,0,.829,1.547,1.832,.085,1.689)
  for(const s of [-1,1]){
    b.box(paint,s*.943,1.082,1.547,.061,.493,1.793)
    b.box(paint,0,1.082,1.547+s*.892,1.893,.493,.045)
    b.box(trim,s*.817,.444,1.943,.302,.497,.063)
    b.box(steel,s*.964,1.347,1.547,.036,.049,1.822)
    b.box(trim,s*.718,.56,2.426,.338,.186,.094)
    tag(b,4,0xb71917,s*.735,.571,2.481,.124,.063)
    const x=s*.975
    for(const y of [.974,1.111,1.233]) b.quad(shade(paint,.46),[x,y,.69],[x,y,2.409],[x,y+.021,2.409],[x,y+.021,.69])
  }
}

export function vintageTrim(b,style,l,paint,low){
  const cross=style==='cross',y=cross?.692:.617
  if(!low)insert(b,cross?'utility':'oldtimer',paint)
  else{
    b.box(trim,0,y,-l+.013,1.62,.292,.089)
    b.box(cross?steel:nickel,0,y+.144,-l-.03,1.6,.022,.026)
    b.box(trim,0,cross?.741:.632,l+.006,1.625,cross?.239:.172,.042)
    for(const h of [-.062,0,.061])tag(b,0,steel,0,y+h,-l-.036,.428,.009)
    for(const s of [-1,1]){
      round(b,nickel,s*.626,y,-l-.035,.13,.101)
      round(b,0xf5ecd1,s*.626,y,-l-.038,.101,.001,3)
      tag(b,0,0xfe962e,s*.697,y+(cross?.182:-.169),-l-.039,.071,.037)
      if(cross)tag(b,4,0xd71616,s*.712,.723,l+.045,.082,.169)
      else tag(b,4,0xc5291b,s*.617,.634,l+.044,.159,.059)
    }
    if(cross)for(const z of [-.169,.91])b.box(trim,0,1.736,z,1.41,.054,.083)
    tag(b,0,0xdad7cc,0,.613,l+.045,.264,.063)
    tag(b,0,trim,0,.613,l+.046,.208,.028)
  }
  for(const s of [-1,1]){
    const x=s*.908
    if(cross){
      // Black arch extensions and a visible inner lip on each wheel well.
      for(const end of [-1,1]){
        const n=low?8:16
        const at=(i,r,u)=>[x+u*s,.354+r*Math.sin(i*Math.PI/n),end*1.17+r*Math.cos(i*Math.PI/n)]
        for(let i=0;i<n;i++){
          b.quad(trim,at(i,.4,.034),at(i+1,.4,.034),at(i+1,.471,.009),at(i,.471,.009))
          if(!low)b.quad(0x303439,at(i,.471,.009),at(i+1,.471,.009),at(i+1,.479,-.015),at(i,.479,-.015))
        }
        b.box(0x15191e,end*.012+x,.329,end*1.17+.459,.104,.229,.053)
        b.box(trim,s*.762,.184,end*1.17+.407,.26,.238,.068)
      }
      b.box(trim,x,.312,0,.083,.176,1.511)
      b.box(steel,x*1.039,.264,0,.088,.038,1.537)
      b.box(trim,x,.645,-.037,.033,.036,2.017)
      b.box(trim,x*.926,.933,1.506,.071,.066,.442)
      b.box(0x34383b,s*.653,.434,-l-.036,.21,.091,.087)
      if(!low){
        const vent=(h,z)=>[x*.964,h,z]
        for(let i=0;i<5;i++){
          const z=1.338+.068*i
          b.quad(trim,vent(.978,z),vent(.978,z+.025),vent(1.039,z+.054),vent(1.039,z+.029))
        }
      }
    }else{
      for(const [z,len] of [[-1.812,.392],[0,1.908],[1.812,.392]]){
        b.box(nickel,x,.575,z,.024,.021,len)
        b.box(0x44494c,x,.558,z,.014,.013,len+.006)
      }
      for(const end of [-1,1]) {
        b.box(nickel,s*.473,.383,end*l,.07,.217,.092)
        b.box(trim,s*.473,.373,end*(l+.052),.049,.147,.037)
      }
    }
  }
  if(!low){
    for(let j=0;j<20;j++){
      const x=(j-9.5)*.045
      const y=cross?1.026:.855
      const z=cross?-1.137:-1.298
      b.quad(0x1d2123,[x-.009,y,z],[x+.009,y,z],[x+.009,y,z+.118],[x-.009,y,z+.118])
    }
    b.box(0x20272b,-.556,.191,l-.115,.088,.078,.297)
  }
}

export function patrolTrim(b,w,l,low,print){
  b.box(trim,0,2.208,-.71,1.231,.05,.257)
  b.box(nickel,0,2.277,-.71,.292,.102,.193)
  for(const s of [-1,1]){
    const x=s*(w+.021)
    b.box(0x1a4d8c,x,.911,0,.026,.228,4.212)
    b.box(0xe4eaf3,x,.852,0,.027,.012,4.222)
    b.box(0x15519b,0,.979,s*(l+.002),1.577,.091,.048)
    if(low){
      b.box(s===-1?0x9d1c1c:0x2257a1,s*.399,2.293,-.71,.472,.112,.214)
      continue
    }
    print(b,'ПОЛИЦИЯ',.025,s*(w+.038),.939,.304,0xe4ecf1,s)
    print(b,'12',.018,s*(w+.038),.942,-1.558,0xe4ecf1,s)
    // The rear compartment has short protection bars behind the pane.
    for(let j=0;j<7;j++){
      const z=.934+j*.123
      b.quad(0x272d32,[s*.9,1.287,z],[s*.9,1.287,z+.017],[s*.833,1.862,z+.017],[s*.833,1.862,z])
    }
  }
}
