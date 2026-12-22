import {glass,closeGlass} from './food-cases.js'
import {ivory,steel,plant,black,oak} from './food-display.js'
import {rect} from './food-print.js'
import {text} from './press.js'
import {surface} from './retail-surface.js'
import {display,desk} from './retail-fixtures.js'

const pi=Math.PI,tau=2*pi
const petals=[
  [0xb60c31,0xec2c56,0x6a1029],[0xf1799b,0xffcfda,0xa4396b],
  [0xffefcd,0xffffff,0xdfb798],[0xe7774d,0xffbd9d,0xa43225],
  [0xae3daa,0xed9ae2,0x5e2163],[0xf0af1a,0xffde49,0xa35e1a],
]
const wraps=[[0x965c81,0xd78eb3],[0xe4c3a9,0xffebce],[0xd64772,0xff95bc],
  [0xe8a6be,0xffdae5],[0xa687bb,0xd4afe1],[0x6b856a,0xa0bc86]]

function stem(m,k,x,y,z,u,h,v,a){
  const P=(color,dx,dy,dz)=>m.point(color,...k.point(dx,dy,dz))
  const s=Math.sin(a),c=Math.cos(a)
  m.quad(P(0x527528,x-.008,y,z),P(0x34582b,x+.008,y,z),P(0x527528,u+.005,h,v),P(0x34582b,u-.005,h,v))
  const frac=.112/(h-y)
  const b=P(0x416324,u+(x-u)*frac,h-.112,v+(z-v)*frac)
  const tip=P(0x9dab56,u+.139*c,h+.036,v+.124*s)
  const ridge=P(0x68934c,u+.062*c,h-.018,v+.059*s)
  for(const f of [-1,1]){
    const edge=P(0x2a5a31,u+.058*c+f*.039*s,h-.063,v+.053*s-f*.038*c)
    m.tri(b,edge,ridge);m.tri(ridge,edge,tip)
  }
}

function bloom(m,k,x,y,z,r,seed,tint){
  const daisy=seed%9<2
  const [mid,light,dark]=petals[tint]
  const a=seed*.714
  const c=Math.cos(a)*.326,s=Math.sqrt(1-c*c)
  const lift=.48+.184*(seed%3),forward=Math.sqrt(1-lift*lift)
  function p(color,angle,radius,depth){
    const u=r*radius*Math.cos(angle),v=r*radius*Math.sin(angle),w=r*depth
    const b=w*forward-v*lift
    return m.point(color,...k.point(x+u*s+b*c,y+v*forward+w*lift,z+b*s-u*c))
  }
  const n=daisy?10:6
  const center=p(daisy?0xf9b52b:mid,0,0,.303)
  for(let i=0;i<n;i++){
    const b=a+i*tau/n,t=daisy?.256:.602
    const foot=p(dark,b,.169,-.64)
    const ridge=p(light,b,.851,.101)
    const tip=p(light,b,.974,.065)
    const u=p(mid,b-t,.723,.264)
    const v=p(mid,b+t,.723,.264)
    m.tri(foot,u,ridge);m.tri(ridge,u,tip)
    m.tri(foot,ridge,v);m.tri(ridge,tip,v)
    if(daisy){
      m.tri(center,p(0xdda82e,b,.339,.088),p(0xffcd46,b+tau/n,.339,.088))
    }else{
      const j=b+.422
      const l=p(mid,j-.712,.51,.347),h=p(light,j,.42,.562),g=p(mid,j+.71,.618,.376)
      m.tri(foot,l,h);m.tri(foot,h,g);m.tri(center,l,h);m.tri(center,h,g)
      m.tri(center,p(dark,b,.281,.362),p(mid,b+1.141,.272,.544))
    }
  }
}

function wrap(m,k,x,y,z,r,seed){
  const [a,b]=wraps[seed%6]
  function band(size,dy,pleats,tint){
    const row=[]
    for(let i=0;i<16;i++){
      const angle=i*tau/16
      const s=size*(i%2?.882:1)
      const v=z+s*Math.sin(angle)
      const height=y+dy+(i%2?pleats:-pleats*.35)-.336*(v-z)
      row.push(m.point(i%4?tint:a,...k.point(x+s*Math.cos(angle),height,v)))
    }
    return row
  }
  m.strip(band(r*.64,.112,.009,a),band(r,.243,.039,b))
  k.rod(0xe4b65b,x,y+.131,z,r*1.41,.026,r*1.41)
}

function ticket(k,u,y,v,price){
  k.box(black,u,y,v,.156,.085,.014)
  k.label('rose-price'+price,92,55,(ctx,W,H)=>{
    rect(ctx,0x252928,0,0,W,H)
    text(ctx,String(price),W/2,H*.5,W-11,'italic bold 38px Georgia')
  },u,y,v+.009,.149,.081,false)
}

