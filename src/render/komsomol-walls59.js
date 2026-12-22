import {Wall} from './masonry.js'
import {course} from './grade-bands52.js'
import {residenceSeed} from './home-lights.js'
import {venueWall,caption,doors,steps} from './venue-parts.js'
import {entryWalk} from './entry-walk45.js'
import {edge} from '../geo/blocks.js'

const ivory=0xece7da,steel=0x575955,plaster=0xece3be,glass=0xdadcdb
function windowBay(w,s,face,u,y,width,height,seed,near,d=.024){
  face(w,width>2.12?30+seed%10:20+seed%10,glass,u,y,d,width,height,.946,seed)
  if(near){
    s.box(0xd7d1c5,u,y-height*.5-.031,d+.057,width+.11,.079,.176)
    s.rect(0x9a9284,u,y+height*.5+.032,d-.003,width+.092,.068)
  }
}
function offsets(b,e){
  return b.doors.filter(d=>d.nx*e.nx+d.nz*e.nz>.97)
    .map(d=>(d.x-e.x)*e.nz-(d.z-e.z)*e.nx)
}

function shutter(s,x,step,near){
  const width=step-.923
  s.rect(0x423e3d,x,1.987,.034,width+.29,4.173)
  s.rect(0x315eaa,x,1.986,.055,width,4.061)
  s.rect(0x264f93,x,3.051,.061,width,1.864)
  const pane=(width-.265)*.25
  for(let i=0;i<4;i++){
    const u=x+(i-1.5)*pane
    for(let j=0;j<3;j++){
      const y=2.342+j*.542
      s.rect(0x193149,u,y,.069,pane-.086,.337)
      if(near)s.rect(0x44576a,u,y-.012,.079,pane-.148,.255)
    }
  }
  if(!near)return
  for(let i=0;i<14;i++)s.rect(0x234883,x,.098+i*.124,.069,width,.012)
  for(const k of [-1,1]){
    s.rect(0x8e8d87,x+k*(width*.5+.043),2,.046,.078,4)
    const u=x+k*.839
    s.ring(0xe1dddd,u,1.415,.082,.186,0,10)
    s.ring(0x9d4c37,u,1.415,.085,.141,0,10)
    s.ring(0x405e8d,u,1.415,.088,.096,0,6)
  }
}

function fireStation(w,s,face,b,e,i,near){
  const long=b.depotSection===0,id=b.outerWall[i],L=e.length,front=long&&id===1
  const bottom=b.party[i]||0,high=long?13.09:b.h
  course(face,w,6,plaster,L,(bottom+high)/2,0,high-bottom+.052)
  if(!bottom){
    s.rect(0x847361,L*.5,.162,.015,L,.384)
    if(front){
      for(let j=0;j<6;j++)shutter(s,(j+.5)*L/6,L/6,near)
      if(near)for(let j=0;j<7;j++){
        const x=.437+j*(L-.874)/6
        s.box(0xe4ddca,x,.017,3.718,.108,.015,7.23)
      }
      s.box(0xd1c0aa,L*.5,4.329,.223,L+.348,.215,.527)
      s.box(0xf5ebd2,L*.5,4.528,.248,L+.346,.176,.591)
    }
  }
  if(long){
    // Recessed windows stand out from the dark folded sheet cladding.
    course(face,w,6,0x684d49,L,(b.h+high)*.5,.018,b.h-high)
    s.box(0x533e3b,L*.5,b.h-.034,.071,L+.162,.14,.208)
    s.box(0x91746b,L*.5,high+.033,.055,L+.111,.139,.161)
    if(near){
      const n=Math.max(2,Math.round(L/.671))
      for(let k=1;k<n;k++)s.rect(0x7d605d,L*k/n,(b.h+high)*.5,.033,.026,b.h-high-.077)
    }
  }
  if(L<2.8)return
  const ends=offsets(b,e)
  const n=front?9:Math.max(1,Math.round(L/(long?3.51:3.913))),step=L/n
  for(let j=0;j<n;j++){
    const u=(j+.5)*step,door=ends.some(x=>Math.abs(x-u)<1.86)
    for(let k=0;k<(long?5:2);k++){
      const y=long?[2.053,5.888,8.781,11.548,14.558][k]:1.582+2.736*k
      if(y-.862<bottom||(!k&&(door||front)))continue
      const top=k===4,seed=residenceSeed(b.id,i,j,k),width=Math.min(step*.71,long?2.104:1.518)
      if(top)s.box(0x382d2e,u,y,.095,width+.242,1.596,.252)
      windowBay(w,s,face,u,y,width,top?1.217:long?1.481:1.334,seed,near,top?.234:.039)
      if(near&&!top&&k>0&&j%5===1){
        s.box(0xd6cfc0,u+width*.351,y-.994,.129,.618,.374,.261)
        s.ring(0x847c74,u+width*.351,y-.996,.268,.147,0,9)
      }
    }
  }
}

