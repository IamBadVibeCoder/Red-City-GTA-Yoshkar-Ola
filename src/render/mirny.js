import {boulevardWall} from './uraeva-grades52.js'
import {bays as strips} from './grade-bands52.js'
import * as T from 'three'
import {archways,pitchFence,pitch} from '../geo/arches.js'
import {Batch,canvasTexture} from './mesh.js'
import {Wall} from './masonry.js'
import {approach} from './landmark-distance.js'

const brick=0xc56748,sand=0xdfae64,cream=0xefe3cd,chestnut=0x684d40,dark=0x273337,ochre=0xd7ae53,
  shade=0x804630

export function mirnyWall(f,b,i,windowFrame,stair) {
  const {brick:w,stone:t,solid:s,length:l,rnd}=f, h=b.h
  const south=b.mirny&&i===6, east=b.p[0]===2733.5&&i===7,west=b.p[0]===2560.9&&i===0
  const north=b.p[0]===2733.5&&i===0
  const northern=north||b.p[0]===2560.9&&i===5
  // The cut ends are covered by the dim tunnel material below. No row of
  // apartment windows or base strip may protrude into a through passage.
  if(l<1||b.mirny&&[0,4].includes(i)||b.p[0]===2560.9&&[1,4].includes(i)||
     b.p[0]===2733.5&&[2,6].includes(i))return
  const entries=b.doors.filter(d=>d.porch?.i===i)
  const shops=b.doors.filter(d=>!d.porch&&Math.abs((d.x-w.x)*w.sin-(d.z-w.z)*w.cos)<2.57)
    .map(d=>(d.x-w.x)*w.cos+(d.z-w.z)*w.sin)
  boulevardWall(w,brick,l,0,h)
  strips(l,(u,width)=>{
    t.rect(chestnut,u,.592,.018,width,1.184)
    const l=u-width*.5,r=u+width*.5
    s.rect(0x614738,u,1.19,.1285,width,.082)
    s.batch.quad(0x614738,s.point(l,1.231,.1285),s.point(r,1.231,.1285),
      s.point(r,1.231,.018),s.point(l,1.231,.018))
  },5.2)
  const bays=Math.max(1,Math.round(l/(south?3.805:3.72)))
  const step=l/bays
  const colors=[sand,brick,sand,sand,brick]
  for(let k=0;k<bays;k++){
    const u=(k+.5)*step, first=k<2, last=k>bays-3
    const special=(west&&last)||(east&&first)||(north&&last)||(b.mirny&&i===7&&last)
    const tower=south&&[0,12,17,22,27,46].some(lo=>k===lo||k===lo+1)
    const lobby=entries.some(d=>Math.abs(u-d.porch.u)<2.78)
    const glass=tower||lobby
    const yellow=south?Math.abs(k-Math.floor(bays*.5))%5===2:northern?k%5!==2:k%7<3
    const closed=glass||!special&&((south&&k%6===2)||(k%5===2||k%5===3)&&!south)
    const d=closed?.588:yellow?.236:.038
    if(yellow||closed){
      const c=northern||east?0x9c4834:colors[k%colors.length]
      w.box(yellow?sand:c,u,(h+3.46)*.5,d*.419,step-.035,h-3.46,d)
      w.rect(yellow?sand:c,u,h-1.11,d+.009,step,2.14)
      w.box(cream,u,3.546,d*.476,step,.163,d*1.14)
    }
    // The tenth level of the construction register is not a tenth
    // apartment. Leave a ventilated attic and a band of basement windows.
    const commercial=shops.some(x=>Math.abs(u-x)<2.38)
    for(let j=0;j<9;j++) {
      const y=2.621+j*3.114
      if(!j&&(special||lobby||commercial))continue
      if(glass){
        const height=j?3.018:2.362,cy=j?y-.056:y-.136
        f.wnd.draw(s,u,cy,.645,step-.09,height)
        s.rect(0xe9d5bd,u,cy-height/2,.669,step,.104)
        s.rect(0xdcd6cc,u,cy+.502,.672,step-.09,.06)
      }else if(closed&&j>0) {
        w.rect(northern||east?0x9e4b37:j>6?brick:sand,u,y-1.34,d+.014,step,1.38)
        windowFrame(f,u,y,d+.021,step-.168,1.535)
      }else{
        const ww=yellow?1.91:1.55
        windowFrame(f,u,y,j===0?.092:d+.011,ww,1.56)
        if(rnd()<.086&&j>0){
          s.box(0xc9c9b9,u-.666,y-1.063,d+.225,.68,.432,.39)
          s.ring(0x7d7772,u-.771,y-1.059,d+.424,.183,.131,7)
        }
      }
    }
    if(!lobby&&!special&&!commercial&&k%3!==1){
      s.rect(0xc0ad97,u,.617,.033,1.44,.759)
      s.rect(0x43403e,u,.617,.045,1.284,.657)
      s.rect(0xb7b4a8,u,.617,.056,.072,.67)
    }
    if(lobby){
      s.box(cream,u,16.734,.634,.083,24.94,.11)
      w.rect(0xb4573d,u,30.058,.63,step,2.952)
      s.rect(0x6a483d,u,30.218,.65,.441,.585)
    }else if(tower) {
      const sign=k===0||k===12||k===17||k===22||k===27||k===46?1:-1
      s.box(cream,u-.47*sign*step,16.381,.592,.13,26.67,.224)
      w.box(brick,u,30.516,.37,step,2.44,.742)
      w.rect(sand,u,30.594,.754,step-.891,.91)
      const peak=step*.5*sign
      w.batch.quad(brick,w.point(u-step/2,31.43,.731),w.point(u+step/2,31.43,.731),
        w.point(u+step/2,31.48+.764*(sign+1)/2,.731),w.point(u-step/2,31.48+.764*(1-sign)/2,.731))
      s.bar(chestnut,[u-peak,31.556,.78],[u+peak,32.257,.78],.072,4)
    }else if(!special&&k%3===0) {
      w.rect(cream,u,h-1.146,d+.048,.692,.684)
      w.rect(0x944836,u,h-1.146,d+.057,.537,.517)
    }
    if(!closed&&!special&&!commercial&&k%7===1){
      s.cylinder(0x833e2e,u+step*.462,.213,d+.12,.079,h-.56,.079,6)
    }
  }
  for(const d of entries)stair(f,d.porch.u,false,d.porch.stairNo>=11?2:true)
  if(entries.length){
    strips(l-.3,(u,W)=>s.bar(ochre,[u-W*.5+.15,3.825,.793],[u+W*.5+.15,3.825,.793],.054,5),5.8)
    for(let x=2;x<l-1;x+=5.84)s.bar(chestnut,[x,3.825,.06],[x,3.825,.795],.028,4)
  }else if(east||west||north||b.mirny&&i===7){
    const from=east?9.5:0,to=east?l:l-9.5
    s.bar(ochre,[from,3.432,.338],[to,3.432,.338],.062,6)
  }
}

