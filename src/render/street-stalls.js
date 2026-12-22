import {coffeePier} from './coffee-pier.js'
import {edge} from '../geo/blocks.js'
import {venueWall,caption,doors,pavement} from './venue-parts.js'
import {oval} from './masonry.js'

const iron=0x342f2c,brass=0xc38f49,cream=0xffecd4,lid=0x78726d
const signs={
  2473:['МОРОЖЕНОЕ',0x2d8192,0xf2ebe1,'#2d8192','#fff8e6'],
  2476:['ХЛЕБ',0x903629,0xe6bf80,'#8b3323','#ffefc2'],
  2480:['ОВОЩИ • ФРУКТЫ',0x2f7046,0xc79954,'#2e6843','#fff4ba'],
  2488:['хочукофе',0x262525,0x95623c,'#292523','#ffe4a3'],
  2490:['ЧЕБУРЕЧЕК',0x8c3324,0xe2c194,'#79251d','#ffd988']
}

function roast(w){
  w.box(lid,.405,1.128,-.505,.624,.117,.503)
  w.box(iron,.405,1.366,-.656,.624,.397,.183)
  w.box(iron,.405,1.608,-.509,.669,.191,.427)
  w.box(brass,.405,1.604,-.285,.561,.124,.036)
  for(const x of [.27,.523]){
    w.cylinder(iron,x,1.498,-.378,.042,.118,.049)
    w.cylinder(cream,x,1.187,-.366,.057,.091,.064)
    w.cylinder(iron,x,1.268,-.366,.053,.011)
    w.ring(iron,x,1.603,-.263,.039)
    w.ring(cream,x,1.603,-.258,.032)
  }
  for(let i=0;i<5;i++){
    const x=.159+i*.121
    w.cylinder(cream,x,1.704,-.449,.049,.107,.041,6)
    w.cylinder(cream,x,1.81,-.449,.049,.012,.046,6)
  }
  for(const x of [-.118,.05]){
    w.cylinder(cream,x,1.061,.067,.041,.134,.061,7)
    w.cylinder(brass,x,1.106,.067,.052,.059,.06,7)
    w.cylinder(iron,x,1.194,.067,.067,.019,.067,7)
  }
  w.box(iron,-.601,1.239,-.213,.218,.348,.257)
  w.cylinder(lid,-.601,1.413,-.231,.073,.086,.099,7)
  w.cylinder(0x56332a,-.601,1.499,-.231,.104,.137,.109,7)
  w.cylinder(iron,-.601,1.636,-.231,.113,.031,.113,7)
}
function bakery(w,kind){
  const apple=kind===2480,bread=kind===2476
  const base=1.088,d=-.012
  w.box(apple?0x704128:lid,-.159,base,d,1.105,.056,.34)
  for(let i=0;i<4;i++){
    const x=-.566+.265*i
    if(apple){
      for(let l=0;l<3;l++)oval(w,[0xba3126,0x97a245,0xf3ae3d,0xc1441d][i],x+(1-l)*.07,base+.102,d+l%2*.12-.05,.069,.074,.068,5)
      w.box(0xc08c4b,x,base+.074,d+.136,.257,.091,.052)
      w.box(0x784c2c,x+.121,base+.082,d,.026,.097,.241)
    }else if(bread){
      w.ring(0x9a4f24,x,base+.135,d+.079,.112,.041,10)
      w.ring(0xe89544,x,base+.147,d+.089,.109,.041,10)
      for(let n=0;n<3;n++)w.rect(0xffffff,x+.015*(n-1),base+.231,d+.096,.009,.023)
    }else{
      oval(w,0xc48039,x,base+.074,d,.116,.043,.144,6)
      oval(w,0xf2b652,x,base+.097,d,.115,.039,.127,6)
      w.ring(0xd89642,x,base+.083,d+.127,.108,0,9,0,Math.PI,.36)
    }
  }
  for(const x of [-.737,.41])w.box(lid,x,1.247,-.068,.022,.369,.033)
  w.box(lid,-.161,1.433,.064,1.187,.029,.317)
  w.box(0xffde87,-.158,1.416,.164,1.058,.019,.078)
}
function ice(w){
  w.box(0xe5e5de,-.14,1.149,-.141,1.18,.181,.388)
  const scoop=[0xfad7bf,0x945339,cream,0xe59a81]
  for(let i=0;i<4;i++){
    const x=-.569+i*.275
    w.box(lid,x,1.237,-.142,.251,.012,.366)
    for(let j=0;j<2;j++)oval(w,scoop[i],x,1.25,-.057-j*.173,.108,.073,.092,6)
  }
  w.box(0x8c462b,-.298,1.092,.131,.706,.031,.113)
  for(let j=0;j<3;j++){
    const x=-.538+j*.215
    w.cylinder(0xcd8441,x,1.07,.139,.016,.166,.067,7)
    oval(w,scoop[j],x,1.257,.139,.082,.081,.082,6)
    w.cylinder(0xefa65c,x,1.219,.139,.071,.021,.071,7)
  }
}
// Between the shelves and the till is a clear 0.6 × 0.6 m working area.
// Keep the cashier visible from the street on both levels of detail.
function stock(w,kind){
  const tins=kind===2488||kind===2473
  w.box(0x67432e,0,1.594,-1.397,1.638,1.328,.056)
  w.box(0x95623c,.407,1.019,-.571,.716,.089,.701)
  for(let j=0;j<3;j++){
    const y=1.182+j*.329
    w.box(0xba864f,0,y,-1.261,1.544,.042,.253)
    for(let i=-4;i<=4;i++){
      const x=i*.164
      if(tins||kind===2490){
        const c=[0x9a532a,0xd78e50,0x789161,0xb43728][(i+j+4)%4]
        w.box(c,x,y+.139,-1.265,.121,.235,.162)
        w.rect(cream,x,y+.148,-1.179,.086,.054)
      }else{
        const apple=kind===2480
        oval(w,apple?(i%2?0xaaba45:0xba3926):0xcf7736,x,y+(apple?.106:.152),-1.236,.071,apple?.079:.131,.073,5)
      }
    }
  }
  if(kind===2488)roast(w)
  else if(kind===2473)ice(w)
  else bakery(w,kind)
  w.box(iron,.574,1.184,.061,.218,.243,.103)
  w.rect(0x8fc0b6,.574,1.216,.118,.151,.117)
  w.rect(cream,.574,1.115,.118,.103,.012)
}

