import {side,officeGlass,face} from './academic-base.js'
import {caption,doors,steps} from './venue-parts.js'

const ivory=0xeeeef1,violet=0xab799e,lime=0xafbe48,sun=0xec9e1d
const zinc=0x909a9f,graphite=0x3e4246,ink=0x323336,bronze=0xad7339

function pane(w,x,y,d=.053,width=1.625,height=1.345){
  w.rect(0x85837f,x,y,d,width+.19,height+.17)
  w.rect(ivory,x,y,d+.008,width+.143,height+.141)
  officeGlass(w,8+Math.floor(x+y*3)%8,x,y,d+.019,width,height,0xacc5ce,.894)
  w.rect(ivory,x+(width>1.3?-.285:.102),y,d+.041,.06,height+.02)
  if(w.detail)w.box(0xd3dadb,x,y-height*.5-.056,d+.042,width+.201,.092,.139)
}
function pillar(w,u){
  const h=w.b.h
  w.box(lime,u,h*.5+.164,.074,1.254,h+.328,.224)
  w.box(0x717373,u,h+.326,.141,1.423,.099,.46)
}
function music(w,start,end){
  const y=w.b.h-.485
  for(let i=-2;i<=2;++i)w.rect(ink,(start+end)/2,y+i*.094,.088,end-start,.019)
  if(!w.detail)return
  let x=start+.23
  w.ring(ink,x,y-.048,.099,.117,.088,12,Math.PI*.466,Math.PI*2.822)
  w.ring(ink,x-.02,y+.245,.104,.09,.062,12,0,Math.PI*1.551,1.38)
  w.bar(ink,[x+.048,y+.313,.11],[x-.029,y-.351,.11],.017,4)
  w.ring(ink,x-.069,y-.347,.114,.051,0,6)
  x+=.508
  let n=0
  while(x<end-.19){
    const v=y+[1,2,-1,0,3,-2,-1,1,1,2,1,-1,2,0][n%14]*.047
    w.ring(ink,x,v,.104,.078,0,9,0,Math.PI*2,.68)
    w.rect(ink,x+.064,v+.133,.101,.023,.274)
    if(n%4===0)w.bar(ink,[x+.064,v+.24,.106],[x+.169,v+.157,.106],.026,4)
    if(n%4===2&&x+.471<end-.19)w.bar(ink,[x+.064,v+.239,.108],[x+.535,v+.286,.108],.027,4)
    x+=n%4===2?.471:.638
    n++
  }
}
// An original line figure and lyre. Both use the building's own wall
// coordinates so the outlines cannot float beside the plaster at an angle.
function mural(w){
  if(!w.detail)return
  function line(points,r=.018){
    let last
    for(const [x,y]of points){
      const p=[3.912+x,.482+y,.116]
      if(last)w.bar(ink,last,p,r,5)
      last=p
    }
  }
  w.ring(ink,3.985,5.044,.117,.197,.173,14,0,Math.PI*2,1.238)
  w.ring(ink,3.818,5.251,.116,.099,.068,10)
  line([[-.06,4.32],[-.31,4.24],[-.58,4.52],[-.862,5.149],[-1.065,5.38],[-1.221,5.443],[-1.026,5.161],[-.789,4.417],[-.365,3.878],[-.21,3.36]])
  line([[.16,4.32],[.351,4.159],[.62,4.51],[.812,5.32],[.782,5.558],[.945,5.388],[.918,4.689],[.784,4.221],[.475,3.788],[.391,3.37]])
  line([[-.351,3.989],[-.064,3.851],[.226,4.118],[.366,4.171]])
  line([[-.21,3.36],[.392,3.37],[.651,3.089],[.996,2.822],[1.271,2.513],[1.079,2.397],[.863,2.473],[.65,2.331],[.424,2.462],[.206,2.316],[-.024,2.392],[-.266,2.27],[-.526,2.422],[-.789,2.331],[-1.047,2.487],[-.683,2.831],[-.21,3.36]])
  for(let k=-2;k<=2;++k)line([[k*.073,3.27],[k*.165+.041,2.907],[k*.318+.064,2.546]],.011)
  line([[-.266,2.27],[-.087,1.711],[-.082,1.375],[-.215,.361],[-.15,.011],[-.024,.371],[.24,1.378],[.303,1.924],[.346,2.392]])
  line([[.488,2.342],[.374,1.556],[-.068,.625],[-.223,.325],[-.431,.27],[-.211,.855],[-.102,1.361],[-.114,1.953]])
}
function lyre(w,x){
  if(!w.detail)return
  for(const s of [-1,1]){
    w.ring(ink,x+s*.334,5.669,.207,.092,.067,12)
    w.bar(ink,[x+s*.301,5.578,.21],[x+s*.364,5.064,.21],.021)
  }
  w.ring(ink,x,5.064,.21,.38,.344,18,Math.PI,Math.PI*2)
  for(let j=-2;j<=2;++j)w.rect(ink,x+j*.085,5.104,.219,.013,.674)
  w.rect(ink,x,5.438,.223,.702,.034)
  w.rect(ink,x,4.624,.224,.616,.059)
}
function gate(w,u){
  const y=1.367
  w.rect(0x63452b,u,y,.018,2.895,2.702)
  for(const k of [.14,2.209,2.564])w.rect(ink,u,k,.067,2.895,.072)
  for(let i=-6;i<=6;++i)w.rect(ink,u+i*.214,y,.08,.044,2.568)
}
function outdoors(w,site){
  for(const {x,z,r,h}of site.pots){
    w.cylinder(0xc9c6b8,x,-.021,z,r*.78,h,r,9)
    w.cylinder(0x72614c,x,h,z,r*.945,.019,r*.945,9)
    if(w.detail)for(let i=0;i<8;++i){
      const a=i*Math.PI/4,b=x+r*.615*Math.cos(a),c=z+r*.615*Math.sin(a)
      w.cylinder(i%3?0x658442:0x7b963e,b,h,z*.25+c*.75,r*.29,.17+i%3*.087,.011,4)
    }
  }
  for(const {x,z,covered}of site.seats){
    for(const k of [-1,1])w.box(0xc5c2b9,x+k*.853,.261,z,.267,.532,.58)
    for(let i=-1;i<=1;++i)w.box(bronze,x,.482,z+.164*i,1.712,.082,.148)
    for(const k of [-1,1])w.box(graphite,x+k*.693,.723,z+.222,.061,.581,.075)
    for(let j=0;j<3;++j)w.box(bronze,x,.651+j*.153,z+.182,1.686,.132,.069)
    if(!covered)continue
    for(const k of [-1,1]){
      const u=x+k*1.042
      w.box(graphite,u,.979,z+.272,.126,1.971,.144)
      let last=[u,1.957,z+.272]
      for(let j=1;j<=7;++j){
        const a=j*Math.PI/14,yy=1.957+.742*Math.sin(a),zz=z-.47+.742*Math.cos(a)
        w.bar(graphite,last,[u,yy,zz],.076,7)
        last=[u,yy,zz]
        if(k===1)w.box(bronze,x,yy-.033,zz-.034,2.067,.095,.082)
      }
      w.box(graphite,u,2.702,z-.721,.125,.132,.555)
    }
    for(let j=0;j<4;++j)w.box(bronze,x,2.649,z-.509-j*.126,2.069,.073,.105)
    for(let j=0;j<10;++j)w.box(bronze,x,.563+j*.144,z+.234,2.067,.093,.076)
  }
  for(const [l,t,r,h]of site.rails){
    for(const y of [.133,1.461,1.674])w.bar(ink,[l,y,t],[r,y,h],.023,4)
    const n=Math.ceil(Math.hypot(r-l,h-t)/(w.detail?.192:.653))
    for(let j=0;j<=n;++j){
      const wide=j%11===0||j===n
      w.box(ink,l+(r-l)*j/n,.897,t+(h-t)*j/n,wide?.082:.023,wide?1.831:1.602,wide?.082:.023)
    }
  }
}
function south(w,site){
  const h=w.b.h,u=site.u
  w.rect(violet,2.236,h*.5,.014,4.49,h)
  w.rect(sun,5.863,1.69,.019,11.741,3.376)
  pillar(w,4.544)
  lyre(w,4.544)
  pane(w,2.273,4.951,.058,1.358)
  music(w,5.248,20.233)
  for(const x of [6.8,9.54,12.373,15.269,18.273]){
    pane(w,x,4.915)
    if(x>12.8)pane(w,x,1.824)
  }
  w.rect(0xa56623,2.117,1.687,.024,3.126,2.491)
  w.rect(0xb57931,2.117,1.646,.029,2.892,2.396)
  w.box(zinc,3.171,.341,.088,6.34,.717,.247)
  w.box(0xbb7727,u,3.201,.423,5.348,.231,1.009)
  w.box(sun,u,3.247,.887,5.526,.306,.138)
  w.rect(0xb87525,u,1.802,.034,3.827,2.454)
  doors(w,u,.592,.105,2.431,2.368,0xe6e1d2,0x97a5a4,2)
  steps(w,u,site.door.stairs,true,0xb4b3ad)
  if(w.detail){
    caption(w,u,3.241,.963,4.616,.251,'ДЕТСКАЯ ШКОЛА ИСКУССТВ № 6','#d88f1f','#fff9ec')
    caption(w,u+1.51,2.17,.091,.457,.463,'6','#25456c','#e4e6d9')
    w.box(0xe4c592,u-1.566,1.534,.071,.357,.418,.051)
  }
  outdoors(w,site)
}
function west(w){
  const L=w.len,h=w.b.h
  w.rect(violet,1.913,h*.5,.018,3.769,h)
  w.rect(violet,L-1.824,h*.5,.018,3.674,h)
  w.rect(sun,L-1.844,1.68,.027,3.705,3.364)
  pillar(w,.563)
  pillar(w,L-4.343)
  w.rect(0xb37a38,L-1.74,1.679,.041,2.818,2.477)
  w.rect(sun,12.745,1.594,.014,3.271,3.202)
  gate(w,12.758)
  pane(w,2.269,3.719,.059,1.099,3.62)
  pane(w,L-1.77,4.581,.068,1.358,1.241)
  for(const x of [5.965,8.981,12.656]){
    pane(w,x,4.967)
    if(x<11)pane(w,x,1.771)
  }
  music(w,4.912,14.384)
  mural(w)
  if(w.detail){
    for(const [j,label]of ['ДЕТСКАЯ','ШКОЛА','ИСКУССТВ'].entries()){
      caption(w,L-2.311,6.437-j*.341,.116,2.317,.335,label,'#976379',['#fff8e2','#f8eff9','#f8f6dd'][j])
    }
    caption(w,L-.694,6.179,.122,.983,.841,'№6','#976379','#fffff7')
    caption(w,L-.539,3.631,.114,.809,.248,'75','#175196','#fffdfa')
  }
}
export function festivalArt70(g,b,detail){
  const h=b.h
  for(let i=0;i<b.p.length/2;++i){
    const w=side(g,b,detail,b.p,i)
    w.rect(ivory,w.len*.5,h*.5,.002,w.len+.022,h)
    w.box(zinc,w.len*.5,h+.024,.037,w.len+.108,.081,.239)
    if(!i)south(w,b.arts70)
    else if(i===6)west(w)
    else if(i===1){
      for(const x of [1.761,4.534,7.364,10.05])for(const y of [1.821,4.967])pane(w,x,y)
      pillar(w,.746)
    }
    w.rect(zinc,w.len*.5,.173,.087,w.len,.375)
  }
  g.use('plain').horizontal(0x777976,b,h)
}