function pipes(s,g,r) {
  const rise=4.531
  const left=g.side===-1?-r-3.1:-r-.53
  const right=g.side===1?r+3.1:r+.53
  const line=[[-11,3.435], [left-.22,3.435],[left,3.61],[left,rise-.19],[left+.19,rise],
    [right-.18,rise],[right,rise-.19],[right,3.611],[right+.23,3.435],[11,3.435]]
  for(let i=1;i<line.length;i++)s.bar(ochre,[...line[i-1],.797],[...line[i],.797],.074,6)
  for(const x of [left+.38,right-.38])s.box(chestnut,x,rise-.061,.497,.067,.25,.612)
  s.bar(ochre,[r-.093,3.21,-.252],[r-.093,3.21,-g.length+.157],.059,6)
}

function tunnel(ctx,g,h) {
  const {x,z}=g.a, {angle,length:l,side}=g
  const w=new Wall(ctx.brick,x,z,angle),s=new Wall(ctx.solid,x,z,angle),t=new Wall(ctx.stone,x,z,angle)
  const r=2.367, edge=side*2.88
  const a=-r+Math.min(0,edge),b=r+Math.max(0,edge),c=(a+b)*.5
  const up=3.8
  // The road centre remains completely clear to the surveyed game height.
  // The shallow segmental arch is modelled on both sides of the brick lintel.
  s.box(0x8e7563,c,up+.142,-l/2,b-a+.101,.284,l+.072)
  s.box(0x665041,c,h-.061,-l/2,b-a+.097,.17,l+.068)
  for(const j of [0,1]){
    const d=j?-l-.052:.047,sign=j?-1:1,depth=d+sign*.294
    w.rect(brick,c,(h+up)/2,d,b-a+.22,h-up)
    w.rect(brick,c,4.364,depth,b-a+.08,.513)
    for(let i=0;i<16;++i){
      const x=-r+i*2*r/16,X=x+2*r/16
      const y=up-.382*(x/r)**2,Y=up-.382*(X/r)**2
      w.batch.quad(brick,w.point(x,y,depth),w.point(X,Y,depth),w.point(X,4.313,depth),w.point(x,4.313,depth))
      s.batch.quad(0x674137,s.point(x,y,depth),s.point(X,Y,depth),s.point(X,Y,d),s.point(x,y,d))
      w.batch.quad(0x9d503a,w.point(x,y,depth+sign*.012),w.point(X,Y,depth+sign*.012),w.point(X,Y+.112,depth+sign*.012),w.point(x,y+.112,depth+sign*.012))
    }
    const wd=side?b-a:2*r
    for(let k=0;k<8;k++){
      const y=5.47+k*3.114
      w.box(k<7?sand:brick,c,y-1.114,d+sign*.153,wd+.019,.91,.61)
      ctx.wnd.draw(s,0,y+.254,d+sign*.473,2*r-.196,1.697)
      if(side)ctx.wnd.draw(s,side*3.861,y+.254,d+sign*.475,2.166,1.697)
      s.rect(cream,c,y+1.151,d+sign*.482,wd,.095)
    }
    s.box(cream,c,h-.42,d+sign*.09,wd+.122,.19,.841)
  }
  // Stronger masonry at the portals, darker towards the centre of the drive.
  const sides=[-r,r]
  if(side)sides.push(side*(r+2.88))
  for(const u of sides){
    const interior=side!==0&&u===side*r
    const depth=interior?.679:.141
    const center=u+Math.sign(u)*depth*.5
    w.box(0x7f4530,center,up/2,-l*.5,depth,up,l)
    for(const z of [-1,l*-1+1]){
      w.box(brick,center,up/2,z,depth+.024,up,2.24)
      t.box(chestnut,center,.572,z,depth+.07,1.144,2.32)
    }
    t.box(0x493834,center,.554,-l*.5,depth+.037,1.108,l-.484)
  }
  if(side){
    const u=side*4.095
    s.box(0x7f7366,u,.061,-l*.49,2.091,.122,l*1.02)
    s.box(0x8e7d6a,u,.056,.932,2.091,.112,1.72)
    s.box(0x6a4e42,u,3.556,.213,2.316,.56,.52)
    for(const z of [.872,-l+.019]){
      const x=side*4.917
      s.bar(0x757673,[x,.91,z-.93],[x,.91,z+1.089],.039,6)
      s.cylinder(0x7a7874,x,.047,z+.92,.029,.886,.029,5)
    }
  }
  for(let n=0;n<5;n++){
    const t=-l*(n+.5)/5
    s.box(0x615044,c,3.836,t,b-a-.11,.082,.095)
    if(n===0||n===4) {
      s.box(0x7d7268,-1.34,3.74,t,.665,.103,.288)
      s.box(0xffedb5,-1.34,3.68,t,.517,.049,.222)
    }
  }
  pipes(s,g,r)
  // Recessed plinths, paved entrances and a drainage strip at each opening.
  for(const sign of [-1,1]){
    t.box(0x998e7e,sign*(r+7.884),.025,2.547,15.77,.061,5.63)
    t.box(0xbdb6a4,sign*(r+8.27),.051,5.36,15,.082,.14)
    s.box(0x645648,sign*(r+.084),.043,-l*.5,.204,.085,l)
    for(let i=0;i<5;i++){
      const u=sign*(r+3.211*i)
      t.box(0x776b62,u,.055,2.621,.022,.005,5.288)
    }
  }
  s.box(0x5e5952,0,.027,-.179,4.27,.021,.34)
  for(let i=-16;i<=16;i++)s.box(0x343330,i*.122,.043,-.172,.057,.006,.243)
  for(const sign of [-1,1]) {
    for(let j=0;j<14;j++){
      const d=j*.598
      s.box(j%2?0x336a49:0xd9b34d,sign*r,.071,d,.171,.142,.595)
    }
  }
  if(g.name==='Восток') {
    for(const u of [-7.11,6.39]){
      const st=u<0?.39:.806
      s.box(0xaba091,u,st/2,.936,2.783,st,1.827)
      s.box(chestnut,u,st+1.168,.171,1.48,2.336,.268)
      s.rect(cream,u,st+1.146,.318,1.35,2.292)
      s.rect(0x485763,u,st+1.153,.344,1.129,2.07)
      s.rect(cream,u,st+1.167,.356,1.166,.051)
      s.box(0x968a72,u+.43,st+1.174,.415,.041,.324,.113)
      s.box(0xd5d6cd,u,st+2.914,.419,4.924,.895,.883)
      const n=u>0?4:2
      for(let j=0;j<n;j++)s.box(0xb2aba0,u,st*(j+.5)/(2*n),1.987+(n-j)*.262,2.71,st*(j+.5)/n,.26)
      for(const side of [-1,1]){
        const v=u+1.226*side
        s.bar(0xa6a7a4,[v,st+.98,.15],[v,st+.98,1.825],.029,5)
        s.bar(0xa6a7a4,[v,st+.98,1.825],[v,.98,1.89+n*.262],.029,5)
        for(const z of [.29,1.744,1.88+n*.262])s.cylinder(0x909597,v,z>1.82?0:st,z,.027,.99,.027,5)
      }
    }
  } else {
    const u=-5.533
    for(const sign of [-1,1]){
      s.box(0x392621,u+sign*1.153,1.313,.133,1.147,2.161,.23)
      s.box(0xb3a48f,u+sign*1.153+.349,1.363,.303,.052,.223,.09)
    }
    for(let j=0;j<3;j++)s.box(0xab9987,u,.042*(j+1),1.599-j*.257,5.159,.084*(j+1),.259)
    s.box(0xc0ad9c,u,.128,.537,5.145,.256,1.03)
    s.box(g.side?0x8b3c2b:0xd5d4cb,u,2.79,1.008,5.639,g.side?.175:.473,2.142)
    s.cylinder(0x898c8b,u-1.913,.04,1.865,.041,2.7,.041,5)
  }
}

