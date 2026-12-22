import {druzhbyFronts} from './druzhby62.js'
import {parkFronts} from './park-homes59.js'
import {volkovaFronts} from './volkova60.js'
import {chavaynaFronts} from './chavayna61.js'
import {redArmyFronts} from './red-army58.js'
import {firstMayFronts} from './pervomayskaya57.js'
import {voskresenskyFronts,transom} from './voskresensky56.js'
import {sportFronts,sportHood} from './sportivny54.js'
import {miraFronts,miraTrim} from './mira51.js'
import {bitvyFronts} from './bitvy-fronts50.js'
import {kirovaFronts,kirovaTrim} from './kirova50.js'
import {shiryaykovoFronts} from './shiryaykovo49.js'
import {lebedevaGable} from './hillside-fronts49.js'
import {municipalFronts,municipalTrim,paintedSlab} from './municipal-fronts48.js'
import {fronts47,trim47} from './address-fronts47.js'
import {wingFronts} from './wings46.js'
import {fronts46,lebedyevaCanopy,trim46} from './address-fronts46.js'
import {stadiumFronts} from './stadium-blocks45.js'
import {fronts45,hood45,coursedCheeks} from './address-fronts45.js'
import {liebknechtFronts,entryCheeks} from './liebknecht44.js'
import {molodyozhnayaFronts,molodyozhnayaTrim} from './semyonovka43.js'
import {medvedevo42Fronts} from './medvedevo42.js'
import {edgeFronts,edgeTrim} from './edge-homes43.js'
import {Wall} from './masonry.js'
import {addressFronts44,addressTrim44} from './addresses44.js'
import {suburbFronts} from './suburb-homes41.js'
import {semyonovkaFronts,semyonovkaTrim} from './semyonovka42.js'
const neighbourhoods={...druzhbyFronts,...parkFronts,...volkovaFronts,...chavaynaFronts,...redArmyFronts,...firstMayFronts,...voskresenskyFronts,...sportFronts,...miraFronts,...bitvyFronts,...shiryaykovoFronts,...kirovaFronts,...municipalFronts,...fronts47,...wingFronts,...fronts46,...stadiumFronts,...fronts45,...liebknechtFronts,...addressFronts44,...edgeFronts,...suburbFronts,...medvedevo42Fronts,...semyonovkaFronts,...molodyozhnayaFronts}
import {shade} from './mesh.js'
import {intercom,notice} from './porch.js'

