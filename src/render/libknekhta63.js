import {Wall} from './masonry.js'
import {residenceSeed} from './home-lights.js'

// Secondary elevations visible beyond the two kiosks. Coordinates within
// a face follow the actual footprint and the registered entrance axes.
const chalk=0xe8e1cf,red=0xc28267,iron=0x5c5753,ledge=0xbeb7aa

export function libknekhtaWall(g,b,e,i,detail,face){
  const id=b.id
  if(!(b.liebBrick64&&i>=12||id===403&&i<=1||id===560&&i<3||id===561&&[1,2,3,12,13].includes(i)||id===13189&&i===0))return false
  const {length:L,x,z,angle}=e,H=b.h,n=b.levels
  const w=new Wall(g.use('district'),x,z,angle)
  const t=new Wall(g.use(detail?'details':'plain'),x,z,angle)
  const base=id===403?1.04:.75,h=(H-base-.28)/n
  function stone(a,c,bottom,top,color,d=0){
    // Avoid stretching the joints across a whole floor.
    const count=Math.max(1,Math.round((c-a)/3.35))
    const step=(c-a)/count
    for(let j=0;j<count;j++)face(w,1,color,a+(j+.5)*step,(top+bottom)/2,d,step,top-bottom,.953)
  }
  function pane(u,y,width,height,d,row,col,wide=false){
    const code=residenceSeed(id,i,col,row)
    face(w,(wide?30:20)+code%10,0xeee9e1,u,y,d,width,height,.992,code)
    if(detail&&row<5)t.rect(ledge,u,y-height*.5,d+.024,width+.05,.073)
  }
  function bay(u,width,d,low,top,color){
    for(const dir of [-1,1]){
      const v=u+dir*width/2
      t.batch.quad(color,t.point(v,low),t.point(v,low,d),t.point(v,top,d),t.point(v,top))
    }
    for(const y of [low,top])t.batch.quad(color,t.point(u-width/2,y),t.point(u+width/2,y),
      t.point(u+width/2,y,d),t.point(u-width/2,y,d))
  }
  function opened(u,width,lo,d,clad){
    const rail=lo+1.06
    t.box(ledge,u,lo,d/2,width+.045,.118,d+.05)
    if(clad)t.rect(chalk,u,lo+.52,d,width,.933)
    else if(detail){
      const bars=Math.ceil(width/.195)
      for(let j=0;j<=bars;j++)t.rect(iron,u-width/2+j*width/bars,lo+.55,d,.032,1.05)
    }
    t.rect(iron,u,rail,d+.018,width,.065)
    for(const dir of [-1,1]){
      const v=u+dir*width*.5
      if(clad)t.batch.quad(chalk,t.point(v,lo),t.point(v,lo,d),t.point(v,rail,d),t.point(v,rail))
      if(detail)t.box(iron,v,rail,d*.5,.054,.054,d)
    }
  }
  face(w,1,id===561?0x72877b:0x73685e,L*.5,base*.5,0,L,base,.81)
  t.rect(ledge,L*.5,H-.14,0,L,.28)
  if(b.liebBrick64){
    // A red stair-step pattern under the long windows, white box balconies
    // and isolated brick ventilation slots are visible over the green fascia.
    const count=Math.max(1,Math.round(L/3.092)),pitch=L/count
    const light=0xe6dbca,terracotta=0xc68469
    for(let k=0;k<n;k++){
      const lo=base+k*h
      stone(0,L,lo,lo+h,light)
      if(k===0||!(i===14||i===16))continue
      for(let j=0;j<count;j++){
        const x=(j+.5)*pitch
        const large=i===14?j<2:j===0||j===1||j===5||j===6||j>9
        const single=i===14?j===3:j===3||j===8
        if(!large&&!single){
          pane(x,lo+1.536,1.446,1.584,.043,k,j)
          continue
        }
        const span=large?pitch-.089:pitch-.236,d=large?.417:.924
        bay(x,span,d,lo,lo+h,light)
        const enamel=single&&((j+k)%4!==2)
        stone(x-span/2,x+span/2,lo,lo+.951,enamel?0xedece7:large?terracotta:0xaba091,d)
        if(large&&detail){
          for(const dir of [-1,1]){
            const a=x+dir*span*.266
            for(const sign of [-1,1])t.rect(light,a+sign*.214,lo+.303,d+.018,.114,.524)
            t.rect(light,a,lo+.558,d+.018,.543,.115)
          }
          t.rect(light,x,lo+.122,d+.021,span,.114)
        }
        t.rect(ledge,x,lo+.949,d+.039,span,.091)
        if((k===3&&j===0)||(j===5&&k===2)){
          pane(x,lo+1.799,1.964,1.545,.043,k,j)
          if(detail)for(let m=0;m<13;m++)t.rect(iron,x+(m-6)*span/13,lo+1.032,d+.043,.027,.248)
        }else{
          pane(x,lo+1.819,span-.075,1.717,d+.017,k,j,true)
          if(detail)for(let m=1;m<4;m++)t.rect(enamel?0xfefdfa:0xc2bdb2,x+(m-2)*span/4,lo+1.826,d+.054,.041,1.688)
        }
        stone(x-span/2,x+span/2,lo+2.691,lo+h,light,d)
      }
    }
    if(i===14||i===16)for(let j=0;j<count;j++){
      const x=(j+.5)*pitch
      t.rect(terracotta,x,H-.456,.04,.235,.609)
      t.rect(iron,x,H-.514,.064,.082,.14)
    }
    return true
  }
  if(id===13189){
    // Blind end visible above the farm shop. Central ochre field with a
    // running red outline, white cheeks and a light stripe at mid-height.
    const ochre=0xeab965,trim=0xc57455,a=L*.247
    for(let k=0;k<n;k++){
      const lo=base+k*h
      stone(0,L,lo,lo+h,ochre)
      for(const u of [0,L-a]){
        if(k<5)stone(u,u+a,lo,lo+h,chalk,.018)
        if(k===2||k===4)t.rect(ochre,u+a*.5,lo+.26,.045,a,.51)
        if(k===5)t.rect(trim,u+a*.5,lo+.13,.045,a,.26)
      }
    }
    for(const u of [a,L-a])t.rect(trim,u,(H+base)*.5,.063,.355,H-base)
    t.rect(trim,L*.5,H-.91,.067,L,.354)
    t.rect(trim,L*.5,base+.126,.062,L,.252)
    if(detail)for(const u of [.48,L-.48]){
      t.box(iron,u,H+.28,0,.048,.563,.048)
      t.box(iron,u,H+.56,0,.84,.042,.049)
    }
    return true
  }
  if(id===403){
    // No. 65. The staircases break up a row of glass galleries.
    // Split each run at its midpoint, never at the next door.
    const doors=b.porches.filter(p=>p.i===i).map(p=>p.u).sort((a,b)=>a-b)
    const brick=0xe2c8b3
    for(let k=0;k<n;k++)stone(0,L,base+k*h,base+(k+1)*h,brick)
    let serial=0
    function gallery(a,c){
      const width=c-a-.34,u=(a+c)*.5,d=.725
      if(width<1.6)return
      const floor=base+.135
      bay(u,width,d,floor,H,0x887765)
      t.rect(iron,u,base*.52,.028,width-.135,base*.89)
      for(let k=0;k<n;k++){
        const lo=floor+k*h,y=lo+h*.595
        stone(u-width/2,u+width/2,lo,k===n-1?H:lo+h,brick,d)
        pane(u,y,width-.22,h*.57,d+.025,k,serial,true)
        t.rect(ledge,u,lo+.064,d+.042,width,.118)
        t.rect(k===1||k===3?0xb47c65:0xc39885,u,lo+.404,d+.035,width,.233)
        if(detail){
          const bars=Math.round(width/.805)
          for(let j=1;j<bars;j++)t.rect((k+serial)%4?chalk:iron,u-width*.5+width*j/bars,y,d+.066,.047,h*.57)
        }
      }
      for(const v of [u-width/2,u+width/2])t.rect(chalk,v,(H+floor)/2,d+.04,.139,H-floor)
      serial++
    }
    for(let j=0;j<=doors.length;j++){
      const a=j?doors[j-1]+1.217:0,c=j===doors.length?L:doors[j]-1.217
      if(c-a>8){
        gallery(a,(a+c)/2)
        gallery((a+c)/2,c)
      }else gallery(a,c)
    }
    for(const [j,u] of doors.entries()){
      for(const dx of [-.94,.94]){
        t.box(0xd8b69e,u+dx,(H+3.16)/2,.23,.427,H-3.16,.49)
        t.box(0xe4c6ac,u+dx,H+.053,.196,.505,.244,.583)
      }
      for(let k=1;k<n;k++)pane(u,base+k*h+.174,.939,1.39,.056,k,j+100)
      if(detail)t.box(0x865347,u,3.072,.611,2.411,.156,1.316)
    }
    return true
  }
  if(id===560){
    // No. 67. The narrow end faces the shop roofs. Both the balcony slabs
    // and the ruddy upper course can be seen over the two pitches.
    const short=i===1,front=i===2
    const width=short?L/4:L/9
    for(let k=0;k<n;k++){
      const lo=base+k*h
      stone(0,L,lo,lo+h,0xded6c4)
      if(k===n-2||k===n-4)stone(0,L,lo,lo+1.23,0xb87a61,.024)
      if(short){
        if(k<2)continue
        const u=L*.33
        pane(u,lo+h*.545,2.38,h*.61,.07,k,5)
        opened(u,4.85,lo,.974,k%3!==2)
        continue
      }
      for(let j=0;j<9;j++){
        const u=width*(j+.5)
        if(!k&&(i===0&&(j<=1||j>=7)||front&&j<3))continue
        const sunroom=front?j===1||j===5:j===2||j===3||j===7
        const bump=front&&(j===2||j===6)
        const d=sunroom?.472:bump?.396:0
        if(d){
          if(k===1)bay(u,width-.09,d,lo,H,0x897d6d)
          if(k){
            stone(u-width/2+.045,u+width/2-.045,lo,k===n-1?H:lo+h,0xd2c7af,d)
            if(sunroom)t.rect(ledge,u,lo+.09,d+.046,width-.09,.128)
          }
        }
        pane(u,lo+h*.566,sunroom&&k?width-.23:bump?1.54:2.17,h*.513,(k?d:0)+.042,k,j,sunroom&&k>0)
      }
    }
    if(i===0&&detail){
      t.box(0x916626,L*.5,3.588,.663,L,.091,.092)
      for(let u=.47;u<L;u+=3.655)t.box(0x645343,u,3.58,.329,.046,.048,.722)
    }
    return true
  }
  // No. 69. The key pattern wraps from the fire stair across the end.
  // Leave the real doorway and the office at street level unobstructed.
  const west=i===2,south=i===3
  const trim=0xe5d5b5,span=5.246,c=west?L-span/2:span/2
  for(let k=0;k<n;k++){
    const lo=base+k*h
    stone(0,L,lo,lo+h,red)
    if(i===13||i===12||south){
      if(k>=4&&k%2===0)stone(0,L,lo+.75,lo+h*.793,trim,.019)
      const count=south?7:4,from=south?span:0,width=(L-from)/count
      for(let j=0;j<count;j++){
        const u=from+width*(j+.5)
        if(south&&!k&&j===0)continue
        if(k>2&&j%3===1)stone(u-.75,u+.75,lo,lo+h,trim,.029)
        pane(u,lo+h*.568,j%3===1?1.21:1.757,h*.51,.066,k,j)
        if(detail&&k!==0&&(j*3+k*7+i)%19===1){
          t.box(0xb9b4a1,u+.754,lo+.463,.234,.815,.542,.409)
          t.rect(0x736c5c,u+.728,lo+.463,.448,.403,.368)
        }
      }
      if(i===12)for(const u of [.612,L-.612])t.rect(trim,u,(H+base)*.5,.078,.52,H-base)
    }else if(west){
      const u=(L-span)*.5
      if(k){
        pane(u,lo+h*.592,1.435,1.951,.057,k,0)
        opened(u,4.699,lo,.84,k===4||k===7)
      }
      pane(1.038,lo+h*.622,.682,1.433,.054,k,1)
    }else if(i===1){
      for(const u of [1.737,L-1.742])pane(u,lo+h*.566,1.548,1.473,.063,k,Math.floor(u))
    }
  }
  if(west||south){
    const u=west?L-span:0
    for(let k=4;k<=6;k+=2)stone(u,u+span,base+h*k+.75,base+h*k+h*.793,trim,.048)
    const top=H-.865,middle=top-span*.5
    for(const dir of [-1,1]){
      const x=c+dir*(span-.854)/2
      stone(x-.427,x+.427,top-span,top,trim,.054)
      const y=middle+dir*(span-.854)/2
      stone(u+.854,u+span-.854,y-.427,y+.427,trim,.054)
    }
    stone(c-.816,c+.816,middle-.82,middle+.82,trim,.055)
    if(west&&detail){
      for(const dx of [-2,1.69]){
        const v=c+dx
        t.cylinder(iron,v,H+.858,.023,.042,1.866)
        t.box(iron,v,H+1.388,.023,.379,.048,.052)
      }
    }
  }
  return true
}