const clay=0xc68470,sand=0xece9df,plaster=0xdedbc8
function loggia(w,u,y,width,seed){
  const pitch=width/5
  w.box(seed%5?0xc2bbb0:0xe9e4dc,u,y+.536,.178,width-.114,.925,.348)
  w.rect(0x756963,u,y+1.768,.169,width-.17,1.569)
  if(seed%7!==1){
    officeGlass(w,8+seed%8,u,y+1.796,.312,width-.201,1.521,seed%3?0x99acb4:0x91a3ae)
    if(w.detail)for(let k=-2;k<=2;++k)w.rect(0xe4e1d7,u+k*pitch,y+1.813,.343,.066,1.6)
  }
  w.box(0xaea395,u,y+.059,.167,width,.151,.519)
  w.box(0xbab5af,u,y+2.656,.176,width,.207,.536)
}
function boarding(g,b,detail){
  const base=.759,h=(b.h-base-.393)/b.levels
  for(let i=0;i<b.p.length/2;++i){
    const w=side(g,b,detail,b.p,i),L=w.len
    w.rect(0x675c51,L*.5,base*.5,.014,L,base)
    const n=i%2?25:5,pitch=L/n,stair=b.porches.filter(p=>p.i===i)
    for(let j=0;j<n;++j)for(let f=0;f<b.levels;++f){
      const x=(j+.5)*pitch,y=base+h*f,main=i===3&&Math.abs(x-32.59)<3.406
      face(w,!f?0xdab6a5:0xeee9da,x,y+h*.5,.011,pitch+.015,h+.019,0,.941)
      if(i%2===0&&j!==2)continue
      if(!f&&main){
        w.rect(0x63554a,x,y+.984,.061,pitch+.013,2.77)
        continue
      }
      if(!f&&stair.some(p=>Math.abs(p.u-x)<1.956))continue
      if(i%2&&f&&[2,3,21,22].includes(j))loggia(w,x,y,pitch-.027,j+f)
      else pane(w,x,y+h*.478,.048,j%4?1.376:1.757,1.399)
    }
    if(i===3){
      w.box(0xaaa18f,32.594,3.051,.823,6.931,.267,1.767)
      for(const s of [-1,1])w.box(sand,32.594+s*3.149,1.497,.767,.37,3.023,1.512)
    }
    w.rect(0xdacdb8,L/2,b.h-.18,.017,L,.409)
    w.box(0x847970,L/2,b.h+.017,.044,L+.12,.114,.245)
  }
  g.use('plain').horizontal(0x807772,b,b.h)
}
// Small turquoise ceramic tiles and exposed grey stair columns.
function turquoise(g,b,detail){
  const base=.921,h=(b.h-base-.727)/b.levels
  for(let i=0;i<b.p.length/2;++i){
    const w=side(g,b,detail,b.p,i),L=w.len
    w.rect(0x747163,L*.5,base*.5,.014,L,base)
    const n=i%2?30:4,pitch=L/n,stair=b.porches.filter(p=>p.i===i)
    for(let j=0;j<n;++j)for(let f=0;f<b.levels;++f){
      const x=(j+.5)*pitch,y=base+h*f,column=stair.find(p=>Math.abs(p.u-x)<=pitch*.5)
      const tint=column?0x766663:j%4?0x94b3aa:0x9fb8af
      w.rect(0xd0cdc2,x,y+h*.5,.009,pitch+.015,h+.019)
      w.rect(tint,x,y+h*.5,.022,pitch-.069,h-.086)
      if(column){
        if(f>0)pane(w,x,y+.318,.059,1.235,.791)
      }else if(!f&&stair.some(p=>Math.abs(p.u-x)<1.956))continue
      else if(i%2===0&&j!==1&&j!==2)continue
      else if(i===1&&f&&(j%10===3||j%10===4||j%10===8))loggia(w,x,y,pitch-.033,j+f)
      else pane(w,x,y+h*.478,.048,j%3?1.374:1.715,1.383)
    }
    w.rect(0x849e9a,L/2,b.h-.349,.017,L,.734)
    w.box(0x676562,L/2,b.h+.017,.044,L+.12,.114,.245)
  }
  g.use('plain').horizontal(0x777976,b,b.h)
}
export function schoolNeighbour70(g,b,detail){
  if(b.id===1018)return turquoise(g,b,detail)
  if(b.id===1001)return boarding(g,b,detail)
  const base=.658,floor=(b.h-base-.492)/b.levels
  for(let i=0;i<b.p.length/2;++i){
    const w=side(g,b,detail,b.p,i),L=w.len
    w.rect(0x8e8072,L/2,.346,.007,L,.73)
    const n=Math.max(1,Math.round(L/3.461)),pitch=L/n,stair=b.porches.filter(p=>p.i===i)
    const joined=b.id===1009&&i<5,long=i===8||i===10||b.id===975&&i%2===0
    for(let j=0;j<n;++j){
      const x=(j+.5)*pitch
      for(let f=0;f<b.levels;++f){
        const y=base+f*floor,tint=f===b.levels-1?0xd4c0af:sand
        face(w,tint,x,y+floor/2,.009,pitch+.025,floor+.022,0,.948)
        if(joined&&y+floor<6.87)continue
        const entry=stair.find(p=>Math.abs(p.u-x)<pitch*.5+1.127)
        if(entry){
          if(Math.abs(entry.u-x)<=pitch/2&&f>0)pane(w,entry.u,y+.36,.044,1.469,1.319)
          continue
        }
        if(([6,9].includes(i)||b.id===975&&i%2===1)&&(j<1||j===n-1))continue
        const balcony=(i===5||long)&&(j%5===1||j%5===4)||joined&&(i===3||i===2)
        if(balcony&&f){
          w.rect(clay,x-pitch*.5,y+floor*.5,.024,.293,floor+.012)
          loggia(w,x,y,pitch-.224,i+f+j*7)
        }else pane(w,x,y+floor*.526,.058,j%3===0?2.151:1.591,1.438)
      }
    }
    w.rect(i===5||i===10?clay:plaster,L/2,b.h-.228,.027,L,.513)
    w.box(0x8b8780,L/2,b.h+.017,.042,L+.104,.116,.221)
    if(w.detail&&L>11)w.box(zinc,.151,b.h/2,.102,.136,b.h,.146)
  }
  g.use('plain').horizontal(0x857867,b,b.h)
}