// Only the fronts visible in the street survey have colour overrides.
// For obscured houses keep the building's existing material and roof.
const cream=0xe3d8bf,parapet=0xdedbd0
const fronts={
  // Полевая. Long glazed balconies and newer brick towers.
  1349:{sections:4,streetOnly:true,base:true,glass:parapet},
  13147:{tint:0xb86950,stone:0x817567,glass:0xb06751,ochre:0xd9a257,base:true,ribbon:true},
  338:{sections:4,tint:0xd9cdae,stone:0x9d9080,glass:parapet},
  1140:{sections:6,tint:0xd9c6a7,stone:0x897969,glass:parapet,rim:0x994437},
  1141:{sections:6,tint:0xe1dfd4,stone:0x8e3932,glass:0x943738,base:true,pipe:0xb28e47},
  1143:{sections:6,tint:0xefe1c5,stone:0xafa59b,glass:cream,base:true},
  1339:{tint:0xe6e1d6,stone:0xa4604c,glass:0xe4ddca,pipe:0xad9145},
  5807:{tint:0xcac1ab,stone:0x918a7f,glass:0xa0b2a7},
  18308:{tint:0xc77550,stone:0x673f30,glass:0xbb643e,ochre:0xe5b26b,crowns:3},
  23163:{tint:0xb05d41,stone:0x663827,glass:0x724434,ochre:0xe3b160,bands:true},
  23165:{tint:0xca6e46,stone:0x704638,glass:0xd19351,ochre:0xeab66d,ribbon:true},
  // Мира, Терешковой.
  1074:{sections:6,tint:0xd9cebc,stone:0x4a6959,glass:parapet},
  1183:{sections:6,tint:0xd0bfa2,stone:0x557987,glass:cream,base:true},
  12628:{tint:cream,stone:0x756b62,glass:0xb5614b},
  1079:{sections:6,tint:0xd0c3a9,stone:0x7d483d,glass:parapet,pipe:0x8a6e4a},
  1117:{sections:6,tint:0xd6c6a3,stone:0x985247,glass:parapet,pipe:0x867758},
  1145:{tint:0xdfdbca,stone:0x868474,glass:0xb26549,rim:0x734239},
  1158:{tint:0xe0d5c1,stone:0x7c9a9c,glass:0xe6d6ad,pipe:0x876f4c},
  1165:{tint:0xded6c5,stone:0x938271,glass:0xb6b8ad,pipe:0x886d4d},
  6059:{tint:0xdfd7c6,stone:0x897863,gable:true},
  6062:{tint:0xe6d8bc,stone:0x92755e,gable:true},
  7951:{tint:0xbf6848,stone:0x86614d,glass:cream},
  1300:{tint:0xe8dbc4,stone:0x8c4f44,glass:cream,pipe:0xac8d45},
  13155:{address:'улица Пушкина, 20',tint:0xd9a358,stone:0x89554c,glass:0xe0b065,ochre:0xb55a42,base:true},
  13156:{address:'улица Пушкина, 22',tint:0xe2b76f,stone:0x815b51,glass:0xc88161,stripes:0xbb6046,cross:true},
  13157:{address:'улица Пушкина, 24',tint:0xe1b068,stone:0x78554b,glass:0xd59866,stripes:0xb76148,cross:true},
  1319:{tint:0xdbcdbb,stone:0x8e8477,glass:0xb26b52},
  8288:{tint:0xd9ac68,stone:0x8a583e,glass:0xd0a76a,ochre:0xa4523b},
  12812:{tint:0xc2724c,stone:0x89796a,glass:0x79564a,ochre:0xdfa96d},
  12838:{tint:0xe0b869,stone:0x9b513b,glass:0xd9b979,ochre:0xb57259,base:true,ribbon:true},
  14129:{tint:0xba694e,stone:0x854938,glass:0xb76349,ochre:0xe1b568,base:true},
  14143:{tint:0xc76948,stone:0x843d2c,glass:0xaf6550,ochre:0xe5b68f},
  23158:{tint:0xb86a50,stone:0x743c2e,glass:0xb56949,ochre:0xe4b760,bands:true},
  1360:{sections:4,tint:0xd9cbb4,stone:0x823c2d,glass:parapet,base:true},
  // Коммунистическая and the neighbouring blocks. Use a second address
  // check for exteriors whose door sequence has not been established.
  1328:{address:'Коммунистическая улица, 2',sections:3,tint:0xe9ddc9,stone:0x846455,glass:0x973b3c,mansard:0x973b3c},
  1104:{address:'Коммунистическая улица, 4',sections:3,tint:0xe8ddca,stone:0x847366,glass:0x338f98,mansard:0x338f98},
  1138:{address:'Коммунистическая улица, 6',tint:0xcabda7,stone:0x807365,glass:0xb1b5b2},
  1111:{address:'Коммунистическая улица, 8',tint:0xdfd5c2,stone:0x918878,plainSide:1},
  1182:{address:'Коммунистическая улица, 10',sections:6,tint:0xd0c3aa,stone:0x653f33,glass:0xc8d3c7,base:true},
  1097:{address:'Коммунистическая улица, 16',sections:6,tint:0xd8cebc,stone:0x807164,glass:parapet},
  1353:{address:'Коммунистическая улица, 20',sections:3,tint:0xdfd6c6,stone:0x70685c,glass:0x754949,mansard:0x68444a},
  6042:{address:'улица Терешковой, 1',tint:0xe1d2b7,stone:0x8c644f,gable:true},
  6050:{address:'улица Терешковой, 1А',tint:0xe4cfab,stone:0x68594d,glass:0xe7dabe,ochre:0xbf5f3d},
  6061:{address:'улица Терешковой, 3',tint:0xdcc6a7,stone:0x887063,gable:true},
  13313:{address:'улица Терешковой, 19',tint:0xdc9c63,stone:0x886354,glass:0xbd7356,ochre:0xe4ac70,ribbon:true},
  8248:{address:'улица Мира, 2',tint:0xe6ddce,stone:0x95584c,glass:0xb96f58,ochre:0xb45840},
  8241:{address:'улица Мира, 8',tint:0xcac7b7,stone:0x776b5d,glass:0xbcbeb2,base:true},
  12629:{address:'улица Мира, 20',tint:0xd6ac60,stone:0x9e6750,glass:0xe4b464,ochre:0xbb714d,bands:true},
  13261:{address:'улица Чехова, 33',tint:0xdfb767,stone:0x8c5842,glass:0xd9b46b,firstApron:0xb95d48,base:true,ribbon:true},
  13262:{address:'улица Чехова, 29',tint:0xe6d393,stone:0x867c6c,glass:0xe2c887,stripes:0x89373b,wide:true,endWindow:1},
  13263:{address:'улица Чехова, 27',tint:0xead391,stone:0x8a4439,glass:0xe4c087,stripes:0x913734,wide:true},
  13264:{address:'улица Чехова, 31',tint:0xe2cd91,stone:0x815246,glass:0xb17458,stripes:0x8d3c37,wide:true,endWindow:2},
  13959:{address:'улица Чавайна, 17',tint:0xb65d40,stone:0x704739,glass:0xca825a,ochre:0xe4ae6c,bands:true},
  14097:{address:'Комсомольская улица, 9',tint:0xd9a55e,stone:0x745242,glass:0xb66045,ochre:0xb55943,bands:true},
  14103:{address:'Комсомольская улица, 11',tint:0xd9ad6d,stone:0x786355,glass:0xebdfcd,ochre:0xa16e4b,bands:true},
  14132:{address:'улица Исупова, 3',tint:0xe1b26d,stone:0x978879,glass:0xc9865b,ochre:0xbf674b,base:true},
  15546:{address:'улица Чехова, 23',tint:0xd59f5f,stone:0x945a42,glass:0xc0704f,ochre:0xbf6b46,bands:true},
  15547:{address:'улица Чехова, 15А',tint:0xe3b56c,stone:0x736356,glass:0xb96443,ochre:0xc3724c,bands:true},
  23167:{address:'улица Дмитрия Средина, 9',tint:0xe2dacc,stone:0x6d5947,glass:0x84806b,ochre:0xc17551,base:true,fullGlass:true,lower:0x79594b},
  23169:{address:'улица Логинова, 2А',tint:0xe5b573,stone:0x843d35,glass:0xc76c53,ochre:0xc17156,lower:0x494e59},
  23767:{address:'улица Дмитрия Средина, 7А',tint:0xe2e1da,stone:0x63544e,glass:0xa7a39c,fullGlass:true,lower:0x818373,portal:0x644985},
  29686:{address:'улица Пушкина, 5',tint:0xd9a96f,stone:0x673f30,glass:0xbe854d,ochre:0xa86541,bands:true},
  29795:{address:'улица Исупова, 9',tint:0xd4a15f,stone:0x76483b,glass:0xb79573,ochre:0x917463,lower:0x826453},
  29796:{address:'улица Исупова, 18',tint:0xe6bc79,stone:0x604339,glass:0xeee7d7,fullGlass:true},
  29814:{address:'улица Дмитрия Средина, 9А',tint:0xe9dfcd,stone:0x573f34,glass:0x8e8175,fullGlass:true,lower:0x695444},
  30094:{address:'улица Гагарина, 11',tint:0xb85846,stone:0x684d40,glass:0xba694e,ochre:0xdca95d,bands:true},
  30228:{address:'улица Дмитрия Средина, 3',tint:0xecd29a,stone:0x714431,glass:0xf0ebdc,lower:0xc98663,base:true},
  30345:{address:'улица Дмитрия Средина, 1',tint:0xe9d196,stone:0x785041,glass:0xf0ebdc,lower:0xcf9271,base:true},
  30422:{address:'Коммунистическая улица, 7',tint:0xcc9b65,stone:0x774230,glass:0xbc7355,ochre:0x9e543d,bands:true},
  265:{address:'Комсомольская улица, 32',tint:0xddd8c9,stone:0x965340,glass:parapet},
  1306:{address:'улица Горького, 6',tint:0xe0d8c8,stone:0x867261,glass:0x8ca087,base:true,pipe:0x866c49},
  1320:{address:'улица Горького, 3',tint:0xd9cfbd,stone:0x815341,glass:0xbbaf97,pipe:0x816954},
  1326:{address:'улица Горького, 4',sections:6,tint:0xd3c6b0,stone:0x915247,glass:parapet,base:true},
  1321:{address:'улица Гагарина, 7',tint:0xe4d5ba,stone:0x796c61,glass:0x356342,base:true},
  1343:{address:'улица Гагарина, 9',tint:0xe2d6c3,stone:0x995241,plainSide:1,pipe:0x916d50},
  1332:{address:'улица Ленина, 5',tint:0xdde8dc,stone:0x998874,hip:0xc05342},
  12632:{address:'улица Ленина, 1А',tint:0xe3dbc7,stone:0x75634d,hip:0xac5548,glass:0x6a766e,lowBay:true,base:true},
  1358:{address:'улица Ленина, 7А',tint:0xd5cdbd,stone:0x716961,glass:0xc1bdad},
  5806:{address:'улица Ленина, 18',tint:0xe3dbc7,stone:0x8e5840},
  1312:{address:'улица Медведево, 50',tint:0xe9e3d6,stone:0x933e30,glass:0xb6573c},
  1352:{address:'улица Медведево, 52',tint:0xe2d8be,stone:0x9b4838,glass:0xf0ebd8,base:true},
  12837:{address:'улица Чехова, 25Б',tint:0xf0d18a,stone:0x8b684e,glass:0xdebe82,stripes:0x9d3e2e},
  12814:{address:'улица Кирова, 13',tint:0xe6d7b4,stone:0x9c9486,glass:0x7d6856,base:true,fullGlass:true},
  14084:{address:'улица Кирова, 20',tint:0xe0b57a,stone:0x6d5544,glass:0x7f6d5f,base:true,fullGlass:true,rim:0xbb634c},
  8290:{address:'Советская улица, 45',tint:0xc87156,stone:0x76513b,glass:0xb86347,ochre:0xda9950},
  12806:{address:'улица Некрасова, 3',tint:0xdaae70,stone:0x82736b,glass:0xbf7860,ochre:0xb86b4a,bands:true}
}

