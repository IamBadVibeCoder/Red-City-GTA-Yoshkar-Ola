import { consultation } from './architecture.js'
import { sign } from './finish.js'
import { atmDisplay, packageLabel, menu, price, queue, poster } from './graphics.js'

const ivory=0xffefcf, navy=0x20323d, steel=0x69757c, wood=0x754933, oak=0xbe8554, gold=0xe0b75f
const red=0xb73b31, green=0x56834b, sky=0x65b3ce
const palette=[red,sky,gold,green,0x86519b,0xf17c41,0xede7dc,0x34537e]
const bookColor=[0x724537,0x436055,0xad7050,0x253a68,0x893831,0x827d53,0xbe9652]
const pi=Math.PI, half=pi/2

function table(k,x,z,w,d,h=.76,color=oak) {
  k.box(color,x,h-.04,z,w,.08,d)
  for(const s of [-1,1]) for(const u of [-1,1])
    k.box(navy,x+s*(w/2-.078),h/2,z+u*(d/2-.078),.068,h-.04,.068)
}

function chair(k,x,z,color,back=1) {
  k.box(color,x,.47,z,.51,.13,.48)
  k.box(color,x,.755,z+back*.212,.51,.55,.084)
  for(const a of [-1,1]) for(const b of [-1,1])
    k.box(navy,x+a*.18,.215,z+b*.17,.052,.43,.052)
}

function bottle(k,x,y,z,color,scale=1) {
  k.rod(color,x,y+.125*scale,z,.134*scale,.25*scale,.134*scale)
  k.rod(color,x,y+.275*scale,z,.048*scale,.075*scale,.048*scale)
  k.box(ivory,x,y+.32*scale,z,.055*scale,.024*scale,.055*scale)
  k.rod(0xe9ddb7,x,y+.128*scale,z,.137*scale,.094*scale,.137*scale)
}

function plant(k,x,z,flowers=false) {
  k.rod(0xa06649,x,.25,z,.42,.49,.42)
  k.rod(0x612e21,x,.48,z,.44,.066,.44)
  for(let i=0;i<6;i++) {
    const a=pi*i/3
    k.ball(i%2?0x4b7442:0x709a53,x+.14*Math.sin(a),.69,z+.14*Math.cos(a),.22,.64,.19,a,0,.52)
    if(flowers) k.ball(i%2?0xe1798a:0xf0bf50,x+.22*Math.sin(a),.99,z+.22*Math.cos(a),.22,.19,.23,a)
  }
  k.ball(0x63893b,x,.88,z,.29,.88,.25)
}

function bakery(room,x,z,w,accent) {
  const k=room.kit
  k.box(wood,x,.36,z,w,.72,.74)
  for(let i=0;i<3;i++) {
    k.box(oak,x,.76+i*.32,z-.06*i,w,.06,.65)
    const num=Math.max(3,Math.floor(w/.34))
    for(let n=0;n<num;n++) {
      const px=x+w*((n+.5)/num-.5)
      const bread=i===0||n%3===0
      const color=i===0?0xc58535:i===1?0xe9b560:0x9c5e33
      if(bread){
        k.ball(color,px,.89+i*.32,z-.06*i,.29,.202,.48,.12)
        for(let j=0;j<3;j++)
          k.box(0xf6d88c,px,.985+i*.32,z-.06*i+(j-1)*.071,.102,.016,.024,-.36)
      }else{
        k.rod(color,px,.843+i*.32,z-.06*i,.24,.117,.24)
        k.rod(i===1?0xd69743:0x6f311e,px,.909+i*.32,z-.06*i,.157,.025,.157)
      }
      if(n%3===0)price(room,n+i+3,px,.766+i*.32,z-.06*i+.333)
    }
  }
  k.box(accent,x,1.81,z-.12,w,.18,.91)
  k.lamp(0xffe6ac,x,1.71,z,w-.1,.024,.38)
  for(const u of [-1,1]) k.box(wood,x+u*(w/2-.042),1.2,z-.38,.086,1.14,.085)
}

