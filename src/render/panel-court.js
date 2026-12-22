import {vergeMesh} from '../geo/nagorny-bank.js'
import {Wall} from './masonry.js'
import {edge} from '../geo/blocks.js'
import {shade} from './mesh.js'
import {residenceSeed} from './home-lights.js'
import {tileUV} from './district-textures.js'

function panel(w,tile,c,u,y,d,width,height,light=0,ao=1){
  const x=width/2,v=height/2
  w.batch.quad(c,w.point(u-x,y-v,d),w.point(u+x,y-v,d),
    w.point(u+x,y+v,d),w.point(u-x,y+v,d),tileUV(tile,light),ao)
}

// The off-white window insertions and the older dark wooden frames are
// independent of the concrete spandrel. Vary them by household, not by LOD.
function glass(w,s,u,y,d,width,height,light,wide){
  const frame=light%6===0?0x745443:light%3===0?0xc0baae:0xeee9da
  s.rect(0x5c5148,u,y,d-.021,width+.167,height+.178)
  s.rect(frame,u,y,d-.009,width+.087,height+.111)
  panel(w,(wide?30:20)+light%10,0xf5f2ee,u,y,d,width,height,light)
  if(wide){
    s.rect(frame,u,y,d+.015,.062,height)
    if(light%4===0)s.rect(frame,u,y+.345,d+.011,width,.048)
  }
}

function loggia(w,s,u,y,storey,width,depth,paint,light,first){
  // The footprint includes the lower wall. Only upper loggias cantilever
  // over the pavement, leaving the full pedestrian footprint clear.
  const back=first?.14:depth
  const sill=1.097
  const repaint=light%9===1?0xe2ded0:shade(paint,.82+(light%5)*.064)
  if(!first){
    for(const side of [-1,1]){
      const x=u+side*width/2
      s.batch.quad(repaint,s.point(x,y,0),s.point(x,y,back),s.point(x,y+storey,back),s.point(x,y+storey,0),undefined,.72)
    }
    s.batch.quad(0x767065,s.point(u-width/2,y,0),s.point(u+width/2,y,0),
      s.point(u+width/2,y,back),s.point(u-width/2,y,back))
  }
  panel(w,2,repaint,u,y+sill/2,back,width,sill,0,.91)
  s.rect(0x8c8275,u,y+.045,back+.013,width,.089)
  s.rect(0x695f53,u,y+sill,back+.011,width,.065)
  const h=storey-sill
  glass(w,s,u,y+sill+h/2,back+.06,width-.143,h-.115,light,true)
}

function endWall(w,s,e,b,detail,i){
  const L=e.length,p=b.panelCourt
  const base=.62+p.count*.116,rise=(b.h-base)/5
  const band=shade(p.tint,.78)
  const seam=shade(p.tint,1.3)
  panel(w,7,p.stone,L/2,base/2,0,L,base)
  for(let k=0;k<5;k++){
    const y=base+rise*(k+.5)
    for(let j=0;j<4;j++)panel(w,2,k===4?band:p.tint,L*(j+.5)/4,y,0,L/4,rise,0,.92)
    if(detail)s.rect(seam,L/2,base+rise*k,.016,L,.055)
  }
  if(!detail)return
  for(let j=1;j<4;j++)s.rect(seam,L*j/4,(b.h+base)/2,.018,.052,b.h-base)
  // Small offset in the gas riser at the east corner of Pavlenko 9.
  if(b.id===466&&i===0){
    const c=0xe6b540
    s.bar(c,[.11,4.24,.104],[L-.64,4.24,.104],.056,5)
    s.cylinder(c,L-.64,3.54,.104,.056,.7,.056,6)
    s.bar(c,[L-.64,3.54,.104],[L-.05,3.54,.104],.056,5)
  }
  const corner=L-1.21
  const [x,,z]=s.point(corner,3.22,.063)
  const [,no]=b.addr.split(', ')
  return {x,z,no}
}

