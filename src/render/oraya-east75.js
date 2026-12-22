import {Wall} from './masonry.js'
import {course} from './grade-bands52.js'
import {residenceSeed} from './home-lights.js'
import {venueWall,caption,doors,steps} from './venue-parts.js'

const ivory=0xeee9da,taupe=0xb6aea1,iron=0x494647,red=0x984e35
function pane(w,s,face,x,y,width,h,seed,d=.058){
  face(w,width>1.91?30+seed%10:20+seed%10,ivory,x,y,d,width,h,.939,seed)
  if(s.detail)s.box(0xc9c5b9,x,y-h/2-.022,d+.055,width+.14,.078,.152)
}
// The projecting lintels and staggered jambs survive on the street
// elevation. The upper windows only have a short brick sill.
function enclosed(s,w,face,u,lo,seed,grey){
  const tone=grey?0xc2c4c6:0xdbc998
  const depth=.936
  s.box(0x70685c,u,lo+.097,.491,3.051,.193,1.067)
  s.box(tone,u,lo+.664,depth,2.966,1.061,.103)
  if(s.detail){
    if(grey)for(let k=-13;k<=13;k++)s.rect(0xa6a6a7,u+.105*k,lo+.666,1.003,.016,.963)
    else for(let j=1;j<=6;j++)s.rect(0xa4966c,u,lo+.144+j*.151,1.003,2.955,.018)
  }
  for(const k of [-1,1]){
    s.box(tone,u+k*1.468,lo+.653,.508,.074,1.016,1.008)
    s.box(0x807d72,u+k*1.456,lo+1.972,.456,.034,1.649,.912)
    s.box(ivory,u+k*1.456,lo+1.972,.951,.074,1.649,.075)
  }
  for(let k=-1;k<=1;k++)pane(w,s,face,u+k*.964,lo+1.977,.964,1.669,seed+k,1.014)
  s.box(0x665f55,u,lo+2.861,.527,3.163,.118,1.118)
}
function yellowBlock(w,s,face,b,i,L){
  const plinth=.554,rise=(b.h-plinth)/2
  course(face,w,7,0x876f60,L,(plinth-.192)/2,.022,plinth+.192)
  const older=b.id===874,front=i===(b.id===5720?6:2)
  const grid=front&&older?12:Math.max(1,Math.round(L/3.369))
  const porches=b.porches.filter(p=>p.i===i)
  for(let k=0;k<2;k++){
    const bottom=plinth+k*rise,y=bottom+rise*.475
    course(face,w,1,b.id===5720?0xd4c4a4:0xd9caaa,L,bottom+rise/2,0,rise)
    if(L<6.1)continue
    for(let j=0;j<grid;j++){
      const u=(j+.5)*L/grid,seed=residenceSeed(b.id,i,j,k)
      if(!k&&porches.some(p=>Math.abs(p.u-u)<2.205))continue
      if(front&&older&&k&&j%3===1){
        enclosed(s,w,face,u,bottom,seed,j!==4)
        continue
      }
      const wide=older?j%3===1:j%3===0,span=wide?1.722:1.209,height=k?1.577:1.634
      if(front)s.rect(older?0x9d8c6b:red,u,y-height/2-.089,.047,span+.219,.147)
      pane(w,s,face,u,y,span,height,seed)
      if(!front||k)continue
      const top=y+height/2
      if(older){
        s.box(0xc0ad8e,u,top+.138,.072,span+.326,.153,.177)
        if(j===5)s.rect(0x9c6a37,u,y,.096,.073,height)
        continue
      }
      for(const sign of [-1,1]){
        const v=u+sign*(span/2+.065)
        s.rect(red,v,y,.044,.127,height)
        if(s.detail)for(let t=0;t<8;t++)s.rect(red,v+sign*.09,y-.68+t*.195,.049,.075,.097)
      }
      s.box(red,u,top+.051,.06,span+.362,.138,.136)
      if(!wide)s.box(0x964a34,u,top+.179,.081,span+.679,.122,.18)
      if(s.detail){
        for(let l=-3;l<=3;l++)s.rect(0x777269,u+span*l/8,y,.089,.022,height)
        s.rect(0x79766c,u,y+.317,.091,span,.026)
      }
    }
  }
  s.box(0xcab99b,L/2,b.h,.074,L+.056,.171,.171)
  if(older&&front)for(const u of [4.1,10.43,18.26,27.846]){
    s.box(0x8e816b,u,b.h+1.359,-4.515,.806,2.864,.893)
    s.box(0x6a584b,u,b.h+2.789,-4.515,.933,.214,1.025)
  }
  if(front&&s.detail)caption(s,L*.501,older?6.131:4.987,.186,.678,.332,b.addr.split(', ')[1],'#194b94')
}

