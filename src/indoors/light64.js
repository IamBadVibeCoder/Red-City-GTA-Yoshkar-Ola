import {mezzanine} from './mezzanine.js'
import {display,desk} from './retail-fixtures.js'
import {autumn} from './graphics.js'
import {text,css} from './press.js'

const teal=0x1e8e91,piping=0x177378,ink=0x121d22,coal=0x272f37,birch=0xc0a67e
const cyan=0x20e5be,glow=0xffedd7,steel=0x8c999d
const rise=3.352,both=[-1,1],pi=Math.PI

function flight(r){
  const k=r.kit
  return mezzanine(r,{
    x:3.64,width:2.022,start:2.724,end:-2.723,rise,count:20,
    rail({ax,az,dx,dz,y,h,d,length,yaw,rake}){
      for(const mid of [.121,.768,1.023]){
        k.box(mid>1?steel:ink,ax+dx/2,y+h/2+mid,az+dz/2,length,mid>1?.061:.038,.064,yaw,rake)
      }
      const n=Math.ceil(d/.352)
      for(let i=0;i<=n;i++)k.box(ink,ax+dx*i/n,y+.514+h*i/n,az+dz*i/n,.041,1.021,.04)
    },
    slabTrim(a,b,c,d,up){
      const x=(a+b)*.5,z=(c+d)*.5
      k.box(0x474852,x,up+.003,z,b-a,.008,d-c)
      k.box(0x1a232b,x,up-.282,z,b-a,.035,d-c)
      for(let i=Math.ceil(c);i<d-.013;i++)k.box(0x353942,x,up+.009,i,b-a,.006,.02)
      for(let i=Math.ceil(a);i<b-.013;i++)k.box(0x353942,i,up+.008,z,.023,.005,d-c)
    },
    tread(x,z,y,width,step,up,i){
      k.box(i%2?0x464650:0x434855,x,y/2,z,width,y,step)
      k.box(ink,x,y-.02,z+step/2,width,.041,.039)
      k.lamp(i%4===0?cyan:0x808689,x,y-.057,z+step/2,width-.017,.022,.028)
    }
  })
}

function booth(r,x,z,up,busy){
  const k=r.kit
  const block=up?r.balcony.block:r.block
  block(x,z,1.981,3.027)
  k.box(birch,x,up+.734,z,1.681,.071,.876)
  for(const a of both){
    k.box(ink,x+a*.703,up+.041,z,.044,.055,.756)
    for(const s of both)k.box(ink,x+a*.703,up+.367,z+s*.362,.044,.694,.043)
  }
  for(const s of both){
    const y=z+s*1.019
    k.box(ink,x,up+.142,y,1.787,.207,.746)
    k.box(piping,x,up+.277,y,1.917,.247,.905)
    for(let i=0;i<3;i++){
      const u=x+(i-1)*.551
      k.box(teal,u,up+.43,y-.089*s,.546,.102,.626)
      k.box(teal,u,up+.71,y+.292*s,.545,.568,.19,0,0,-s*.087)
      k.ball(piping,u,up+.733,y+.182*s,.048,.048,.038)
    }
    for(const a of both)k.box(piping,x+.887*a,up+.526,y,.118,.292,.876)
    if(busy)r.waiting.push({variant:up?s===1?12:19:s===1?10:17,x,z:y-.112*s,ground:up,
      yaw:s===1?0:pi,seated:.481,speed:0,phase:s===1?.396:2.989,
      table:{snack:true,side:s,height:.772,distance:.907}})
  }
  k.box(0x252044,x+.493,up+.786,z-.064,.359,.034,.502,.145)
  k.box(0x114a55,x+.496,up+.807,z-.06,.34,.011,.455,.145)
  k.box(0x65ded8,x+.496,up+.814,z-.06,.173,.005,.046,.145)
  k.rod(steel,x-.506,up+.804,z,.129,.072,.126)
  k.lamp(glow,x-.506,up+.91,z,.125,.141,.129)
}

function mark(f,y,z,brand){
  f.label(brand?'light64':'up64',487,128,(g,W,H)=>{
    g.fillStyle=css(ink);g.fillRect(0,0,W,H)
    g.lineWidth=7;g.strokeStyle=css(cyan)
    g.beginPath();g.moveTo(98,19);g.lineTo(53,76);g.lineTo(84,74);g.lineTo(58,111);g.stroke()
    text(g,brand?'L I G H T':'ЗАЛ НАВЕРХУ',W*.588,42,314,'bold 44px Arial',0xe8f5fb)
    text(g,brand?'L O U N G E':'2 ЭТАЖ    →',W*.588,91,325,'bold 38px Arial',brand?glow:cyan)
  },0,y,z,2.786,.761,false)
}

