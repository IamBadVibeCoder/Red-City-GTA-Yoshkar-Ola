import {Wall} from './masonry.js'
import {course,bays} from './grade-bands52.js'
import {residenceSeed} from './home-lights.js'

const concrete=0xc9beaa,putty=0xc6b79c,sill=0xe5e2d7,plinth=0x897d70
const skins=[0xb8ab96,0xccc6bc,0xc0ad95,0xe0ded6,0xb29780,0xc8bba7]
function window(face,w,b,i,j,k,u,y,d,width,h){
  const light=residenceSeed(b.id,i,j,k)
  face(w,20+light%9,0xf5f2e8,u,y,d,width,h,.94,light)
}

// At 25A the narrow red brick panels below each window are punctuated by
// two dark vents. The doorway sits in the centre of the roadside facade.
function dormitory(b,e,i,w,s,detail,face){
  const L=e.length,front=i===3,end=!(i%2),n=end?4:15,pitch=L/n,base=.576,h=(b.h-base-.23)/5
  course(face,w,1,0xe1d2b2,L,b.h*.5,0,b.h)
  course(face,w,7,0x756356,L,.254,.012,.508)
  s.box(0x736d63,L*.5,b.h-.13,.049,L,.23,.147)
  for(let j=0;j<n;j++){
    const u=pitch*(j+.5),entrance=front&&j===7
    if(end&&(j===0||j===3))continue
    for(let k=0;k<5;k++){
      if(entrance&&!k)continue
      const y=base+h*k
      window(face,w,b,i,j,k,u,y+h*.532,.042,pitch*.706,1.714)
      if(!k)continue
      face(w,0,0xb27962,u,y-.036,.018,pitch*.7,1.103,.93)
      if(detail){
        s.rect(sill,u,y+.581,.065,pitch*.721,.085)
        for(const offset of [-.42,.42]){
          s.rect(0x75463b,u+offset,y-.052,.035,.293,.51)
          s.rect(0x56372e,u+offset,y-.052,.045,.147,.289)
        }
      }
    }
  }
  if(front){
    const u=b.porches[0].u
    for(const dir of [-1,1]){
      s.box(0xe4ddca,u+1.76*dir,1.474,.096,.252,2.948,.256)
      s.rect(0x847b71,u+1.76*dir,.227,.232,.252,.452)
    }
    s.box(0xd4cbbd,u,3.012,.12,3.82,.194,.312)
    s.rect(0x666762,u,2.876,.297,3.47,.137)
  }
}

// The adjoining №36 is a separate building. The 36A return has one
// continuous bank of loggias alongside a blank ochre column.
function stack(b,i,w,s,detail,face,j,u,width,open){
  const h=(b.h-.64)/10,half=width*.5,depth=.929
  const side=i===2?putty:concrete
  s.box(plinth,u,.12,.366,width-.24,.26,.79)
  for(const sign of [-1,1])
    s.box(side,u+sign*(half-.077),b.h*.5,.442,.154,b.h,.906)
  for(let k=0;k<10;k++){
    const v=residenceSeed(b.id,i,j,k),y=.312+k*h
    const reveal=i===3&&(k===0||k===2&&j===1||k===8&&j===5)?0x9a5344:skins[v%skins.length],frame=v%11===2?0x937e65:sill
    s.box(0xb9b1a3,u,y,depth*.5,width,.145,depth)
    s.rect(reveal,u,y+.628,depth+.015,width,1.115)
    if(open&&k===1){
      s.rect(0x854639,u,y+h*.667,.035,width-.308,1.718)
      window(face,w,b,i,j,k,u-.478,y+h*.65,.05,1.36,1.5)
      for(const sign of [-1,1])s.box(side,u+sign*1.531,y+.663,.556,.063,1.126,.71)
      continue
    }
    const panels=width>5?3:2
    for(let p=0;p<panels;p++)
      window(face,w,b,i,j+p,k,u+(p-(panels-1)/2)*(width-.214)/panels,y+2.057,depth+.044,(width-.214)/panels,1.713)
    if(detail){
      s.rect(frame,u,y+1.176,depth+.069,width,.07)
      for(let f=1;f<panels*2;f++)
        s.rect(frame,u+(f/(panels*2)-.5)*(width-.214),y+2.063,depth+.076,.044,1.745)
      if(k<4)for(let f=1;f<5;f++)
        s.rect(0xa1998b,u,y+.09+f*.203,depth+.072,width-.203,.034)
    }
  }
  s.box(0x776a60,u,b.h-.161,.44,width+.068,.196,1.026)
}

function flats(b,e,i,w,s,detail,face){
  const L=e.length,H=b.h,h=(H-.64)/10
  course(face,w,2,i===2?putty:concrete,L,H*.5,0,H)
  course(face,w,7,plinth,L,.277,.012,.554)
  s.box(0x817566,L*.5,H-.13,.054,L,.198,.16)
  if(detail){
    for(let k=1;k<10;k++)bays(L,(u,l)=>s.rect(0xac9f8c,u,.31+k*h,.014,l,.036))
  }
  if(i===2){
    s.rect(0xd8c9b2,L*.242,H*.5,.023,.079,H)
    stack(b,i,w,s,detail,face,0,L*.727,L*.539,true)
    return
  }
  if(!i)return
  const step=L/14
  for(let j=0;j<14;j++){
    if(detail)s.rect(0xb4a897,j*step,H*.5,.019,.053,H)
    const stair=i===1&&(j===3||j===10),small=i===3&&(j===0||j===3),u=step*(j+.5)
    const group=i===1?[0,5,8,12]:[1,4,6,9,11]
    if(group.includes(j)){
      stack(b,i,w,s,detail,face,j,u+step*.5,step*2-.092,false)
      j++
      continue
    }
    for(let k=stair?1:0;k<10;k++){
      const y=.32+h*(k+.573)
      window(face,w,b,i,j,k,u,y,.056,stair?1.725:small?1.39:1.955,stair?.847:1.564)
      if(detail&&!stair)s.rect(sill,u,y-.824,.08,small?1.438:2.028,.07)
      if(detail&&small&&k>0&&k%3===0){
        s.box(0xd0c8b6,u-.985,y-.736,.196,.723,.461,.366)
        s.rect(0x766e64,u-1.071,y-.743,.394,.337,.314)
      }
    }
  }
}

export function stroiteleyWall68(g,b,e,i,detail,face){
  const w=new Wall(g.use('district'),e.x,e.z,e.angle)
  const s=new Wall(g.use(detail?'details':'plain'),e.x,e.z,e.angle)
  if(b.id===7950)dormitory(b,e,i,w,s,detail,face)
  else flats(b,e,i,w,s,detail,face)
}
