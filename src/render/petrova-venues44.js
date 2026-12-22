import {bays} from './grade-bands52.js'
import {petrovaRow} from './petrova-market44.js'
import {edge} from '../geo/blocks.js'
import {entryFrame,equipment,roller} from './arrival-parts.js'
import {caption,doors,steps,venueWall} from './venue-parts.js'
import {glazing,texture} from './suburb-venues41.js'
import {tileUV} from './district-textures.js'

const ivory=0xefe9db,chrome=0xc3c5bf,slate=0x4f4a47,ink=0x312c29,glass=0xa3b2b5
const red=0x963c34,green=0x217764,pair=[-1,1]
const brown=0x66504a
const posts=[['april','АПРЕЛЬ','#302960'],['vita','ОПТИКА','#cd571f'],['bristol','Бристоль','#bd2225'],['florist','ЦВЕТЫ','#212321']]

function brick(w,length,h,c){
  const n=Math.max(1,Math.round(length/3.6))
  for(let i=0;i<n;i++){
    const a=length*i/n,b=length*(i+1)/n
    w.g.use('district').quad(c,w.point(a,0,.048),w.point(b,0,.048),w.point(b,h,.048),w.point(a,h,.048),tileUV(0),.904)
  }
}
function residence(w,x,y,length,variant){
  const a=x-length*.5,b=x+length*.5
  w.g.use('district').quad(ivory,w.point(a,y-.781,.096),w.point(b,y-.781,.096),
    w.point(b,y+.781,.096),w.point(a,y+.781,.096),tileUV(20+variant%10,variant),.945)
  if(w.detail)w.box(0xdacdb8,x,y-.835,.123,length+.122,.079,.13)
}

// Retail row on the west wall, raised first floor and a separate row of
// basement entrances. No second coat over the residential windows above.
export function petrovaBase(g,b,e,i,detail){
  if(b.id===15456)return petrovaRow(g,b,e,i,detail)
  const west=b.id===13115
  if(!(west?[26,1,3,5]:[18,20,22,36]).includes(i))return
  const w=venueWall(g,b,detail,e),L=e.length,h=west?5.184:4.712
  brick(w,L,h,west?0xc47761:i===20?0xb47250:0xe8dbc4)
  if(west){
    bays(L,(u,width)=>{
      w.rect(i===26?brown:red,u,1.04,.061,width,2.095)
      w.box(0xa2644b,u,2.107,.097,width,.113,.126)
    },5.8)
    if(i===26){
      for(const x of [1.435,18.424,22.731,26.293])residence(w,x,3.519,1.989,Math.floor(x))
      w.rect(brown,9.083,3.61,.075,10.231,3.074)
      w.rect(brown,30.893,3.61,.073,10.303,3.074)
      if(detail)for(const x of [4.035,9.462,14.116,25.769,31.346,35.86])w.rect(0x9a8b7b,x,3.55,.091,.058,3.033)
    }else if(i===3){
      residence(w,1.731,3.477,2.396,8)
      residence(w,8.969,3.477,2.071,5)
    }else if(i===5){
      const n=Math.round(L/3.542)
      for(let j=0;j<n;j++){
        const x=L*(j+.5)/n
        residence(w,x,3.512,j%4?1.902:2.435,j%9)
        if(j%3===0&&x>6&&Math.abs(x-24.96)>3)glazing(w,x,.996,.092,1.123,.797,2,ivory,0x697175)
      }
    }
  }else{
    bays(L,(u,width)=>{
      w.rect(0x894435,u,.71,.06,width,1.424)
      w.box(0xb87562,u,1.435,.093,width,.121,.156)
    },5.8)
    if(i===18||i===22){
      const end=i===18?L-6.273:L
      for(let u=2.16;u<end;u+=4.13){
        w.bay(u,1.743,.103,3.138,2.183,0xd3c5ab,0x71858c,true)
        if(detail)for(const d of pair)w.rect(ivory,u+d*.694,2.582,.146,.05,1.528)
      }
    }
    if(i===36)for(const s of pair)residence(w,8.22+s*4.559,2.581,2.437,s+2)
  }
}