export function medvedevoStyle(b,p){
  const m=fronts[b.id]||neighbourhoods[b.id]
  if(parkFronts[b.id]&&b.suburbHome!=='parkHomes59')return p
  if(volkovaFronts[b.id]&&b.id!==10489&&b.suburbHome!=='volkova60')return p
  if(chavaynaFronts[b.id]&&b.suburbHome!=='chavayna61')return p
  if(redArmyFronts[b.id]&&b.suburbHome!=='redArmy58')return p
  if(firstMayFronts[b.id]&&b.suburbHome!=='pervomayskaya57')return p
  if(voskresenskyFronts[b.id]&&b.suburbHome!=='voskresensky56')return p
  if(stadiumFronts[b.id]&&b.suburbHome!=='stadium45')return p
  if(wingFronts[b.id]&&b.suburbHome!=='wing46')return p
  if(bitvyFronts[b.id]&&b.suburbHome!=='bitvy50')return p
  if(miraFronts[b.id]&&b.suburbHome!=='mira51')return p
  if(kirovaFronts[b.id]&&b.suburbHome!=='kirova50'&&b.suburbHome!=='towers50')return p
  if(shiryaykovoFronts[b.id]&&b.suburbHome!=='shiryaykovo49')return p
  if(municipalFronts[b.id]&&b.suburbHome!=='municipality48')return p
  if(fronts47[b.id]&&b.suburbHome!=='address47')return p
  if(fronts46[b.id]&&b.suburbHome!=='address46')return p
  if(fronts45[b.id]&&b.suburbHome!=='address45')return p
  if(addressFronts44[b.id]&&b.suburbHome!=='address44')return p
  if(m?.tower&&b.type!=='apartments')return p
  if(!m||!(b.medvedevoHome||b.polevaya||b.suburbHome==='wing46'||m.address&&m.address===b.addr))return p
  p.med=b.upper47?{...m,base:true,lower:undefined}:m
  if(b.polevaya)return p
  const brick=m.ochre||b.id===7951
  p.tile=b.surveyedTimber?4:b.structure==='panel'||m.panel?2:brick?0:1
  if(m.poleBrick)p.masonry=true
  p.panel=p.tile===2
  p.far=p.timber?70:p.panel?50:40
  p.tint=m.tint
  p.stone=m.stone
  p.strong=m.ochre||m.glass||m.tint
  p.trim=m.ochre||m.rim||m.tint
  if(m.flatCap)p.cap=m.flatCap
  p.peak=m.gable?2.54:0
  p.hip=false
  if(m.glass)p.older=false
  if(m.gable)p.cap=m.roof||0x8b4639
  if(m.hip){p.hip=true;p.peak=1.89;p.cap=m.hip}
  if(m.mansard)p.cap=m.mansard
  return p
}