const cream=0xded7c7,red=0xbf6642,sea=0x237179,water=0x2dabae
function clinic(g,b,detail){
  const u=b.doors.find(d=>d.festival70).festival70.u,h=b.h
  const orange=0xd73d22,yellow=0xf5c858,steel=0x614f53
  for(let i=0;i<b.p.length/2;++i){
    const w=side(g,b,detail,b.p,i),L=w.len
    w.rect(cream,L*.5,h*.5,.002,L,h)
    w.rect(steel,L*.5,.426,.009,L,.868)
    if(i===7){
      w.rect(orange,L*.5,h*.5,.021,L,h)
      const palette=[0xe9a557,0xb04e2d,0xc6734b,0xf1ba44,0x964a34,0xe3cdab]
      for(let j=0;j<12;++j)for(let k=0;k<3;++k)
        w.rect(palette[(j*j+4*k+j)%6],.317+k*.632,(j+.5)*h/12,.058,.622,h/12-.014)
      w.rect(0x392c2a,4.031,6.127,.067,3.519,5.206)
      for(let a=-1;a<=1;++a)for(let j=0;j<3;++j)w.rect(0x536478,4.031+a*1.153,4.411+j*1.708,.082,1.095,1.623)
      steps(w,u,b.doors.find(d=>d.festival70).stairs,true,0xaa8276)
      const top=3.294
      w.rect(0x9d3021,u,1.602,.106,4.391,3.156)
      doors(w,u,.449,.164,2.184,2.439,0x453531,0x7da0a8)
      w.box(orange,L*.5,top,1.061,L+.043,.648,2.167)
      w.box(ivory,L*.5,top+.248,1.106,L+.108,.117,2.216)
      w.box(steel,L*.5,top-.359,1.024,L+.077,.109,2.102)
      if(detail){
        caption(w,3.357,h-.443,.073,4.659,.634,'Здраväki','#d73d22','#fff6da')
        for(let j=0;j<9;++j)if(j%3===1||Math.floor(j/3)===1)
          w.rect(j%3?yellow:ivory,6.271+j%3*.204,h-.601+Math.floor(j/3)*.199,.146,.179,.176)
      }
    }else if(L>4){
      const front=i===9,n=Math.floor(L/(front?3.306:3.765))
      w.rect(front?orange:steel,L/2,8.179,.013,L,3.411)
      for(let j=0;j<n;++j)for(let f=0;f<3;++f){
        const x=L*(j+.5)/n,y=f*3.052+1.929
        if(!front&&!f&&j%3===0)continue
        pane(w,x,y,.07,front?2.151:1.415,1.423)
        if(front||f===2)w.rect(steel,x,y-.878,.078,front?2.442:1.621,.101)
      }
      if(front){
        w.box(orange,L/2,3.27,.303,L,.56,.694)
        w.box(ivory,L/2,3.508,.316,L,.109,.747)
      }
    }
    w.box(steel,L*.5,h-.039,.044,L+.104,.112,.227)
  }
  g.use('plain').horizontal(0x797065,b,h)
}
function hood(w,u){
  // The curved turquoise polycarbonate canopy follows the stairs.
  const steps=10,arch=a=>[u+1.235*Math.sin(a),3.485+.453*Math.cos(a)]
  for(let i=0;i<steps;i++){
    const [x,y]=arch((i/steps-.5)*Math.PI),[a,h]=arch(((i+1)/steps-.5)*Math.PI)
    w.batch.quad(i%2?water:0x42b1b8,w.point(x,y,.031),w.point(x,y-.361,2.911),w.point(a,h-.361,2.911),w.point(a,h,.031))
    if(w.detail)for(const d of [.131,1.421,2.906])w.bar(sea,[x,y-.125*d,d],[a,h-.125*d,d],.037)
  }
  for(const s of [-1,1]){
    for(const z of [.118,1.114,2.571])w.box(sea,u+s*1.217,1.678,z,.096,3.396,.101)
    w.bar(sea,[u+s*1.226,3.495,.102],[u+s*1.226,3.103,2.922],.043)
    w.box(sea,u+s*1.236,1.165,1.37,.09,.939,2.729)
  }
}
function tower(w,x,sideName){
  const tone=0xe0d4bc
  w.box(tone,x,7.383,.129,3.535,7.389,.383)
  for(const s of [-1,1])w.box(tone,x+s*1.677,5.486,.185,.379,11.148,.431)
  for(const y of [5.719,9.023]){
    w.rect(red,x,y+.088,.352,3.016,2.911)
    pane(w,x,y,.381,2.913,1.204)
    for(let i=-1;i<=1;++i)w.rect(cream,x+i*.663,y,.464,.047,1.195)
  }
  w.box(cream,x,10.921,.168,3.912,.357,.689)
  const apex=w.point(x,12.911,-1.62)
  const ring=[[-2,.621],[2,.621],[2,-3.837],[-2,-3.837]]
  for(let i=0;i<4;i++){
    const [a,d]=ring[i],[b,z]=ring[(i+1)%4]
    w.batch.quad(i%2?0x2d686f:sea,w.point(x+a,11.096,d),w.point(x+b,11.096,z),apex,apex)
  }
  w.cylinder(graphite,x,12.84,-1.62,.028,.642,.026,5)
  if(!w.detail)return
  caption(w,x,4.031,.446,3.285,.819,'Кафе   Фестиваль','#769747','#fff1dd')
  if(sideName)caption(w,x,7.012,.454,3.282,.937,'АВТОШКОЛА  ФАЭТОН','#e5b240','#34343e')
}
function brick(g,b,detail){
  const {h}=b
  for(let i=0;i<b.p.length/2;++i){
    const w=side(g,b,detail,b.p,i),L=w.len
    w.rect(cream,L*.5,h*.5,.002,L+.021,h)
    w.rect(0x74433b,L*.5,.333,.021,L,.731)
    const n=Math.max(1,Math.floor(L/3.033))
    for(let j=0;j<n;++j){
      const x=(j+.5)*L/n
      for(let f=0;f<2;++f){
        const y=2.132+3.337*f
        face(w,cream,x,y,.014,L/n+.023,2.936,0,.934)
        face(w,red,x-L/n*.406,y,.022,L/n*.18,2.912,0,.857)
        if(i===5&&!f&&Math.min(Math.abs(x-3.46),Math.abs(x-9.64))<2.774)continue
        if(L>3.74)pane(w,x+.138,y,.047,1.976,1.497)
      }
      w.rect(sea,x,h-1.583,.044,L/n+.036,3.211)
      if(detail)for(let k=0;k<8;++k)w.rect(0x355e66,x+(k-3.5)*L/(n*8),h-1.606,.076,.027,3.123)
      if(n>1)pane(w,x,h-1.644,.101,1.021,1.27)
    }
    for(const y of [3.683,7.135])w.box(cream,L/2,y,.066,L+.081,.203,.294)
    w.box(0x34565d,L/2,h-.011,.084,L+.129,.107,.253)
    if(i===5){
      const cafe=b.doors.find(d=>d.festival70.key==='festival'),classes=b.doors.find(d=>d.festival70.key==='faeton')
      const a=cafe.festival70.u,u=classes.festival70.u
      w.rect(0x5d493b,a,1.965,.037,3.198,3.44)
      tower(w,a,false)
      tower(w,L-1.934,true)
      doors(w,a,.741,.073,1.603,2.445,graphite,0x596062)
      steps(w,a,cafe.stairs,true,0x92685a)
      w.box(cream,a,3.531,.556,3.793,.276,1.228)
      w.rect(0x81786e,u,1.973,.087,2.616,3.411)
      doors(w,u,.865,.164,1.741,2.459,0x375860,0x6a8b8d)
      steps(w,u,classes.stairs,true,0x9b8a78)
      hood(w,u)
      w.box(cream,u,8.429,.163,2.588,4.262,.316)
      w.rect(red,u,8.489,.337,1.903,3.692)
      pane(w,u,8.406,.374,1.003,2.498)
      w.ring(cream,u,6.557,.359,.541,0,14)
      w.ring(sea,u,6.557,.371,.416,0,14)
      if(detail){
        caption(w,u+1.764,4.021,.239,2.104,.391,'ФАЭТОН','#9a4f3d','#fff3df')
        caption(w,u-1.941,4.004,.243,2.981,.458,'Смарт клуб','#973650','#fff1df')
      }
    }else if(i===6){
      w.box(cream,1.67,5.513,.091,3.301,10.989,.239)
      for(const y of [5.719,9.023])pane(w,1.695,y,.257,2.513,1.192)
      w.rect(red,1.67,1.792,.236,2.947,3.381)
      if(detail)caption(w,1.64,4.012,.288,3.094,.668,'Фестиваль','#759446','#fff1ee')
    }
  }
  g.use('plain').horizontal(0x38656a,b,h)
}
export function schoolShops70(g,b,detail){
  if(b.id===19326)return tyres(g,b,detail)
  if(b.id===7957)return clinic(g,b,detail)
  if(b.id===10625)return brick(g,b,detail)
}

