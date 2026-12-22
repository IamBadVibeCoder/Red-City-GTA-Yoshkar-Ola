import {Color} from 'three'
import {shade} from '../render/mesh.js'

// x and z are horizontal radii. Each row gives height, half-width,
// front, rear and light falloff. The back of the pad is flatter than
// the face. The outer bolsters merge into the shoulder of the seat.
const compact=[[-.74,0],[.74,0],[1,.38],[.87,.97],[-.87,.97],[-1,.38]]
const rest=[[-.893,0],[.893,0],[.893,1],[-.893,1]]
const contour=[[-.68,.016],[-.45,.036],[0,0],[.45,.036],[.68,.016],[.925,.087],[1,.32],[.975,.74],[.81,.94],[0,1],[-.81,.94],[-.975,.74],[-1,.32],[-.925,.087]]
const swatch=new Color()
function pad(batch,col,origin,rows,full,base,ring=full?contour:compact){
  const n=ring.length
  let prev=-1
  swatch.setHex(col)
  for(const [h,w,a,d,f] of rows){
    const first=batch.pos.length/3
    for(const [x,z] of ring){
      const edge=z>.5?.79:Math.abs(x)>.96?.83:1
      batch.vertex(origin.x+x*w,origin.y+h,origin.z+a+z*(d-a),swatch,0,0,f*edge)
    }
    if(prev>=0)for(let i=0;i<n;i++){
      const j=(i+1)%n
      batch.idx.push(prev+i,first+i,first+j,prev+i,first+j,prev+j)
    }
    else if(base)for(let j=2;j<n;j++)batch.idx.push(first,first+j-1,first+j)
    prev=first
  }
  for(let j=2;j<n;j++)batch.idx.push(prev,prev+j,prev+j-1)
}

export function padProfile(rear=false,large=false){
  const factor=large?1.07:rear?.945:1
  return {factor,shoulder:.534*factor,low:.575*factor,top:.765*factor}
}

// 60 triangles per seat on the outside. The stitched high detail version
// shares its transforms and adds no rendering pass to the cabin.
export function bucket(b,o,col,rear=false,large=false,full=false,accent=0){
  const {x,y,z}=o
  const {factor,shoulder,low,top}=padProfile(rear,large)
  const dy=large?.012:0,w=rear?.238:.253
  const c=col||0x303236
  const seam=accent||shade(c,1.82)
  const shoulderFront=.185+dy
  const back=[
    [-.132,w,.127+dy,.235+dy,.59],
    [shoulder-.083,w*.958,.17+dy,.268+dy,1.02],
    [shoulder,w*.814,shoulderFront,.26+dy,1.36]
  ]
  if(full)back.splice(1,0,[.043,w*1.004,.14+dy,.241+dy,.96],[.245,w*.928,.146+dy,.253+dy,.91])
  if(full)back.splice(-1,0,[shoulder-.029,w*.922,.179+dy,.268+dy,1.16])
  pad(b,c,o,back,full,false)
  const pp=rear?.123:.139
  const depth=large?.229:rear?.215:.211
  const topRows=[
    [low,pp*.839,depth+.011,depth+.111,.72],
    [(low+top)*.5,pp,depth,depth+.121,1.13],
    [top,pp*.797,depth+.027,depth+.092,1.59],
  ]
  if(full){
    topRows.splice(1,0,[low+.031,pp*.967,depth+.004,depth+.117,.97])
    topRows.splice(-1,0,[top-.033,pp*.974,depth+.008,depth+.112,1.22])
  }
  pad(b,c,o,topRows,full,full,full?contour:rest)
  if(!full)seatBase(b,o,w,c)
  for(const s of [-1,1]){
    const a=x+s*.062,u=z+depth+.023
    if(!full){
      b.quad(0x9c9b99,[a+.009,y+shoulder-.003,u],[a-.009,y+shoulder-.003,u-.004],[a-.009,y+low+.004,u-.004],[a+.009,y+low+.004,u])
    }else{
      b.cylinder(0x11131b,a,y+shoulder-.004,u,.019,.011,.016,8)
      b.cylinder(0x959698,a,y+shoulder+.006,u,.0076,low-shoulder,.0076,7)
    }
  }
  if(full)upholster(b,c,o,seam,back,topRows,factor,dy,w)
}