function fruit(room,x,z,w,num) {
  const k=room.kit
  k.box(wood,x,.33,z,w,.66,.85)
  for(let i=0;i<2;i++) {
    const p=z+.225-i*.45, y=.68+i*.185
    k.box(oak,x,y,p,w,.145,.42)
    for(const direction of [-1,1])k.box(0xbb8146,x,y+.091,p+direction*.198,w,.15,.032)
    const count=Math.floor(w/.18)
    for(let n=0;n<count;n++) for (let j=0;j<2;j++) {
      const c=[0xc6322c,0x82ad48,0xef9227,0xf4ca51][(num+i)%4]
      k.ball(c,x+w*((n+.5)/count-.5),y+.169,p+(j-.5)*.167,.17,.176,.17)
    }
    k.box(ivory,x,y+.11,p+.22,.24,.136,.017)
    price(room,num+i,x,y+.11,p+.232,.234)
  }
}

function shelf(room,x,z,w,index) {
  const {kit:k,accent,shop}=room
  const cat=shop.category
  const pharmacy=cat==='pharmacy'||cat==='medical'
  const books=cat==='books'
  const shelf=books?oak:pharmacy?0xf9fcf7:0xd9d3bb
  const back=books?wood:pharmacy?0xb7d9d4:steel
  k.box(back,x,1,z-.28,w,2,.084)
  for (const side of [-1,1]) k.box(shelf,x+side*(w/2-.03),1,z,.06,2,.61)
  k.box(accent,x,1.94,z+.02,w+.026,.17,.636)
  if (pharmacy) {
    for(const [a,b] of [[.055,.15],[.15,.055]]) k.lamp(0xfffbea,x,1.94,z+.34,a,b,.018)
  }
  const usesBottles=cat==='drinks'||cat==='bar'||cat==='cosmetics'
  for(let i=0;i<4;i++) {
    const y=.18+.429*i
    k.box(shelf,x,y-.03,z,w-.121,.06,.62)
    const n=Math.min(usesBottles?6:11, Math.max(4,Math.floor((w-.18)/(books?.104:.238))))
    const pitch=(w-.13)/n
    for(let j=0;j<n;j++){
      const tx=x+pitch*(j-(n-1)/2), code = j*5+i*3+index
      const color=palette[code%palette.length]
      if(j%2===0&&cat!=='parcel'&&!books){
        k.box(0xffefd1,tx,y-.036,z+.32,.16,.091,.014)
        price(room,code,tx,y-.036,z+.331)
      }
      if (books) {
        const h=.23+((j*7+index+i*2)%6)*.026
        k.box(bookColor[code%7],tx,y+h/2,z+.045,pitch-.014,h,.29)
        k.box(0xe0bc76,tx,y+h*.68,z+.194,pitch-.032,.02,.012)
      } else if (usesBottles || ((cat==='grocery'||cat==='fuel') && i===1)) {
        const scale=cat==='cosmetics'?.73:1
        bottle(k,tx,y,z+.125,color,scale)
        packageLabel(room,'bottle',code,color,tx,y+.128*scale,z+.125+.07*scale,.111*scale,.083*scale)
      } else if(cat==='dairy' && i%2) {
        k.rod(0xffc246,tx,y+.075,z+.099,pitch*.89,.15,pitch*.89)
        k.rod(0xd09931,tx,y+.162,z+.099,pitch*.79,.024,pitch*.79)
      } else if(cat==='deli') {
        k.ball(0xad5741,tx,y+.09,z,pitch*.92,.17,.33)
      } else {
        const h=pharmacy?.194:cat==='parcel'?.22+.044*(code%4):.25+.038*(code%3)
        const box=cat==='parcel'?0xc09a70:pharmacy?0xf5f2eb:color
        k.box(box,tx,y+h/2,z+.018,pitch*.9,h,.36)
        if(pharmacy||['grocery','fuel','dairy','parcel'].includes(cat)){
          packageLabel(room,cat,code,color,tx,y+h*.5,z+.201,pitch*(cat==='parcel'?.54:.872),h*(cat==='parcel'?.61:.957))
        }else k.box(ivory,tx,y+h*.57,z+.204,pitch*.74,.053,.012)
      }
    }
  }
}