export function panelBlock(g,b,detail){
  if(b.panelCourt.nagorny)return hillside(g,b,detail)
  const pc=b.panelCourt
  const base=.62+pc.count*.116
  const rise=(b.h-base)/5
  for(let i=0;i<4;i++){
    const e=edge(b.p,i),L=e.length
    const w=new Wall(g.use('district'),e.x,e.z,e.angle)
    const s=detail?new Wall(g.use('details'),e.x,e.z,e.angle):null
    if(i%2!==pc.i%2){
      const plaque=endWall(w,s,e,b,detail,i)
      if(plaque)g.sign('Павленко  '+plaque.no,plaque.x,3.22,plaque.z,e.nx,e.nz,1.82,.375,'#163d73')
      continue
    }
    const court=pc.i===i,span=L/pc.sections,step=span/5
    panel(w,7,pc.stone,L*.5,base*.5,0,L,base,0,.74)
    for(let j=0;j<pc.sections;j++){
      const centre=span*(j+.5)
      for(let m=-2;m<=2;m++){
        const u=centre+m*step
        const stair=court&&m===0
        const glazed=Math.abs(m)===1
        for(let k=0;k<5;k++){
          const y=base+k*rise
          const light=residenceSeed(b.id,i,j*5+m+2,k)
          if(!detail){
            const colour=glazed?pc.balcony:pc.tint
            panel(w,stair&&!k?2:50+light%10,colour,u,y+rise*.5,0,step,rise,stair&&!k?0:light)
            continue
          }
          panel(w,2,pc.tint,u,y+rise/2,0,step,rise,0,k?.991:.871)
          if(stair&&!k)continue
          if((glazed||stair)&&!(b.id===465&&court&&k===0)){
            loggia(w,s,u,y,rise,step-.012,.764,pc.balcony,light,k===0)
          }else{
            const ww=Math.min(step-.49,court?2.176:1.55)
            glass(w,s,u,y+rise*.512,.057,ww,1.514,light,false)
            if(k<2)s.rect(0xe4ddcc,u,y+rise*.512-.812,.074,ww+.186,.083)
          }
        }
        if(detail&&m!==-2)s.rect(0xe7d9c5,u-step/2,(b.h+base)/2,.019,.042,b.h-base)
      }
      if(!detail)continue
      if(j)s.rect(0x8a8074,centre-span/2,(b.h+base)/2,.021,.081,b.h-base)
      if(court){
        // Recesses have their own transoms, drawn with the doors.
        s.rect(0x564f46,centre,base+rise-.09,.029,step-.033,.167)
        s.box(0x716963,centre+step*1.52,b.h*.5,.107,.099,b.h-.133,.119)
      }
      for(const sign of [-1,1]){
        const u=centre+sign*step*1.97
        s.rect(0x53463c,u,base*.521,.036,.71,.36)
        for(let k=-1;k<=1;k++)s.rect(0x81796a,u+k*.171,base*.521,.052,.025,.366)
      }
    }
    // Pavlenko 11. The yellow pipe clears the steel canopies and the
    // window heads, immediately below the second-storey balconies.
    if(detail&&court&&b.id===465){
      const y=base+rise-.348,gas=0xd4a23b
      s.bar(gas,[.11,y,.186],[L-.17,y,.186],.062,6)
      for(let j=0;j<pc.sections;j++){
        const u=(j+.37)*span
        s.bar(0x736455,[u,y,.048],[u,y,.202],.027,5)
      }
    }
    if(detail)for(let k=0;k<5;k++)s.rect(0xe8dac7,L*.5,base+k*rise,.023,L,.046)
    if(detail)s.rect(0x65594e,L*.5,b.h-.072,.048,L,.144)
  }
}

// A fixed row of equally spaced flats puts stair windows several metres
// off their landings here. Reserve the actual bays first, then divide the
// remaining spans. Keep the same light IDs across both detail levels.
function hillsideBays(L,pc,court){
  const bays=[]
  let x=0
  function fill(end){
    const n=Math.max(1,Math.round((end-x)/3.12)),step=(end-x)/n
    for(let i=0;i<n;++i)bays.push({u:x+step*(i+.5),step,stair:false})
    x=end
  }
  if(court)for(const centre of pc.offsets){
    fill(centre-1.54)
    bays.push({u:centre,step:3.08,stair:true})
    x+=3.08
  }
  fill(L)
  return bays
}