function gate(g,group){
  const batch=new Batch(),w=new Wall(batch,g.a.x,g.a.z,g.angle)
  const steel=0x232e32
  const frame=(u,y,width,height)=>w.rect(steel,u,y,-.627,width,height)
  for(const y of [.107,1.396,1.834])frame(0,y,4.674,.069)
  for(let i=-21;i<=21;i++)frame(i*.11,.963,i%7?.022:.046,1.711)
  const labels=[0xb32c23,0xdeac42,0xd3cba4,0xc0b997,0xc4432e]
  for(let i=0;i<5;i++){
    const x=(i-2)*.538
    w.box(labels[i],x,1.633,-.638,.52,.313,.047)
    for(const side of [-1,1])for(let k=0;k<3;k++)w.rect(0x5e4d44,x,1.712-k*.066,-.638+side*.027,.426-k*.05,.019)
  }
  const mesh=batch.build(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),group)
  mesh.userData.ownMaterial=true
  mesh.name='Ворота · '+g.name
  return player=>{
    const distance=Math.min(Math.hypot(player.x-g.a.x,player.z-g.a.z),Math.hypot(player.x-g.b.x,player.z-g.b.z))
    const shift=(1-approach(distance,22,45))*4.83*(g.side===1?-1:1)
    mesh.position.set(shift*g.nz,0,-shift*g.nx)
    mesh.visible=distance>22
  }
}