// The outside model used to end at the window line. Use the triangles
// saved on the small headrests for cushions. The back meets the backrest.
export function seatBase(b,o,w,c){
  const {x,y,z}=o,top=y-.007,low=y-.129
  const a=z-.264,d=z+.163,dark=shade(c,.62)
  const p=(s,h,v)=>[x+s*w,h,v]
  b.quad(c,p(-1,top,a),p(-1,top,d),p(1,top,d),p(1,top,a))
  b.quad(dark,p(-1,top,a),p(1,top,a),p(1,low,a),p(-1,low,a))
  for(const s of [-1,1])b.quad(dark,p(s,top,a),p(s,top,d),p(s,low,d),p(s,low,a))
  b.quad(dark,p(-1,low,a),p(1,low,a),p(1,low,d),p(-1,low,d))
}

function upholster(b,c,o,seam,back,topRows,factor,dy,w){
  const {x,y,z}=o
  // Cushion, plump side supports, stitched centre panel, and the back
  // pocket seen by passengers in the second row.
  const base=(o.lift||0)+(dy?-.097:-.079)
  pad(b,shade(c,.77),o,[
    [-.223,w*.87,-.261,.186,.33],
    [-.178,w,-.278,.189,.69],
    [base-.017,w,-.273,.175,1.16],
    [base,w*.893,-.243,.163,1.19]
  ],true,true)
  const dark=shade(c,.47)
  for(const s of [-1,1]){
    const ox=x+s*w*.817
    pad(b,c,{x:ox,y,z},[
      [-.131,.047,-.261,.145,.84],
      [base+.02,.042,-.224,.134,1.08],
      [base+.032,.029,-.174,.116,1.34]
    ],true,false)
    const levels=[
      [.003,.78,.044,.14,.121,.66],
      [.153,.79,.048,.118,.168,.93],
      [.351,.827,.048,.13,.176,1.12],
      [.468,.808,.041,.148,.212,1.23],
      [.507,.738,.025,.166,.22,1.32]
    ]
    const first=b.pos.length/3
    swatch.setHex(c)
    for(const [h,q,r,f,g,a] of levels){
      for(const [u,v] of compact)b.vertex(x+s*q*w+u*r,y+h*factor,z+f+dy+(g-f)*v,swatch,0,0,(u*s<0?.84:1)*a)
    }
    for(let i=1;i<levels.length;i++)for(let j=0;j<6;j++){
      const m=first+6*i,k=m+j,l=m+(j+1)%6
      b.idx.push(k-6,k,l,k-6,l,l-6)
    }
    for(const rows of [back,topRows]){
      for(let i=1;i<rows.length;i++){
        const point=([h,w,a,d],k)=>[x+s*(w*.688+k),y+h,z+a+(d-a)*.016-.0012]
        const seamLine=(col,a,d)=>b.quad(col,point(rows[i-1],a),point(rows[i],a),point(rows[i],d),point(rows[i-1],d))
        seamLine(dark,-.003,.002)
        seamLine(seam,.002,.0038)
      }
    }
  }
  for(const h of [.129,.196,.263,.33]){
    const line=(u,k)=>[x+u,y+h*factor+k,z+.135+dy+.052*h+.051*Math.abs(u)]
    for(const s of [-1,1]){
      b.quad(dark,line(0,0),line(.154*s,0),line(.154*s,.004),line(0,.004))
      b.quad(shade(c,1.41),line(0,.004),line(.154*s,.004),line(.154*s,.006),line(0,.006))
    }
  }
  b.box(dark,x,y+.094,z+.263+dy,.357,.162,.026)
  b.box(c,x,y+.091,z+.267+dy,.359,.147,.027)
  b.box(seam,x,y+.167,z+.267+dy,.36,.003,.027)
}
