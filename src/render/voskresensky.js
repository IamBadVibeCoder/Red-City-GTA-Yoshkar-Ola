import {azimut} from '../geo/inns.js'
import {venueWall,flank,doors,caption,pavement,glint,steps} from './venue-parts.js'
import {entryFrame,outerWalls,panes,roller,shopDoor,steel,warm,white} from './arrival-parts.js'
import {elkAndTourist} from './elk.js'

const ivory=0xf6e3c1,cream=0xe3c996,moss=0x247044,red=0xa44932,dark=0x672c24,
  brass=0xe0b44d,iron=0x2f343b,navy=0x243546

function brickwork(w,u,y,d,width,h,tint=0xfcc9ac){
  const x=u-width*.5,z=y-h*.5
  const p=(a,b)=>w.point(x+a,z+b,d)
  const l=width*.391,t=h*.833
  w.g.use('brick').quad(tint,p(0,0),p(width,0),p(width,h),p(0,h),[0,0,l,0,l,t,0,t],.653)
}
function windowBay(w,x,y,d,width,h,key=true){
  w.rect(0x75392f,x,y,d,width+.481,h+.526)
  w.rect(white,x,y,d+.027,width+.369,h+.418)
  w.rect(iron,x,y,d+.074,width+.098,h+.11)
  if(w.detail)glint(w,x,y,d+.099,width-.094,h-.091,0x82929e)
  else w.rect(0x3e4f5c,x,y,d+.117,width-.106,h-.107)
  w.rect(0x221f21,x,y,d+.141,.056,h-.041)
  const n=width>1.3?3:2
  for(let i=1;i<=n;i++)w.rect(0x242729,x,y-h*.5+i*h/(n+1),d+.147,width,.06)
  if(!w.detail)return
  w.box(white,x,y-h*.5-.183,d+.133,width+.496,.116,.242)
  w.box(white,x,y+h*.5+.186,d+.114,width+.532,.107,.166)
  if(key)w.box(white,x,y+h*.5+.207,d+.168,.209,.328,.171)
}
function gable(w,x){
  const top=14.739
  w.box(red,x,12.611,.157,7.838,4.217,.481)
  brickwork(w,x,9.295,.423,7.81,10.787)
  w.rect(cream,x,9.341,.443,2.788,10.941)
  w.arch(ivory,x,10.529,.468,2.76,4.867,.713,12)
  w.ring(moss,x,14.689,.477,1.396,1.287,13,0,Math.PI,.579)
  w.ring(dark,x,13.376,.482,1.071,.938,11,0,Math.PI)
  for(const k of [-1,1]){
    w.rect(dark,x+k*1.013,12.6,.491,.111,1.657)
    w.box(cream,x+k*3.764,9.209,.482,.328,11.02,.224)
    w.box(ivory,x+k*3.764,14.74,.493,.438,.194,.356)
    w.box(0xad8561,x+k*3.764,14.857,.479,.47,.057,.375)
    w.bar(moss,[x+k*1.34,14.756,.433],[x+k*3.836,14.49,.47],.071,4)
    if(w.detail)for(let j=0;j<20;j++)w.rect(0xa08264,x+k*3.763,4.055+.521*j,.613,.322,.036)
  }
  for(const y of [5.768,8.936,12.348]){
    windowBay(w,x,y,.505,1.48,1.836,false)
    for(const k of [-1,1])windowBay(w,x+k*2.502,y-.164,.475,.946,1.775)
  }
  w.box(0xceb08b,x,10.468,.511,7.803,.127,.211)
  w.box(cream,x,10.585,.544,7.839,.104,.213)
  w.box(moss,x,top-.12,-1.774,7.893,.278,4.201)
}
function shopPatio(g,b,detail,t){
  const w=entryFrame(g,t,detail)
  const left=-14.892,right=15.687
  w.box(iron,(left+right)*.5,.161,-1.338,right-left,.324,2.799)
  w.box(steel,(left+right)*.5,3.257,-1.246,right-left,.189,2.951)
  w.box(warm,(left+right)*.5,3.389,-1.261,right-left,.099,3.023)
  for(const [a,c] of [[left,-1.393],[1.393,right]]){
    const count=Math.round((c-a)/1.725),pw=(c-a)/count
    for(let i=0;i<count;i++){
      const x=a+(i+.5)*pw
      w.rect(iron,x,1.701,.021,pw+.018,3.048)
      glint(w,x,1.714,.053,pw-.124,2.816,0x9eb1bc)
      if(detail)w.box(iron,x-pw*.5,1.753,.094,.069,2.908,.176)
    }
  }
  for(const k of [-1,1]){
    const v=flank(w,k>0?right:left,-1.357,-k*Math.PI*.5)
    v.rect(iron,0,1.638,.012,2.747,3.06)
    glint(v,0,1.717,.043,2.59,2.775,0x9db0b9)
    v.rect(iron,0,1.646,.081,.09,2.911)
  }
  doors(w,0,.048,.083,2.789,3.11,iron,0xb0bec7)
  const titles=['ТРАТТОРИЯ','ЛИМОН БАР']
  for(let i=0;i<2;i++){
    const u=i?11.8:0
    w.box(0x3e4543,u,3.644,.027,4.193,.477,.239)
    caption(w,u,3.635,.175,4.038,.452,titles[i],'#404648',i?'#eed347':'#fff4c4')
  }
}
function hotelPortal(g,b,detail,d,isHotel){
  const v=entryFrame(g,d,detail),s=d.stairs
  steps(v,0,s,true,isHotel?0x46525b:0x585051)
  doors(v,0,s.height,.32,isHotel?2.16:1.829,2.562,0x242529,0x8e9ba8)
  const y=isHotel?3.642:3.331
  const L=isHotel?3.766:2.759
  roller(v,0,y,.126,L,.393,1.416,isHotel?moss:iron)
  v.box(navy,0,y+.014,1.542,L,.748,.17)
  if(!isHotel){
    caption(v,0,y+.009,1.657,L-.086,.564,'КЛУБ 1920','#282629')
    return
  }
  caption(v,.301,y+.058,1.669,2.842,.524,'AZIMUT','#26374c')
  caption(v,.286,y-.242,1.674,2.542,.149,'ОТЕЛЬ ЙОШКАР-ОЛА','#26374c')
  v.ring(0xd52b31,-1.317,y+.082,1.69,.258,0,11)
  v.rect(white,-1.329,y+.075,1.714,.387,.018)
  v.rect(white,-1.275,y+.079,1.716,.019,.372)
  v.ring(0x9e8b6a,0,1.995,.405,.897,.884,20)
  for(const k of [-1,1]){
    v.box(iron,k*1.435,1.151,.471,.173,2.207,.983)
    v.box(0x181b24,k*1.435,1.615,.511,.193,.108,1.002)
    v.rect(white,-1.245,2.13+k*.244,.446,.483,.362)
    v.bar(0x466278,[k*.272-.709,.851,.993],[k*.272-.709,.038,2.749],.05,4)
  }
}
function promenade(w){
  const t=0xd4c0ac
  pavement(w,-37.071,2.341,40.347,1.644,6.493,t)
  const a=w.point(-37.071,0,7.276),b=w.point(40.347,0,6.726)
  w.g.use('tar').strip(0xe4ddca,a[0],a[2],b[0],b[2],6.26,-.028,4.263,.283)
  for(const {u,v} of w.g.world.sites.innLights){
    w.cylinder(iron,u,0,v,.083,4.17,.064,7)
    w.cylinder(0x4e4b40,u,0,v,.13,.43,.119,7)
    for(const k of [-1,1]){
      const x=u+k*.537
      w.bar(iron,[u,4.11,v],[x,4.352,v],.042,5)
      w.cylinder(iron,x,3.958,v,.041,.403,.034,5)
      w.cylinder(0xeee1bc,x,3.584,v,.139,.337,.213,8)
      w.cylinder(iron,x,3.881,v,.251,.169,.074,8)
      w.cylinder(iron,x,3.545,v,.093,.076,.155,7)
    }
    const x=u+1.619
    w.box(iron,x,.237,v,.637,.496,.604)
    w.box(0xda9844,x,.23,v,.641,.386,.614)
    if(w.detail)for(let i=-4;i<=4;i++)w.box(0x73502d,x+.066*i,.23,v,.017,.372,.621)
  }
}
export function shopGables(g,b,detail){
  const w=venueWall(g,b,detail,azimut),school=b.id===28857
  const peak=school?10.413:10.702
  outerWalls(w,b,7.387,red,(v,e,_,i)=>{
    const l=e.length
    v.box(0x75463b,l*.5,.34,.026,l,.672,.129)
    if(i!==2){
      for(let j=0;j<Math.floor(l/3.2);j++)for(const y of [2.139,5.567]){
        const x=(j+.5)*l/Math.floor(l/3.2)
        if(detail)panes(v,x,y,.036,1.187,1.712,cream)
        else v.rect(iron,x,y,.04,1.208,1.703)
      }
      if(i!==0)v.box(red,l*.5,8.651,-.089,l,2.579,.213)
      return
    }
    const n=school?3:6,bay=l/n
    const d=b.doors.map(k=>(k.x-e.x)*e.nz-(k.z-e.z)*e.nx)
    brickwork(v,l*.5,3.98,.036,l,6.573)
    v.batch.quad(moss,v.point(0,7.057,.145),v.point(l,7.057,.145),v.point(l,peak,-3.499),v.point(0,peak,-3.499))
    v.batch.quad(0x325d42,v.point(0,peak,-3.499),v.point(l,peak,-3.499),v.point(l,peak,-8.512),v.point(0,peak,-8.512))
    v.batch.quad(0x376f4d,v.point(0,peak,-8.512),v.point(l,peak,-8.512),v.point(l,7.263,-12.861),v.point(0,7.263,-12.861))
    v.box(cream,l*.5,7.037,.126,l,.169,.287)
    v.box(warm,l*.5,3.647,.11,l,.139,.189)
    for(let j=0;j<n;j++){
      const x=(j+.5)*bay
      const tint=!school&&j===0?0x655f60:school&&j%2?0xa64a34:0xb35338
      v.box(tint,x,8.57,-1.839,4.118,3.143,4.167)
      v.box(moss,x,10.192,-1.775,4.235,.176,4.315)
      v.box(tint,x,10.385,.185,2.212,.394,.477)
      v.box(moss,x,10.619,.167,2.265,.096,.534)
      for(const k of [-1,1]){
        v.rect(cream,x+k*2.08,8.533,.29,.198,3.286)
        v.box(cream,x+k*2.08,10.217,.281,.304,.118,.316)
      }
      for(const k of [-1,0,1]){
        const u=x+k*bay*.305
        windowBay(v,u,5.262,.073,1.221,1.986,false)
        if(!d.some(a=>Math.abs(a-u)<1.959)){
          windowBay(v,u,2.056,.073,1.269,1.927,false)
          if(!school&&detail)roller(v,u,3.174,.057,1.747,.189,.643,moss,4)
        }
      }
      for(const k of [-1,1])windowBay(v,x+k*.811,8.627,.283,.939,1.693,false)
      const u=x-bay*.5+.086
      v.box(cream,u,3.586,.097,.192,6.946,.167)
      if(detail)v.cylinder(white,u,.231,.251,.061,6.838,.061,6)
    }
  },moss)
  for(const d of b.doors){
    const v=entryFrame(g,d,detail),t=d.tenants[0]
    shopDoor(v,d,2.158,2.561,t.name.toUpperCase(),school?'#63483a':'#285339')
    if(school){
      caption(v,0,3.401,.415,2.759,.296,'НЕ ШКОЛА ВОКАЛА','#364554')
      if(d.tenants.some(t=>t.source==='akashevo-office')){
        v.box(0x244137,2.097,1.924,.182,1.782,.547,.103)
        caption(v,2.097,1.946,.243,1.684,.456,'ОТДЕЛ КАДРОВ','#234334','#eee8d7')
      }
    }
  }
}
export function azimutInn(g,b,detail){
  const w=venueWall(g,b,detail,azimut)
  outerWalls(w,b,10.553,red,(v,e)=>{
    const l=e.length
    v.rect(dark,l/2,.424,.028,l,.888)
    v.box(cream,l/2,10.392,.101,l,.212,.289)
    if(Math.cos(e.angle-w.angle)>.972)return
    const n=Math.floor(l/3.183)
    for(let i=0;i<n;i++)for(const y of [2.251,5.697,8.779]){
      const u=l*(i+.5)/n
      if(detail)panes(v,u,y,.064,1.291,1.94)
      else v.rect(iron,u,y,.048,1.287,1.903)
    }
  },0x376b4a)
  const f=entryFrame(g,b.doors[0],detail)
  brickwork(f,14.046,5.449,.04,45.923,10.118)
  for(const [l,r,n] of [[-8.889,-3.891,2],[3.891,10.9,3],[18.683,25.785,3],[33.568,36.963,2]]){
    const u=(l+r)/2
    for(let j=0;j<n;j++){
      const x=l+(j+.5)*(r-l)/n
      for(const y of [5.728,8.918])windowBay(f,x,y,.077,1.115,1.873)
    }
    f.box(cream,u,10.498,.161,r-l,.27,.25)
    f.box(steel,u,11.321,.041,r-l,.059,.054)
    if(detail)for(let j=0;j<2*n;j++)f.box(iron,l+(j+.5)*(r-l)/(n*2),10.99,.062,.032,.679,.042)
  }
  for(const u of [0,14.794,29.678])gable(f,u)
  for(const x of [-4.883,-2.496,34.339,36.14])windowBay(f,x,2.194,.153,1.037,1.963)
  hotelPortal(g,b,detail,b.doors[0],true)
  hotelPortal(g,b,detail,b.doors[1],false)
  shopPatio(g,b,detail,b.doors[2])
  promenade(w)
  elkAndTourist(g,b,detail,f.angle)
}