function portal(w,u,d,key){
  const road=key==='roads',p=d.stairs,h=p.height
  steps(w,u,p,false,road?0xbaaca0:0xb2b1ad)
  if(road){
    const tone=0xc9c2b9
    doors(w,u,h,.096,3.257,2.335,0xdedbd2,0xa4adac,4)
    for(const k of [-1,1]){
      const x=u+1.709*k
      w.box(0xc8bcb3,x,h/2,.016+p.depth/2,.279,h+.375,p.depth)
      w.box(tone,x,2.519,.845,.354,3.48,1.722)
      w.box(0x5c5350,x,2.461,1.746,.471,.563,.052)
      caption(w,x,2.476,1.783,.45,.53,'ДОРСТРОЙ','#852434')
      if(w.detail)w.rect(0xfaf2d8,x,3.478,1.729,.252,.219)
    }
    w.box(0xbcb8b5,u,4.018,1.034,5.057,1.25,2.089)
    if(w.detail)for(let j=-4;j<=4;j++)w.rect(0xaaa19b,u+j*.54,4.018,2.083,.019,1.25)
  }else{
    const x=u-1.339
    w.rect(iron,u,h+1.19,.079,1.461,2.393)
    w.rect(0x7d848a,u,h+1.132,.092,1.326,2.237)
    w.box(0xdcd6cc,u+.547,h+1.07,.124,.058,.259,.072)
    w.box(iron,u,3.19,.991,6.615,.81,2.035)
    for(const k of [-1,1])w.box(0xc7c0b3,u+2.807*k,1.412,1.754,.339,2.881,.38)
    caption(w,x,2.529,.111,1.109,.327,'НОРВУД','#ddd8cf','#302e2e')
  }
}

function offices(w,s,face,b,i,L){
  const shop=b.doors.find(d=>d.orayaEast75?.i===i),at=shop?.orayaEast75.u
  const gap=i===1||i===11
  course(face,w,7,0x953e2f,L,.286,.034,.88)
  for(let k=0;k<2;k++){
    const low=.726+3.607*k
    course(face,w,1,0xe0d9c9,L,low+1.804,0,3.608)
    if(L<5.2||i===1||i===2)continue
    const n=Math.max(1,Math.round(L/4.55))
    for(let j=0;j<n;j++){
      const x=(j+.5)*L/n
      if(gap&&Math.abs(at-x)<3.63)continue
      const y=low+1.864
      for(const sign of [-1,1])s.rect(0xba7b6c,x+sign*.609,low+1.805,.026,.356,3.586)
      s.rect(0xb37564,x,low+2.038,.017,1.957,3.063)
      pane(w,s,face,x,y,2.18,1.826,0,.063)
    }
  }
  s.rect(0x716966,L/2,b.h-.044,.021,L,.104)
  if(shop)portal(s,at,shop,shop.orayaEast75.key)
}

export function eastElevation75(g,b,e,i,detail,face){
  const w=new Wall(g.use('district'),e.x,e.z,e.angle)
  const s=venueWall(g,b,detail,e)
  if(b.id===868)return offices(w,s,face,b,i,e.length)
  if(b.id===873)return fiveStoreys(w,s,face,b,i,e.length)
  yellowBlock(w,s,face,b,i,e.length)
}