export function medvedevoGlazed(m,i,j){
  if(m.plainSide===i)return false
  if(m.tower)return j===0||j%7===3||j%7===5||j%7===6
  if(m.loggias)return m.loggias[i]?.includes(j)||false
  if(m.lowBay)return i===0&&j>=3&&j<=7
  if(m.crowns&&i===2)return j%8!==3
  if(m.sections)return (!m.streetOnly||i===0)&&(j%5===1||j%5===2)
  return m.ribbon
}

function attic(s,m,L,top,floor,step){
  const y=top-floor*.5
  s.rect(m.mansard,L/2,y,.032,L,floor)
  s.box(shade(m.mansard,.78),L/2,top-floor,.144,L,.116,.327)
  if(L<45)return
  for(let j=0;j<m.sections;j++){
    const u=(j*5+2)*step
    const peak=[u,top+1.37,.942]
    const a=[u-step,top-.073,.942],b=[u+step,top-.073,.942]
    s.batch.quad(0xece7da,s.point(...a),s.point(...b),s.point(...peak),s.point(...peak))
    for(const side of [a,b]){
      s.bar(0xe7e2d6,side,peak,.097,4)
      const rear=[side[0],side[1],-.45]
      const ridge=[peak[0],peak[1],-.45]
      const q=side===a?[side,peak,ridge,rear]:[peak,side,rear,ridge]
      s.batch.quad(m.mansard,...q.map(p=>s.point(...p)))
    }
  }
}

