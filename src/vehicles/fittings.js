import { shade } from '../render/mesh.js'

const seal=0x14191c,alloy=0xc0c0b9,metal=0x8c938f
const tau=Math.PI*2

// A small pressed lip catches a narrow strip of sky at the top of
// the wheel arch. The shadow just inside it stays put as the wheel turns.
export function archLips(b,side,w,spec,style,paint){
  if(style==='cross')return
  const r=spec.wheel+.054
  const point=(i,r,z,d)=>[side*(w+d),spec.wheel+r*Math.sin(i*Math.PI/12),z+r*Math.cos(i*Math.PI/12)]
  for(const z of [-spec.span/2,spec.span/2]){
    if(style==='pickup'&&z>0)continue
    for(let i=0;i<12;i++){
      const glow=.5+.46*Math.sin((i+.5)*Math.PI/12)
      const tone=shade(paint,.66+glow*.923)
      b.quad(tone,point(i,r+.033,z,.002),point(i+1,r+.033,z,.002),
        point(i+1,r+.008,z,.023),point(i,r+.008,z,.023))
      b.quad(0x161b1f,point(i,r+.008,z,.023),point(i+1,r+.008,z,.023),
        point(i+1,r-.009,z,-.038),point(i,r-.009,z,-.038))
    }
    const p=z+r+.034
    b.box(seal,side*(w-.094),.219,p,.185,.201,.037)
    b.box(0x262724,side*(w-.094),.285,p+.021,.17,.027,.014)
  }
}

export function wingMirror(b,s,base,y,z,paint,style){
  const origin=base+.114
  const old=style==='retro'
  const color=old?alloy:style==='cross'?seal:paint
  const corner=(u,v,t)=>[
    s*(origin+u*.098*t),y+v*.061*t,z-.02*u,
  ]
  const path=[[-1,-.4],[-.83,-.93],[.653,-1],[.938,-.741],[1,-.084],[.908,.768],[.68,.928],[-.663,1],[-1,.622]]
  const section=(i,off,k)=>{
    const p=corner(...path[i%path.length],k)
    p[2]+=off
    return p
  }
  for(let i=0;i<path.length;i++){
    const central=[s*origin,y,z-.076],mirror=[s*origin,y,z+.04]
    const ring=(mat,a,d,u,v)=>b.quad(mat,section(i,a,u),section(i+1,a,u),section(i+1,d,v),section(i,d,v))
    ring(color,.029,-.039,1,.958)
    ring(color,-.039,-.067,.958,.636)
    ring(seal,.029,.041,1,.911)
    b.quad(color,section(i,-.067,.636),section(i+1,-.067,.636),central,central)
    b.quad(0x9ca8a7,section(i,.041,.911),section(i+1,.041,.911),mirror,mirror)
  }
  b.box(old?metal:seal,s*(base+.007),y-.049,z,.141,.032,.058)
  b.box(seal,s*(base-.057),y-.064,z,.031,.083,.073)
}

function emblem(b,centerY,centerZ,r,flank,c,inner=.7){
  function pt(i,k){
    return [flank,centerY+r*Math.sin(i*tau/10)*k,centerZ+r*Math.cos(i*tau/10)*k]
  }
  for(let i=0;i<10;i++)b.quad(c,pt(i,1),pt(i+1,1),pt(i+1,inner),pt(i,inner))
}

export function coachwork(b,w,l,spec,variant,paint,style){
  const cross=style==='cross',vintage=style==='retro'
  const top=spec.sill?spec.sill:cross?1.002:variant===1?.815:variant===3?.87:.83
  const f=spec.span/2
  for(const s of [-1,1]){
    const x=s*(w+.006)
    // Fuel door, lock barrels and the rolled upper groove in the doors.
    if(s===1) {
      const z=variant===1?l-.344:l-.376,y=top-.138
      if(cross||vintage)emblem(b,y,z,.075,x,0x141516,.93)
      else{
        const at=(u,v)=>[x,y+u,z+v]
        const path=[[-.066,-.061],[-.066,.061],[-.049,.081],[.048,.081],[.066,.061],[.066,-.061],[.046,-.081],[-.049,-.081]]
        for(let i=0;i<8;i++){
          const a=path[i],d=path[(i+1)%8]
          b.quad(0x19191b,at(...a),at(...d),at(d[0]*.91,d[1]*.92),at(a[0]*.91,a[1]*.92))
        }
      }
    }
    const lock=cross?.391:.091
    emblem(b,top-.226,lock,.018,x,metal,.52)
    emblem(b,top-.226,lock,.011,x+s*.002,seal,0)
    const lip=(dz,dy,d)=>[x+s*d,top+dy,dz]
    const tip=f+.279
    b.quad(shade(paint,.58),lip(-tip,-.099,0),lip(tip,-.099,0),lip(tip,-.088,0),lip(-tip,-.088,0))
    b.quad(shade(paint,1.22),lip(-tip,-.088,0),lip(tip,-.088,0),lip(tip,-.08,-.003),lip(-tip,-.08,-.003))
    const hood=-l+.545
    b.box(shade(paint,.66),s*.612,top+.018,hood,.014,.006,.42)
    if(vintage||cross)continue
    b.box(seal,s*.558,.745,-l+.036,.449,.018,.052)
    b.box(0x424649,s*.553,.538,-l+.003,.427,.019,.064)
    b.box(0x2f3035,s*.553,.512,l-.014,.427,.024,.044)
    b.box(alloy,s*.565,.528,l+.01,.395,.011,.022)
    b.box(0x98a0a4,s*.557,.754,-l+.017,.399,.012,.044)
    for(const z of [-l,l]){
      const e=Math.sign(z)
      b.box(seal,s*.758,.386,z-e*.043,.177,.083,.099)
      b.box(metal,s*.761,.468,z-e*.046,.151,.009,.088)
    }
  }
  if(vintage||cross)return
  // Fine grille channels, a badge recess and moulded cowl air vents.
  for(let i=0;i<16;i++){
    const x=(i-7.5)*.043
    b.quad(0x333635,[x-.004,.517,-l-.006],[x+.004,.517,-l-.006],[x+.004,.731,-l-.006],[x-.004,.731,-l-.006])
    const z=variant===1?-1.26:-1.301
    b.quad(0x1e1f21,[x-.009,top+.025,z],[x+.009,top+.025,z],
      [x+.009,top+.025,z+.109],[x-.009,top+.025,z+.109])
  }
}