function salons(w,s,face,d){
  const first=d.orayaEast75.key==='mania',u=d.orayaEast75.u
  const p=d.stairs,y=p.height,x=first?u+2.086:u-2.838,width=first?9.822:8.118
  const tile=0xe4ded6,dark=first?0x393a3b:0x443028
  s.rect(tile,x,1.899,.092,width,3.8)
  s.rect(0x827d72,x,.42,.099,width,.846)
  if(s.detail){
    const n=first?11:9
    for(let i=1;i<n;i++)s.rect(taupe,x+width*(i/n-.5),1.898,.119,.021,3.785)
    for(let i=1;i<5;i++)s.rect(taupe,x,i*.733+.106,.122,width,.018)
  }
  for(const a of first?[4.913]:[-3.156]){
    s.rect(ivory,u+a,2.127,.128,1.494,1.832)
    pane(w,s,face,u+a,2.127,1.34,1.652,5,.134)
  }
  steps(s,u,p,false,0xd7cec0)
  s.rect(ivory,u,y+1.073,.155,1.333,2.224)
  s.rect(dark,u,y+1.064,.167,1.21,2.143)
  s.box(taupe,u-.488,y+1.083,.198,.039,.266,.057)
  s.rect(dark,u+(first?.924:-.9),y+1.764,.128,.339,.451)
  const bg=first?'#636362':'#32221b',ink=first?'#ffffdd':'#f6d79d'
  if(first)s.ring(0xffecc4,u,2.716,.147,.122)
  else s.ring(0x986931,u,3.096,.152,.532)
  s.box(first?0x999993:0x664a2a,u,3.142,.178,first?2.283:2.99,.689,.143)
  caption(s,u,3.142,.261,first?2.22:2.946,.61,first?'МАНИЯ':'PROSTRANSTVO BY M',bg,ink)
}
function fiveStoreys(w,s,face,b,i,L){
  const short=L<16,levels=5,base=.733,rise=(16.1-base)/levels
  const front=i===0
  course(face,w,7,0x964934,L,(base-.146)*.5,.031,base+.146)
  for(let k=0;k<levels;k++){
    const lo=base+k*rise,y=lo+rise*.476
    course(face,w,1,0xddd2bb,L,lo+rise/2,0,rise)
    if(short)continue
    for(let j=0;j<20;j++){
      const u=(j+.5)*L/20,seed=residenceSeed(b.id,i,j,k)
      if(!k&&front&&(Math.abs(u-32.428)<5.428||Math.abs(u-42.404)<4.621||
        b.porches.some(p=>Math.abs(p.u-u)<2.023)))continue
      if(k)face(w,1,0xc68a7d,u,y,.018,L/20-.027,1.736)
      pane(w,s,face,u,y,j%4?1.534:2.154,1.602,seed)
    }
  }
  const cap=0x863d37
  course(face,w,10,cap,L,17.65,0,3.102)
  s.box(0x743c35,L*.5,16.1,.118,L+.094,.238,.253)
  if(!short)for(let j=0;j<12;j++){
    const u=(j+.5)*L/12
    s.box(0xbbafa3,u,17.522,.122,1.614,1.787,.246)
    pane(w,s,face,u,17.524,1.389,1.449,residenceSeed(b.id,i,j,5),.252)
    s.box(cap,u,18.434,.178,1.784,.13,.353)
  }
  if(!front)return
  for(const d of b.doors)if(d.orayaEast75)salons(w,s,face,d)
  if(!s.detail)return
  caption(s,45.983,4.751,.128,.753,.369,'51','#184e9c')
  s.box(0xc0ad76,L/2,3.962,.121,L,.039,.079)
  for(const u of [2.598,23.431,27.429,46.419,53.263,68.099]){
    s.bar(ivory,[u,b.h,.164],[u,.664,.164],.086,6)
    s.bar(ivory,[u,.664,.164],[u,.486,.405],.088,6)
    for(let k=0;k<5;k++)s.box(0x887f76,u,1.052+rise*k,.149,.209,.073,.197)
  }
}
