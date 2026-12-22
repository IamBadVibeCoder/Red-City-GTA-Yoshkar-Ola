import {display} from './retail-fixtures.js'
import {text} from './press.js'
import {autumn} from './graphics.js'

const ivory=0xffeed9,rose=0xb5333c,burgundy=0x822931,gilt=0xbb945e
const white=0xede8de,brown=0x674331,red=0xd35324,slate=0x4a4645
const half=Math.PI*.5

// Circular recessed lighting, pearl drops and a second plaster ring.
function roseLight(k,z,h){
  k.rod(0xceb99c,0,h-.039,z,3.813,.062,3.813)
  k.rod(gilt,0,h-.079,z,3.631,.044,3.631)
  k.rod(ivory,0,h-.116,z,3.557,.038,3.557)
  k.rod(0xfcebd6,0,h-.137,z,3.208,.062,3.208)
  k.rod(gilt,0,h-.177,z,1.888,.049,1.888)
  k.rod(white,0,h-.201,z,1.812,.033,1.812)
  for(let i=0;i<24;++i){
    const t=i*Math.PI/12,x=.771*Math.sin(t),a=z+.771*Math.cos(t)
    const drop=i%3?.153:.269
    k.rod(0xdeceb6,x,h-.219-drop*.5,a,.021,drop,.021)
    k.ball(0xfaf2d8,x,h-.219-drop,a,.069,.123,.069)
    if(i%4===0)k.rod(0xffedb5,x*.71,h-.268,z+(a-z)*.71,.135,.109,.135,0,0,0,false)
  }
  k.rod(gilt,0,h-.343,z,.124,.301,.124)
  k.ball(0xffe6bd,0,h-.533,z,.541,.226,.541)
}
function curtains(r,side){
  const k=display(r,r.width*.5*side,0,-half*side)
  for(let i=0;i<4;i++){
    const u=(i-1.5)*2.874
    if(side>0){
      autumn(r,...k.point(u,1.725,.044),2.073,2.139,1,k.yaw)
      for(const s of [-1,0,1])k.box(white,u+s*.983,1.754,.059,.053,2.173,.049)
      for(const s of [-1,1]){
        for(let l=0;l<4;l++){
          const x=u+s*(1.021+l*.082)
          k.box(l%2?rose:burgundy,x,1.61,.09+l%2*.02,.086,2.693,.068)
          k.box(ivory,u+s*(.756+l*.066),1.697,.084,.033,2.246,.041,0,-s*.098)
        }
        k.box(gilt,u+s*1.126,1.321,.156,.379,.117,.048)
      }
      k.box(rose,u,2.894,.136,2.821,.263,.081)
      for(let j=0;j<12;++j){
        const x=u+(j-5.5)*.216
        k.ball(j%2?rose:burgundy,x,2.691+.141*Math.abs(j-5.5)/5.5,.117,.362,.256,.139)
      }
      k.box(brown,u,.661,.121,2.112,.094,.199)
    }else{
      k.box(0xd0b695,u,1.723,.021,2.763,2.891,.028)
      k.box(0xead8be,u,1.714,.052,2.583,2.745,.022)
      if(i===1||i===3){
        k.box(slate,u+.92,2.582,.136,.274,.486,.19)
        for(const y of [2.468,2.68])k.ball(0x252326,u+.92,y,.225,.161,.161,.023)
      }
    }
  }
  k.box(gilt,0,3.074,.039,r.depth-.032,.047,.073)
}
export function festivalBanquet(r,counter){
  const {kit:k,height:h,width:w,depth:d}=r
  const {back}=counter(r,brown,0xcca679)
  roseLight(k,1.938,h)
  roseLight(k,-2.671,h)
  curtains(r,1)
  curtains(r,-1)
  // Blue flower insets at the joints of the ochre floor tiles.
  for(let j=-6;j<=6;++j)for(let l=-8;l<=8;++l){
    const x=j*.722,z=l*.722
    k.box(0xc0ad98,x,.004,z,.11,.004,.11,Math.PI*.25)
    k.box(0x594e52,x,.006,z,.069,.004,.069,Math.PI*.25)
  }
  for(const s of [-1,1]){
    k.box(ivory,s*(w*.5-.451),h-.109,0,.901,.198,d-.023)
    for(let i=-5;i<=5;++i){
      k.rod(0xbcaa86,s*(w*.5-.437),h-.219,1.136*i,.124,.029,.124)
      k.lamp(0xffecbc,s*(w*.5-.437),h-.239,1.136*i,.082,.026,.082)
    }
  }
  // An individual lunch card is also visible from the counter.
  const f=display(r,0,r.zCounter)
  f.box(brown,1.412,1.283,.204,.407,.54,.054)
  f.label('lunch70',256,331,(c,W,H)=>{
    c.fillStyle='#fffaee'
    c.fillRect(0,0,W,H)
    text(c,'Комплексный обед',W/2,36,W*.89,'italic bold 23px Georgia','#753725')
    const lines=['Щи из свежей капусты','Картофель по-деревенски','Сарделька паровая','Хлеб','Морс или чай']
    for(const [j,label]of lines.entries())text(c,label,W/2,86+j*38,W*.91,'18px Arial','#413729')
    text(c,'250 ₽',W/2,287,W*.82,'bold 25px Arial','#872928')
  },1.412,1.283,.237,.374,.51)
  for(const s of [-1,1]){
    const x=(w/2-.935)*s
    back.box(0xb49980,x,1.901,.061,1.533,2.831,.087)
    back.box(0xf5ebdf,x,1.901,.119,1.42,2.765,.11)
    for(let i=0;i<8;i++)back.box(i%2?0xefd5c0:0xefded0,x+(i-3.5)*.174,1.817,.202,.075,2.542,.061)
    for(let i=0;i<15;i++){
      const u=x+(i%5-2)*.26,y=2.726+Math.sin(i*.433)*.186+(i%3)*.127
      back.ball([0xcf686b,0xfdf6ea,0xeab4a1][i%3],u,y,.295,.315,.281,.229)
    }
  }
}
export function clinicBrand(r){
  const {width:w,depth:d,height:h}=r
  const wall=display(r,0,-d*.5)
  wall.box(white,0,2.05,.062,2.57,1.237,.109)
  wall.label('zdravaki70',448,188,(c,W,H)=>{
    c.fillStyle='#fcf8f2'
    c.fillRect(0,0,W,H)
    for(let x=0;x<5;++x)for(let y=0;y<5;++y){
      if(x!==2&&y!==2&&Math.abs(x-2)+Math.abs(y-2)>2)continue
      c.fillStyle=['#ecc446','#e96034','#c53221','#facd67'][(3*x+y)%4]
      c.fillRect(W/2-40+x*16,6+y*16,14,14)
    }
    text(c,'Здраväki',W/2,116,W*.777,'bold 45px Arial','#553632')
    text(c,'КЛИНИКА',W/2,161,W*.688,'bold 21px Arial','#503632')
  },0,2.198,.132,2.536,1.022)
  for(const s of [-1,1]){
    const side=display(r,s*w*.5,0,-s*half)
    for(const y of [.157,.973,1.107])side.box(y===.973?0xe4ac51:red,0,y,.034,d-.033,.075,.039)
    for(const u of [-d*.37,d*.377])side.box(red,u,h*.5,.035,.038,h,.064)
  }
}