// The glazing and cladding were replaced a flat at a time. Vary them
// within the stacks while keeping the original projecting slab lines.
export function medvedevoLoggia(s,m,u,fy,d,width,height,variant,side,j){
  const glass=fy<1&&m.firstApron||m.glass
  const col=variant===5?shade(glass,.84):variant===4?shade(glass,1.08):glass
  const frame=variant===3?0x8b6842:variant===6?0xa9aea5:0xe3dfd1
  // The slab and the two reveals already close each projecting balcony.
  // Keep the frame geometry on the street floors and share a single skin
  // for the higher parapets, where screw lines are sub-pixel.
  const street=fy<6.9
  s.rect(col,u,fy+.575,d+.039,width,1.127)
  if(m.flare){
    const left=medvedevoGlazed(m,side,j-1),right=medvedevoGlazed(m,side,j+1)
    if(!left)paintedSlab(s,m,u,fy,d,width,-1,right)
    if(!right)paintedSlab(s,m,u,fy,d,width,1,left)
  }
  if(m.diamond&&fy>1.3){
    // Align the pattern with this actual bay. Neighboring stairwells
    // remove projected bays even if the original frontage was regular.
    const z=d+.077,y=fy+.568
    s.batch.quad(m.ochre,s.point(u-.585,y,z),s.point(u,y-.397,z),
      s.point(u+.585,y,z),s.point(u,y+.397,z))
  }
  if(m.fullGlass){
    const pane=m.film?shade(m.film,variant%4===0?.81:1):variant%3?0x505054:0x706156
    s.rect(pane,u,fy+.594,d+.054,width-.082,.988)
    if(street)for(let i=-1;i<=1;i++)s.rect(frame,u+width*.229*i,fy+.584,d+.078,.057,1.084)
  }
  for(const side of [-1,1]){
    if(street&&!m.fullGlass)s.rect(shade(col,.76),u+side*width*.237,fy+.575,d+.045,.023,1.095)
    if(street||m.fullGlass)s.rect(frame,u+side*width*.458,fy+height/2,d+.099,.065,height*.945)
  }
  s.rect(frame,u,fy+1.123,d+.104,width,.074)
  if(street){
    s.rect(frame,u,fy+height-.138,d+.104,width,.086)
    if(variant%4===0)s.rect(frame,u,fy+height-.468,d+.098,width,.042)
  }
}

