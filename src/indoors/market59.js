import {deck,stairGalleries} from './museum-stairs.js'
import {marketBooth} from './arcades.js'
import {marker,storefront} from './essen-displays54.js'
import {store} from './mall-display.js'
import {shoppingGlass} from './mall-glass.js'

const ivory=0xefe9dc,chrome=0xabb2b2,steel=0x737572,black=0x242725,red=0x92342e,leaf=0x4c853b
const both=[-1,1],turn=Math.PI/2

function beam(r,x,z,d,label,color){
  const k=r.kit,top=r.balcony.rise-.244
  k.box(steel,x,2.788,z,d,.602,.192)
  for(const s of both){
    k.box(steel,x+s*d*.38,(3.08+top)/2,z,.031,top-3.08,.031)
    marker(r,label,x,2.796,z+.099*s,d-.042,.566,s<0?Math.PI:0,color)
  }
}

// Refrigerated open counters with hanging strip lights, scales, labelled
// trays and a metal frame. Leave a cross aisle between every pair of rows.
function cuts(r,x,z,j){
  const {kit:k}=r,w=8.42
  r.block(x,z,w+.077,1.79)
  k.box(0x356149,x,.411,z,w,.822,1.764)
  k.box(chrome,x,.921,z,w,.205,1.798)
  for(const s of both){
    k.box(steel,x+w*.486*s,1.305,z,.072,2.608,.091)
    k.box(chrome,x,.794,z+.899*s,w,.047,.034)
    k.box(chrome,x,2.503,z+.33*s,w,.073,.118)
    k.lamp(0xfff0d7,x,2.454,z+.33*s,w-.035,.039,.094)
  }
  for(const s of both){
    const c=x+2.104*s
    k.box(0x484944,c,1.079,z,.631,.113,.455)
    k.box(0xb9c0bf,c,1.147,z,.676,.03,.454)
    k.box(steel,c-.278,1.279,z,.049,.424,.053)
    k.box(0x272d31,c-.186,1.503,z,.412,.209,.099)
    k.lamp(0x86b695,c-.19,1.504,z+.054,.351,.119,.021)
  }
  const tones=[0xc77666,0xdd8e79,0xb9544f,0xe7a49a,0xe5bba0,0x964340]
  for(let i=0;i<10;i++){
    const u=x+(i-4.5)*.803
    for(const s of both){
      const v=z+s*.559,row=j*2+(s>0?1:0)
      k.box(ivory,u,1.043,v,.786,.051,.618)
      for(let f=0;f<3;f++){
        const color=tones[(i+f+row)%6]
        k.ball(color,u+.201*(f-1),1.122+f*.023,v,.343,.193,.493,(f-1)*.52)
      }
      k.box(0xf7df71,u,1.203,v+.227*s,.192,.094,.027,0,0,-.331*s)
    }
  }
  beam(r,x,z,3.257,j%2?'ПТИЦА':'МЯСО',red)
}

function rails(r){
  const {kit:k,depth:d,width:w,balcony:b}=r
  const h=b.rise-.243,wing=b.flights[0]
  for(let i=-6;i<=6;i++){
    const z=i*d/13
    for(const s of both){
      const split=Math.abs(z)<wing.start+.32
      const x=split?8.534:7.003,span=split?8.146:12.025
      k.box(steel,x*s,h-.072,z,span,.128,.081)
      k.lamp(0xfff6df,x*s,h-.157,z,span-.083,.081,.099)
      if(i%2!==0){
        k.box(0x637052,s*8.036,h*.5,z-.91,.368,h,.361)
        r.block(s*8.036,z-.91,.375,.368)
      }
    }
  }
  // Diffusing panels in the upper clothing gallery. The skylight
  // is above the staircase and cannot cover the opening in the slab.
  for(let q=-7;q<=7;q++){
    const z=q*d/15
    for(const s of both){
      k.box(steel,s*2.793,r.height-.229,z,5.579,.168,d/15-.042)
      k.lamp(0xdce9e7,s*2.793,r.height-.317,z,5.485,.034,d/15-.117)
      k.box(steel,s*2.793,r.height-.349,z,.052,.043,d/15)
    }
  }
  const shade=0x387845
  for(const s of both){
    const x=s*(w/2-2.243)
    const list=r.directory.filter(a=>a.tenant.level!==2).filter((a,i)=>i%2===Number(s>0))
    const span=(d-4.064)/list.length
    r.block(s*(w/2-1.071),0,2.222,d)
    for(const a of both)k.box(shade,x,h/2,a*(d/2-1.004),.256,h,2.056)
    for(const [j,unit] of list.entries()){
      const z=span*((list.length-1)/2-j)
      storefront(r,unit,x,z,span,0,-turn*s,j)
    }
  }
}

