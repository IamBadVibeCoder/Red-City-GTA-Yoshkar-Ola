import {BufferGeometry,Float32BufferAttribute} from 'three'
import {mezzanine} from './mezzanine.js'
import {shoppingGlass} from './mall-glass.js'
import {island,marker,storefront} from './essen-displays54.js'
import {essenCourt,essenRoof} from './essen-court54.js'

const pi=Math.PI,turn=pi/2,both=[-1,1]
const ivory=0xeee9e2,steel=0xa09384,navy=0x262934,wine=0xb51b53
const run={x:-3.67,width:4.24,start:13.9,end:-4.387,rise:5.76,count:36,
  left:-29.77,right:-23.54,far:-19.7,near:-9.24}

// Reuse the material, UV scale and draw call of the ground floor. Each
// landing carries the exact corners cut by the collision model, leaving
// both the gallery well and the full length of the escalators open.
function tileLandings(r,parts){
  const mesh=r.tiledFloor
  if(!mesh)return
  const w=r.width/2,d=r.depth/2,pos=[],norm=[],uv=[],faces=[]
  for(const [x0,x1,z0,z1,h] of [[-w,w,-d,d,0],...parts]){
    const i=pos.length/3
    for(const [x,z] of [[x0,z0],[x0,z1],[x1,z1],[x1,z0]]){
      pos.push(x,-z,h)
      norm.push(0,0,1)
      uv.push(.5+.5*x/w,.5-.5*z/d)
    }
    faces.push(i,i+1,i+2,i,i+2,i+3)
  }
  const geo=new BufferGeometry()
  geo.setAttribute('position',new Float32BufferAttribute(pos,3))
  geo.setAttribute('normal',new Float32BufferAttribute(norm,3))
  geo.setAttribute('uv',new Float32BufferAttribute(uv,2))
  geo.setIndex(faces)
  mesh.geometry.dispose()
  mesh.geometry=geo
}

// Two directions of the same inclined passage. Both are walkable. The
// visual divider also keeps a player from stepping through the handrail.
function escalators(r){
  const k=r.kit
  function rail({ax,az,dx,dz,y,h,d,length,yaw,rake}){
    const x=ax+dx*.5,z=az+dz*.5,mid=y+h*.5
    k.box(h?navy:steel,x,mid+1.009,z,length,.084,.093,yaw,rake)
    k.box(0x77999e,x,mid+.148,z,length,.173,.068,yaw,rake)
    k.box(0xafc3c4,x,mid+.546,z,length,.582,.042,yaw,rake)
    if(!h){
      const n=Math.ceil(d/1.741)
      for(let j=0;j<=n;j++)k.box(steel,ax+dx*j/n,y+.51,az+dz*j/n,.041,1.015,.041)
    }
  }
  const parts=[]
  const b=mezzanine(r,{
    ...run,rail,
    slabTrim(a,b,c,d,h){
      parts.push([a,b,c,d,h+.005])
    }
  })
  tileLandings(r,parts)
  const {start,end,x,width,rise}=run,d=start-end
  rail({ax:x,az:start,dx:0,dz:-d,y:0,h:rise,d,length:Math.hypot(d,rise),yaw:turn,rake:Math.atan2(rise,d)})
  b.block(x,end+.15,.133,.3)
  // Use one axis per aisle for cameras, navigation and clearance checks.
  const accessible=b.blocked
  b.blocked=(u,v,r,y)=>v<=start+.048&&v>=end-.048&&Math.abs(u-x)<.077+r||accessible(u,v,r,y)
  b.x=x+width*.25
  b.flights=both.map(s=>({x:x+s*width*.25,start,end,from:0,to:rise}))
  b.upstairs={x:b.x,z:end-1.024}
  for(const s of both){
    const lane=x+s*width*.25
    k.box(navy,lane,.019,start+.562,1.794,.036,1.089)
    k.box(navy,lane,rise+.016,end-.548,1.794,.031,1.078)
    for(const a of both){
      const q=lane+a*(width*.25-.129)
      k.lamp(a===s?0x81d0a6:0x9accd3,q,.386,start,.075,.29,.098)
      k.lamp(a===s?0x81d0a6:0x9accd3,q,rise+.399,end,.077,.286,.098)
    }
  }
  return b
}