export function medvedevoTrim(s,b,m,L,base,floor,port,i,step){
  if(b.suburbHome==='mira51')miraTrim(s,b,i,L,floor,port)
  if(b.suburbHome==='kirova50'||b.suburbHome==='towers50')kirovaTrim(s,b,m,L,floor,port,i)
  if(b.suburbHome==='kirova50'||b.suburbHome==='towers50'||b.suburbHome==='bitvy50'||b.suburbHome==='municipality48'||b.suburbHome==='shiryaykovo49')municipalTrim(s,b,m,L,floor,port,step)
  if(b.suburbHome==='address47')trim47(s,b,m,i,L,floor)
  if(b.suburbHome==='address46')trim46(s,b,m,i,L,floor)
  if(b.suburbHome==='address44')addressTrim44(s,b,m,L,floor,port,i,step)
  if(m.tower||m.nolka)edgeTrim(s,b,m,L,floor,port,i,step)
  if(b.suburbHome==="sem43")molodyozhnayaTrim(s,b,m,L,floor,i,step,port)
  if(b.suburbHome==="semyonovka")semyonovkaTrim(s,b,m,L,floor,i,step)
  const top=b.h
  if(m.stripes&&L<19){
    if(m.cross){
      s.rect(m.stripes,L*.5,base+floor*.48,.049,L,floor*.96)
      s.rect(m.stripes,L*.5,(top+base)/2,.068,L*.241,top-base)
      s.rect(m.stripes,L*.5,top-floor*3,.069,L,.886)
      s.rect(0x91837b,L*.5,(top+base+1)/2,.091,L*.09,top-base-1)
    }else if(m.wide){
      for(const [x,width]of [[.196,.204],[.535,.355],[.84,.113]])
        s.rect(m.stripes,L*x,(top+base)/2,.068,L*width,top-base)
      if(i===m.endWindow)for(let k=0;k<b.levels;k++){
        const u=L*.469,y=top-(k+.472)*floor
        s.rect(0xe4dbba,u,y,.092,1.36,1.479)
        s.rect(0x454947,u,y,.122,1.192,1.32)
        s.rect(0xb7b09c,u,y,.139,.058,1.321)
      }
    }else for(const axis of [.238,.393,.604])
      s.rect(m.stripes,L*axis,(top+base)/2,.068,L*.087,top-base)
  }
  if(m.mansard)attic(s,m,L,top,floor,step)
  if(m.portal)for(const u of port){
    for(const side of [-1,1])s.box(m.portal,u+side*1.578,1.622,.117,.354,3.244,.236)
    s.box(m.portal,u,3.158,.387,3.517,.358,.866)
  }
  if(m.rim)s.box(m.rim,L*.5,top-.153,.048,L,.272,.158)
  if(m.fullGlass&&m.rim)for(let k=1;k<b.levels;k++)
    s.rect(m.rim,L*.5,top-floor*k-.146,.022,L,.628)
  if(m.pipe&&port.length){
    const y=3.085
    s.box(m.pipe,L/2,y,.156,L,.062,.063)
    for(const u of port){
      s.box(m.pipe,u-1.355,y+.497,.168,.053,1.04,.053)
      s.box(m.pipe,u-1.255,y+1.019,.168,.244,.056,.053)
    }
  }
  if(m.sections&&L>45){
    for(let j=1;j<m.sections*5;j++){
      const u=j*step
      if(port.every(a=>Math.abs(a-u)>1.43))
        s.rect(0x958876,u,top*.5,.014,.032,top-.16)
    }
    for(let j=0;j<m.sections;j++){
      const u=(j*5+.68)*step
      if(port.some(a=>Math.abs(a-u)<1.76))continue
      s.rect(0x493f36,u,base*.487,.067,.739,.297)
      for(let k=-2;k<=2;k++)s.rect(0x847966,u+k*.125,base*.487,.077,.022,.286)
    }
    if(b.polevaya)for(let j=1;j<m.sections;j++){
      const u=j*5*step
      if(port.some(a=>Math.abs(a-u)<1.79))continue
      s.box(0x886452,u,top*.503,.119,.101,top-.237,.095)
      for(let k=0;k<b.levels;k++)s.box(0x67564a,u,base+k*floor,.114,.156,.044,.177)
      s.box(0x735446,u,.19,.228,.106,.108,.274)
    }
  }
  if(!m.ochre)return
  const short=L<19
  for(const x of [.308,L-.308])s.rect(m.ochre,x,top*.5,.093,.422,top)
  if(m.bands){
    for(let j=0;j<4;j++)s.rect(m.ochre,L*.5,base+floor*(.86+j*.254),.093,L,.141)
    if(short)for(const u of [L*.41,L*.59])
      s.rect(m.ochre,u,top*.59,.101,.224,top*.64)
  }
  if(m.crowns&&i===2&&!short){
    for(let j=0;j<m.crowns;j++){
      const u=(j*8+3.5)*step,edge=0x853e2d
      for(const side of [-1,1]){
        s.box(edge,u+side*step*.485,top*.5,.53,.304,top+.51,1.18)
        s.rect(m.ochre,u+side*step*.485,top*.5,1.129,.15,top+.47)
        s.arch(edge,u+side*2.562,top-.15,.231,2.772,1.695,1.32,10)
        s.arch(m.ochre,u+side*2.557,top-.157,.252,2.446,1.52,1.11,10)
      }
      s.arch(edge,u,top-.163,.298,4.935,3.073,2.311,14)
      s.arch(m.ochre,u,top-.161,.331,4.552,2.852,2.107,14)
      s.arch(0x9b5636,u,top-.158,.36,2.373,1.451,1.141,10)
      s.arch(m.ochre,u,top-.156,.381,2.096,1.275,1.027,10)
    }
  }
}

