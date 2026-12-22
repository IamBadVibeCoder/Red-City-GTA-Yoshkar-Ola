import {lathe,oval,tube} from './masonry.js'
import {venueWall} from './venue-parts.js'

const gold=0xe6ab3f,umber=0x904724,ash=0xb48454,pale=0xebd2a4,red=0xc63833,iron=0x282624,
 silver=0xccc8b9,sky=0xb8c9d3,shadow=0x777e81,rim=0xeff4f1

function curve(w,c,a,n=7){
  for(let i=1;i<a.length;i++){
    const u=a[i-1],v=a[i]
    tube(w.batch,c,w.point(...u),w.point(...v),u[3],v[3],n)
  }
}
function elk(w){
  w.box(0x282727,0,.135,0,2.629,.302,1.08)
  w.box(0x454340,0,.289,0,2.664,.064,1.101)
  const n=w.detail?8:5
  const p=(x,y,z,r)=>[x,y+.312,z,r]
  curve(w,sky,[p(-.877,1.305,0,.108),p(-.69,1.341,0,.323),p(-.228,1.29,0,.391),p(.309,1.314,0,.386),p(.54,1.411,0,.338)],n+1)
  curve(w,silver,[p(.285,1.315,0,.317),p(.577,1.464,0,.338),p(.773,1.795,0,.228),p(.916,1.862,0,.179)],n)
  curve(w,rim,[p(.906,1.872,0,.166),p(1.088,1.828,.018,.162),p(1.289,1.701,.033,.113)],n)
  oval(w,shadow,1.269,2.006,.032,.094,.084,.093,n)
  oval(w,sky,-.704,1.598,0,.234,.297,.292,n)
  for(const k of [-1,1]){
    const z=k*.198
    const front=k>0
    const h=front?.504:.344
    curve(w,silver,[p(.392,1.226,z,.164),p(.444,.873,z,.064),p(h,.551,z,.049),p(h-.041,.224,z,.036),p(h,.081,z,.059)],n)
    const U=front?-1.053:-.557
    curve(w,sky,[p(-.587,1.292,z,.178),p(-.537,.936,z,.131),p(-.788,.601,z,.064),
      p(U-.048,.167,z,.049),p(U,.073,z,.056)],n)
    for(const x of [h,U])w.cylinder(gold,x,.312,z,.083,.132,.064,n)
    const a=front?1:-1
    curve(w,silver,[p(.928,1.973,.086*a,.061),p(.831,2.081,.19*a,.037),p(.773,2.117,.261*a,.003)],n)
    const base=1.032
    curve(w,gold,[p(base,1.936,z*.71,.033),p(.951,1.984,z*1.231,.043),p(.892,2.046,z*1.978,.066),
      p(.814,2.134,z*2.568,.066),p(.725,2.293,z*2.971,.034),p(.659,2.405,z*3.023,.008)],n)
    if(!w.detail)continue
    for(let i=0;i<5;i++){
      const v=i/4,r=.634+.117*i
      curve(w,gold,[p(.861,2.082,z*2.345,.066),p(r,2.158,z*(2.457-.731*v),.043),
        p(r+.05*v,2.29+.116*v,z*(2.568-.821*v),.008)],6)
    }
    oval(w,0x3c3935,1.055,2.18,z*.826,.031,.023,.019,6)
    curve(w,rim,[p(-.51,1.528,z*1.283,.021),p(.169,1.602,z*1.476,.026),p(.512,1.72,z,.009)],5)
  }
  curve(w,silver,[p(-.789,1.416,.024,.046),p(-.957,1.263,.059,.013)],6)
}
function tourist(w){
  w.cylinder(0x87432a,0,.006,0,.281,.123,.263,9)
  w.cylinder(ash,0,.123,0,.263,.045,.268,10)
  const suitcase=0x8c3328
  w.box(suitcase,.341,.345,.033,.235,.358,.213)
  for(const k of [-1,1]){
    const x=k*.082
    w.bar(ash,[x,.285,.025],[x,.559,0],.066,6)
    oval(w,0x51352b,x,.224,.056,.073,.06,.113,7)
    w.box(0x602921,.341+k*.081,.344,.046,.023,.362,.224)
  }
  lathe(w,red,0,0,0,[[.492,.145,.114],[.578,.168,.157],[.72,.167,.138],[.796,.118,.089]],10)
  w.cylinder(0x664335,0,.473,0,.148,.067,.153,9)
  w.box(gold,0,.502,.145,.061,.041,.013)
  oval(w,ash,0,.974,0,.217,.207,.19,10)
  for(const k of [-1,1]){
    const u=.143*k
    oval(w,red,u,.697,0,.086,.084,.09,7)
    w.bar(ash,[u,.712,.032],[.218*k,.563,.079],.05,6)
    w.bar(ash,[.218*k,.563,.079],[k>0?.266:-.158,k>0?.503:.69,.166],.048,6)
    w.cylinder(umber,u,1.062,-.023,.101,.153,.008,5)
    w.cylinder(pale,u,1.116,.016,.051,.072,.005,5)
    oval(w,pale,u*.535,.949,.161,.078,.067,.046,8)
    oval(w,iron,u*.468,.983,.201,.026,.034,.023,7)
    oval(w,pale,u*.335,.871,.158,.062,.047,.061,7)
    if(w.detail)for(let i=0;i<2;i++){
      const y=.869+i*.026
      w.bar(iron,[k*.052,y,.205],[k*.186,y-.016+i*.024,.233],.0035,3)
    }
  }
  oval(w,iron,0,.909,.211,.024,.023,.024,7)
  if(w.detail){
    w.bar(umber,[-.078,1.127,.128],[-.03,1.07,.154],.015,5)
    w.bar(umber,[.078,1.127,.128],[.03,1.07,.154],.015,5)
    w.ring(whiteEmblem,0,.701,.164,.035,.014,9)
    w.rect(whiteEmblem,0,.639,.17,.111,.021)
    for(const k of [-1,1])w.cylinder(brassHandle,.341+k*.063,.514,.058,.009,.054,.009,5)
    w.box(brassHandle,.341,.571,.058,.129,.013,.025)
  }
}
const whiteEmblem=0xffeed9,brassHandle=0xd4a969

export function elkAndTourist(g,b,detail,angle){
  const {elk:l,innCat:c}=g.world.sites
  if(l)elk(venueWall(g,b,detail,l))
  if(c&&detail)tourist(venueWall(g,b,true,{...c,angle}))
}