function gallery(g,d,s){
  const w=venueWall(g,d.b,true,{...s,angle:Math.atan2(-s.nx,s.nz)})
  const {height:h,start:a,depth:b,half}=s,x=-s.dir*(half+.024)
  const color=s.dir>0?brown:red
  steps(w,0,s,false,0xb5ab9f)
  w.box(color,x,h*.5,a*.5,.126,h+.089,a)
  w.box(color,0,h*.5,.018,half*2+.066,h+.082,.121)
  w.batch.quad(color,w.point(x,0,a),w.point(x,0,b),w.point(x,.107,b),w.point(x,h+.1,a))
  w.batch.quad(color,w.point(x,h+.1,a),w.point(x,.107,b),w.point(x,0,b),w.point(x,0,a))
  const rail=s.dir>0?chrome:0x894038
  for(const height of [.301,.605,.941]){
    w.bar(rail,[x,h+height,0],[x,h+height,a],.023)
    w.bar(rail,[x,h+height,a],[x,height,b],.025)
    w.bar(rail,[-x,h+height,0],[x,h+height,0],.025)
  }
  for(let j=0;j<=6;j++)w.cylinder(rail,x,h,a*j/6,.037,.961,.036,6)
  for(let j=1;j<=3;j++)w.cylinder(rail,x,h*(1-j/3),a+(b-a)*j/3,.037,.95,.036,6)
  for(const z of [.064,a-.104]){
    w.cylinder(s.dir>0?chrome:0x8a483b,x*.961,h,z,.059,2.719,.059,7)
    w.cylinder(0x463f39,x*.961,h,z,.097,.083,.086,7)
  }
  w.box(0x554d49,0,h+2.557,a*.5,2.851,.078,a+.272)
  w.box(s.dir>0?0x493937:0x272525,0,h+2.873,a*.5,2.911,.596,a+.271)
  for(let j=0;j<12;j++)w.box(0x3e3734,0,h+2.53,(j+.51)*a/12,2.842,.074,.042)
}

function raised(w,d,y,key){
  const index=posts.findIndex(p=>p[0]===key),[,name,bg]=posts[index]
  const s=d.petrovaShop.gallery
  if(index%2===0)gallery(w.g,d,s)
  const width=index===0?4.969:index===1?3.831:index===2?3.726:4.112
  const center=index===2?.469:index===3?-.423:index===1?-.528:-.344
  caption(w,center,y+2.87,2.815,width,.591,name,bg,'#fff2dc')
  const bot=key==='florist'
  if(bot||key==='vita'){
    const x=bot?-1.147:1.027
    w.ring(ivory,x,y+2.703,2.846,.469)
    w.ring(bot?0x384332:0xc56e22,x,y+2.703,2.859,.437,.405)
    caption(w,x,y+2.676,2.867,.643,.195,bot?'BOTANIC':'ВИТА','#f3ebdf',bot?'#2d483b':'#b64521')
  }
  doors(w,0,y,.163,1.639,2.252,ivory,glass)
  for(const sign of pair){
    const u=sign*1.336
    glazing(w,u,y+1.285,.139,.811,1.823,1,ivory,0x84959a,9)
  }
  if(key==='april'||bot){
    const txt=bot?'ЙоФото':'Time Smoke'
    caption(w,bot?-1.328:1.279,y+1.407,.225,.915,.28,txt,bot?'#e7deca':'#272c2a',bot?'#873231':'#e0c599')
  }
  if(!w.detail)return
  if(bot)for(let i=0;i<15;i++){
    const u=-1.87+i*.268
    w.ring(i%3?0x526540:0x7d8550,u,y+2.319+.075*Math.cos(i),.304,.141)
    if(i%2)w.ring(i%3?0x984f5c:0xe4c6b7,u+.055,y+2.312,.345,.061)
  }
  if(index<2)w.rect(0xa63437,.457,y+1.529,.243,.53,.143)
}

function opaque(w,y,tone){
  w.rect(ink,0,y+1.064,.146,1.403,2.139)
  w.rect(tone,0,y+1.049,.165,1.254,2.069)
  w.rect(0xc5c1b6,.405,y+1.042,.186,.061,.274)
  w.box(chrome,.397,y+1.097,.203,.159,.05,.058)
}
function low(w,key){
  if(key==='pawn'){
    w.rect(ivory,0,1.105,.109,3.151,2.228)
    doors(w,0,0,.144,1.708,2.185,ivory,glass)
    caption(w,0,2.498,.231,3.876,.591,'МАКСАВИТ • АПТЕКА','#c42d33','#fbf7f1')
    caption(w,0,3.106,.227,3.014,.493,'ЭКСПРЕСС ЛОМБАРД','#352b25','#ffdc4c')
    for(const s of pair){
      w.rect(0xbe3032,s*1.174,1.061,.177,.483,2.145)
      for(let i=0;i<6;i++)caption(w,s*1.174,1.916-i*.334,.187,.342,.308,'ЭМГУДО'[i],'#bc2d2e','#fff4eb')
    }
    w.rect(0xda3f38,.45,1.141,.186,.497,.518)
  }else if(key==='fruit'){
    w.rect(ivory,.123,1.077,.116,3.816,2.167)
    opaque(w,0,0x583f35)
    for(const s of pair)glazing(w,s*1.204,1.53,.139,.862,.924,1,ivory,glass)
    caption(w,0,2.413,.157,4.063,.469,'ОВОЩИ • ФРУКТЫ','#e3dfd1','#b0242c')
    caption(w,.422,2.943,.151,1.991,.512,'ПТИЦА','#f4e3bf','#b01e26')
    for(let i=0;i<11;i++)w.ring([0x6a7446,0xb35940,0xc3894e][i%3],(i-5)*.295,2.151,.214,.093)
  }else if(key==='cat'){
    opaque(w,0,0x57392f)
    w.box(brown,0,2.509,.543,3.996,.591,1.117)
    caption(w,.111,2.519,1.13,3.439,.466,'ХМЕЛЬНОЙ КОТ','#352d2b','#ffd730')
    w.ring(0xffdf43,-1.759,2.516,1.15,.236)
    equipment(w,-1.629,1.682,.173)
  }else{
    w.rect(brown,0,1.316,.105,4.155,2.64)
    doors(w,-.37,0,.147,1.03,2.121,ivory,glass,1)
    w.rect(ink,.745,1.073,.143,1.055,2.163)
    glazing(w,-1.37,1.539,.117,.839,.842,2,ivory,glass)
    caption(w,-.961,2.446,.235,2.173,.471,'НУЖНЫЙ','#f1db7e','#c8302f')
    caption(w,1.129,2.446,.235,1.956,.471,'WILDBERRIES','#9c3376','#fff5dc')
    w.box(0x764d3d,0,2.177,.398,4.357,.096,.932)
  }
}
function postDoor(w,y,key){
  const post=key==='post'
  roller(w,0,y+2.322,.11,3.064,.828,1.619,post?0x226858:slate,12)
  for(const s of pair){
    w.box(red,s*1.315,y*.5,.604,.156,y+.093,1.151)
    w.bar(post?green:chrome,[s*1.318,y+.932,1.197],[s*1.318,.942,3.802],.025)
  }
  doors(w,0,y,.141,1.398,2.218,post?green:ink,glass)
  if(post){
    caption(w,0,y+2.226,1.767,3.591,.553,'ПОЧТА РОССИИ','#233a81','#f5efe5')
    caption(w,-1.077,y+1.478,.209,.548,.316,'WB','#893470','#f9efe5')
    w.bay(-2.256,y+.236,.112,1.878,1.536,green,0x718688,true)
    equipment(w,1.466,y+1.746,.142,.715)
  }else caption(w,0,y+2.226,1.767,3.036,.55,'BASS43','#272f31','#fff6e3')
}