export function bouquet(m,k,u,y,v,seed,wrapped=true,n=7){
  const bucket=wrapped?ivory:seed%2?0xf2eee6:0x263230
  k.flare(bucket,u,y+.151,v,.295,.298,.295,0,pi)
  k.rod(bucket,u,y+.282,v,.305,.039,.305)
  k.rod(0x253d27,u,y+.299,v,.274,.021,.274)
  if(wrapped)wrap(m,k,u,y+.17,v,.227,seed)
  const primary=seed%petals.length
  for(let j=0;j<n;j++){
    const a=seed+j*tau/(n-1)
    const scale=.073+(j%3)*.008
    const r=j?.134:0
    const x=u+Math.sin(a)*r,z=v+Math.cos(a)*r
    const top=y+.539+(j===0?.077:0)-.052*Math.cos(a)+.018*Math.sin(seed+3*j)
    const tint=wrapped&&j%3===0?(seed%2?2:(primary+1)%6):primary
    stem(m,k,u,y+.279,v,x,top,z,pi/2-a)
    bloom(m,k,x,top,z,scale,8*seed+j,tint)
  }
}

function floralWall(m,room,k,w,seed,rows,closed){
  k.box(0x40715b,0,1.219,.032,w,2.411,.064)
  const n=Math.max(2,Math.min(11,Math.floor(w/.515)))
  const span=w/n
  const base=2.308-rows*.714
  k.box(0xdcd8cd,0,base*.5,.294,w,base,.517)
  for(let r=0;r<rows;r++){
    const y=base+r*.714
    k.box(steel,0,y,.294,w,.038,.531)
    k.lamp(0xe9ffec,0,y+.668,.441,w,.023,.046)
    for(let j=0;j<n;j++){
      const u=w*((j+.5)/n-.5)
      const wrapped=r===rows-1||((j+seed)%4===0&&rows===3)
      bouquet(m,k,u,y+.021,.318,(seed+3*r+j)%29,wrapped)
      ticket(k,u,y+.137,.438,wrapped?1350+(j%5)*200:180+(j%4)*40)
    }
  }
  const mullions=Math.ceil(w/1.53)
  if(closed){
    const a=w/2,v=.568
    glass(room,[[...k.point(-a,.169,v)],[...k.point(a,.169,v)],
      [...k.point(a,2.312,v)],[...k.point(-a,2.312,v)]])
    for(let i=0;i<=mullions;i++){
      const u=w*(i/mullions-.5)
      k.box(0x283433,u,1.21,.56,.042,2.332,.042)
      if(i)k.box(steel,u-.068,1.09,.591,.026,.356,.049)
    }
  }
  k.box(0x394840,0,2.366,.316,w,.136,.572)
  k.block(0,.29,w+.047,.616)
}

function wrappingPaper(k,w,accent){
  const cab=0xe6d7c6
  k.box(cab,0,1.097,.237,w,2.194,.47)
  k.box(0x99765d,0,1.296,.483,w-.134,1.621,.037)
  const n=Math.floor(w/.151)
  for(let j=0;j<n;j++){
    const u=w*((j+.5)/n-.5)
    const h=.894-j%4*.039
    k.rod(wraps[j%6][j%2],u,.532+h*.5,.481,.12,h,.12)
    k.rod(black,u,.533+h,.481,.063,.009,.063)
  }
  for(const y of [.496,1.481])k.box(0xf7ecda,0,y,.468,w,.076,.246)
  for(let j=0;j<3;j++){
    const u=(j-1)*w*.276
    for(let i=0;i<6;i++)k.rod(wraps[(i+j)%6][1],u,1.553+i*.067,.501,.185,.054,.185)
    k.box(0xc29d69,u,1.517,.516,.051,.886,.043)
  }
  k.box(accent,0,2.26,.215,w,.197,.482)
  k.block(0,.293,w,.625)
}

