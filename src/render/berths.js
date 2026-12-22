export function catamaran(f,u,lemon,detail){
  const tint=lemon?0xe0a01e:0x214685,hull=lemon?0xf9cb3a:0xdad7c8,cap=lemon?0xf9d54d:0xeaeae1
  const y=-3.2,z=11.388
  if(!detail){
    f.box(hull,u,y+.174,z,1.56,.35,3.126)
    f.box(tint,u,y+1.528,z-.22,1.7,.083,1.824)
    return
  }
  const b=f.batch,at=(x,h,d)=>f.point(u+x,y+h,z+d)
  for(const k of [-1,1]){
    const a=k*.55
    // Same waterline and sheer as the controllable boat, five sections.
    const frames=[[-1.568,.171,-.08,.284],[-1.166,.259,-.199,.379],
      [.841,.251,-.161,.371],[1.428,.17,.047,.446],[1.709,.026,.338,.49]]
    let last
    for(const [d,w,h,t] of frames){
      const cross=[at(a-w,h+.046,d),at(a-w*.69,h,d),at(a+w*.69,h,d),at(a+w,h+.046,d),
        at(a+w,t-.143,d),at(a+w,t-.077,d),at(a+w*.73,t,d),at(a-w*.73,t,d),at(a-w,t-.077,d),at(a-w,t-.143,d)]
      if(last)for(let i=0;i<10;i++){
        b.quad(i===4||i===8?tint:i<3?0x574b46:hull,last[i],cross[i],cross[(i+1)%10],last[(i+1)%10],undefined,.797)
      }else b.quad(hull,cross[0],cross[3],cross[6],cross[7])
      last=cross
    }
    const x=k*.335
    f.box(cap,u+a,y+.386,z-1.189,.325,.058,.402)
    f.box(hull,u+x,y+.315,z-.512,.58,.21,.642)
    f.box(tint,u+x,y+.434,z-.492,.536,.071,.508)
    const slice=(d,h,w)=>[at(x-w,h,d-.059),at(x+w,h,d-.059),at(x+w,h,d+.059),at(x-w,h,d+.059)]
    const p=slice(-.795,.378,.262),q=slice(-.894,.832,.278),r=slice(-.931,.936,.221)
    for(let i=0;i<4;i++){
      const n=(i+1)%4
      b.quad(i===2?tint:cap,p[i],p[n],q[n],q[i],undefined,.774)
      b.quad(cap,q[i],q[n],r[n],r[i])
    }
    b.quad(cap,...r)
    f.box(0x5c5b5c,u+x,y+.181,z+.15,.502,.037,.818)
    f.box(hull,u+x,y+.327,z+.69,.498,.264,.296)
    for(const sign of [-1,1]){
      const e=k*.743,t=sign<0?-1.021:.593
      const strip=(x,d,h)=>[at(x-.012,h,d-.012),at(x+.012,h,d+.012)]
      const [m,n]=strip(e,-.716,.421),[o,p]=strip(e,t,1.54)
      b.quad(0x898e8f,m,n,p,o)
    }
    const strip=(a,h)=>[at(a,h,-1.122),at(a,h,.715)]
    const [l,r0]=strip(k*.867,1.529),[m,n]=strip(k*.46,1.59),[o,p0]=strip(0,1.623)
    b.quad(tint,m,n,r0,l);b.quad(tint,m,n,p0,o)
    b.quad(tint,l,r0,at(k*.867,1.476,.715),at(k*.867,1.476,-1.122))
  }
  for(const d of [-1.122,.715]){
    const edge=i=>{
      const x=-.867+i*.1445,t=1.626-.098*(x/.867)**2
      return [at(x,t,d),at(x,t-(i%2?.119:.056),d),at(x,t-(i%2?.132:.069),d)]
    }
    let previous=edge(0)
    for(let i=1;i<=12;i++){
      const next=edge(i)
      b.quad(tint,previous[0],previous[1],next[1],next[0])
      b.quad(cap,previous[1],previous[2],next[2],next[1])
      previous=next
    }
  }
  f.box(hull,u,y+.137,z-.139,1.261,.134,2.284)
  f.box(cap,u,y+.283,z-1.141,1.227,.096,.443)
  f.box(tint,u,y+.382,z+.102,.14,.205,1.466)
  f.box(0x443b3c,u,y+.681,z-.194,.044,.36,.065)
}