function tyres(g,b,detail){
  // The shop is the small doorway under the left end of the frieze.
  // Vehicle shutters further north are not interactive entrances.
  const h=b.h
  for(let i=0;i<b.p.length/2;++i){
    const w=side(g,b,detail,b.p,i),L=w.len
    w.rect(red,L/2,h/2,.006,L+.022,h)
    w.rect(0x714338,L/2,.423,.014,L,.866)
    w.rect(0xbaa98c,L/2,h-2.484,.012,L,2.594)
    w.box(graphite,L/2,h-.112,.097,L+.233,.271,.292)
    if(i===1){
      for(const x of [3.012,L-2.058]){
        const width=x<10?6.071:4.221
        face(w,0xe3c584,x,h*.5,.029,width,h,0,.936)
        pane(w,x,h-.241*h,.104,2.142,3.911)
        w.box(0xcab381,x,h-.101,.073,width+.153,.257,.47)
      }
      for(let j=0;j<12;++j){
        const x=7.878+j*2.849
        w.rect(0xb9c0bc,x,h-1.947,.035,2.822,1.874)
        if(j>=1&&j<=4)w.rect(0x87999e,x,h-1.947,.052,2.698,1.833)
      }
      for(const x of [11.297,15.137,19.151,23.333,27.133])pane(w,x,2.311,.088,2.381,2.051)
      for(const x of [9.147,13.153,17.146,21.163,25.137,29.085,35.131,41.023])
        w.box(0x938777,x,h/2,.108,.468,h,.274)
      for(const x of [32.03,38.081]){
        w.rect(0x282624,x,2.316,.064,4.889,4.638)
        for(let j=0;j<19;++j)w.rect(0x4c3733,x,.153+j*.225,.104,4.782,.203)
        if(x<34){
          w.rect(0x907972,x+.591,1.209,.128,1.324,2.411)
          w.rect(0x392c2b,x+.591,1.176,.139,1.124,2.306)
        }
        w.rect(0x868889,x,4.03,.161,1.316,.174)
      }
      const d=b.doors.find(d=>d.id===1752),u=d.festival70.u
      w.rect(0x754133,u,2.686,.056,3.123,4.985)
      doors(w,u,.422,.098,1.615,2.547,0x44332f,0x5d6365)
      steps(w,u,d.stairs,true,0x977363)
      w.box(0x292c2d,23.517,5.691,.254,35.673,1.242,.533)
      if(detail){
        w.ring(0x309467,6.657,5.676,.554,.508,0,15)
        w.bar(ivory,[6.373,5.682,.573],[6.563,5.498,.573],.05)
        w.bar(ivory,[6.563,5.498,.573],[6.958,5.907,.573],.05)
        caption(w,11.774,5.67,.536,9.174,1.106,'Колёса Даром','#252829','#57d497')
        caption(w,21.483,5.674,.536,8.898,.843,'ШИННЫЙ ЦЕНТР','#252829','#fffefa')
        caption(w,29.382,5.674,.538,6.717,.848,'ШИНОМОНТАЖ','#252829','#efeeed')
        caption(w,37.044,5.674,.539,7.636,.899,'IKON TYRES','#252829','#fdfbf4')
      }
    }else if(i===3){
      for(let j=0;j<9;++j){
        const x=(j+.5)*L/9
        w.box(0x855446,x-L/18,5.313,.127,.483,8.916,.282)
        w.ring(0x826055,x,h-2.484,.052,1.036,0,16)
        w.ring(0x493834,x,h-2.484,.073,.841,0,16)
      }
    }else{
      w.rect(0xc5ac71,L*.5,h*.5,.053,L,h)
      pane(w,L*.5,6.72,.135,2.38,4.08)
    }
  }
  g.use('plain').horizontal(0x77716b,b,h)
}