export function floristRoom(room){
  const {kit:k,width:w,depth:d,zCounter:z}=room
  const {code,accent}=room.retailStyle
  const m=surface(room,'Букеты')
  if(code==='flower23')flowerGifts(room)
  const seed=Math.abs(room.door.id||0)%19
  const rear=-d/2
  const wall=display(room,0,rear+.006)
  const span=Math.min(w-.279,8.483)
  floralWall(m,room,wall,span,seed,3,true)
  const name=room.scene.name
  wall.box(accent,0,2.713,.304,span,.53,.591)
  wall.label('florist-title'+name,577,99,(ctx,W,H)=>{
    rect(ctx,accent,0,0,W,H)
    text(ctx,name,W/2,H*.509,W-152,'italic bold 62px Georgia')
    for(const s of [-1,1])for(let i=0;i<7;i++){
      ctx.fillStyle=i%2?'#f7d1c9':'#ffd797'
      ctx.beginPath();ctx.ellipse(W/2+s*254+17*Math.sin(i*tau/7),H/2+17*Math.cos(i*tau/7),
        5,11,-i*tau/7,0,tau);ctx.fill()
    }
  },0,2.708,.611,Math.min(3.21,w-.9),.476,false)
  desk(room,0xd6b18f,0xf5ebdf,2.288)
  for(let j=0;j<21;j++)k.box(j%2?oak:0xbc976f,(j-10)*.104,.458,z+.379,.063,.558,.034)
  const counter=display(room,0,z)
  bouquet(m,counter,.663,1.012,.045,seed+3)
  for(let i=0;i<3;i++)k.rod(wraps[i][0],.26,1.049+i*.057,z,.168,.051,.168)
  for(const s of [-1,1]){
    const length=Math.min(3.098,d-4.566)
    const b=rear+3.343+length*.5
    const wall=display(room,s*(w/2-.054),b,-s*pi/2)
    if(s<0)floralWall(m,room,wall,length,seed+7,2,code!=='green5')
    else wrappingPaper(wall,length,accent)
    if(w>6.267){
      const x=s*Math.min(2.129,w/2-.872)
      const stage=display(room,x,z+.061)
      stage.rod(0xedddc9,0,.411,0,.661,.799,.661)
      stage.rod(accent,0,.809,0,.709,.054,.709)
      bouquet(m,stage,0,.843,0,seed+s+1)
      stage.block(0,0,.731,.731)
    }
    if(w>7.7&&d>8.793){
      const x=.257*w*s,b=.177
      const island=display(room,x,b,-s*pi/2)
      const size=Math.min(2.764,d-7.236)
      const qty=Math.floor(size/.481)
      island.box(0x91694c,0,.406,0,size,.812,.973)
      island.box(ivory,0,.829,0,size+.073,.053,1.012)
      for(let j=0;j<qty;j++)bouquet(m,island,size*((j+.5)/qty-.5),.854,0,seed+j,!!(j%2))
      island.block(0,0,size+.075,1.024)
    }
    if(w>10.9||d>10){
      for(let i=0;i<2;i++){
        const x=s*(w/2-.813-i*.963),b=d/2-1.339
        plant(k,x,0,b,1.281+i*.196,true)
        room.block(x,b,.723,.723)
      }
    }
  }
  closeGlass(room)
  m.finish()
}
// The small gifts and cards are displayed behind the bunches, alongside
// the roll rack. The aisle in front remains clear even with visitors.
function flowerGifts(room){
  const k=room.kit,back=display(room,room.width*.5-.043,-1.096,-pi*.5)
  back.block(0,.239,1.927,.461)
  back.box(0x1d543e,0,1.096,.036,1.937,2.192,.069)
  for(const y of [.274,.735,1.186,1.817])back.box(0x313a34,0,y,.229,1.905,.035,.444)
  for(const s of [-1,1])back.box(0x363735,s*.952,.92,.238,.037,1.809,.433)
  const tones=[0xb96d77,0x93abb3,0xada1ba,0xeece91]
  for(let j=0;j<2;j++)for(let i=0;i<7;i++){
    const u=(i-3)*.258,y=.412+.465*j
    back.box(tones[(j+i)%4],u,y,.239,.238,.237,.267)
    back.box(0xffe6cc,u,y,.381,.043,.239,.018)
    back.box(0xf6ece2,u,y+.038,.387,.235,.034,.014)
  }
  for(const y of [1.207,1.838])for(let i=-1;i<=1;i++){
    const u=i*.532,f=i?0xefead8:0xe9c9b0
    back.ball(f,u,y+.174,.214,.317,.352,.251)
    back.ball(f,u,y+.37,.221,.378,.333,.261)
    back.ball(0xede4cf,u,y+.34,.348,.159,.101,.052)
    back.ball(0x4b4339,u,y+.358,.377,.047,.037,.023)
    for(const s of [-1,1]){
      back.ball(f,u+s*.129,y+.481,.224,.128,.146,.119)
      back.ball(f,u+s*.117,y+.063,.303,.122,.128,.154)
      back.ball(f,u+s*.157,y+.202,.254,.103,.188,.098)
      back.ball(0x423e37,u+s*.076,y+.392,.332,.026,.031,.023)
    }
  }
  for(let i=0;i<140;i++){
    const x=(i*17.65%4.83)-2.415,z=(i*3.721%5.926)-2.963
    k.box(i%3?0x635745:0x958371,x,.007,z,.018+.009*(i%4),.007,.019+.009*(i%3),i*1.386)
  }
}
