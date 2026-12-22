import {panel} from './retail-base.js'
import {Wall} from './masonry.js'
import {course} from './grade-bands52.js'
import {residenceSeed} from './home-lights.js'
import {doors,steps,venueWall,caption} from './venue-parts.js'

const ivory=0xefeada,render=0xf5f2e9,base=0xa76153
const fronts=[0xf1eddd,0xdedbc8,0xc0caca,0xbfc6bf,0xa6bac2,0xd6c6a9]

function loggia(face,w,s,u,y,width,seed,near){
  const n=near?Math.ceil(width/1.29):2
  // One enclosed balcony runs over the lobby. Other owners have
  // individually replaced the frames and cladding between the slabs.
  const paint=fronts[seed%6],glass=seed%4===0?0xc1dbec:0xe2e4dd
  s.box(paint,u,y-.835,.362,width,1.038,.785)
  for(let j=0;j<n;j++){
    const x=u+width*((j+.5)/n-.5)
    face(w,20+(seed+j)%10,glass,x,y+.48,.784,width/n-.02,1.527,.94,seed)
    if(near&&j)s.box(ivory,x-width/(2*n),y+.48,.796,.053,1.55,.087)
  }
  for(const sign of [-1,1]){
    s.box(render,u+sign*width/2,y,.346,.13,2.73,.886)
    s.box(0xc2bdb2,u,y+sign*1.35,.355,width+.15,.133,.924)
  }
  if(near)s.rect(0x88867d,u,y-.316,.805,width,.051)
}

function flats(g,b,e,i,near,face){
  const w=new Wall(g.use('district'),e.x,e.z,e.angle)
  const s=new Wall(g.use(near?'details':'plain'),e.x,e.z,e.angle)
  const L=e.length,low=b.party[i]||0,paint=b.id===29782?ivory:render
  const baseHeight=.93,step=(b.h-baseHeight)/9
  if(!low)course(face,w,7,base,L,baseHeight/2,.006,baseHeight)
  function bay(u,y,width,seed){
    face(w,width>2?30+seed%10:20+seed%10,0xeee9e0,u,y,.044,width,1.51,.974,seed)
    if(near)s.box(0xcdc6b5,u,y-.797,.083,width+.14,.077,.156)
  }
  for(let k=0;k<9;k++){
    const top=baseHeight+step*(k+1),bottom=Math.max(top-step,low)
    if(bottom>=top)continue
    course(face,w,b.id===29783?6:1,paint,L,(bottom+top)/2,0,top-bottom)
    if(top-bottom<2.1)continue
    const y=top-step/2
    const glass=(u,width)=>loggia(face,w,s,u,y,width,residenceSeed(b.id,i,Math.floor(u),k),near)
    const pane=(u,width=1.46,dy=0)=>bay(u,y+dy,width,residenceSeed(b.id,i,Math.floor(u),k))
    if(i===7){
      const entry=b.id===29782?13.54:12.99
      pane(1.7)
      pane(4.79,1.95)
      if(k)glass(8.82,4.27)
      else pane(8.82,1.78)
      if(k)pane(entry,1.39,-.59)
      if(near){
        const shade=0xb6b1a9
        s.box(shade,entry-1.42,y,.06,.147,step,.15)
        s.box(shade,entry+1.42,y,.06,.147,step,.15)
      }
    }else if(i===8){
      if(k)glass(2.84,4.364)
      else pane(3.21,1.78)
      pane(6.88,1.535)
      pane(L-1.66,1.51)
      if(near&&k%3===0){
        s.box(0xdddbd0,5.646,y-.579,.173,.789,.485,.374)
        s.rect(0x7d817d,5.646,y-.58,.376,.599,.319)
      }
    }else if(i===9){
      pane(1.663)
      glass(L/2,4.747)
      pane(L-1.665)
    }else if(i===6){
      if(k!==0){
        pane(2.82)
        if(k>=2)glass(7.02,4.084)
        else pane(6.533,1.614)
      }
      pane(L-1.775,1.267)
    }else if(L>3.055){
      if(i===2&&k)glass(L*.52,4.671)
      else pane(Math.min(2.136,L/2))
      if(L>7.72)pane(L-1.848)
      if(i===0&&L>6)pane(L-1.521)
    }
  }
  s.box(0xaca89d,L*.5,b.h-.104,.026,L,.191,.164)
}

