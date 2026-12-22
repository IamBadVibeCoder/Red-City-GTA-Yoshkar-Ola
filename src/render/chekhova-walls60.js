import {panel} from './retail-base.js'
import {Wall} from './masonry.js'
import {residenceSeed} from './home-lights.js'
import {entryWalk} from './entry-walk45.js'
import {venueWall,caption,doors,steps} from './venue-parts.js'
import {bays} from './grade-bands52.js'
import {edge} from '../geo/blocks.js'

const ivory=0xfff6e8,tea=0xd6bca2,milk=0xf5dfc4,walnut=0x725244
const glass=0xb7c1c6,iron=0x403936
function wallBays(w,face,L,y,h,color,offset=0,d=0){
  if(L<=.05||h<=.05)return
  bays(L,(u,l)=>face(w,0,color,offset+u,y+h*.5,d,l,h+.013),3.49)
}
function openings(b,e){
  return b.doors.filter(d=>d.nx*e.nx+d.nz*e.nz>.97)
    .map(d=>(d.x-e.x)*e.nz-(d.z-e.z)*e.nx)
}
function bay(w,s,face,u,y,width,height,seed,near,d=.024,color=0xe9e9df){
  face(w,width>2.65?30+seed%10:20+seed%10,color,u,y,d,width,height,.992,seed)
  if(near){
    s.box(0xdcdad0,u,y-height*.5-.027,d+.052,width+.132,.068,.134)
    s.rect(0x9a9284,u,y+height*.5+.026,d-.01,width+.079,.053)
  }
}
function gallery(w,s,face,x,y,width,h,seed,near,tone,d=.118){
  // Dark lintels and narrow mullions are continuous across each bay.
  s.rect(tone,x,y,d,width,h-.016)
  s.rect(iron,x,y+.237,d+.016,width-.129,1.885)
  const n=width>5.6?3:2,span=(width-.222)/n
  for(let k=0;k<n;k++){
    const u=x+span*(k-(n-1)*.5)
    face(w,30+(seed+k)%10,glass,u,y+.241,d+.028,span-.059,1.764,1,seed)
  }
  if(near){
    s.box(0x675246,x,y-.676,d+.052,width,.054,.126)
    s.rect(0x342e2e,x,y+.411,d+.036,width,.062)
  }
}

function terrace(s,b,i,near){
  if(i===1)return
  const L=edge(b.p,i).length
  s.box(0xccb28f,L*.5,4.099,.02,L+.074,.174,.181)
  s.rect(0x9aa3a3,L*.5,4.68,.016,L,.934)
  s.box(0x68665e,L*.5,5.19,.042,L+.096,.049,.11)
  const n=Math.max(1,Math.round(L/1.976))
  if(near)for(let k=0;k<=n;k++)s.rect(0x5c5b52,L*k/n,4.678,.034,.054,1.014)
}
function stores(g,b,e,i,s,near){
  const n57=b.chekhova===57,L=e.length,door=n57?openings(b,e)[0]:undefined
  const n=n57?15:16,l=L/n,stock=venueWall(g,b,near,e)
  s.rect(0x683f32,L*.5,1.94,.014,L,3.98)
  for(let j=0;j<n;++j){
    const u=(j+.5)*l
    if(door!=null&&Math.abs(u-door)<l*.747)continue
    s.rect(0x36332f,u,1.762,.034,l-.54,3.352)
    panel(stock,(n57?16:23)+(j%2?8:0),u,1.779,.047,l-.688,3.124,n57?0x979285:0xa69b8c)
    for(let k=-1;k<=1;k++){
      const x=u+(l-.68)*k/3
      if(k!==1)s.rect(0x342c28,x+(l-.68)/6,1.791,.062,.061,3.169)
      if(n57&&near&&!k&&j%3===0){
        s.ring(0xffcd31,x,2.351,.072,.287,0,10)
        s.rect(0x43332a,x,2.342,.079,.26,.055)
      }
    }
    s.rect(0x332e2a,u,2.736,.068,l-.546,.048)
    if(near)s.box(0x784639,(j+1)*l,1.741,.074,.422,3.572,.189)
  }
  s.box(n57?0x493733:0x3c3937,L*.5,3.617,.229,L+.098,.756,.557)
  if(!near)return
  const sign=stock
  if(n57){
    caption(sign,door,3.68,.531,4.616,.721,'Чижик','#493733','#ffd932')
    caption(sign,door-4.237,3.684,.531,3.63,.469,'ПРОДУКТЫ','#493733','#ffd932')
    caption(sign,L-1.265,4.968,.133,1.375,.672,'57','#4b4352','#e1e2dd')
  }else{
    caption(sign,16.76,3.621,.532,7.436,.586,'ТОВАРЫ ДЛЯ ДОМА','#3c3937','#edeadf')
    caption(sign,L-1.528,4.863,.168,1.09,.612,'55','#4b4352','#e1e2dd')
  }
}

