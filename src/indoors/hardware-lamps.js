import {display} from './retail-fixtures.js'
import {black,steel,ivory,brass} from './food-display.js'
import {plaque,ticket,counter} from './hardware-desk.js'

const wall=Math.PI/2,ink=0x262225,bright=0xffefcb,pure=0xfffdfa,warm=0xffd68d
const colors=[warm,0xffdb9c,0xffefcc,0xfff7f3,0xe6f4ff]
const metal=[steel,brass,black,0x8c704a,0x9ea0a8]
function lip(f,u,y,v,w,finish,light){
  f.rod(finish,u,y+.066,v,.198*w,.053,.198*w)
  f.rod(finish,u,y-.044,v,.21*w,.014,.21*w)
  f.rod(light,u,y+.015,v,.199*w,.118,.199*w,0,0,0,false)
}
function ring(k,x,y,z,r,light,tilt,finish){
  const n=18
  for(let i=0;i<n;i++){
    const a=2*Math.PI*i/n
    const sx=Math.sin(a),sz=Math.cos(a),u=x+r*sx,v=z+r*sz,l=y+tilt*sx
    const d=r*.356,roll=Math.atan2(tilt*sz,r)
    k.box(finish,u,l+.017,v,d,.039,.037,a,roll)
    k.box(light,u,l-.009,v,d,.026,.031,a,roll,0,false)
  }
}
function chandelier(k,x,y,z,height,style,index){
  const finish=metal[index%5],light=colors[index%5]
  const drop=height-y
  k.rod(black,x,height-.12,z,.151,.117,.15)
  k.rod(finish,x,y+drop/2,z,.028,drop,.028)
  if(style===0){
    for(let i=-1;i<=1;i++){
      const r=.439+i*.136
      const center=y+i*.161
      const tilt=i===0?.139:-.089
      ring(k,x,center,z,r,light,tilt,finish)
      for(let j=0;j<3;j++){
        const a=j*2*Math.PI/3
        const reach=height-center-tilt*Math.sin(a)-.081
        k.rod(steel,x+r*Math.sin(a),height-reach*.5-.073,z+r*Math.cos(a),.007,reach,.007)
      }
    }
    return
  }
  k.rod(finish,x,y+.027,z,.138,.23,.139)
  k.ball(finish,x,y-.166,z,.091,.149,.095)
  const n=style===2?7:5
  for(let i=0;i<n;i++){
    const a=2*Math.PI*i/n,s=Math.sin(a),c=Math.cos(a)
    const r=style===3?.398:.519,offset=style===2?.114*Math.sin(i*3):0
    const u=x+r*s,v=z+r*c,yy=y+offset
    k.box(finish,x+r*s*.5,y+offset*.5-.067,z+r*c*.5,.028,.034,Math.hypot(r,offset),a,0,-Math.atan2(offset,r))
    if(style===1){
      k.rod(finish,u,yy+.037,v,.039,.241,.039)
      lip(k,u,yy+.171,v,1.129,finish,light)
    }else if(style===2){
      k.ball(light,u,yy-.071,v,.131,.148,.131,0,0,0,false)
      k.rod(finish,x+r*s*.62,y-.149,z+r*c*.62,.018,.137,.018)
      k.ball(0xbab9ad,x+r*s*.62,y-.234,z+r*c*.62,.074,.164,.073)
    }else{
      k.rod(finish,u,yy-.181,v,.028,.218,.028)
      k.rod(light,u,yy-.319,v,.089,.129,.091,0,0,0,false)
      for(const b of [-1,1])k.box(finish,u+.089*b,yy-.298,v,.009,.246,.019)
      k.rod(finish,u,yy-.423,v,.198,.018,.198)
    }
  }
}