// A small third-floor practice room. The metronome drives the existing
// rhythm exercise. The mats are flat so they never catch shoes or the camera.
export function martial70(room){
  const {kit:k,height:h,width:w,depth:d}=room
  const side=display(room,-w*.261,d/2,Math.PI)
  side.box(0x283e61,0,2.067,.039,4.355,1.467,.061)
  side.label('combat70',528,166,(c,W,H)=>{
    c.fillStyle='#344d77'
    c.fillRect(0,0,W,H)
    c.fillStyle='#a12629'
    c.fillRect(0,84,W,82)
    text(c,'УЧИСЬ ПОБЕЖДАТЬ',W/2,42,W*.918,'bold 41px Arial','#ffffff')
    text(c,'ВМЕСТЕ С НАМИ',W/2,122,W*.918,'bold 43px Arial','#ffffff')
  },0,2.067,.078,4.302,1.386)
  for(let j=0;j<6;++j)for(let l=0;l<7;++l)
    k.box((l+j)%2?0x343536:0x303133,(j-2.5)*1.047,.001,(l-3)*1.062+.253,1.041,.018,1.056)
  for(const z of [-3.883,-2.36]){
    const x=w/2-1.239
    room.block(x,z,.729,.727)
    k.rod(0x383435,x,1.338,z,.654,1.713,.654)
    k.rod(0xb33437,x,1.934,z,.665,.337,.665)
    k.rod(0x28272a,x,.566,z,.664,.143,.664)
    k.box(slate,x,h-.049,z,.734,.081,.773)
    for(const s of [-1,1])k.rod(slate,x+s*.158,(h+2.144)*.5,z,.031,h-2.105,.031,0,s*.197)
  }
  for(const s of [-1,1]){
    const f=display(room,s*(w/2-.224),2.546,-s*half)
    for(let i=0;i<5;++i){
      const u=(i-2)*.692
      f.box(i%2?0x7d7771:0x928e85,u,.531,-.139,.671,1.052,.137)
    }
  }
}