function fashion(k,x,z,w,bridal,index) {
  k.box(0xd1a66f,x,.052,z,w,.104,.68)
  if(bridal){
    k.rod(gold,x,.7,z,.067,1.2,.067)
    k.flare(index%2?0xefe3d0:ivory,x,.58,z,.88,.9,.81)
    k.flare(0xfef5e8,x,1.19,z,.51,.44,.32,0,0,pi)
    k.rod(gold,x,1.45,z,.128,.145,.128)
    k.rod(0xa12c44,x,.98,z,.457,.069,.42)
    k.ball(0x912540,x+.18,.98,z+.19,.19,.14,.12)
    return
  }
  for(const side of [-1,1]) k.rod(steel,x+side*(w/2-.08),.83,z,.044,1.64,.044)
  k.box(steel,x,1.61,z,w,.046,.055)
  const n=Math.max(4,Math.floor(w/.23))
  for(let i=0;i<n;i++) {
    const tx=x+(w-.21)*((i+.5)/n-.5)
    k.box(wood,tx,1.52,z,.027,.17,.027)
    k.box(palette[(i+index)%8],tx,1.027,z,.13,.86,.54,-.22)
    k.box(0xf3ebde,tx,1.34,z+.273,.075,.096,.018,-.22)
  }
}

function atm(room,x,z) {
  const k=room.kit
  k.box(0x356454,x,.963,z,.93,1.926,.74)
  k.box(0xd9e1d8,x,1.11,z+.329,.803,1.34,.139)
  k.box(navy,x,1.442,z+.411,.571,.414,.053)
  atmDisplay(room,x,1.442,z+.442)
  k.box(navy,x,1.064,z+.457,.51,.057,.243)
  k.box(navy,x,.757,z+.409,.42,.066,.027)
  k.lamp(0xb9fe92,x,1.854,z+.381,.62,.045,.02)
  for(let i=0;i<3;i++)for(let j=0;j<4;j++)
    k.box(j===3?0x61b581:0x91a199,x-.107+.073*j,1.098,z+.426+i*.049,.055,.02,.034)
  k.box(navy,x+.28,.936,z+.417,.146,.11,.041)
  k.lamp(0x9ef466,x+.28,.94,z+.44,.119,.021,.011)
  for(const s of [-1,1])k.box(0xcfd4d8,x+s*.232,1.113,z+.457,.034,.104,.23)
}

function bench(k,x,z,w,color) {
  const n = Math.max(1,Math.floor(w/.625))
  k.box(steel,x,.292,z,w-.19,.092,.129)
  for(let i=0;i<n;i++){
    const tx=x+w*((i+.5)/n-.5)
    k.box(color,tx,.448,z,.55,.084,.497)
    k.box(color,tx,.731,z-.227,.55,.539,.086,0,0,-.116)
    k.box(steel,tx,.341,z,.093,.173,.129)
    if(i===0||i===n-1){
      k.box(steel,tx,.135,z,.086,.291,.102)
      k.box(steel,tx,.029,z,.099,.058,.504)
    }
  }
}

function restaurant(k,x,z,color,local) {
  k.rod(navy,x,.383,z,.094,.72,.094)
  k.rod(navy,x,.035,z,.5,.07,.5)
  k.rod(oak,x,.768,z,.97,.082,.97)
  for(const s of [-1,1]){
    chair(k,x,z+s*.73,color,s)
    k.rod(0xfef8ec,x,.828,z+s*.231,.312,.035,.312)
    if(local)for(let i=0;i<3;i++) k.ball(0xebd2a3,x+(i-1)*.075,.874,z+s*.231,.085,.072,.135,.45)
  }
  bottle(k,x+.299,.812,z,0x3f785b,.82)
}

function flowers(k,x,z,w,i) {
  plant(k,x,z,true)
  if(w>1.45) for(const s of [-1,1])plant(k,x+s*.53,z-.24,i%2===0)
}

