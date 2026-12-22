import {flank,caption,doors,pavement,steps} from './venue-parts.js'
import {panel} from './retail-base.js'
import {sash} from './academic-base.js'

const white=0xefe9e2,cream=0xdbc0a5,slate=0x76685e,iron=0x312f2e,red=0xb03323
function canopy(w,u,ink,label,lower){
  w.box(iron,u,2.369,.393,2.364,.086,.767)
  w.ring(ink,u,2.372,.801,1.173,0,22,0,Math.PI,.613)
  if(!w.detail)return
  caption(w,u,2.723,.815,1.488,.34,label,'#292929','#fff7eb')
  caption(w,u,2.472,.815,1.103,.155,lower,'#292929','#fff7eb')
  for(const s of [-1,1])w.box(ink,u+s*1.092,2.192,.386,.034,.031,.756,0,0,-.469)
}
function ketchup(w,d){
  const u=d.boulevard67.u
  for(let i=0;i<11;i++)w.rect(i%2?slate:cream,15.79,.188+i*.257,.054,17.019,.259)
  w.rect(iron,15.77,.212,.059,17.056,.423)
  doors(w,u,.154,.089,1.564,2.097,white,0x625448)
  w.rect(white,u,.541,.164,1.568,.618)
  w.rect(slate,u,.546,.166,.024,.604)
  if(d.stairs)steps(w,u,d.stairs,false,0x844c37)
  canopy(w,u,0x292929,'К Е Т Ч У П','C A F E')
  for(const [x,closed]of [[u-2.805,true],[u-5.339,false],[u-8.119,false]]){
    w.rect(white,x,1.474,.062,1.711,1.992)
    if(closed){
      w.rect(0xa6a7a5,x,1.47,.078,1.612,1.914)
      if(w.detail)for(let i=0;i<16;i++)w.rect(0x9c9b96,x,.614+.116*i,.086,1.6,.019)
    }else{
      panel(w,17,x,1.47,.087,1.606,1.883,0x63564f,.796)
      w.rect(white,x,1.47,.123,.052,1.917)
      w.rect(white,x,2.191,.125,1.616,.052)
    }
  }
  if(!w.detail)return
  for(const x of [u-2.701,u-4.071]){
    w.cylinder(red,x,.028,.415,.264,.836,.264,12)
    for(const y of [.146,.37,.605,.83])w.cylinder(0x982c20,x,y,.415,.275,.025,.275,12)
    w.cylinder(0x936542,x,.87,.418,.354,.049,.354,12)
  }
  for(const x of [u-1.566,u+1.633])w.box(0xddd4c6,x,2.236,.222,.73,.507,.348)
  caption(w,u+1.619,1.324,.134,.936,.228,'11–23','#2b2627','#f7dab3')
  caption(w,u+1.619,1.113,.134,.936,.197,'ПТ–СБ 11–24','#2b2627','#f7dab3')
  for(let j=0;j<13;j++)w.box(iron,9.578+j*1.237,3.407,.091,.032,.583,.042)
  w.box(iron,16.996,3.703,.091,14.894,.039,.043)
}
function hookah(w,d){
  const u=d.boulevard67.u,q=flank(w,u,.792,-Math.PI/2)
  w.box(white,u-1.111,1.565,.709,2.222,3.126,1.417)
  w.rect(iron,u-1.106,1.489,1.423,2.091,2.744)
  panel(w,11,u-1.106,1.457,1.437,1.858,2.514,0x444c4c,.783)
  w.rect(white,u-1.112,1.417,1.454,.068,2.639)
  w.rect(white,u-1.112,2.264,1.457,2.067,.073)
  doors(q,0,.187,.041,.948,2.019,white,0x414044,1)
  q.rect(white,0,.441,.104,.941,.434)
  for(const s of [-1,1])q.rect(iron,s*.607,1.329,.078,.179,2.084)
  q.rect(iron,0,2.409,.062,.901,.303)
  if(d.stairs)steps(q,0,d.stairs,false,0x9b8168)
  for(const [f,x,v,width]of [[q,0,.142,1.37],[w,u-1.108,1.465,2.19]]){
    f.box(0x28272d,x,2.886,v,width,.614,.139)
    if(!w.detail)continue
    for(const [j,label]of ['HOOKAH','PLACE'].entries())
      caption(f,x+.198,3.033-j*.284,v+.083,width*.659,.276,label,'#29282d','#f7f0e2')
    const cx=x-width*.343
    for(let i=0;i<5;i++){
      const a=Math.PI*.4*i
      f.ring(0xbd182c,cx+Math.cos(a)*.098,2.902+Math.sin(a)*.098,v+.099,.094,0,10)
    }
  }
}
export function sideDoors67(w,glazing,promo,blade){
  const d=w.b.doors.find(d=>d.boulevard67?.key==='ketchup')
  if(!d)return false
  ketchup(w,d)
  const lounge=w.b.doors.find(d=>d.boulevard67?.key==='hookah')
  if(lounge)hookah(w,lounge)
  const end=w.len,l=d.boulevard67.u+2.874
  glazing(w,l,end-.015,2.479,0xccaba2,.429)
  if(w.detail){
    for(let i=0;i<3;i++)promo(w,l+.642+i*1.104,1.458,1.027,i)
    caption(w,end-2.329,2.849,.258,4.171,.468,'ПЫШКИ','#ddd9d2','#9c4553')
    blade(w,l-.496,2.804,.993,.191,.732,'БУРГЕРЫ',red,'#b52730','#fff1d2')
  }
  for(let i=0;i<2;i++)sash(w,1.914+i*3.579,1.574,.052,2.873,1.86,i,0x919598,true)
  pavement(w,0,.699,end,.699,1.398,0xbfb3a7,-.008)
  return true
}
