import {venueWall,doors,steps,caption,glint} from './venue-parts.js'

const warm=0xd4c9bd,coal=0x32353a,white=0xe6e8e4,cool=0xbcbebd,band=0xc39c6d
const frame=0xd8dcd9,glass=0x637b84
function light(w,u,y,width,h,n,dark=false,opaque=false){
  const tone=opaque?0x93aeb2:dark?0x374d51:glass
  w.rect(frame,u,y,.053,width,h)
  const dx=(width-.052)/n
  for(let i=0;i<n;i++){
    const x=u+dx*(i-(n-1)*.5)
    w.rect(tone,x,y,.078,dx-.055,h-.112)
    if(w.detail){
      glint(w,x,y,.085,dx-.055,h-.118,tone)
      w.rect(frame,x,y+h*.153,.097,dx-.032,.045)
    }
  }
}

export function mirnyRetailElevation(g,b,e,i,detail){
  const w=venueWall(g,b,detail,e),L=e.length,h=b.h
  const west=i===2,north=i===1
  const split=north?10.724:west?4.424:L
  const colour=u=>north&&u>split||west&&u<split?coal:warm
  const n=Math.round(L/.88),dx=L/n
  w.rect(0x706963,L/2,.247,0,L,.494)
  w.rect(colour(0),L/2,(h+.49)/2,0,L,h-.49)
  if(i===3)return
  for(let j=0;j<n;j++){
    const u=dx*(j+.5)
    w.rect(colour(u),u,(h+.43)/2,.009,dx-.013,h-.43)
  }
  for(let k=1;k<=8&&detail;k++)
    w.rect(0x656361,L*.5,.51+k*.714,.018,L,.011)
  if(north){
    w.rect(band,split*.5,h-.342,.028,split,.684)
    for(const [u,width]of [[3.43,5.455],[8.52,3.55]]){
      light(w,u,1.778,width,2.52,4)
      light(w,u,4.93,width,2.239,4)
    }
    light(w,13.69,1.763,5.211,2.59,4,true)
    light(w,13.69,5.162,5.211,3.357,4,true)
    w.box(coal,(L+split)/2,h+.422,-.27,L-split,.862,.624)
    w.box(cool,18.336,3.231,.78,3.703,.487,1.73)
    doors(w,18.431,.079,.157,1.611,2.45,white,glass)
    caption(w,18.035,5.15,.095,.747,.274,'6/1','#53606c','#ffffff')
  }else if(west){
    w.box(coal,split*.5,h+.422,-.27,split,.862,.624)
    w.rect(coal,(L+split)*.5,1.978,.026,L-split,3.084)
    for(const [u,width]of [[7.172,4.94],[12.35,4.859],[17.26,4.385]]){
      light(w,u,1.646,width,2.544,3,false,true)
      light(w,u,4.952,width,2.268,3)
    }
    if(detail)for(const y of [.834,1.781]){
      w.box(cool,19.36,y,.282,.791,.608,.533)
      w.rect(0x677076,19.356,y,.565,.529,.451)
      for(let j=-3;j<=3;j++)w.rect(cool,19.356,y+.056*j,.574,.537,.015)
    }
  }else{
    for(const u of [4.947,13.914]){
      light(w,u,5.038,6.254,1.862,4)
      if(u>8)light(w,u,1.881,5.44,2.036,4,true)
    }
    doors(w,2.111,.087,.148,1.432,2.193,frame)
  }
}

export function mirnyRetailEntry(g,d){
  const kind=d.mirnyShop.kind,red=kind==='alcohol',wb=kind==='outpost'
  const w=venueWall(g,d.b,true,{x:d.x,z:d.z,angle:Math.atan2(-d.nx,d.nz)})
  const p=d.stairs
  steps(w,0,p,false,0xb9b0a7)
  const n=red?2:1,width=red?1.49:1.074
  doors(w,0,p.height,.181,width,2.239,white,red?0x839692:0x9ca8a7,n)
  if(red){
    caption(w,-.75,3.247,.157,1.921,.39,'Красное','#393738','#fa352c')
    caption(w,.92,3.247,.157,1.424,.39,'&Белое','#393738','#ffffff')
    caption(w,1.05,1.432,.158,.525,.311,'9 – 22','#f7f3e7','#bc292e')
    w.box(0x972d2e,1.334,.373,.319,.393,.746,.392)
  }else if(wb){
    caption(w,0,3.382,.17,3.46,.43,'WILDBERRIES','#943872','#fff5ff')
    caption(w,.297,1.63,.24,.315,.269,'WB','#753557','#f5e6f8')
    for(const x of [-2.47,-1.45])for(const v of [.158,1.046])
      w.box(0x838b8d,x,.571,v,.044,1.093,.044)
    for(const v of [.158,1.046])w.bar(0x838b8d,[-2.47,1.093,v],[-1.45,1.093,v],.042,5)
  }else{
    caption(w,0,3.382,.17,1.93,.441,'Цветы','#e0d7c8','#156d49')
    for(let i=0;i<17;i++){
      const u=i<11?-.773+(i%2?.043:0):-.78+(i-10)*.241
      const y=i<11?.618+.186*i:2.667
      w.box(0x415e3c,u,y,.168,.184,.198,.155)
      w.box(i%3?0xffeadf:0xc795a6,u+.043,y+.014,.259,.091,.089,.059)
    }
  }
}

export function mirnyCounter(g,d){
  const w=venueWall(g,d.b,true,{x:d.x,z:d.z,angle:Math.atan2(-d.nx,d.nz)})
  const isOzon=d.id===2105
  w.box(0x675044,0,1.437,.067,3.126,2.88,.159)
  doors(w,0,.052,.187,1.292,2.249,white,0x597375)
  w.box(0x908781,0,.027,.483,1.435,.071,.997)
  const z=.41
  if(isOzon){
    caption(w,0,2.638,z,2.438,.47,'OZON','#ebebef','#254bd3')
    caption(w,.902,1.316,.17,.223,.223,'OZON','#186acf','#fffffb')
    w.box(cool,1.138,2.151,.41,.636,.493,.472)
    for(let i=-3;i<=3;i++)w.rect(0x5d5c5a,1.138,2.151+i*.045,.65,.489,.022)
  }else{
    caption(w,-.059,2.648,z,2.574,.485,'Я Маркет','#e9c251','#49342b')
    for(const k of [-1,1])w.box(0xfde5ae,.924*k,2.13,.207,.124,.115,.132)
  }
}