function blocks(r,y,take){
  const k=r.kit,h=(y?r.height-y:run.rise-.277)
  const limit=y?r.balcony:r
  let i=0
  function wing(l,a,b,e,N,E,S,W){
    const cx=(l+a)*.5,cz=(b+e)*.5,w=a-l,d=e-b
    limit.block(cx,cz,w,d)
    const inset=1.536
    const u=l+(W?inset:0),v=a-(E?inset:0),p=b+(N?inset:0),q=e-(S?inset:0)
    k.box(ivory,(u+v)*.5,y+h*.5,(p+q)*.5,v-u,h,q-p)
    for(const [x,X] of [[l,W],[a,E]])for(const [z,Z] of [[b,N],[e,S]])if(X&&Z){
      k.box(0xd9d3ca,x+(x===l?1:-1)*.774,y+h*.5,z+(z===b?1:-1)*.774,1.546,h,1.546)
    }
    function row(line,lo,hi,constant,yaw,vertical){
      if(!line)return
      const names=line.split('|')
      const width=(hi-lo)/names.length
      for(const [j,key] of names.entries()){
        const unit=take(key),cc=lo+(j+.5)*width
        const x=vertical?constant:cc,z=vertical?cc:constant
        if(unit)storefront(r,unit,x,z,width,y,yaw,++i)
        else k.box(0xdad7ca,x,y+h*.5,z,vertical?.094:width,h,vertical?width:.094)
      }
    }
    row(N,u,v,b,pi,false)
    row(S,u,v,e,0,false)
    row(W,p,q,l,-turn,true)
    row(E,p,q,a,turn,true)
  }
  // The landlord's first plan faces the main entrance, while the second
  // is printed with the escalator and anchor stores rotated by 180 degrees.
  // Clip the large anchors to their public fronts. The interiors are loaded
  // through the original tenant records shared with the six exterior doors.
  if(!y){
    wing(-77,-46,-41,-8,null,'Zenden','Q Store|Пункт выдачи')
    wing(-77,-46,8,41,'FunDay','New Yorker')
    wing(-77,-74,-8,8,null,'Оптика Престиж')
    wing(-46,-9,-41,-31,null,null,'Белвест|Яхонт|Наше Золото')
    wing(-32,-10,-20,20,'Mixit',"Л'Этуаль|O'stin",'Lady Collection','Линии Любви')
    wing(74,77,-41,-32)
    wing(74,77,31,41)
    wing(8,74,-41,-32,null,null,'Sokolov|Zoki|Суши-Маркет|Простая Еда')
    wing(74,77,-32,31,null,null,null,'Перекрёсток|СИН|М.Видео')
    wing(8,74,31,41,"Colin's|Elis|Планета здоровья")
    wing(8,60,-19,15,'Calzedonia|Sunlight|Sunlight|МТС|Билайн','ЭПЛ Якутские бриллианты',
      'Gloria Jeans','Love Republic|Zolla')
    for(const [x,z,name] of [[18,-25.5,'Мегафон'],[43,-25.5,'Теле2'],[23,23,'Vape точка'],[43,23,'Coffee Like']]){
      const u=take(name)
      if(u)island(r,u,x,z,y,i++)
    }
  }else{
    wing(-77,-48,-36,-7,null,"Соренто|Rostic's|Бургер Кинг|БлинБери")
    wing(-77,-48,-7,31,null,'SportPlace|Спортмастер')
    wing(-77,-48,-41,-36)
    wing(-77,-48,31,41)
    wing(55,77,31,41)
    wing(55,77,-41,-36)
    wing(-48,-4,-41,-36,null,null,'Мидийное место|Сербия|Мушу')
    wing(-4,55,-41,-36,null,null,'Детский мир')
    wing(55,77,-36,31,null,null,null,'Super8|Стрижинка|ДНС|Familia')
    wing(8,55,31,41,'Kari|Остров Сокровищ')
    wing(-48,8,31,41,'Ninel|Империя сумок')
    wing(8,42,-17,18,'Zarina|Acoola','Книга+','Befree','Твое')
    wing(-29,-16,-1,17,'Milavitsa','Incanto|Palmetta|21shop','Сплав','Kalnaus|Noskoff')
    for(const [x,z,name] of [[18,-26,'Slavia'],[40,-26,'Яблоко'],[-9.82,13,'VR Zone'],[-35.9,10,'Dzintars'],[-32,-32,'Subjoy']]){
      const u=take(name)
      if(u)island(r,u,x,z,y,i++)
    }
  }
}

function lightbox(r,x,z,y,title,sub,colour=navy,span=4.137){
  const k=r.kit
  const gap=(y?r.height:run.rise-.29)-y-4.1
  for(const s of both)k.box(steel,x+s*span*.365,y+4.1+gap/2,z,.028,gap,.028)
  k.box(colour,x,y+3.696,z,span,.852,.163)
  for(const s of both)marker(r,title,x,y+3.691,z+s*.087,span-.08,.79,s<0?pi:0,colour,sub)
}

export function essenAtrium(r){
  r.lighting.cells.x=3.85
  r.windows=[]
  const b=escalators(r),k=r.kit,remaining=new Set(r.directory)
  const take=name=>{
    const unit=r.directory.find(u=>u.tenant.name===name&&remaining.has(u))
    if(unit)remaining.delete(unit)
    return unit
  }
  blocks(r,0,take)
  blocks(r,b.rise,take)
  // A newly listed pop-up can use the wide upper promenade until a more
  // precise spot is available. The regular tenant list has no overflow.
  let extra=0
  for(const unit of remaining)island(r,unit,-18+6*extra++,24.8,b.rise,1)
  essenRoof(r)
  essenCourt(r)
  shoppingGlass(r)
  for(const y of [0,b.rise]){
    const top=(y?r.height:b.rise-.27)-y
    for(const x of [-7.842,5.46])for(const z of [-18.563,3.8,20.485]){
      if(y&&x<0&&z>0)continue
      k.rod(ivory,x,y+top/2,z,1.2,top,1.2)
      k.rod(steel,x,y+.154,z,1.24,.311,1.24)
      ;(y?b:r).block(x,z,1.24,1.24)
    }
  }
  lightbox(r,0,31.52,0,'Эссен','1   •   магазины, супермаркет',wine,6.491)
  lightbox(r,-3.67,18.55,0,'2 этаж   ↑','Фуд-корт   •   Кино   •   Детский мир',wine,5.617)
  lightbox(r,1.16,-21.58,0,'М.Видео   •   Перекрёсток','Галерея   →')
  lightbox(r,-3.67,-9.6,b.rise,'←   Фуд-корт      Кино   →','Супер 8   •   Игропарк   •   Детский мир',wine,6.094)
  lightbox(r,-13,-4.786,b.rise,'1 этаж   →','Супермаркет   •   Выход')
  r.portals.push({title:'Фуд-корт',food:true,x:-21,z:-26,ground:b.rise,r:1.75})
}
