import {random} from './mesh.js'

// Front gardens belong to the same near-field patch as the porch. Avoid
// accessory geometry in the opening reserved for the player and vehicles.
export function gardenPath(g,b,s,u,span){
  const lot=b.plot
  if(!lot||!g.world.nearest)return
  const side=b.id%2?1:-1
  const mid=(lot.x-s.x)*s.cos+(lot.z-s.z)*s.sin
  const gate={x:lot.x-s.sin*lot.offset,z:lot.z+s.cos*lot.offset}
  const street=g.world.nearest(gate.x,gate.z,37)
  const [a,,c]=s.point(u,0,.736)
  const path=g.use('soil')
  const y=-.006-(b.id%8)*.00035
  // The earth track meets the opening even on façades with an even number
  // of windows, where the actual door can be off centre by half a bay.
  function trail(x,z,X,Z,width,begin){
    const dx=X-x,dz=Z-z,len=Math.hypot(dx,dz)
    if(len<.2)return
    const u=dx/len,v=dz/len
    const p=(d,w)=>[x+u*d-w*v,y,z+v*d+w*u]
    const tex0=begin/4.7,tex1=(begin+len)/4.7
    path.quad(0xd2c3ad,p(-.09,-width),p(-.09,width),p(len+.07,width),p(len+.07,-width),
      [.751,tex0,.999,tex0,.999,tex1,.751,tex1])
  }
  trail(a,c,gate.x,gate.z,.722,0)
  if(street){
    const {x,z,d}=street
    const reach=d-street.s.r.width*.5+.2
    if(reach>0&&reach<21.5){
      const U=(x-gate.x)/d,V=(z-gate.z)/d
      let length=0
      for(let t=0;t<=reach;t+=.65){
        if(g.world.blocked(gate.x+t*U,gate.z+t*V,.45))break
        length=t+.65
      }
      if(length>.75)trail(gate.x,gate.z,gate.x+U*Math.min(length,reach),gate.z+V*Math.min(length,reach),.612,lot.offset)
    }
  }
  const number=b.addr?.split(', ').at(-1)
  if(number?.length<9&&/^\d/.test(number)&&g.sign){
    const x=u+((u<span-1.6)?1.02:-1.02),w=Math.max(.31,number.length*.12+.104)
    const [X,Y,Z]=s.point(x,2.079,.203)
    s.box(0xd6d2c3,x,Y,.17,w+.029,.293,.051)
    g.sign(number,X,Y,Z,-s.sin,s.cos,w,.27,b.id%4?'#26476b':'#245442')
    if(b.id%3!==1){
      s.box(b.id%3?0x526d78:0x653f33,x,1.36,.222,.319,.384,.138)
      s.rect(0x2d302f,x,1.464,.295,.242,.029)
      s.rect(0xafa99a,x,1.281,.295,.136,.047)
    }
  }
  // Old sleepers and short beds of spent flowers sit below the windows.
  const rng=random(b.id*2731)
  for(const sign of [side,-side]){
    if(rng()<.36)continue
    const x0=sign>0?Math.max(u,mid)+1.32:.55
    const x1=sign>0?span-.55:Math.min(u,mid)-1.32
    const length=Math.min(3.21,x1-x0)
    if(length<1.38)continue
    const x=(x0+x1)/2,d=1.04+rng()*.23
    const [X,,Z]=s.point(x,0,d)
    if(g.world.blocked(X,Z,.561))continue
    s.box(0x413322,x,.028,d,length,.12,.721)
    s.box(0x725742,x,.066,d+.36,length+.1,.194,.083)
    for(const dir of [-1,1])s.box(0x685247,x+dir*length*.5,.063,d,.082,.177,.779)
    const hue=[0x8d4932,0xc1913a,0x985e3b,0x745a2b][b.id%4]
    for(let i=0;i<5;i++){
      const left=x-length*.45+length*.18*i
      const z=d+(rng()-.5)*.49
      const h=.208+.169*rng()
      for(const dir of [-1,1]){
        const v=left+.15
        s.batch.quad(0x656132,s.point(v,.079,z),s.point(v+dir*.072,.079,z),
          s.point(v+dir*.19,h,z+.095),s.point(v+dir*.104,h-.044,z+.011),undefined,.42)
      }
      s.rect(hue,left+.244,h-.016,z+.114,.084,.085)
    }
  }
}