function residences(w,s,face,b,e,i,near){
  const L=e.length,dorm=b.techDorm59,doors=offsets(b,e)
  const low=dorm?.568:.516,rise=(b.h-low)/5,street=i===(dorm?3:2)
  const n=L<21?3:dorm?18:14,step=L/n
  course(face,w,1,dorm?0x926855:0xa04735,L,(low-.122)*.5,.015,low+.122)
  for(let k=0;k<5;k++){
    const lo=low+k*rise,y=lo+rise*.5
    course(face,w,dorm?6:1,dorm?0xe9dabc:0xd9d3be,L,y,0,rise)
    for(let j=0;j<n;j++){
      const u=(j+.5)*step,door=doors.some(x=>Math.abs(x-u)<2.06)
      if(!k&&door)continue
      const seed=residenceSeed(b.id,i,j,k)
      if(!dorm&&street&&j>=5&&j<9&&k){
        // A paired loggia, with open yellow parapets over the pavement
        // and individual glazed frames higher up.
        const depth=.936,side=j<7?-1:1,outer=j===5||j===8
        s.box(0xc9baa1,u,lo+.093,depth*.5,step+.009,.179,depth+.111)
        if(outer||j===7){
          const a=u+(outer?side*step*.491:-step*.5)
          s.box(ivory,a,y,depth*.5,.194,rise,depth)
        }
        if(k===1){
          windowBay(w,s,face,u,y,1.76,1.401,seed,near)
          s.rect(0xcfaa5e,u,lo+.636,depth,step,.94)
          s.box(steel,u,lo+1.166,depth,step,.071,.061)
          if(near)for(const h of [-1,0,1])s.rect(0xae8b52,u+step*h/3,lo+.62,depth+.008,.026,.87)
        }else{
          s.rect(0xc8c8bc,u,lo+.63,depth,step,1.176)
          windowBay(w,s,face,u,lo+2.018,step-.109,1.61,seed,near,depth+.032)
        }
        continue
      }
      windowBay(w,s,face,u,y-(door?.312:0),door?1.319:dorm?1.732:1.609,door?1.283:1.514,seed,near)
    }
    if(!k||k===4)s.rect(dorm?0xc88963:ivory,L*.5,lo+rise-.131,.013,L,.18)
  }
}

function office(w,s,face,b,e,i,near){
  const L=e.length,main=b.id===736,front=main&&(i===1||i===6||i===7)
  const end=b.id===10501
  const blank=main&&i===5||!main&&b.id===10500&&i===2||end
  const doorline=offsets(b,e)
  const n=Math.max(1,Math.round(L/3.39)),step=L/n
  course(face,w,6,0xe5e2d9,L,1.916,0,3.966)
  s.rect(0x625e55,L*.5,.161,.018,L,.382)
  if(!blank&&L>4&&!(main&&i===7))for(let j=0;j<n;j++){
    const u=(j+.5)*step
    if(doorline.some(x=>Math.abs(x-u)<2.492))continue
    const shop=main&&i===1&&j>=5
    windowBay(w,s,face,u,shop?1.498:1.737,step*.813,shop?2.616:1.718,j,near)
    if(shop){
      s.box(0xddb547,u+step*.405,1.516,.093,.173,2.77,.118)
      s.rect(0xeac059,u,2.873,.056,step,.087)
    }
    if(front&&near&&j%4===0){
      for(let m=-4;m<=4;m++)s.rect(0x797b73,u+m*step*.083,1.754,.119,.022,1.753)
    }
  }
  const rise=(b.h-3.871)/4
  for(let k=0;k<4;k++){
    const lo=3.882+k*rise
    course(face,w,6,0xe9e8e2,L,lo+rise*.5,.002,rise+.016)
    if(!blank&&L>3.64)for(let j=0;j<n;j++){
      const u=(j+.5)*step,seed=residenceSeed(b.id,i,j,k)
      if(front&&k&&j>=(i===1?3:1)&&j<n-1)s.rect(0xe4c57c,u,lo-.067,.019,step+.02,1.114)
      if(front&&i===1&&j<3)continue
      windowBay(w,s,face,u,lo+1.355,step*(front?.836:.609),front?1.842:1.597,seed,near,.061)
    }
  }
  const blue=0x438aae
  s.box(blue,L*.5,b.h-.502,.062,L+.125,1.129,.207)
  if(front)for(const j of i===1?[4,6,8]:i===6?[n-2,n-4,n-6]:[1,2]){
    s.box(blue,j*step,8.71,.119,.614,10.448,.262)
    s.box(0xbc7294,j*step,15.151,.146,.707,2.504,.287)
  }
}

