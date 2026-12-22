import {display} from './retail-fixtures.js'
import {plaque} from './hardware-desk.js'
import {plant} from './food-display.js'
import {css,text} from './press.js'

const paper=0xf5f2ea,ink=0x30405a,coal=0x384043,steel=0xa7b2b9
const half=Math.PI/2

// Public rooms only. Ward doors and clinical work areas remain scenery.
// Only the first outpatient branch has a view of the entrance hall itself.
const programmes=[
  [29916,'улица Волкова, 104','city56','part',8.63,13.2,0xf2e5df,0xe7bbb5,0xa34344,0x875957,0xddd8d1,0x9ea78c,'Детская городская больница','имени Л. И. Соколовой'],
  [2055,'Медицинская улица, 10','drkb56','part',11.92,15.08,0xf1ede3,0xe2e1cd,0x457876,0x5f9899,0xcac9b6,0xc6a881,'Детская республиканская','клиническая больница'],
  [740,'улица Чехова, 21','children1','hall',10.64,12.41,0xf2ece4,0xece5bf,0x923467,0x779682,0xab8760,0xccbea8,'Поликлиника № 1','Чехова, 21'],
  [391,'улица Свердлова, 40А','children2','analogue',8.23,11.06,0xf5efdc,0xc7d6dd,0x216591,0x577d90,0xe9e3ce,0xc1bdb5,'Поликлиника № 2','Свердлова, 40А'],
  [29719,'улица Эшкинина, 4Б','children3','analogue',9.56,12.79,0xdededa,0xb7d3c7,0x215f72,0x477885,0xc1d4d7,0xc3b9ab,'Поликлиника № 3','Эшкинина, 4Б'],
  [29833,'улица Прохорова, 34','children4','analogue',9.19,11.92,0xefe9e0,0xe2d6c6,0x9e542d,0x94735e,0xe9d7c5,0xb3a38f,'Поликлиника № 4','Прохорова, 34'],
  [20333,'улица Кирова, 11','children5','analogue',8.42,11.87,0xf0f0eb,0xdfe3bf,0x637b3e,0x91a963,0xcccdc0,0xc8c0b3,'Поликлиника № 5','Кирова, 11']
]
export function childCarePlan(id,addr){
  const found=programmes.find(a=>a[0]===id&&a[1]===addr)
  if(!found)return
  const [,,code,evidence,w,d,color,dado,accent,bench,front,tiles,building,subtitle]=found
  return {code,evidence,w,d,h:3.34,color,dado,accent,bench,front,tiles,building,subtitle,
    ceiling:0xeeeae4,rib:0xbeb9b0,grid:.584,paediatric:true}
}