function hillEnd(g,w,s,b,i,e,base,rise){
  const L=e.length,pc=b.panelCourt
  const seam=shade(pc.tint,.57)
  if(b.id===674&&i===2)panel(w,2,pc.stone,L/2,.845,.026,L,1.69,0,.76)
  for(let k=0;k<b.levels;k++){
    const y=base+k*rise
    for(let j=0;j<4;j++)panel(w,2,pc.tint,L*(j+.5)/4,y+rise/2,0,L/4,rise,0,.96)
    if(s)s.rect(seam,L/2,y,.009,L,.051)
    if(b.id===674){
      // Painted chevrons are visible across the ravine, including at a distance.
      const stripe=s||w,outer=y+rise-.3,inner=y+.294
      const a=[[0,outer],[.271,outer],[.427,inner],[.595,inner],[.76,outer],[1,outer]]
      for(let j=1;j<a.length;++j){
        const [u,h]=a[j-1],[v,t]=a[j]
        stripe.batch.quad(0xa34b36,stripe.point(u*L,h-.139,.044),stripe.point(v*L,t-.139,.044),
          stripe.point(v*L,t+.139,.044),stripe.point(u*L,h+.139,.044))
      }
    }
  }
  if(!s)return
  for(let j=1;j<4;j++)s.rect(seam,L*j/4,(b.h+base)/2,.014,.059,b.h-base)
  if(b.id===458&&i===1){
    s.rect(0x282e37,1.04,1.048,.052,1.137,2.1)
    s.rect(0x1b3958,1.04,1.001,.066,.963,1.98)
    s.box(0x39362f,1.04,2.147,.167,1.298,.091,.368)
  }
  const [x,,z]=s.point(1.305,3.126,.074)
  g.sign(b.addr.slice(6).replace(', ','  '),x,3.126,z,e.nx,e.nz,2.01,.375,'#163d73')
}

function hillside(g,b,detail){
  if(b.id===674)vergeMesh(g,detail)
  const pc=b.panelCourt,base=.62+pc.count*.116,rise=(b.h-base)/b.levels
  const seam=b.id===518||b.id===460?0xa47663:shade(pc.tint,.691)
  for(let i=0;i<4;i++){
    const e=edge(b.p,i),L=e.length,court=pc.i===i
    const w=new Wall(g.use('district'),e.x,e.z,e.angle)
    const s=detail?new Wall(g.use('details'),e.x,e.z,e.angle):null
    panel(w,7,pc.stone,L/2,base/2,0,L,base,0,.81)
    if(i%2!==pc.i%2){
      hillEnd(g,w,s,b,i,e,base,rise)
      continue
    }
    const bays=hillsideBays(L,pc,court)
    for(const [j,{u,step,stair}] of bays.entries()){
      const balcony=stair?b.id===518||b.id===460:
        step>2.42&&(court?j%7===3&&!bays[j+1]?.stair:j%5===1||j%5===2)
      const width=Math.min(step-.51,j%2===0?1.402:2.141)
      for(let k=0;k<b.levels;k++){
        const y=base+rise*k,light=residenceSeed(b.id,i,j,k)
        if(!s){
          const bare=stair&&k===0
          panel(w,bare?2:50+light%10,balcony?pc.balcony:pc.tint,u,y+rise/2,0,step,rise,bare?0:light)
          continue
        }
        panel(w,2,pc.tint,u,y+rise/2,0,step,rise,0,k?.986:.89)
        if(stair&&!k)continue
        if(balcony)loggia(w,s,u,y,rise,step-.04,.663,pc.balcony,light,k===0)
        else if(stair&&b.id===13138){
          for(const d of [.29,.74])glass(w,s,u,y+d*rise,.068,1.04,.486,light,false)
        }else{
          const h=y+rise*(stair?.293:.497)
          glass(w,s,u,h,.057,stair?1.62:width,stair?1.239:1.438,light,!stair&&width>2)
          if(!k&&b.id===518){
            for(let a=-3;a<=3;a++)s.rect(0xc9c6ba,u+width*a/8,h,.092,.03,1.55)
            for(let a=-2;a<=2;a++)s.rect(0xc9c6ba,u,h+a*.259,.096,width+.1,.029)
          }
        }
      }
      if(!s)continue
      if(j)s.rect(seam,u-step/2,(b.h+base)/2,.012,.056,b.h-base)
      if(!stair&&j%3===0){
        s.rect(0x4e4038,u,base*.519,.033,.69,.377)
        for(let q=-1;q<=1;q++)s.rect(0x7d7771,u+q*.17,base*.519,.047,.03,.379)
      }
    }
    if(!s)continue
    for(let k=0;k<b.levels;k++)s.rect(seam,L/2,base+k*rise,.016,L,.054)
    s.rect(0x605e58,L/2,b.h-.082,.043,L,.162)
    if(court||b.id===518)s.bar(0xc59b42,[0,base+rise-.18,.199],[L,base+rise-.18,.199],.052,6)
  }
}