export function komsomolWall(g,b,e,i,near,face){
  const w=new Wall(g.use('district'),e.x,e.z,e.angle)
  const s=new Wall(g.use(near?'details':'plain'),e.x,e.z,e.angle)
  if(b.station59)fireStation(w,s,face,b,e,i,near)
  else if(b.agro59)office(w,s,face,b,e,i,near)
  else residences(w,s,face,b,e,i,near)
}

export function passageBridge(g,p,near){
  const b=g.use('plain'),top=p.h,base=p.base
  b.horizontal(0x776a57,p,base)
  b.horizontal(0x625e57,p,top)
  for(const i of [1,3]){
    const e=edge(p.p,i),L=e.length
    const w=venueWall(g,p,near,e)
    w.box(0xd9d7c8,L*.5,(top+base)*.5,0,L,top-base,.129)
    for(let k=0;k<3;k++)for(let j=0;j<3;j++){
      const u=(j+.5)*L/3,y=base+1.267+3.03*k
      w.rect(0x454947,u,y,.082,1.63,1.643)
      w.rect(0x808d91,u,y,.097,1.44,1.476)
      if(near)w.rect(0xd5d3c7,u,y,.109,.081,1.451)
    }
    w.box(0x4689a8,L*.5,top-.502,.082,L+.123,1.129,.249)
    w.box(0x776a57,L*.5,base+.061,.012,L+.072,.125,.153)
  }
}

export function komsomolEntries(g,b,detail){
  for(const d of b.doors){
    const p=d.retailEntry?.p||d
    const w=venueWall(g,b,detail,{...p,angle:Math.atan2(-p.nx,p.nz)})
    if(detail)entryWalk(g,d,b,false)
    const y=d.stairs?.height||.006
    if(d.stairs)steps(w,0,d.stairs,false)
    if(b.techDorm59){
      w.box(0xa66c55,0,3.251,1.953,6.596,.233,4.034)
      w.box(0xd1baa2,0,3.378,1.994,6.722,.067,4.079)
      w.rect(0x733e32,0,y+1.17,.062,2.1,2.347)
      for(const k of [-1,1])w.rect(0x944f3b,k*.462,y+1.124,.081,.896,2.21)
      if(detail)caption(w,-1.69,2.174,.159,.623,.36,'24','#2d598b','#f2efdc')
    }else if(d.id===378){
      w.box(0xeee9d9,.95,3.529,1.573,8.26,.443,3.157)
      w.box(0x3e322f,-2.379,1.654,2.231,.519,3.351,.524)
      w.box(0xa79075,-2.379,2.527,2.231,.529,.19,.531)
      doors(w,0,0,.079,2.102,2.41,ivory,0xd1d2c8)
      if(detail){
        caption(w,.946,3.515,3.168,4.114,.442,'АГРОПРОЕКТ','#f5f4ed','#274575')
        caption(w,1.637,2.01,.108,.936,.319,'125','#254178','#f7f6ec')
        for(let i=-1;i<=1;i++)w.cylinder(0x928e85,.827+2.49*i,3.294,2.433,.114,.021,.114,8)
      }
    }else{
      const fire=b.station59
      doors(w,0,y,.069,fire?1.41:1.84,2.193,fire?0x57524b:0xe9e7d8,0xa7b0aa,fire?1:2)
      if(detail)caption(w,0,y+2.491,.145,fire?2.186:3.168,.436,fire?'СПСЧ-13':d.tenants[0]?.name||'ВХОД',fire?'#933c2e':'#415a6b','#f4f3e8')
    }
  }
}