// Low racks fit inside the footprint of the usual pair of flower stands.
// The coloured fronts distinguish seed packets from trays and bulk soil.
function seedRack(k,x,z,w,i){
  const width=Math.min(w,2.018),side=width*.5
  const pine=0x465933,birch=0xc49861,paper=0xe6e1d3
  const ink=[0xd4522c,0x8db543,0xf29124,0x765692,0x498247]
  k.box(pine,x,.31,z,width,.621,.717)
  k.box(birch,x,.629,z,width+.016,.057,.745)
  k.box(0x9aa582,x,1.171,z,width-.048,1.045,.074)
  for(const s of [-1,1]){
    k.box(pine,x+s*(side-.041),1.167,z,.058,1.077,.15)
    for(let n=0;n<3;n++){
      const count=Math.max(2,Math.floor((width-.09)/.18)),space=(width-.098)/count
      const y=.841+n*.334,v=z+s*.113
      k.box(birch,x,y-.166,v,width-.058,.022,.189)
      for(let j=0;j<count;j++){
        const u=x+(j+.5-count*.5)*space
        const hue=ink[(i+7*n+2*j+(s===1?2:0))%ink.length]
        k.box(paper,u,y,v,space-.014,.261,.043)
        k.box(hue,u,y+.094,v+s*.023,space-.016,.055,.009)
        k.box(hue,u-.018,y-.036,v+s*.025,.058,.103,.015,0,.387)
        k.box(pine,u+.012,y+.024,v+s*.028,.052,.033,.011,0,-.496)
      }
    }
  }
  k.box(pine,x,1.684,z,width,.069,.178)
  for(let n=-1;n<=1;n++){
    const u=x+n*width*.298
    k.box(n?0x947046:0x5a6c38,u,.292,z+.416,width*.271,.446,.173)
    k.box(paper,u,.311,z+.508,width*.145,.235,.011)
    k.box(pine,u,.382,z+.519,width*.125,.044,.009)
  }
}

function transport(k,x,z,w,code) {
  const count = w>1.8 ? 2 : 1
  for(let i=0;i<count;i++) {
    const tx=x+(i-(count-1)/2)*.775
    for(let n=0;n<3+((code+i)%3);n++){
      k.rod(0x212730,tx,.139+.272*n,z,.695,.255,.695)
      k.rod(0x3c4650,tx,.139+.272*n,z,.707,.046,.707)
      k.rod(steel,tx,.264+.272*n,z,.397,.022,.397)
    }
  }
}

function display(k,x,z,w,cat) {
  k.box(steel,x,.46,z,w,.92,.78)
  k.box(0xe1e4dc,x,.96,z,w+.05,.08,.8)
  const n=Math.max(1,Math.floor(w/.61))
  for(let i=0;i<n;i++){
    const tx=x+w*((i+.5)/n-.5)
    if(cat==='electronics'){
      k.box(navy,tx,1.114,z,.075,.215,.056)
      k.box(navy,tx,1.36,z,.57,.349,.052)
      k.lamp(i%2?0x6481a0:0x49a298,tx,1.36,z+.032,.517,.307,.008)
    } else if(cat==='photo'){
      k.box(navy,tx,1.127,z,.28,.238,.15)
      k.rod(steel,tx,1.127,z+.134,.167,.224,.167,0,0,half)
      k.rod(0x1d313e,tx,1.127,z+.25,.13,.016,.13,0,0,half)
    } else if(cat==='jewelry') {
      k.flare(navy,tx,1.147,z,.337,.294,.23)
      k.rod(gold,tx,1.166,z,.28,.025,.201)
      k.ball(gold,tx,1.15,z+.112,.071,.121,.043)
    } else if(cat==='hardware'){
      k.box(0xcaaa6e,tx,1.22,z,.047,.44,.052)
      k.box(0x434d52,tx,1.44,z,.231,.131,.1)
    } else if(cat==='gift') {
      k.ball(palette[i%8],tx,1.174,z,.28,.34,.28)
      k.ball(ivory,tx,1.369,z,.208,.208,.208)
      k.ball(red,tx,1.443,z,.226,.139,.226)
      for(const s of [-1,1])k.ball(0x34251c,tx+s*.034,1.372,z+.099,.022,.022,.022)
    } else k.ball(palette[i%8],tx,1.2,z,.397,.395,.395)
  }
}

function gym(k,x,z,w) {
  for(const sign of [-1,1]) {
    const tx=x+sign*w*.28
    k.rod(steel,tx,.61,z-.25,.075,1.22,.075)
    k.rod(navy,tx,1.193,z-.25,.37,.14,.37,0,half,half)
  }
  k.box(0xd9d4bd,x,1.19,z-.25,w,.055,.053)
  k.box(0x913339,x,.424,z+.16,.42,.21,1.34)
  for(const s of [-1,1])k.box(steel,x,.18,z+.19+s*.42,.116,.36,.078)
}

function office(k,x,z,w,cat,accent) {
  table(k,x,z-.23,w,.686)
  chair(k,x,z+.47,accent)
  if(cat==='education') {
    k.box(0xc7d7ac,x,.803,z-.22,.39,.069,.267)
    return
  }
  k.box(navy,x,.879,z-.24,.087,.272,.07)
  k.box(navy,x,1.131,z-.24,.581,.348,.062)
  k.lamp(0x65819a,x,1.131,z-.202,.542,.303,.01)
  k.box(steel,x,.789,z-.017,.462,.035,.134)
}

