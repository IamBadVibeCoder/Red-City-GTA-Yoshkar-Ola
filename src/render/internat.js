import {internatFrame,shelters,arcSwing,rails} from '../geo/internat.js'
import {venueWall} from './venue-parts.js'
import {side,face,band} from './academic-base.js'

const brick=0xd6886d,sand=0xffdb9c,granite=0x5b5753,porcelain=0xfff6e2
function loggia(w,u,y,pitch,dy,shade,seed,covered,modern){
  const n=modern?.978:.932
  // The concrete slab meets both the open balconies and glazed extensions.
  if(w.detail)w.box(0x9f907c,u,y+.049,.426,pitch*n,.13,.928)
  face(w,shade,u,y+dy*.183,.86,pitch*n,dy*.287,0,.756)
  if(covered)face(w,0xe7e6e3,u,y+dy*.646,.899,pitch*n,dy*.679,30+seed,.803,seed)
  else{
    face(w,0x939598,u,y+dy*.669,.044,1.82,1.72,22,.625)
    w.rect(0x3f3a35,u,y+dy*.317,.875,pitch*n,.073)
    if(w.detail)w.box(0x514b44,u,y+dy*.387,.903,pitch*n,.029,.03)
  }
  if(w.detail)for(const k of [-1,1]){
    const x=u+pitch*k*n*.491
    w.box(shade,x,y+dy*.51,.43,.089,dy*1.011,.913)
  }
}

function elevation(w,b,i){
  const modern=b.id===30589,storey=(b.h-.39)/b.levels
  const blank=w.len<3.86||modern&&(i===2||i===5)
  const count=Math.max(1,Math.round(w.len/(modern?3.47:3.196))),pitch=w.len/count
  const doors=b.doors.map(d=>{
    const a=d.porch||d
    return {u:(a.x-w.x)*w.cos+(a.z-w.z)*w.sin,d:(a.z-w.z)*w.cos-(a.x-w.x)*w.sin}
  }).filter(a=>Math.abs(a.d)<.68)
  for(let j=0;j<count;j++){
    const u=pitch*(j+.5),n=j%5,axis=modern&&Math.abs(j+.5-count*.5)<1.9
    const balcony=modern?axis&&i===3:(n===1||n===2)&&j<count-1&&count>=4
    const opening=doors.some(p=>Math.abs(p.u-u)<2.06)
    for(let k=0;k<b.levels;k++){
      const y=k*storey,h=k===b.levels-1?b.h-y:storey
      const seed=(j*31+k*17+i*7)%10
      const colour=modern?(!k?0x666566:k===6?0xe1957e:0xf4debf):brick
      face(w,colour,u,y+h*.5,0,pitch+.006,h+.008,0,.885)
      if(!k&&opening||blank)continue
      if(k&&balcony){
        loggia(w,u,y,pitch,storey,modern?granite:brick,seed,modern||b.levels===5||seed%3===0,modern)
      }else{
        const level=y+storey*.57
        if(!modern&&(n===3||n===4)&&k)face(w,sand,u,level,.014,pitch,1.614,0,.801)
        face(w,0xeee8df,u,level,.045,1.829,1.822,20+seed,.834,seed)
        if(w.detail&&k<3)w.rect(0xaba39a,u,level-.928,.058,1.936,.088)
      }
    }
    if(!modern&&w.detail&&n===0&&count>1){
      w.box(0xc9c5b9,u+pitch*.436,b.h*.502,.076,.085,b.h-.324,.103)
    }
  }
  if(w.detail)for(const {u} of doors){
    for(let i=0;i<8;i++){
      const v=i=>[u+1.018*Math.cos(i*Math.PI/8),2.564+.48*Math.sin(i*Math.PI/8)]
      const [x,y]=v(i),[a,h]=v(i+1)
      w.batch.quad(0x515756,w.point(x,y,0),w.point(x,y,1.059),w.point(a,h,1.059),w.point(a,h,0))
      w.bar(0xa6a7a5,[x,y,1.062],[a,h,1.062],.029,4)
    }
  }
  band(w,.226,.569,granite,.156)
  band(w,b.h-.112,.263,0xaeaaa3,.362)
  if(!modern){
    if(w.detail)for(let y=1.003;y<3.491;y+=.786)w.rect(0x6a483d,w.len/2,y,.023,w.len,.099)
    band(w,3.126,.057,0xe9b544,.158)
  }
  if(w.detail)band(w,b.h-.011,.104,porcelain,.422)
}

// Coloured low rails, curved steel rain covers and a double swing in the
// protected green courtyard. All side supports share their collision points.
function court(g,b,detail){
  const d=venueWall(g,b,detail,internatFrame)
  for(const [a,t,x,z] of rails){
    const n=Math.ceil(Math.hypot(x-a,z-t)/2.12)
    for(let i=0;i<n;i++){
      const j=i/n,k=(i+1)/n,u=a+(x-a)*j,v=t+(z-t)*j,s=a+(x-a)*k,r=t+(z-t)*k
      const color=[0xb94226,0x296a49,0x143d79,0xc79946][i%4]
      d.bar(color,[u,0,v],[u,.618,v],.025,4)
      d.bar(color,[u,.59,v],[s,.59,r],.024,4)
      if(detail)d.bar(color,[u,.13,v],[s,.13,r],.016,4)
    }
    d.bar(0x296a49,[x,0,z],[x,.618,z],.025,4)
  }
  const r=venueWall(g,b,detail,arcSwing)
  for(const k of [-1,1]){
    for(const j of [-1,1]){
      r.bar(0x2a725c,[k*1.948,0,j*.972],[k*1.948,2.596,0],.067,6)
      const u=k*.898+j*.275
      r.bar(0xbaa99a,[u,.508,0],[u,2.57,0],.017,4)
    }
    r.box(0xc8933e,k*.898,.527,0,.625,.098,.439)
  }
  r.bar(0x46584a,[-2.054,2.572,0],[2.054,2.572,0],.067,6)
  for(const p of shelters){
    const w=venueWall(g,b,detail,p)
    for(const k of [-1,1]){
      w.bar(0x5e696d,[k*1.194,0,0],[k*1.194,2.058,0],.044,5)
      for(const j of [-1,1])w.bar(0x7d8485,[k*1.194,1.669,0],[k*1.194,2.403,j*1.004],.039,5)
    }
    const v=i=>[-1.49+2.98*i/8,2.646-.488*(i/4-1)**2]
    for(let i=0;i<8;i++){
      const [a,y]=v(i),[c,h]=v(i+1)
      w.batch.quad(0x506365,w.point(-1.689,y,a),w.point(-1.689,h,c),w.point(1.689,h,c),w.point(1.689,y,a))
      for(const x of [-1.689,1.689])w.bar(0xb3b6b3,[x,y,a],[x,h,c],.028,4)
    }
  }
}

export function internatFacade(g,b,detail){
  if(b.id===20249)court(g,b,detail)
  g.use('venue').horizontal(0x65625b,b,b.h)
  for(let i=0;i<b.p.length/2;i++)elevation(side(g,b,detail,b.p,i),b,i)
}