function textile(r,s){
  const {kit:k,dy:y,block}=deck(r,1)
  const {width:w,depth:d,profile:{hall}}=r
  const room=w/2-hall,h=r.balcony.rise-.331
  block(s*(hall+room*.5),0,room+.115,d)
  const x=s*hall,rail=s*(hall+.58)
  k.box(steel,x+s*1.832,h/2,0,.253,h,d)
  k.box(0xaea494,x+s*.812,(h+3.156)/2,0,1.698,h-3.156,d)
  const colors=[0xd43531,0x1e3448,0x997976,0xc0ad77,0x813949,0x1d1d1e,0x545c78,0x426580]
  const units=r.directory.filter(a=>a.tenant.level===2).filter((a,i)=>i%2===Number(s>0))
  const span=d/9
  for(let j=0;j<9;j++){
    const z=(4-j)*span
    if((j===5||j===3)&&units.length){
      store(r,s,z,span,units.shift(),j,y)
      continue
    }
    k.box(0x422f28,rail,1.562,z,.067,3.124,span)
    k.box(0x877b69,x-s*.027,.098,z,.081,.127,span)
    k.box(steel,x,2.947,z,.655,.395,span)
    for(const a of both)k.box(0xc9c5b7,x,1.51,z+(span-.06)*.5*a,.163,2.987,.074)
    if(j%3===0){
      k.box(0x675953,x,1.42,z,.063,2.772,span-.112)
      for(let i=1;i<17;i++)k.box(0x463d3a,x-s*.033,i*.154,z,.018,.017,span-.145)
    }else{
      k.lamp(0xffefdf,x,2.719,z,.229,.041,span-.19)
      k.box(steel,x+s*.107,1.053,z,.487,.061,span-.145)
      k.box(steel,x+s*.181,2.65,z,.046,.054,span-.116)
      for(let i=0;i<10;i++){
        const v=z+(i-4.5)*.612,c=colors[(i+2*j+Number(s>0))%8]
        const high=.878+.058*((i+j)%5)
        k.box(c,x+s*.184,2.311-high/2,v,.213,high,.384)
        k.box(c,x+s*.164,2.179,v,.234,.236,.53)
        k.box(chrome,x+s*.185,2.484,v,.041,.417,.031)
        k.box(0xd0ccb1,x+s*.034,2.101,v+.087,.01,.122,.079)
        for(const a of both){
          k.box(c,x+s*.121,1.979,v+a*.225,.159,.59,.109,0,0,a*.134)
          k.box(colors[(i+j*3)%8],x+s*.114,.626,v+a*.101,.177,.796,.193)
        }
      }
    }
  }
}

export function marketHall59(r){
  const b=stairGalleries(r,{
    levels:2,width:2.396,offset:2.283,start:3.941,end:-3.849,steps:25,
    pale:0xd9d3c8,iron:0x626461,bronze:chrome,accent:leaf,step:0xc2b7aa,slab:0x968673,ceiling:0x565450,
    titles:['Центральный рынок','2 этаж   ·   Промтовары'],down:['','К продуктам'],
    labels:['Центральный рынок','2 этаж   ·   Промтовары'],focus(){}
  })
  r.windows=[]
  rails(r)
  for(const s of both){
    for(const [j,z] of [19.824,10.143,-11.854].entries()){
      const i=j*4+(s>0?2:0),tone=[leaf,0xc57633,leaf][j]
      marketBooth(r,i,s*4.141,z,4.438,tone)
      marketBooth(r,i+1,s*9.766,z,4.688,tone)
    }
    cuts(r,s*6.272,-19.94,s>0?0:1)
    cuts(r,s*8.233,.15,s>0?1:0)
    textile(r,s)
  }
  beam(r,0,23.992,6.163,'ЦЕНТРАЛЬНЫЙ РЫНОК',black)
  beam(r,.19,7.207,5.317,'←  2 ЭТАЖ     ·     ПРОМТОВАРЫ',leaf)
  marker(r,'2 ЭТАЖ    ·    ПРОМТОВАРЫ',0,b.rise+2.39,-r.depth*.5+.147,6.339,.914,0,leaf)
  b.upstairs=r.portals.find(p=>p.tenant?.level===2)
  shoppingGlass(r)
}