function exhibit(room,x,z,w,index) {
  const k=room.kit
  k.box(0xe0d5bd,x,.423,z,w,.846,.65)
  k.box(navy,x,.873,z,w+.024,.07,.682)
  k.ball(index%2?gold:0x90583b,x,1.299,z,.48,.788,.464,.4,.32)
  k.ball(index%2?0x51382f:oak,x+.094,1.687,z,.256,.396,.316,.25,.23)
}

function storeFront(room,x,z,w,index) {
  const {kit:k}=room
  const labels=['Книги','Одежда','Цветы','Аксессуары','Техника','Обувь']
  const shop = index%labels.length
  const c=[0x915132,0x89344c,0x526737,0x353853,0x19617b,0xa63332][shop]
  k.box(c,x,1.51,z-.53,w,3,.1)
  for(const s of [-1,1])k.box(0xb0bcc4,x+s*w*.475,1.45,z,w*.05,2.9,1.25)
  k.box(c,x,2.723,z,w,.59,1.34)
  k.lamp(0xfff0cf,x,2.401,z,w-.05,.032,1.302)
  if(room.labels++<36)sign(room,x,2.716,z+.688,Math.min(w-.11,3.54),.52,0,c,labels[shop])
  if(w>2.91){
    const s=x>0?1:-1
    k.box(c,x-s*w*.504,1.43,z,.049,1.77,1.12)
    poster(room,x-s*w*.515,1.43,z,1.024,1.646,-s*half,index%2)
  }
  const width=Math.min(w*.84,2.5)
  if(shop===0) shelf({...room,shop:{category:'books'}},x,z,width,index)
  else if(shop===2)flowers(k,x,z,width,index)
  else if(shop===1||shop===5)fashion(k,x,z,width,false,index)
  else display(k,x,z,width,shop===3?'jewelry':'electronics')
}

export function fixture(room,x,z,w,i) {
  const { kit:k, accent, shop, seed } = room
  const cat=shop.category, index=i+seed
  switch(cat) {
    case 'grocery':
      if (i%5===0) return fruit(room,x,z,w,index)
      if (i%5===2) return bakery(room,x,z,w,accent)
      break
    case 'pharmacy':
      if(i%4===2)return bench(k,x,z,w,accent)
      break
    case 'medical':
      if(i%2===1||w<1.6)return bench(k,x,z,w,accent)
      return consultation(room,x,z,w,i)
    case 'bank':
      if(i%4===0) return atm(room,x,z)
      if(i%4===1&&w>1.8)return consultation(room,x,z,w,i)
      return bench(k,x,z,w,accent)
    case 'cafe': return restaurant(k,x,z,accent,room.scene.name==='Подкогольная')
    case 'bar': if(i%2===1) return restaurant(k,x,z,wood,false); break
    case 'bakery': return bakery(room,x,z,w,accent)
    case 'produce': return fruit(room,x,z,w,index)
    case 'sauna':
      k.box(oak,x,.24,z+.28,w,.48,.57)
      k.box(wood,x,.41,z-.263,w,.82,.63)
      for(let j=0;j<5;j++) k.box(0xc69b71,x,.84,z-.5+.117*j,w,.044,.094)
      return
    case 'parcel': if(i%6===0) return plant(k,x,z); break
    case 'garage': return transport(k,x,z,w,index)
    case 'bridal':
    case 'clothes': return fashion(k,x,z,w,cat==='bridal',index)
    case 'florist':
      if(room.tenant?.druzhby68==='zven'&&room.tenant.type==='garden_centre'&&i<4)
        return seedRack(k,x,z,w,index)
      return flowers(k,x,z,w,index)
    case 'electronics':
    case 'photo':
    case 'hardware':
    case 'gift':
    case 'toys':
    case 'sports':
    case 'jewelry': return display(k,x,z,w,cat)
    case 'station':
    case 'theatre':
    case 'temple': return bench(k,x,z,w,cat==='temple'?wood:accent)
    case 'gallery': return exhibit(room,x,z,w,index)
    case 'mall': return storeFront(room,x,z,w,index)
    case 'gym': return gym(k,x,z,w)
    case 'salon':
      k.box(steel,x,1,z-.38,w*.89,1.9,.11)
      k.box(0xc6d8d9,x,1.38,z-.308,w*.78,1.01,.066)
      chair(k,x,z+.19,accent)
      return
    case 'hotel':
    case 'furniture':
      k.box(wood,x,.193,z,w,.386,.91)
      k.box(0x996145,x,.467,z,w,.222,.88)
      k.box(0x996145,x,.749,z-.332,w,.651,.233)
      k.box(gold,x+w*.25,.745,z,.412,.418,.191,.2,.1,-.27)
      return
    case 'government':
    case 'office':
    case 'police':
      if(i%2===0) return bench(k,x,z,w,accent)
      return office(k,x,z,w,cat,accent)
    case 'education': return office(k,x,z,w,cat,accent)
  }
  shelf(room,x,z,w,index)
}