function information(f,p,u){
  const W=2.446
  f.box(p.accent,u,1.591,.047,W,1.229,.066)
  plaque(f,u,2.032,.094,W-.086,.232,'ИНФОРМАЦИЯ',p.accent)
  for(let i=0;i<6;i++)for(let row=0;row<2;row++){
    const x=u+(i-2.5)*.381,y=1.27+row*.391
    f.box(0xdcd6cb,x,y,.095,.35,.37,.025)
    f.box(paper,x,y,.117,.31,.351,.022)
    f.box(i%3?p.accent:ink,x,y+.107,.138,.241,.021,.012)
    for(let n=0;n<6;n++)f.box(n%2?steel:0xb0adaa,x,y+.034-n*.029,.139,.239-n*.013,.009,.009)
  }
}
function wallDoor(f,p,u,name){
  f.box(0xb9b8a5,u,1.131,.061,1.152,2.257,.082)
  f.box(0x756653,u,1.112,.113,1.025,2.194,.047)
  f.box(0xece9df,u,1.097,.139,.99,2.151,.034)
  f.box(steel,u+.379,1.021,.17,.052,.203,.053)
  f.box(0x6a6b60,u+.342,1.038,.197,.173,.033,.062)
  f.box(steel,u+.261,2.035,.176,.282,.028,.021)
  f.box(steel,u+.174,2.087,.181,.041,.105,.023)
  plaque(f,u,1.624,.168,.706,.227,name,p.accent)
  if(p.code==='children1'){
    f.box(p.accent,u,1.154,.17,.399,.512,.018)
    f.box(paper,u,1.154,.184,.324,.433,.017)
    for(let j=0;j<7;j++)f.box(j===0?p.accent:0x9c9b9b,u,1.304-j*.044,.199,.265,.012,.014)
  }
}
function checkroom(f,w){
  const frame=0x896343
  f.box(0x403b35,0,1.158,.048,w,2.288,.085)
  for(let i=0;i<12;i++){
    const x=(i-5.5)*w/12,y=2.143-.143*Math.cos(i*.812)
    f.box(i%2?0x453731:0x564744,x,y*.5,.123,w/11,y,.107,i%2?.1:-.1)
  }
  for(const s of [-1,1])f.box(frame,s*w*.5,1.206,.134,.119,2.419,.194)
  f.box(frame,0,2.358,.144,w+.299,.138,.204)
  f.box(frame,0,.46,.317,w,.916,.141)
  f.box(0xb8936c,0,.947,.29,w+.065,.068,.547)
  f.block(0,.271,w+.116,.563)
  plaque(f,0,2.358,.268,1.306,.204,'ГАРДЕРОБ',0x5a4a3e)
}
function angularPaint(f,u,p){
  f.label('paediatric-geometry',308,224,(c,W,H)=>{
    c.fillStyle=css(p.dado);c.fillRect(0,0,W,H)
    c.fillStyle='#b9dbbb';c.fillRect(0,0,W,144)
    for(const [color,x,y,a,b] of [['#efbd46',0,H,104,161],['#259f98',W,H,180,64],['#54b89f',W,0,243,156]]){
      c.fillStyle=color;c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.lineTo(x===0?241:W,H);c.fill()
    }
  },u,1.359,.036,3.664,2.692)
}
function lamps(f,x,z,h){
  f.box(0x8c9696,x,h-.14,z,.564,.153,1.384)
  f.lamp(0xfaf2d7,x,h-.231,z,.524,.033,1.34)
  for(let j=0;j<4;j++)f.box(0xd0d5cf,x,h-.258,z+.34*(j-1.5),.509,.02,.032)
}
function column(r,x,z){
  const {height:h,kit:k}=r
  k.box(0xefeee1,x,h/2,z,.494,h,.478)
  k.box(0xe5ddb5,x,.725,z,.521,1.448,.503)
  k.box(0x85563b,x,.081,z,.542,.163,.526)
  k.box(0xf9f6ec,x,1.441,z,.533,.057,.509)
  r.block(x,z,.533,.507)
}
export function schoolScreen(f,p){
  const color=p.code==='children1'?0x33578c:p.accent
  f.box(coal,0,.057,.337,.84,.105,.596)
  f.box(color,0,.6,.293,.693,1.135,.391)
  f.box(0xe7e6d9,0,1.391,.272,.739,.737,.454)
  f.box(ink,0,1.415,.511,.652,.481,.045)
  f.label('health-kiosk',248,174,(c,W,H)=>{
    c.fillStyle='#e7e9e9';c.fillRect(0,0,W,H)
    c.fillStyle=css(color);c.fillRect(0,0,W,52)
    text(c,'Школа здоровья',W*.5,25,W-17,'bold 24px sans-serif',paper)
    c.strokeStyle='#cb433e';c.lineWidth=5;c.beginPath();c.moveTo(20,104)
    for(const [x,y] of [[68,104],[87,87],[104,121],[132,66],[148,105],[224,105]])c.lineTo(x,y)
    c.stroke()
    text(c,'ТРЕНАЖЁР',W*.5,H-19,W-42,'bold 17px sans-serif',ink)
  },0,1.417,.538,.618,.443)
  f.box(paper,0,1.041,.499,.742,.087,.249)
  f.box(coal,0,.858,.498,.283,.039,.037)
  f.box(paper,0,.817,.527,.183,.092,.03)
  f.block(0,.347,.849,.639)
}
export function hospitalHall(r){
  const {profile:p,width:w,depth:d,height:h,kit:k}=r
  const city=p.code==='city56',republic=p.code==='drkb56',first=p.code==='children1'
  const front=display(r,0,r.zCounter),back=display(r,0,-d/2)
  plaque(front,0,.531,.414,2.664,.486,p.building,p.accent,p.subtitle)
  const span=first?1.294:.99
  for(const s of [-1,1]){
    const f=display(r,s*w/2,0,-s*half)
    const at=z=>display(r,s*w/2,z,-s*half)
    const top=city?1.63:1.381
    f.box(p.dado,0,top*.5,.009,d-.03,top,.018)
    f.box(city?0x916a64:0x987c63,0,.057,.023,d-.051,.112,.02)
    f.box(republic?0x966d42:paper,0,top,.025,d-.041,.055,.028)
    if(first)angularPaint(at(-d/2+1.861),0,p)
    wallDoor(at(-d/2+1.462),p,0,s===1?'ПРИЁМ':'СПРАВОЧНАЯ')
    if(s===-1){
      information(at(.023),p,0)
      if(first||city||p.code==='children3')checkroom(at(d/2-2.174),2.647)
      else wallDoor(at(d/2-1.682),p,0,'ГАРДЕРОБ')
    }else{
      const far=at(d/2-1.716)
      if(first)angularPaint(far,0,p)
      wallDoor(far,p,0,'КОМНАТА ОТДЫХА')
      if(republic||city){
        const x=w/2-.514,z=-d/2+3.376
        plant(k,x,.032,z,1.352,false)
        r.block(x,z,.621,.601)
      }
    }
    const u=s*(w/2-.489)
    if(republic)for(let j=0;j<9;j++)k.box(0xad895f,u-s*j*.168,.008,0,.022,.012,d-.177)
    else if(!first)k.box(p.accent,u-s*span,.008,0,.066,.015,d-.199)
  }
  if(republic){
    for(const s of [-1,1])back.box(0x8bb59f,s*3.272,h/2,.016,1.121,h-.09,.021)
  }
  if(first){
    column(r,-2.36,-1.396)
    column(r,2.36,-1.396)
  }
  for(const z of [-2.46,.08,2.613])lamps(k,0,z,h)
  if(city||republic){
    // Visible corridor signs sit above the doors, away from the head and camera.
    const a=display(r,-w/2,-d/2+1.462,half)
    plaque(a,0,2.483,.132,1.761,.246,city?'СОМАТИЧЕСКИЙ СТАЦИОНАР':'СПРАВОЧНАЯ СЛУЖБА',p.accent)
  }
}
