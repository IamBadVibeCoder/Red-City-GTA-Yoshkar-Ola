import {caption,doors,steps,venueWall,flank} from './venue-parts.js'

const ivory=0xe8d6a5,ochre=0xa77865,metal=0x5d3731,blue=0x20477d,white=0xf0eee7

// The former café still has two-tone lap siding under a projecting gable.
// The sign, door and low blue bin are placed relative to the visitor entry.
export function azanovoSiding(g,b,e,detail){
  const w=venueWall(g,b,detail,e),L=e.length,H=b.h
  w.rect(ivory,L/2,H/2,.016,L,H)
  w.rect(ochre,L/2,.42,.022,L,.84)
  if(detail){
    for(let i=1;i<25;i++){
      const y=i*H/25
      w.rect(y<.84?0x70483b:0xc2aa7f,L/2,y,.027,L,.016)
    }
    for(const s of [.042,L-.042])w.box(0xdac6a0,s,H/2,.045,.089,H,.078)
  }
  w.box(metal,L/2,H-.024,.058,L,.12,.17)
}

function oldCafe(w){
  const p=(...args)=>w.point(...args)
  w.box(ochre,0,1.312,.067,5.25,2.64,.083)
  for(let i=1;i<17;i++)w.rect(0x86594b,0,i*.155,.112,5.25,.019)
  w.box(0x3e241e,0,1.131,.144,1.809,2.277,.081)
  for(const a of [-1,1]){
    w.rect(a<0?0x512725:0x562b27,a*.428,1.118,.192,.832,2.219)
    w.box(0xd6c6a9,a*.082,1.06,.22,.038,.187,.052)
  }
  w.rect(0x18449e,.178,1.242,.196,.24,.167)
  w.box(0x302a29,0,.019,.7,1.55,.032,.943)
  w.box(0x253458,-3.79,.396,.384,.46,.766,.453)
  w.rect(0x151d27,-3.79,.629,.616,.343,.142)
  w.rect(0xe4d2a7,-3.79,.445,.618,.228,.112)
  w.box(0x264982,-3.79,.783,.384,.512,.061,.502)
  for(let i=0;i<3;i++)w.rect(0xdfd5c9,-1.914,1.416+i*.224,.116,.312,.202)
  caption(w,-1.353,1.732,.124,.523,.433,'OZON','#243780','#f7edf0')
  caption(w,0,3.019,.134,2.28,.6,'OZON','#273c9c','#fff0f8')
  const tip=p(0,5.376,1.588)
  w.batch.quad(0x507399,p(-3.83,3.624,1.588),p(3.83,3.624,1.588),tip,tip)
  w.batch.quad(0xdfd8c6,p(-3.84,3.62,.02),p(3.84,3.62,.02),p(3.84,3.62,1.59),p(-3.84,3.62,1.59))
  for(const a of [-1,1]){
    const [u,v]=a>0?[0,4.05]:[-4.05,0]
    const slope=(x,d,h=0)=>p(x,5.47-Math.abs(x)*.453+h,d)
    w.batch.quad(0x61362a,slope(u,1.687),slope(v,1.687),slope(v,-.45),slope(u,-.45))
    w.batch.quad(0xe7d2ab,slope(u,1.687,-.14),slope(v,1.687,-.14),slope(v,1.687),slope(u,1.687))
    w.batch.quad(0xa6987c,slope(u,-.45,-.14),slope(v,-.45,-.14),slope(v,1.687,-.14),slope(u,1.687,-.14))
  }
  caption(w,0,3.926,1.606,5.41,.379,'КАФЕ   СЕМОЛ   БАР','#7187a0','#ddd7ca')
  const end=flank(w,-3.231,.748,-Math.PI/2)
  end.box(metal,0,3.35,0,.651,.68,.097)
  caption(end,0,3.35,.055,.632,.644,'OZON','#274594','#fff2f8')
}

const signs={
  mail:['ПОЧТА РОССИИ','#194da0'],mfc:['Мои документы','#803731'],
  club:['ЦЕНТР КУЛЬТУРЫ','#435263'],garden:['КОЛОСОК','#53703c'],
  wb:['WILDBERRIES','#93247d'],elf:['ЭЛЬФ','#486a3f']
}
export function azanovoEntry(g,d){
  const w=venueWall(g,d.b,true,{x:d.x,z:d.z,angle:Math.atan2(-d.nx,d.nz)})
  if(d.azanovo==='ozon')return oldCafe(w)
  const [title,bg]=signs[d.azanovo],h=d.stairs.height,civic=d.azanovo==='club'
  steps(w,0,d.stairs,false,0x938c7f)
  w.box(0x615550,0,h+1.115,.084,2.12,2.287,.165)
  doors(w,0,h,.18,civic?2.068:1.829,2.182,white,0x9ca6a8)
  const width=civic?3.92:3.162
  w.box(0x383c41,0,h+2.291,.581,width,.131,1.256)
  w.box(0x574d47,0,h+2.569,1.169,width,.481,.105)
  caption(w,0,h+2.569,1.227,width-.027,.463,title,bg,'#fff8f1')
  for(const s of [-1,1])w.box(0x454d4e,s*1.142,h+2.183,.383,.054,.123,.79)
  if(civic){
    caption(w,-1.48,h+1.67,.121,.742,.425,'БИБЛИОТЕКА','#274461','#ede5cc')
    caption(w,1.48,h+1.67,.121,.742,.425,'ШКОЛА ИСКУССТВ','#713f31','#ede5cc')
  }
}