export function decor(room,x,z,i) {
  plant(room.kit,x,z,i%2===0)
}

export function besideDesk(room) {
  const {kit:k,shop,block,desk,width:w,zCounter:z,accent} = room
  const cat=shop.category
  // Put the distinctive props beside the clerk so they remain visible even
  // with a close third-person camera in the smallest rooms.
  if(cat==='bridal'||cat==='florist'){
    k.flare(0xe4ddc9,.235,1.128,z-.05,.145,.215,.145)
    for(let i=0;i<5;i++){
      const tx=.234+.084*Math.sin(i*1.41),tz=z-.051+.073*Math.cos(i*1.41)
      k.rod(green,tx,1.264,tz,.009,.188,.009)
      k.ball(i%2?red:ivory,tx,1.383,tz,.139,.11,.115)
    }
  } else if (cat==='cafe'||cat==='bakery'||cat==='bar') {
    for(let i=0;i<3;i++){
      k.rod(ivory,.162+i*.132,1.084,z,.102,.127,.102)
      k.rod(wood,.162+i*.132,1.148,z,.079,.011,.079)
    }
  } else if (cat==='parcel') {
    k.box(oak,.217,1.136,z-.119,.391,.221,.371)
    k.box(ivory,.217,1.14,z+.072,.156,.085,.023)
  }
  if((cat==='bank'||cat==='medical')&&w>7.5){
    const x=-(desk/2-.49)
    k.rod(navy,x,1.672,z-.315,.045,1.32,.045)
    k.box(navy,x,1.935,z-.282,1.18,.746,.087)
    queue(room,x,1.935,z-.23,1.126,.697)
  }
  const span = Math.min(2.74,(w-desk)/2-.38)
  if(span<1.01)return
  for(const s of [-1,1]) {
    const x=s*(desk/2+span*.5+.143)
    const depth=z-.32
    if(cat==='bridal'){
      const tx=s*(desk/2+1)
      fashion(k,tx,depth,1.34,true,s===1?1:0)
      for (let i=0;i<11;i++) {
        const a=pi*(i/10-.5)
        k.ball([0xe5cead,0x923a52,0xc38986,ivory][i%4],tx+.782*Math.sin(a),1.237+.799*Math.cos(a),depth-.56,.325,.328,.315)
      }
      block(tx,depth-.113,1.61,1.08)
    } else if(cat==='cafe'||cat==='bakery'||cat==='bar'){
      const tx=s*(desk/2+.12+span*.5)
      if(s===-1) bakery(room,tx,depth,span,accent)
      else {
        k.box(wood,tx,1.272,depth,span,1.8,.141)
        k.box(0x233d34,tx,1.281,depth+.092,span-.117,1.659,.051)
        menu(room,tx,1.281,depth+.124,span-.135,1.625)
        for(const u of [-1,1])k.box(wood,tx+u*(span*.44),.306,depth,.07,.61,.09)
      }
      block(tx,depth,span,s===-1?1.09:.26)
    } else if(cat==='bank'){
      atm(room,x,depth)
      block(x,depth,1,1.14)
    } else if(cat==='medical'){
      consultation(room,x,depth,span,s===-1?1:2)
      block(x,depth,span,.87)
    } else if(['pharmacy','grocery','dairy','parcel','books','cosmetics','fuel'].includes(cat)){
      shelf(room,x,depth,span,s+3)
      block(x,depth,span,.67)
    } else {
      plant(k,x,depth)
      block(x,depth,.75,.75)
    }
  }
}