function chekhova(g,b,e,i,near,w,s,face){
  const n57=b.chekhova===57,L=e.length,front=i===1,back=i===3
  const low=b.party?.[i]||0,doorline=openings(b,e)
  if(b.levels===1){
    wallBays(w,face,L,0,b.h,milk)
    s.rect(0x91806b,L*.5,.221,.023,L,.497)
    terrace(s,b,i,near)
    const n=back?16:2
    for(let j=0;j<n;j++){
      const u=(j+.5)*L/n
      if(!doorline.some(x=>Math.abs(x-u)<2.06))
        bay(w,s,face,u,2.036,1.48,1.861,residenceSeed(b.id,i,j,0),near)
    }
    return
  }
  const base=n57?4.08:3.98,step=(b.h-base-.574)/(b.levels-1)
  if(!low){
    if(front)stores(g,b,e,i,s,near)
    else{
      wallBays(w,face,L,0,base,back?milk:n57?0x7d5444:milk)
      s.rect(0x837464,L*.5,.226,.016,L,.472)
      s.box(back?0xcbb293:0x59423d,L*.5,base-.309,.093,L+.084,.581,.204)
      if(!n57){
        const n=Math.max(2,Math.round(L/3.76))
        for(let j=0;j<n;j++){
          const u=(j+.5)*L/n
          if(!doorline.some(x=>Math.abs(x-u)<2.41))
            bay(w,s,face,u,1.81,back?1.569:2.331,back?1.796:2.67,residenceSeed(b.id,i,j,0),near)
        }
      }
    }
  }
  const end=!front&&!back
  const n=end?4:front?(n57?14:13):(n57?12:15)
  const width=L/n
  const rows=n57?[2,5,6,7,8,11]:[2,3,4,5,7,8,9,10]
  for(let k=1;k<b.levels;k++){
    const y=base+(k-.5)*step,top=k===b.levels-1
    const light=top||k<=2
    wallBays(w,face,L,y-step*.5,step,light?ivory:milk)
    if(n57&&end){
      for(const j of [1,2,3])s.rect(0xb1937c,L*(.29+.081*j),y,.017,.452,step+.011)
      continue
    }
    for(let j=0;j<n;j++){
      const u=(j+.5)*width,seed=residenceSeed(b.id,i,j,k)
      const curved=back&&(n57?[0,3,4,5,6,7,8,11]:[3,4,9,10]).includes(j)
      const band=front&&rows.includes(j)||curved||end&&(j===0||j===3)
      if(band&&!(top&&curved&&n57&&[0,3,8,11].includes(j))){
        gallery(w,s,face,u,y,width-.232,step,seed,near,light?milk:walnut)
        if(near&&top){
          for(let m=-4;m<=4;m++)s.rect(0x967565,u+m*width*.092,y-.996,.133,.066,.542)
        }
      }else if(!band){
        const stair=(!n57&&front&&j===6)||(back&&(n57?[2,9]:[2,7,12]).includes(j))
        if(!light&&!stair)s.rect(tea,u,y,.013,Math.min(width-.19,2.092),step+.01)
        bay(w,s,face,u,y+.063,stair?1.319:1.885,1.716,seed,near,.046,0xb6b8b8)
      }else if(top){
        bay(w,s,face,u,y+.148,1.942,2.071,seed,near)
        s.box(0xc8ae96,u,y-.873,.202,width,.872,.451)
        s.box(0x84736c,u,y-.311,.389,width,.054,.101)
      }
    }
  }
  s.rect(0xe4d4b8,L*.5,b.h-.298,.016,L,.613)
  s.box(0x4c4947,L*.5,b.h-.022,.061,L+.074,.121,.189)
}