function counter(r,up){
  const k=r.kit,z=r.zCounter
  const f=display(r,0,z)
  if(!up)desk(r,coal,ink,3.273)
  else{
    f.box(ink,0,up+.482,0,3.317,.963,.776)
    f.box(0x896a55,0,up+1.008,0,3.378,.121,.839)
    r.balcony.block(0,z,3.388,.874)
  }
  for(let i=-9;i<=9;i++){
    const u=i*.167
    f.box(i%3?coal:0x354052,u,up+.493,.392,.148,.804,.062)
  }
  f.lamp(cyan,0,up+.887,.433,3.187,.027,.025)
  const rear=display(r,0,-r.depth/2)
  for(let i=-16;i<=16;i++)rear.box(ink,i*.206,up+1.464,.093,.194,2.904,.196)
  mark(rear,up+2.199,.204,up>0)
  for(const dir of both){
    const x=1.583*dir
    rear.box(ink,x,up+1.241,.236,1.079,1.812,.18)
    for(let i=0;i<3;i++){
      const y=up+.821+i*.422
      rear.box(birch,x,y,.339,1.063,.041,.292)
      for(let j=0;j<5;j++){
        const a=x+(j-2)*.185,c=[0x868f96,0x596151,0x8e5f39,steel][(i+j)%4]
        rear.rod(c,a,y+.152,.32,.145,.263,.145)
        rear.rod(0x393638,a,y+.29,.32,.149,.032,.149)
        rear.box(ivory,a,y+.168,.39,.09,.062,.015)
      }
    }
  }
  ;(up?r.balcony.block:r.block)(0,-r.depth/2+.24,4.244,.472)
}
const ivory=0xf5ebca

function plants(r){
  const {kit:k,height:h}=r
  for(let i=0;i<16;i++){
    const x=(i-7.5)*.212
    const n=3+Math.floor((i*3.13)%5)
    k.rod(0x304533,x,h-n*.061,-2.801,.021,n*.122,.021)
    for(let j=0;j<n;j++){
      const y=h-.178-j*.096
      k.box((i+j)%3===1?0x6a8248:0x396646,x+(j%2?.054:-.054),y,-2.841+
        Math.sin(j+i)*.095,.071,.146,.039,.49*j,j%2?.621:-.643)
    }
    if(i%4===1)k.lamp(0xf6c662,x,h-n*.115,-2.843,.045,.053,.044)
  }
}
function screens(r){
  const k=r.kit,x=r.width*.5
  const f=display(r,x-.074,0,-pi/2)
  f.box(ink,0,rise+1.49,.042,r.depth-.334,2.916,.094)
  for(const u of [-4.277,.112,4.339]){
    f.box(0x0d1523,u,rise+1.716,.125,2.148,1.347,.091)
    f.label('ridges64',364,213,(g,W,H)=>{
      const sky=g.createLinearGradient(0,0,0,H)
      sky.addColorStop(0,'#1d355f');sky.addColorStop(.63,'#e17298');sky.addColorStop(1,'#0e2038')
      g.fillStyle=sky;g.fillRect(0,0,W,H)
      g.beginPath();g.arc(W*.527,H*.569,38,0,pi*2);g.fillStyle='#ffb68f';g.fill()
      for(let j=0;j<3;j++){
        g.fillStyle=['#48639b','#283369','#161d3e'][j]
        g.beginPath();g.moveTo(0,H)
        for(let i=0;i<=19;i++){
          const y=119+j*27+Math.sin(j*.813+i*1.6)*17+Math.sin(i*.569+j*1.42)*29
          g.lineTo(i*W/19,y)
        }
        g.lineTo(W,H);g.fill()
      }
    },u,rise+1.716,.174,2.017,1.212,false)
  }
  for(const u of [-.133,2.026]){
    const f=display(r,u,0)
    for(const z of [-3.273,-.182,2.914])f.lamp(0x70e2dd,0,r.height-.158,z,.929,.035,.751)
  }
  const f2=display(r,-x+.182,0,pi*.5)
  for(let i=-3;i<=3;i++){
    const z=i*1.664
    f2.box(ink,z,rise+1.505,0,1.667,2.694,.123)
    autumn(r,-x+.27,rise+1.532,z,1.583,2.467,i,pi*.5)
  }
  f2.box(0x718189,0,rise+.276,.107,r.depth-.443,.071,.37)
  f2.box(ink,0,rise+1.986,.115,r.depth-.44,.071,.041)
  k.box(0x0c1820,0,r.height-.051,-2.859,3.655,.089,.587)
}

export function light64(r){
  const {kit:k}=r,b=flight(r)
  r.waiting=[]
  r.lighting.color.set(0x99dbdb)
  for(const up of [0,rise]){
    counter(r,up)
    const top=up?r.height:rise-.302
    for(const x of [-3.633,-.326])for(const z of [-4,0,4]){
      k.box(ink,x,top-.084,z,2.435,.086,.164)
      for(const dir of both)k.lamp(dir===1?0xf9bd89:0x62c5d3,x+dir*.831,top-.131,z,.215,.041,.105)
    }
  }
  for(const z of [-3.815,0,3.809])booth(r,-3.604,z,rise,z===0)
  booth(r,-3.63,.559,0,false)
  booth(r,3.458,4.451,rise,false)
  plants(r)
  screens(r)
  const info=display(r,-r.width/2+.167,-3.253,pi/2)
  mark(info,1.879,.137,true)
  const upBar={x:0,z:r.zCounter+1.037,ground:rise,station:'screen',menu:'light64',seller:r.tenant,
    prompt:'Меню в зале',read(g){g.ui.counter(this);return ''}}
  b.upstairs=upBar
  b.labels=['Light Lounge · Вход','Light Lounge · 2 этаж']
  r.hosts=[{x:.43,z:r.zCounter-.846,ground:rise,variant:8,yaw:pi,phase:2.17,speed:0,
    seller:r.tenant,job:'outlet',apron:true,clerkName:'Бармен'}]
  r.objects=[{x:-3.897,z:-3.253,ground:0,prompt:'Где зал?',read(){return 'На второй этаж по лестнице справа от входа.'}},upBar]
}
