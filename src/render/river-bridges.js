import * as T from 'three'
import {localModel} from './local-spans.js'
import {spanHeight,treadCount} from '../geo/river-bridges.js'
import {Wall,metal} from './masonry.js'
import {DistrictBatch} from './district-batch.js'

const iron=0x252c2f, steel=0x606a79, cream=0xeee7d7, bronze=0x804d3f,
  stone=0x9d938a, dull=0x606164, granite=0x754942, plinth=0x65595a

// Draw only once at the segment midpoint. The short approach join on the
// Theatre bridge is an OSM routing node and not a separate deck.
export function spanPaving(group,s){
  const b=group.world.sites.riverBridges.find(b=>b.id===s.r.river)
  if(!b.walk||s.len<3)return
  const slab=group.use(b.id===4557?'tar':'paving'),n=Math.ceil(b.length/2.5),L=b.length
  const p=(t,v)=>[b.x0+t*b.c-v*b.s,b.deck(t)+.031,b.z0+t*b.s+v*b.c]
  const rows=b.id===4557?[[b.left,b.right,0xfaf5ef]]:[
    [b.left,b.left+.397,0xbda597],[b.left+.397,b.right-.397,0xe7d2c3],[b.right-.397,b.right,0xbda597]]
  for(const [a,d,tone] of rows)for(let i=0;i<n;i++){
    const t=L*i/n,u=L*(i+1)/n,w=(d-a)/2.793
    slab.quad(tone,p(t,a),p(t,d),p(u,d),p(u,a),[0,t/2.793,w,t/2.793,w,u/2.793,0,u/2.793])
  }
}
function abutment(f,t,bottom,top,v,a,b,cap,k=.769){
  const p=(i,j,y,s)=>f.point(t+a*.5*i*s,y,v+b*.5*j*s)
  for(const side of [-1,1]){
    f.batch.quad(cap,p(-1,side,bottom,1),p(1,side,bottom,1),p(1,side,top,k),p(-1,side,top,k))
    f.batch.quad(cap,p(side,-1,bottom,1),p(side,1,bottom,1),p(side,1,top,k),p(side,-1,top,k))
  }
}
function upright(f,color,t,y,v,h,w){
  f.rect(color,t,y+h*.5,v,w,h)
  f.batch.quad(color,f.point(t,y,v-w*.5),f.point(t,y,v+w*.5),f.point(t,y+h,v+w*.5),f.point(t,y+h,v-w*.5))
}
function handrail(f,color,a,b,v,start,end,width,height){
  const p=(t,s,d)=>f.point(t,s,v+d)
  f.batch.quad(color,p(a,start,-width),p(a,start,width),p(b,end,width),p(b,end,-width))
  for(const d of [-width,width])f.batch.quad(color,p(a,start,d),p(a,start-height,d),p(b,end-height,d),p(b,end,d))
}
function ornament(f,b,v,a,c,detail,white=false,y0=0){
  const paint=white?cream:iron,span=c-a
  const count=Math.ceil(span/(detail?(b.walk?2.16:2.44):11))
  for(let i=0;i<count;i++){
    const x=a+i*span/count,z=a+(i+1)*span/count,y=b.deck(x,v)+y0,h=b.deck(z,v)+y0
    handrail(f,paint,x,z,v,y+1.164,h+1.164,.051,.069)
    if(!detail)continue
    handrail(f,paint,x,z,v,y+.194,h+.194,.039,.055)
    upright(f,paint,x,y+.017,v,1.227,.092)
    if(white){
      for(let j=1;j<=9;j++){
        const t=x+(z-x)*j/10
        upright(f,0xd5d9de,t,b.deck(t,v)+y0+.17,v,.951,.038)
      }
      if(i%4===0)f.box(0xcfd4d9,x,y+.605,v,.209,1.15,.202)
    }else{
      f.box(0x3e3735,x,y+1.234,v,.123,.119,.133)
      const p=z-x
      for(let j=0;j<4;j++){
        const t=x+(j+.5)*p*.25,k=b.deck(t,v)+y0
        f.ring(iron,t,k+.662,v,p*.166,p*.15,8,0,Math.PI*2,1.296)
        f.rect(iron,t,k+.28,v,.06,.142)
        f.rect(iron,t,k+1.054,v,.063,.151)
        if(i%3===0){
          f.rect(iron,t,k+.648,v,.028,.843)
          f.ring(iron,t,k+.674,v,.084,0,5)
        }
      }
    }
  }
}
function deck(f,b,detail){
  const {joints,left,right,width,deck:height}=b,theatre=b.id===4557,gogol=b.id===4242
  const main=theatre?steel:gogol?0xb7ab92:bronze,lip=theatre?0x46525e:gogol?plinth:0x5b392f
  const cnt=detail?13:5
  for(let i=1;i<joints.length;i++){
    const begin=joints[i-1],len=joints[i]-begin
    for(let j=0;j<cnt;j++){
      const a=begin+j*len/cnt,c=begin+(j+1)*len/cnt,ya=height(a)+.008,yc=height(c)+.008
      const p=(t,y,v)=>f.point(t,y,v)
      f.batch.quad(0x948e86,p(a,ya,left),p(a,ya,right),p(c,yc,right),p(c,yc,left))
      const thick=theatre?.937:.337
      f.batch.quad(lip,p(a,ya-thick,left),p(a,ya-thick,right),p(c,yc-thick,right),p(c,yc-thick,left))
      for(const k of [-1,1]){
        const v=k*(width*.5+.047)
        const bend=t=>Math.max(0,Math.abs((t-begin)/len*2-1)-.474)/.526
        const lower=(t,y)=>y-thick-(theatre?1.035:.931)*bend(t)**1.39
        const da=lower(a,ya),dc=lower(c,yc)
        f.batch.quad(main,p(a,ya+.047,v),p(c,yc+.047,v),p(c,yc-thick,v),p(a,ya-thick,v))
        handrail(f,main,a,c,v,da+.101,dc+.101,.091,.143)
        if(theatre)f.batch.quad(main,p(a,da,v),p(c,dc,v),p(c,yc-.911,v),p(a,ya-.911,v))
        if(detail){
          upright(f,lip,a,da,v+.043*k,ya-da,.095)
          if(theatre){
            upright(f,0x596373,(a+c)*.5,(da+dc)*.5,v+.052*k,(ya+yc-da-dc)*.5,.075)
            handrail(f,0x333e4b,a,c,v+k*.056,ya-.203,yc-.203,.078,.073)
          }else if(gogol&&bend(c)>.21)f.bar(0x766c62,[a,da,v],[c,yc-.334,v],.064,4)
        }
      }
    }
  }
  const railStart=theatre?2.36:gogol?1.031:0
  for(const sign of [-1,1]){
    const v=sign*(width*.5+.047)
    if(theatre){
      const n=detail?36:14
      for(let i=0;i<n;i++){
        const a=railStart+i*(b.length-railStart*2)/n,c=railStart+(i+1)*(b.length-railStart*2)/n
        handrail(f,0x95969a,a,c,v,height(a)+.333,height(c)+.333,.163,.347)
      }
    }
    ornament(f,b,v,railStart,b.length-railStart,detail,theatre,theatre?.182:0)
    if(!theatre)continue
    for(const light of b.underlights)if(Math.sign(light.v)===sign&&detail){
      f.box(0x353c47,light.t,light.y,v+sign*.115,.54,.651,.151)
    }
  }
  const graniteTone=theatre?0x88847e:gogol?plinth:granite
  for(const t of joints){
    const end=t===0||t===b.length,h=height(t),cap=h-(end?.737:theatre?2.091:1.381)
    const w=width*(end?1.154:theatre?1.327:.77)
    abutment(f,t,-3.723,cap-.12,0,end?3.189:2.347,w,graniteTone,end?.868:.811)
    f.box(graniteTone,t,cap-.121,0,end?3.078:2.371,.387,w*.942)
    if(end)continue
    if(theatre){
      const wall=new Wall(f.batch,b.at(t).x,b.at(t).z,b.angle+Math.PI*.5)
      for(const k of [-1,1])for(const i of [-2,-1,1,2])
        wall.bar(dull,[i*.139,-3.22,k*1.153],[i*1.7,cap-.178,k*.997],.039,4)
    }else{
      f.box(graniteTone,t,cap-.829,0,2.073,1.626,w*.898)
      f.box(graniteTone,t,cap-1.715,0,2.329,.162,w)
      for(const k of [-1,1]){
        const v=k*(width*.5+.047)
        f.box(lip,t,cap+.584,v,.416,1.187,.284)
        f.bar(lip,[t,cap+.025,v],[t,h-.224,k*.347],.114,4)
      }
    }
  }
}
function stairs(f,b,detail){
  const {width,deck,length}=b
  for(const side of [0,1]){
    const n=side?b.last:b.first,end=side?length:0,k=side?1:-1
    const back=1.325,front=n-.63,depth=front-back,count=treadCount
    f.box(stone,end+k*back*.5,b.rise*.5,0,back+.12,b.rise+.019,width)
    f.box(0xab9987,end+k*(n-.314),.009,0,.672,.043,width)
    for(let j=0;j<count;j++){
      const d=back+(j+.5)*depth/count,t=end+d*k,h=deck(t)+.024
      f.box(0xaf9e91,t,h*.5,0,depth/count+.007,h,width)
      if(detail)f.box(0xd0bfb0,t+k*(depth/count*.5-.064),h+.006,0,.137,.018,width)
    }
    for(const sign of [-1,1]){
      const v=sign*(width*.5+.047),a=end+k*(b.id===4242&&k===sign?1.032:0),c=end+k*back,d=end+k*front
      handrail(f,metal,a,c,v,b.rise+.976,b.rise+.976,.047,.061)
      handrail(f,metal,c,d,v,b.rise+.976,.976,.047,.061)
      for(let i=0;i<=6;i++){
        const t=c+(d-c)*i/6
        upright(f,metal,t,deck(t),v,1.023,.074)
      }
      if(detail){
        handrail(f,metal,c,d,v,b.rise+.352,.352,.039,.044)
        const x=v-sign*.385
        // The narrow wheel run is flush with the landings at both ends.
        handrail(f,0xc0ad9b,c,d,x,b.rise+.073,.073,.309,.116)
      }
    }
  }
}
function ramps(f,b,detail){
  const p=(t,y,v)=>f.point(t,y+.042,v)
  for(const r of b.ramps){
    const {lo,hi,a,c,start,end}=r
    const ramp=(t,u,y,h)=>{
      f.batch.quad(0xa39387,p(t,y,a),p(t,y,c),p(u,h,c),p(u,h,a))
      for(const v of [a,c])f.batch.quad(0x756558,p(t,y,v),p(u,h,v),p(u,-.789,v),p(t,-.789,v))
    }
    if(r.flat)ramp(lo+.003,hi-.003,start+.001,end+.001)
    else{
      const l=r.t<r.u?start:end,h=r.t<r.u?end:start
      ramp(lo,lo+2,l,l);ramp(lo+2,hi-2,l,h);ramp(hi-2,hi,h,h)
    }
  }
  for(const r of b.rampRails){
    const {t,v,u,q}=r
    const count=Math.ceil(Math.hypot(u-t,q-v)/(detail?2.25:7))
    let last
    for(let i=0;i<=count;i++){
      const a=t+(u-t)*i/count,d=v+(q-v)*i/count,h=spanHeight(b,a,d)
      if(last)f.bar(metal,last,[a,h+1,d],.037,4)
      upright(f,metal,a,h,d,1,.053)
      last=[a,h+1,d]
    }
  }
}
function lampHeads(f,b,lit,detail){
  const {angle}=f
  for(const light of b.lamps){
    const {x,y,z,t,v,k}=light
    if(light.arm){
      const direction=Math.sign(v),color=0xc9ccca,base=b.deck(t)
      const a=v-direction*.082
      if(detail){
        f.cylinder(color,t,base+.213,a,.087,5.346,.068,7)
        f.cylinder(dull,t,base+.321,a,.112,.184,.103,6)
        const path=[[0,5.49],[.046,5.771],[.191,5.916],[.361,5.998],[.712,6.037],[1.511,6.056]]
        for(let i=1;i<path.length;i++){
          const point=([d,h])=>[t,base+h,a-d*direction]
          f.bar(color,point(path[i-1]),point(path[i]),.056,5)
        }
      }else{
        f.box(color,t,base+2.981,a,.109,5.947,.109)
        f.box(color,t,base+5.967,(a+light.d)/2,.083,.086,1.612)
      }
      f.box(0x9ca5ae,t,y+.066,light.d,.273,.072,1.081)
      lit.box(0xe4f2ff,x,y,z,.204,.063,.906,angle)
      continue
    }
    if(k<0){
      const base=b.deck(t)
      if(detail){
        f.cylinder(iron,t,base,v,.119,.313,.122,6)
        f.cylinder(iron,t,base+.287,v,.104,.547,.077,6)
        f.cylinder(iron,t,base+.822,v,.067,3.151,.053,6)
        for(const sign of [-1,1])f.bar(iron,[t,base+3.516,v],[t+sign*.324,base+4.016,v],.042,4)
      }else upright(f,iron,t,base,v,4.102,.104)
    }
    if(detail){
      f.cylinder(iron,t+k*.324,y-.261,v,.053,.131,.126,5)
      f.cylinder(iron,t+k*.324,y+.216,v,.231,.14,.088,5)
      f.cylinder(iron,t+k*.324,y+.356,v,.064,.083,.026,5)
      lit.cylinder(0xffedc4,x,y-.154,z,.117,.383,.186,5,angle)
    }else lit.box(0xffedc4,x,y,z,.292,.382,.312,angle)
  }
  for(const {x,y,z,t,v,color} of b.underlights){
    const sign=Math.sign(v)
    if(b.id===4557)lit.box(color,x-b.s*sign*.213,y,z+b.c*sign*.213,.361,.453,.064,angle)
    else{
      lit.box(color,x-b.s*sign*.094,y,z+b.c*sign*.094,.353,.128,.202,angle)
      if(detail){
        const top=b.deck(t)-.315
        const dist=t<b.length*.5?b.joints[1]:b.joints[2]
        const a=t-.408,c=t+.408
        for(const q of [-1,1]){
          const u=t+q*1.387
          lit.quad(color,f.point(t,y-.037,v),f.point(u,top,v),f.point(u,top+.035,v),f.point(t,y+.004,v))
        }
        if(t===dist)lit.quad(color,f.point(a,y,v),f.point(c,y,v),f.point(c,y-.061,v),f.point(a,y-.061,v))
      }
    }
  }
}
function roadbed(f,b,detail){
  const {left,right,outer,joints,length:L}=b,first=b.id===92,varak=b.id===117
  const middle=b.median??0
  const concrete=first?0xb7b0a5:0xa6a7a3,beam=first?0x708393:0x727674
  const segments=Math.ceil(L/(detail?2.36:9.12))
  // Steel double-wave safety barrier with intermittent reflectors.
  const crash=(v,sign,start,center=false)=>{
    for(let i=0;i<segments;i++){
      const a=start+(L-2*start)*i/segments,d=start+(L-2*start)*(i+1)/segments
      const y=b.deck(a,v),h=b.deck(d,v)
      const ribbon=(color,h0,h1,q=0,s=0)=>{
        f.batch.quad(color,f.point(a,y+h0,v+q),f.point(a,y+h1,v+s),f.point(d,h+h1,v+s),f.point(d,h+h0,v+q))
      }
      const offset=sign*.12
      if(center)ribbon(0x918b82,-.04,.367,-sign*.04,-sign*.04)
      ribbon(0xb9c3c4,.368,.702,offset,offset)
      if(!detail)continue
      ribbon(0x798590,.475,.538,offset+sign*.003,offset*1.36)
      ribbon(0xe4e9e9,.538,.587,offset*1.36,offset+sign*.003)
      ribbon(0xcfd4d3,.702,.728,offset,0)
      upright(f,0x697275,a,y,v,.717,.102)
      if(i%4===0){
        f.rect(i%8===0?0xd85e42:0xe6e7dc,a,y+.594,v+offset*1.721,.13,.083)
        f.rect(dull,a,y+.816,v,.185,.049)
      }
    }
  }
  for(const sign of [-1,1]){
    const v=sign>0?right:left,k=sign>0?1:0
    const a=outer[k],limit=middle+sign*b.gap*.5
    const width=Math.abs(v-limit),center=(v+limit)*.5
    // Each half has a fascia, underside and separate inner edge.
    for(let i=0;i<segments;i++){
      const t=L*i/segments,u=L*(i+1)/segments
      const y=b.deck(t,v),h=b.deck(u,v),m=b.deck(t,limit),n=b.deck(u,limit)
      const p=(x,z,q)=>f.point(x,z,q)
      f.batch.quad(concrete,p(t,y+.012,v),p(t,y-.364,v),p(u,h-.364,v),p(u,h+.012,v))
      f.batch.quad(0x696b69,p(t,y-.364,v),p(t,m-.364,limit),p(u,n-.364,limit),p(u,h-.364,v))
      if(b.gap)f.batch.quad(0x8c8983,p(t,m-.364,limit),p(t,m,limit),p(u,n,limit),p(u,n-.364,limit))
      if(detail){
        f.batch.quad(0x8d8982,p(t,y-.305,v+sign*.037),p(t,y-.136,v),p(u,h-.136,v),p(u,h-.305,v+sign*.037))
        if(i%3===0)f.box(0x67696a,t,(y+m)*.5-.489,center,.217,.32,width*.978)
      }
    }
    for(let i=1;i<joints.length;i++){
      const t=joints[i-1],s=joints[i],length=s-t
      const count=detail?7:4
      for(let j=0;j<count;j++){
        const u=t+j*length/count,x=u+length/count
        const base=q=>b.deck(q,v)-.564-(first?.451:.714)*((q-(s+t)*.5)/(length*.5))**2
        const z=base(u),y=base(x),d=v-.443*sign
        f.batch.quad(beam,f.point(u,b.deck(u,v)-.304,d),f.point(u,z,d),f.point(x,y,d),f.point(x,b.deck(x,v)-.304,d))
        if(!detail)continue
        upright(f,0x5d686e,x,y,d,b.deck(x,v)-.309-y,.068)
        f.batch.quad(dull,f.point(u,z,d-.11),f.point(u,z,d+.11),f.point(x,y,d+.11),f.point(x,y,d-.11))
      }
    }
    if(first)ornament(f,b,v,.194,L-.194,detail,false,.054)
    else{
      for(let j=0;j<segments;j++){
        const t=L*j/segments,u=L*(j+1)/segments
        const y=b.deck(t,v),h=b.deck(u,v)
        handrail(f,0x757f82,t,u,v,y+1.141,h+1.141,.053,.085)
        if(!detail)continue
        handrail(f,0x787c79,t,u,v,y+.173,h+.173,.041,.068)
        for(let i=0;i<7;i++){
          const x=t+(u-t)*i/7
          upright(f,0x687372,x,b.deck(x,v)+.137,v,.966,i%7?.033:.096)
        }
      }
    }
    crash(a,-sign,1.62)
    if(b.median!=null)crash(limit+sign*.109,sign,1.21,true)
    for(const t of first?joints:joints.slice(1,-1)){
      const top=b.deck(t,center)-.964
      if(varak)f.cylinder(0x8c8177,t,-3.872,sign*3.611,.692,top+3.872,.753,9)
      else if(first&&(t===joints[0]||t===joints.at(-1)))
        f.box(concrete,t,(top-3.693)*.5,center,2.486,top+3.693,width*.946)
      else abutment(f,t,-3.747,top,center,2.38,width*.732,0x807970,1.116)
      f.box(0x877f79,t,top+.248,center,2.762,.573,width*.957)
      if(detail)for(let i=-1;i<=1;i++)
        f.box(0x454947,t,top+.541,center+width*.328*i,1.55,.186,1.164)
    }
  }
}
export function bridgeModel(solid,b,detail,light){
  const f=new Wall(solid,b.x0,b.z0,b.angle)
  if(b.local)return localModel(f,b,detail)
  if(!b.walk)return roadbed(f,b,detail)
  deck(f,b,detail)
  if(b.first)stairs(f,b,detail)
  if(b.ramps.length)ramps(f,b,detail)
  lampHeads(f,b,light,detail)
}
function draw(b,detail){
  return (solid,_,group)=>{
    const lit=new DistrictBatch()
    bridgeModel(solid,b,detail,lit)
    if(!lit.count)return
    const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
    const lamp=lit.build(mat,group,false,false)
    lamp.userData.ownMaterial=true
    return minutes=>{
      const night=minutes<425||minutes>=1070
      mat.color.setScalar(night?1.961:.516)
    }
  }
}
export function bridges(world){
  const all=[...(world.sites.riverBridges||[]),...Object.values(world.sites.localSpans||{})]
  return all.map(b=>[
    b.name,b.x,b.z,b.walk?251+b.length*.402:259,draw(b,true),draw(b,false)
  ])
}