function tradingHall(g,b,e,i,near,face){
  if(b.party[i]>=b.h)return
  const L=e.length,wall=b.outerWall[i],street=wall===7,side=wall===6
  const s=new Wall(g.use(near?'details':'plain'),e.x,e.z,e.angle)
  const w=new Wall(g.use('district'),e.x,e.z,e.angle)
  const stone=b.id===29782?0xf0dda9:0xe4e3de,trim=b.id===29782?0x465b86:0x668778
  course(face,w,6,stone,L,b.h*.5,0,b.h)
  course(face,w,7,trim,L,.22,.025,.44)
  s.box(0xa6a7a4,L*.5,b.h-.218,.11,L+.045,.388,.297)
  if(near)s.box(0x726f66,L*.5,b.h-.421,.115,L,.045,.36)
  const panes=new Wall(g.use('plain'),e.x,e.z,e.angle)
  panes.retail=g.use('retail')
  const n=street?18:side?2:Math.round(L/2.98)
  for(let j=0;j<n;j++){
    const u=L*(j+.5)/n
    const p=e.point(u)
    if(b.doors.some(d=>Math.hypot(p.x-d.x,p.z-d.z)<2.06))continue
    const width=L/n*.698,h=street?1.611:side?1.46:1.027
    const y=street?1.595:side?1.74:2.021
    s.rect(render,u,y,.034,width+.112,h+.12)
    panel(panes,8+j%8,u,y,.046,width,h,street?0xd4e1dd:0xb4c9c4)
    if(near){
      s.rect(0x83918b,u,y+.23,.071,width,.05)
      s.rect(render,u,y,.071,.044,h)
      s.box(0xc6beb1,u,y-h/2-.078,.07,width+.167,.073,.135)
    }
  }
}

export function redTowerWall(g,b,e,i,near,face){
  if(b.levels===1)return tradingHall(g,b,e,i,near,face)
  flats(g,b,e,i,near,face)
}

export function clinic40(g,d){
  const w=venueWall(g,d.b,true,{x:d.x,z:d.z,angle:Math.atan2(-d.nx,d.nz)})
  const y=d.stairs.height
  steps(w,0,d.stairs,true,0xc1bcb0)
  doors(w,0,y,.09,1.228,2.154,0x938e85,0xc8d4d3,1)
  for(const sign of [-1,1])w.bar(0x888684,[1.34*sign,y+1.796,.047],[1.34*sign,y+2.356,.826],.026)
  w.box(0xf0e9dd,0,y+2.344,.681,2.836,.121,1.414)
  for(let i=0;i<10;i++){
    const a=(i/10-.5)*Math.PI,c=((i+1)/10-.5)*Math.PI
    w.batch.quad(0xe9e5d7,w.point(Math.sin(a)*1.413,y+2.402+Math.cos(a)*.717,.035),
      w.point(Math.sin(a)*1.413,y+2.402+Math.cos(a)*.717,1.37),
      w.point(Math.sin(c)*1.413,y+2.402+Math.cos(c)*.717,1.37),
      w.point(Math.sin(c)*1.413,y+2.402+Math.cos(c)*.717,.035))
    w.rect(0xece9df,(i-4.5)*.274,y+2.401+.337*Math.sqrt(1-((i-4.5)/5)**2),1.365,.276,.674*Math.sqrt(1-((i-4.5)/5)**2))
  }
  caption(w,0,y+2.61,1.409,2.121,.335,'МЕДалеДЕНТ','#eae7dd','#395352')
}