export function coffeeHatch(w,door,[band,siding,bg,ink,name],L){
  face(w,door,[name,band,siding,bg,ink],L,true)
}
function face(w,door,palette,L,coffee=door.id===2488){
  const [name,band,siding,bg,ink]=palette,{item,price}=door.streetCounter
  w.box(siding,0,.47,-.058,L,.987,.116)
  w.box(band,0,2.638,-.058,L,.913,.117)
  for(const k of [-1,1]){
    w.box(siding,k*(L*.25+.383),1.57,-.061,L*.5-.763,1.268,.123)
    w.box(iron,k*.775,1.563,-.692,.071,1.233,1.433)
    w.box(iron,k*.776,1.585,.034,.064,1.268,.072)
    w.bar(iron,[k*.652,.638,.019],[k*.652,1.006,.29],.024,4)
    w.bar(lid,[k*.789,1.846,.021],[k*.789,2.291,.722],.022,5)
  }
  w.box(0x885735,0,1.025,-.051,1.598,.082,.792)
  w.box(0xe9b26e,0,1.043,.224,1.654,.045,.243)
  w.box(iron,0,2.282,.397,1.856,.107,.798)
  w.box(band,0,2.351,.395,1.897,.067,.826)
  w.box(0xffdfa1,0,2.213,.312,1.245,.034,.067)
  const narrow=L<2
  caption(w,0,narrow?2.585:2.73,.029,L-(narrow?.087:.261),narrow?.351:.471,name,bg,ink)
  if(!w.detail){
    w.rect(0x684732,0,1.605,-1.286,1.521,1.21)
    return
  }
  for(let i=-4;i<=4;i++){
    const tint=i%2||coffee?band:cream
    w.box(tint,i*.208,2.269,.798,.209,.154,.05)
    if(!coffee)w.ring(tint,i*.208,2.191,.823,.104,0,5,Math.PI,2*Math.PI,.458)
  }
  w.box(iron,.346,1.946,-.105,.827,.266,.084)
  caption(w,.345,1.946,-.051,.789,.195,item+' • '+price+' ₽','#332c25','#fff1ca')
  stock(w,coffee?2488:door.id)
}

export function streetStall(g,b,detail){
  const door=b.doors[0],counter=door.streetCounter,palette=signs[door.id]
  if(door.id===2488&&g.world.sites.coffeePier)coffeePier(g,detail)
  const [name,band,siding,bg,ink]=palette
  for(let i=0;i<b.p.length/2;i++){
    const e=edge(b.p,i),L=e.length,w=venueWall(g,b,detail,{...e.point(L*.5),angle:e.angle})
    const entrance=e.nx*door.nx+e.nz*door.nz>.98
    if(i===counter.i){
      face(w,door,palette,L)
      if(door.id!==2488)pavement(w,-L*.5-.319,.212,L*.5+.319,.212,3.713,0xcebfb3,-.011)
    }else{
      w.box(siding,0,1.463,-.042,L,2.943,.084)
      w.box(band,0,2.688,.021,L,.594,.095)
      if(detail){
        const n=Math.floor(L/.173)
        for(let j=1;j<n;j++){
          const u=L*(j/n-.5)
          w.rect(0x795b42,u,1.326,.031,.018,2.115)
          w.rect(0xf6d8a4,u+.011,1.326,.035,.007,2.115)
        }
      }
      if(entrance){
        const u=(door.x-e.x)*e.nz-(door.z-e.z)*e.nx-L*.5
        w.box(iron,u,1.129,.052,1.043,2.258,.149)
        doors(w,u,.024,.139,.962,2.157,band,0xcbd6d1,1)
        w.box(iron,u,2.302,.253,1.339,.064,.677)
        caption(w,0,2.698,.091,Math.min(L-.222,2.713),.451,name,bg,ink)
        const x=u>0?-L*.5+.331:L*.5-.331
        w.box(band,x,1.588,.048,.464,.691,.056)
        w.rect(cream,x,1.574,.086,.379,.598)
        caption(w,x,1.712,.095,.336,.116,'ОТКРЫТО',bg,ink)
        caption(w,x,1.566,.095,.343,.103,'КАЖДЫЙ',bg,ink)
        caption(w,x,1.423,.095,.183,.118,'ДЕНЬ',bg,ink)
      }else{
        w.box(band,0,.204,.004,L,.231,.068)
        if(detail){
          const x=L*.24
          w.box(iron,x,1.96,.041,.418,.38,.112)
          for(let j=0;j<6;j++)w.rect(lid,x,1.83+j*.051,.103,.383,.023)
        }
      }
    }
    w.box(iron,0,.044,-.039,L+.043,.179,.146)
    w.box(iron,-L*.5,1.562,-.014,.097,3.112,.105)
    w.box(iron,0,3.012,-.039,L+.057,.136,.284)
    w.box(0xa6a09a,0,3.094,-.039,L+.157,.049,.337)
  }
  const batch=g.use('venue')
  batch.quad(lid,...[0,1,2,3].map(i=>[b.p[2*i],3.08,b.p[2*i+1]]))
}