export function throughMirny(ctx,b) {
  const gates=[]
  for(const g of archways) {
    tunnel(ctx,g,b.h)
    gates.push(gate(g,ctx.group))
  }
  footballCourt(ctx)
  return (minutes,seconds,player)=>{for(const update of gates)update(player)}
}

function footballCourt(ctx){
  const w=new Wall(ctx.solid,pitch.x,pitch.z,pitch.angle)
  const {ends,touch}=pitch
  const meshNet=new Batch()
  const makeSide=(x,z,u,v,height)=>{
    const a=w.point(x,.048,z),b=w.point(u,.048,v),A=w.point(x,height,z),B=w.point(u,height,v)
    const length=Math.hypot(u-x,v-z)
    meshNet.quad(0xffffff,a,b,B,A,[0,0,length/2,0,length/2,height/2,0,height/2])
  }
  ctx.solid.strip(0x736e65,pitch.x-ends*w.cos,pitch.z-ends*w.sin,pitch.x+ends*w.cos,pitch.z+ends*w.sin,2*touch,.04)
  for(const [x,z,u,v] of pitchFence) {
    const n=Math.ceil(Math.hypot(u-x,v-z)/2.75)
    for(let i=0;i<=n;++i)w.cylinder(0x254437,x+(u-x)*i/n,.022,z+(v-z)*i/n,.043,3.088,.043,5)
    w.bar(0x244033,[x,2.77,z],[u,2.77,v],.025,5)
    makeSide(x,z,u,v,3.05)
  }
  const white=0xeee9d5
  const line=(u,d,v,e)=>{
    const a=w.point(u,0,d),b=w.point(v,0,e)
    ctx.solid.strip(0xb6b29f,a[0],a[2],b[0],b[2],.084,.049)
  }
  line(0,-8,0,8)
  for(let i=0;i<24;i++){
    const a=i*Math.PI/12,b=a+Math.PI/12
    line(Math.cos(a)*2.8,Math.sin(a)*2.8,Math.cos(b)*2.8,Math.sin(b)*2.8)
  }
  for(const sign of [-1,1]){
    const x=15.74*sign
    line(-15.74,8*sign,15.74,8*sign)
    line(x,-8,x,8)
    line(x-4*sign,-4,x-4*sign,4)
    for(const z of [-1.6,1.6]) {
      line(x,2.5*z,x-4*sign,2.5*z)
      for(let j=0;j<7;j++)w.cylinder(j%2?dark:white,x,j*.31,z,.069,.31,.069,5)
      w.bar(white,[x,2.17,z],[x+sign,2.17,z],.05,5)
      w.bar(white,[x+sign,0,z],[x+sign,2.17,z],.05,5)
      makeSide(x,z,x+sign,z,2.17)
    }
    for(let j=0;j<9;j++)w.box(j%2?dark:white,x,2.17,(j-4)*.36,.135,.135,.36)
    makeSide(x+sign,-1.6,x+sign,1.6,2.17)
  }
  const map=typeof document==='undefined'?null:canvasTexture(256,256,(c,w,h)=>{
    c.fillStyle='#325343'
    for(let k=0;k<16;k++){
      c.fillRect(k*16,0,1.4,h)
      c.fillRect(0,k*16,w,1.2)
    }
  })
  const net=meshNet.build(new T.MeshLambertMaterial({map,side:T.DoubleSide,alphaTest:.32}),ctx.group)
  net.userData.ownMaterial=true
}