export function petrovaEntry(g,d,detail=true){
  const w=entryFrame(g,d,detail),s=d.stairs,y=s?.height||0
  const {key,gallery}=d.petrovaShop
  if(gallery)return raised(w,d,y,key)
  if(s)steps(w,0,s,true,key==='cherry'?red:0xb0a398)
  if(key==='books'||key==='vet'){
    doors(w,0,y,.117,1.614,2.255,key==='books'?ivory:brown,glass)
    for(const sign of pair)w.box(red,sign*1.586,y*.5,.577,.166,y+.089,1.115)
    return
  }
  if(key==='post'||key==='bass')return postDoor(w,y,key)
  if(key==='studio'){
    doors(w,0,y,.187,1.431,2.151,ivory,glass)
    w.box(slate,0,y+2.327,.736,3.117,.148,1.531)
    caption(w,0,y+2.591,.196,2.578,.506,'Studio OK','#eee8de','#ac3332')
    return
  }
  if(key==='cherry'||key==='sew'||key==='cool'){
    const salon=key==='cherry',air=key==='cool'
    opaque(w,y,air?ivory:salon?0x403633:0x432d24)
    w.box(air?0x50322c:0x813631,0,y+2.217,.384,2.438,.122,.727)
    caption(w,0,y+2.492,.193,2.683,.449,salon?'Вишенка':air?'ЭльКонд':'МАСТЕРСКАЯ',salon?'#982f3f':'#59332d','#fbebd9')
    if(salon){
      w.rect(0x86343a,.968,y+1.519,.144,.423,.765)
      w.rect(0xe4bb83,.968,y+1.746,.154,.351,.087)
    }
    if(air)equipment(w,1.419,1.583,.149)
    return
  }
  low(w,key)
}

export function petrovaWing(g,b,detail){
  for(const i of [0,1,b.p.length/2-1]){
    const e=edge(b.p,i),w=venueWall(g,b,detail,e),L=e.length
    texture(w,L,b.h,0xe1ceb2,1)
    w.rect(red,L*.5,.466,.057,L,.942)
    w.box(0xd3cabc,L*.5,b.h-.259,.119,L+.118,.563,.291)
    w.box(0x807d72,L*.5,b.h-.016,.122,L+.164,.117,.366)
    if(i!==0)continue
    for(const [x,width] of [[2.662,4.323],[9.391,1.729],[15.211,3.437],[19.678,3.786]])
      glazing(w,x,2.175,.107,width,2.292,3,ivory,0x91a3ae,10)
    for(const [x,W,text,bg,ink] of [[4.582,9.099,'БИОСФЕРА • ВЕТКЛИНИКА','#e3e3d6','#267e7d'],[15.645,12.999,'МИР КНИГИ','#1e4081','#f4efe7']]){
      w.box(0xd1c9b8,x,3.778,.248,W,.734,.537)
      caption(w,x,3.787,.548,W*.893,.677,text,bg,ink)
    }
  }
  g.use('plain').horizontal(0x65625b,b,b.h+.006)
  for(const d of b.doors)petrovaEntry(g,d,detail)
}