export function medvedevoPorch(g,p,b){
  const {x,z,nx,nz}=p,number=p.stairNo
  const w=new Wall(g.use('details'),x,z,Math.atan2(-nx,nz))
  const {half,height:h,start,depth,count}=p.atGrade?{height:0,count:0}:g.world.steps(x+.95*nx,z+.95*nz)
  const compact=p.suburb==='address46'&&b.id===954&&(p.i===40||p.i===25)
  const gardenPortico=p.suburb==='medical67'&&b.id===19241
  const street=p.suburb==='kirova50'||p.suburb==='towers50'?kirovaFronts[b.id]:p.suburb==='bitvy50'?bitvyFronts[b.id]:p.suburb==='shiryaykovo49'?shiryaykovoFronts[b.id]:p.suburb==='municipality48'?municipalFronts[b.id]:p.suburb==='address47'?fronts47[b.id]:p.suburb==='wing46'?wingFronts[b.id]:p.suburb==='address46'?fronts46[b.id]:p.suburb==='stadium45'?stadiumFronts[b.id]:p.suburb==='address45'&&fronts45[b.id]
  const modern=(p.suburb==='medical65'||b.year>=2002||neighbourhoods[b.id]?.tower)&&!street?.hoodStyle
  const paint=b.chavayna76?0x727692:b.id===520?0x34363a:p.petrovaHall?0x683733:neighbourhoods[b.id]?.door??(fronts[b.id]?.portal?0x514c4c:modern?0x55382b:b.structure==='panel'?0x493736:[0x474e4c,0x67443d,0x643a30][(b.id+number)%3])
  const rise=count?h/count:0
  if(street?.hoodStyle==='slab'||street?.hoodStyle==='steel'){
    w.box(0x58493c,0,h+2.251,.11,1.869,.265,.179)
  }
  for(let i=0;i<count;i++){
    const y=h-i*rise,len=start+(depth-start)*(i+1)/count
    w.box(0x746e64,0,y-rise/2,len/2,2*half,rise,len)
    w.box(0xa6a196,0,y-.017,len/2,2*half+.041,.036,len+.037)
  }
  if(count>=4&&b.id===467&&p.suburb==='liebknecht44')entryCheeks(w,half,h,start,depth,rise)
  else if(street&&(count===5&&(b.id===310||b.id===311)||count===6&&b.id===954))coursedCheeks(w,g.use('district'),half,h,start,depth)
  else if(count>=4)for(const side of [-1,1]){
    const u=side*half,c=b.chavayna76?0xac2e31:0x5b3931
    for(const d of [.17,start,depth-.08])
      w.box(c,u,(d>start?rise:h)+.421,d,.052,.864,.052)
    w.bar(c,[u,h+.84,.17],[u,h+.84,start],.036,5)
    w.bar(c,[u,h+.84,start],[u,rise+.84,depth-.08],.036,5)
  }
  w.box(0x342e26,0,h+1.157,.081,1.733,2.314,.158)
  for(const [u,width] of [[-.524,.491],[.269,1.026]]){
    w.rect(paint,u,h+1.076,.164,width,2.078)
    if(modern)w.rect(0x39464a,u,h+1.496,.181,width-.137,.917)
    w.box(0x958675,u-width/2+.102,h+1.002,.199,.037,.27,.078)
  }
  intercom(w,-.398,h+1.228,.191,false)
  if(!gardenPortico&&!compact&&!(street&&b.id===19666&&number===3))notice(w,1.246,h+1.474,.102)
  for(const u of [-.901,.901])w.box(0x8c8173,u,h+1.154,.135,.108,2.342,.245)
  if(b.chavayna76){
    w.box(0xd0b7ad,0,h+2.473,.729,3.088,.173,1.502)
    w.box(0x655f60,0,h+2.592,.736,3.158,.085,1.586)
  }else if(p.suburb==='voskresensky56'&&b.id===23108)transom(w,h)
  else if(p.suburb==='sport54'&&(b.id===23138||b.id===23676))sportHood(w,p,b,h)
  else if(p.suburb==='bitvy50'&&b.id===29906)w.box(0xb7ae9d,0,h+2.617,.928,4.26,.172,1.901)
  else if(p.suburb==='medical69')w.box(0xb7b19e,0,h+2.457,.113,2.023,.248,.246)
  else if(b.id===5901&&b.arcade71){
    const c=0x465f5a
    w.box(0x5e5955,0,h+2.538,.811,3.719,.103,1.677)
    w.box(c,0,h+2.715,.812,3.863,.325,1.722)
    for(let i=0;i<4;i++)w.rect(0x354345,0,h+2.58+.081*i,1.681,3.861,.021)
    for(const k of [-1,1]){
      w.box(0x634843,1.292*k,h+1.062,.081,.657,2.139,.125)
      w.rect(0x453531,1.292*k,h+1.072,.152,.04,2.121)
      w.bar(0x564f49,[1.542*k,h+1.842,.157],[1.542*k,h+2.509,1.243],.039,4)
    }
  }
  else if(gardenPortico)medicalGable67(w,h)
  else if(p.suburb==='hillside49'&&b.id===7870)lebedevaGable(w,h)
  else if(compact){
    w.box(0x91857a,0,h+2.51,.59,2.127,.124,1.175)
    w.box(street.hood,0,h+2.594,.59,2.185,.063,1.229)
  }else if(street?.hoodStyle==='columns')lebedyevaCanopy(w,half,h,depth)
  else if(street?.hoodStyle)hood45(w,street,h)
  else if(p.suburb==='druzhby62'&&b.id===1046||p.suburb==='pivteka63'&&b.id===6151){
    // Mint brick reveals and flat portal at Druzhby 83. The first
    // step remains outside the side walls of the landing.
    w.box(0xd0ccb3,0,h+2.656,.58,2.426,.326,1.176)
    w.box(0xa6d1bc,0,h+2.647,1.183,2.454,.334,.082)
    for(const sign of [-1,1]){
      w.box(0xdedbc8,sign*1.127,h+1.246,.536,.202,2.492,1.083)
      w.box(0x9acbb9,sign*1.128,h+1.252,1.119,.213,2.504,.078)
    }
  }else if(p.petrovaHall){
    const {width:l,len:d}=p.petrovaHall
    const base=b.id===519?0x90423d:0x772d2a,upper=b.id===519?0xd0897c:0xe9e5e3
    w.box(0xc8beac,0,2.754,d/2,l*2+.14,.14,d+.12)
    w.box(0x535e5a,0,2.852,d/2,l*2+.189,.065,d+.158)
    for(const k of [-1,1]){
      const u=(l-.079)*k
      w.box(base,u,.672,d/2,.158,1.344,d)
      w.box(upper,u,2.011,d/2,.158,1.34,d)
      if(b.id===519)w.box(0x398a78,u,1.344,d,.253,2.688,.092)
      const half=(l-.858)/2,mid=k*(.858+half)
      w.rect(base,mid,.672,.067,2*half,1.344)
      w.rect(upper,mid,2.011,.067,2*half,1.34)
      if(b.id===557){
        w.box(0x4f2524,mid,1.138,.108,1.099,2.276,.106)
        w.rect(0x71322c,mid,1.108,.178,1.016,2.212)
        w.box(0x88847b,mid-.327,1.035,.211,.024,.267,.044)
      }
    }
  }else{
    w.box(0x8f8475,0,h+2.503,.708,2.413,.156,1.448)
    w.box(neighbourhoods[b.id]?.hood||shade(paint,.82),0,h+2.605,.712,2.488,.077,1.514)
  }
  w.rect(0xf6d9a8,0,h+2.334,.184,.314,.088)
  const sign=(text,u,v,width,height,bg)=>{
    const [a,y,c]=w.point(u,h+v,b.suburbHome==='liebknecht44'&&u>1?.292:.216)
    g.sign(text,a,y,c,nx,nz,width,height,bg,'#fffbea')
  }
  if(b.id===1197&&p.suburb==='stadium45')sign('ОБЩЕЖИТИЕ № '+number,0,2.203,1.53,.201,'#283648')
  else sign('ПОДЪЕЗД '+number,.032,2.203,1.034,.201,'#283648')
  if(gardenPortico)sign('11А',2.067,2.674-h,.79,.407,'#254579')
  if(!gardenPortico&&!compact&&(number===1||number===b.porches.length))
    sign(b.addr.split(', ').at(-1),b.sverdlova51&&b.id===30188?-1.257:1.264,2.178,.578,.389,'#274c78')
}