function older(b,e,i,near,w,s,face){
  const dorm=b.chekhova==='dorm',lane=b.chekhova==='lane'
  const L=e.length,doorline=openings(b,e)
  const tall=lane?i===0||i===2:dorm?L>26:i===0||i===1||i===5||i===6
  const n=Math.max(1,Math.round(L/(dorm?3.264:3.34))),width=L/n
  const h=(b.h-.67)/5
  s.rect(0x6a5246,L*.5,.285,.017,L,.66)
  for(let k=0;k<5;k++){
    const y=.424+h*(k+.5)
    wallBays(w,face,L,y-h*.5,h,dorm?0xd4bf8d:lane?0xe1d7c6:0xe1d0aa)
    if(!tall)continue
    if(b.chekhova==='arch'&&i===1){
      s.rect(0xdbc899,L*.5,y,.023,L,h+.01)
      gallery(w,s,face,L*.244,y,L*.413,h,residenceSeed(b.id,i,1,k),near,[0x9a8b7b,0xd1c4ac,0x826952][k%3],.19)
      bay(w,s,face,L*.723,y,1.829,1.619,residenceSeed(b.id,i,2,k),near,.057)
      continue
    }
    for(let j=0;j<n;j++){
      const u=(j+.5)*width,seed=residenceSeed(b.id,i,j,k)
      if(!k&&doorline.some(x=>Math.abs(x-u)<2.04))continue
      const loggia=lane?(i===2?[1,2,5,7,8,12,15]:[1,6,7,10,14]).includes(j):!dorm&&i===0&&[1,2,5,6,7,10].includes(j)
      if(loggia&&(k>0||lane&&i===2)){
        gallery(w,s,face,u,y,width-.037,h,seed,near,[0x907f71,0xceba9e,0x76513d,0xcac8c2][seed%4],.213)
      }else bay(w,s,face,u,y+.078,dorm?1.722:1.746,1.604,seed,near)
    }
  }
  if(lane)for(const u of [.22,L-.22])s.rect(0xb77364,u,b.h*.5,.034,.423,b.h)
  s.rect(dorm?0x977659:lane?0xc7b5a4:0xb46747,L*.5,b.h-.242,.072,L,.512)
}

export function quarterWall(g,b,e,i,near,face){
  const w=new Wall(g.use('district'),e.x,e.z,e.angle)
  const s=new Wall(g.use(near?'details':'plain'),e.x,e.z,e.angle)
  if(typeof b.chekhova==='number')chekhova(g,b,e,i,near,w,s,face)
  else older(b,e,i,near,w,s,face)
}

export function quarterDoors(g,b,near){
  for(const d of b.doors)if(!d.porch){
    if(near)entryWalk(g,d,b,false)
    const s=venueWall(g,b,near,{...d,angle:Math.atan2(-d.nx,d.nz)})
    if(d.stairs)steps(s,0,d.stairs,false)
    const student=b.chekhova==='dorm'
    if(student){
      s.box(0x695447,0,3.034,.907,3.982,.211,1.913)
      if(near)caption(s,1.963,2.044,.131,1.141,.51,'130','#224d76','#f3f2ea')
    }
    doors(s,0,d.stairs?.height??.007,.145,student?2.176:2.685,student?2.327:2.886,iron,glass)
  }
}

// Two contiguous polygons meet under the same rows of enclosed balconies.
export function eshpayaGallery(g,b,p,near){
  const shell=g.use('plain'),top=p.h,base=p.base
  shell.horizontal(0x705e4c,p,base)
  shell.horizontal(0x6a635c,p,top)
  const n=p.p.length/2
  for(let i=0;i<n;++i){
    const e=edge(p.p,i),L=e.length,s=venueWall(g,b,near,e)
    if(!b.eshpayaBridge&&i===1||b.eshpayaBridge&&i===4)continue
    s.rect(0xe0cfad,L*.5,(top+base)*.5,.008,L,top-base)
    if(!b.eshpayaBridge&&i===3){
      const step=L/10
      for(let j=0;j<10;j++)for(let k=0;k<4;k++){
        const u=(j+.5)*step,y=base+(k+.5)*(top-base)*.25
        const pane=(k+j)%5
        s.rect(0x736c60,u,y,.025,2.273,1.851)
        panel(s,8+pane,u,y,.048,2.165,1.765,0xb5b6b0)
        if(near){
          s.rect(0xd0cec1,u,y,.056,.075,1.762)
          s.rect(0xd0cec1,u,y+.509,.057,2.17,.064)
        }
      }
      continue
    }
    if(L<2.52||Math.abs(e.nx)>.75)continue
    const count=Math.max(1,Math.round(L/2.95)),width=L/count
    for(let j=0;j<count;j++)for(let k=0;k<4;k++){
      const u=(j+.5)*width,y=base+(k+.5)*(top-base)*.25
      s.rect(0x705441,u,y,.021,width-.026,2.632)
      s.rect(k===3?0x738083:0xb5b7a9,u,y+.284,.034,width-.222,1.864)
      if(near){
        s.rect(k===3?0x485961:0x7d8480,u,y+.284,.042,width-.326,1.711)
      }
      if(near)for(const r of [-1,0,1])s.rect(0xe3dbc7,u+r*width*.238,y+.297,.046,.048,1.873)
    }
    s.box(0x96563d,L*.5,top-.154,.031,L,.295,.169)
  }
}