function showroom(room){
  const {height:h,width:w,depth:d,profile:p,kit:k}=room
  const flagship=p.code==='fandeco'
  const columns=flagship?6:4,rows=flagship?6:4
  const padX=w*.12,padZ=1.733
  for(let i=0;i<columns;i++){
    const x=-w/2+padX+(w-2*padX)*i/(columns-1)
    k.box(black,x,h-.064,0,.063,.133,d)
    for(let j=0;j<rows;j++){
      const z=-d/2+padZ+(d-2*padZ)*j/(rows-1)
      const idx=(i*17+j*31+p.variation)
      if(!j&&Math.abs(x)<1.894)continue
      const style=(idx+Math.floor(i/2))%4
      const y=h-.893+Math.sin(idx*3.872)*.189
      chandelier(k,x,y,z,h,style,idx)
    }
  }
}
function sconces(f,p,index){
  const wide=1.927
  f.box(index%2?0xa2937d:0x665c56,0,1.397,.084,wide,2.658,.128)
  f.box(black,0,.133,.169,wide,.089,.27)
  for(const s of [-1,1])f.box(0x443f3d,s*.953,1.397,.115,.025,2.649,.154)
  for(let i=0;i<3;i++)for(let j=0;j<3;j++){
    const x=.578*(i-1),y=.673+.789*j,n=index+j+i*2
    const finish=metal[n%5],light=colors[(n+3)%5]
    f.rod(finish,x,y,.181,.162,.083,.162,0,0,wall)
    f.box(finish,x,y,.265,.033,.036,.161)
    if(n%2){
      lip(f,x,y+.121,.336,1.221,finish,light)
      f.rod(finish,x,y+.066,.336,.022,.129,.022)
    }else{
      f.rod(finish,x,y,.327,.023,.383,.023)
      for(const s of [-1,1])f.ball(light,x,y+s*.171,.327,.117,.109,.118,0,0,0,false)
    }
    ticket(f,x+.15,y-.201,.16,n)
  }
  f.block(0,.202,wide,.414)
}
function electric(f,p,index){
  const w=2.124
  f.box(0x55585d,0,1.268,.091,w,2.413,.134)
  f.block(0,.274,w,.514)
  plaque(f,0,2.333,.162,w,.318,index%2?'КАБЕЛЬ':'ВЫКЛЮЧАТЕЛИ',p.accent)
  for(let j=0;j<4;j++){
    const y=.381+j*.431
    f.box(steel,0,y,.285,w,.049,.427)
    for(let i=-3;i<=3;i++){
      const u=i*.274
      if(index%2){
        const c=[black,0x993822,0xb38c31,0xbcc9c0][(i+j+3)%4]
        f.rod(c,u,y+.146,.288,.24,.22,.24,0,0,wall)
        f.rod(ink,u,y+.146,.394,.156,.02,.156,0,0,wall)
        f.rod(steel,u,y+.146,.412,.089,.019,.089,0,0,wall)
      }else for(let a=0;a<2;a++){
        const h=y+.117+a*.132
        f.box((i+j)%2?ivory:0x98958c,u,h,.217,.151,.126,.069)
        f.box(i%2?0x615856:0xcdc6b7,u,h,.264,.098,.088,.028)
      }
      ticket(f,u,y-.009,.502,i+3+j)
    }
  }
}

function endTable(room,x,z,index){
  const f=display(room,x,z)
  const finish=metal[index%5]
  f.box(pure,0,.751,0,.868,.067,.863)
  for(const a of [-1,1])for(const s of [-1,1])
    f.box(pure,a*.393,.369,s*.388,.042,.717,.044)
  f.box(pure,0,.109,0,.861,.043,.86)
  f.rod(finish,0,.797,0,.294,.033,.293)
  f.rod(finish,0,.949,0,.046,.362,.046)
  f.ball(finish,0,.969,0,.198,.238,.149)
  const c=index%2?0xffdda3:0x2d2928
  f.rod(c,0,1.229,0,.381,.267,.384,0,0,0,!(index%2))
  f.rod(0xffd17a,0,1.092,0,.348,.016,.346,0,0,0,false)
  f.rod(finish,0,1.365,0,.381,.023,.387)
  ticket(f,.221,.749,.438,index,true)
  f.block(0,0,.894,.882)
}

export function lightsRoom(room){
  const {profile:p,width:w,depth:d}=room
  const flagship=p.code==='fandeco'
  const wiring=/кристалл|кабел|вольт|элект|экономка/i.test(room.scene.name)||room.tenant.type==='electrical'
  counter(room,flagship?'ШОУРУМ СВЕТА':wiring?'ЭЛЕКТРОТОВАРЫ':'СВЕТОТЕХНИКА')
  showroom(room)
  const back=-d/2
  for(const s of [-1,1]){
    const f=display(room,s*(w/2-1.742),back)
    if(wiring)electric(f,p,s+3)
    else sconces(f,p,s+2)
    const n=Math.max(2,Math.floor((d-4.209)/2.272))
    const offset=(d-4.209)/n
    for(let i=0;i<n;i++){
      const row=display(room,s*w/2,back+1.231+(i+.5)*offset,-s*wall)
      if(wiring&&(s<0||i===0))electric(row,p,i)
      else sconces(row,p,i+p.variation)
    }
    if(flagship){
      for(let i=0;i<3;i++)endTable(room,s*(2.451+.236*(i%2)),1.9*(i-1)+.684,i+3+s)
      const z=d/2-3.874
      endTable(room,s*4.616,z,1)
    }else endTable(room,s*2.444,.628,s+3)
  }
}