// Deep brown sheet-metal gable over two buff brick piers at Meditsinskaya 11A.
function medicalGable67(w,h){
  const y=h+2.481,beige=0xd6ac6f,brick=0x822f37,base=1.332
  w.box(beige,0,y,.787,3.124,.198,1.614)
  w.batch.quad(beige,w.point(-1.553,y,1.597),w.point(1.553,y,1.597),w.point(0,y+.808,1.597),w.point(0,y+.808,1.597))
  for(const s of [-1,1]){
    const x=base*s,a=1.715*s
    w.box(brick,x,.394,1.33,.429,.793,.442)
    w.box(beige,x,(y+.791)/2,1.33,.414,y-.79,.439)
    for(let i=1;i<17;i++)w.rect(0x9b7756,x,.773+i*.11,1.561,.419,.01)
    w.batch.quad(0x52382e,w.point(0,y+.914,0),w.point(0,y+.914,1.773),
      w.point(a,y+.003,1.773),w.point(a,y+.003,0))
    w.bar(0x664334,[a,y,1.774],[0,y+.899,1.774],.075,4)
  }
  w.box(0x793d25,0,y+.249,1.617,.614,.239,.038)
  w.rect(0xc9d2d3,0,y+.254,1.642,.564,.174)
  w.box(0x355882,2.067,2.674,.119,.833,.441,.093)
}
