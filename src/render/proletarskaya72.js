import {edge} from '../geo/blocks.js'
import {tileUV} from './district-textures.js'
import {residenceSeed} from './home-lights.js'
import {roofFrame,roofs} from './district-roofs.js'
import {venueWall,caption,doors,steps} from './venue-parts.js'
import {glazing} from './suburb-venues41.js'
import {entryWalk} from './entry-walk45.js'
import {bays} from './grade-bands52.js'

const ivory=0xe7e2d6,white=0xf5f2e7,cream=0xe4c88f,iron=0x453e39
const red=0xb15b47,brick=0xc76b49,dark=0x794139,blue=0x345ea2,cement=0xa79988

function image(w,x,y,d,width,h,c,n=1,light=0){
  const pt=(i,j)=>w.point(x+i*width,y+j*h,d)
  w.g.use('district').quad(c,pt(-.5,-.5),pt(.5,-.5),pt(.5,.5),pt(-.5,.5),tileUV(n,light))
}
function bricks(w,x,b,t,L,d,col){
  const rows=Math.max(1,Math.round((t-b)/3)),h=(t-b)/rows
  bays(L,(u,l)=>{
    for(let i=0;i<rows;i++)image(w,u+x,b+(i+.5)*h,d,l,h,col)
  },3.38)
}
function homeGlass(w,x,y,d,width,h,seed,bay=false){
  if(w.detail)w.rect(0x9e8e75,x,y,d,width+.122,h+.128)
  image(w,x,y,d+.017,width,h,white,(bay?30:20)+seed%10,seed)
  if(!w.detail)return
  if(bay)for(let k=1;k<5;k++)w.rect(ivory,x+width*(k/5-.5),y,d+.043,.052,h)
  w.box(0xd2c7af,x,y-h/2,d+.065,width+.065,.068,.142)
}

function flats(w,L,i){
  const b=w.b,h=b.h,north=b.id===10507,side=b.id===10508
  const road=!side&&!north&&i===8,high=h-3.68,rise=high/(b.levels-1)
  bricks(w,0,3.682,h,L,0,north||!road?ivory:cream)
  // Windows along the six-storey wing: two paired staircase lights
  // alternate with a projecting glazed loggia and a brick pilaster.
  const span=road?14.34:12.409
  const count=road?5:Math.max(1,Math.floor((L+.625)/span))
  const width=L/count
  const flatEnd=L<7.7||(side&&i===3)||(!north&&!side&&i===1)
  const tint=north?brick:cream
  if(!flatEnd)for(let j=0;j<count;j++){
    const u=j*width,wide=width>10.23
    const bay=wide&&(road||side||i!==4&&i!==1),x=u+width*(road?.392:.642),bw=Math.min(5.263,width*.363)
    if(wide)bricks(w,u+width*(road?.667:.059),3.688,h,width*.217,.018,tint)
    if(bay){
      const base=3.649
      w.box(0x967f6a,x,(h+base)/2,.263,bw+.339,h-base,.516)
      bricks(w,x-bw/2,base,h,bw,.544,tint)
      for(const s of [-1,1])w.box(0xbfb5a4,x+s*(bw/2+.065),(h+base)/2,.282,.136,h-base,.622)
      w.box(0x79443b,x,h-.019,.278,bw+.487,.222,.91)
      if(road&&(j===0||j===2||j===4)){
        const apex=h+1.546,q=w.point(x,apex,.699)
        w.batch.quad(ivory,w.point(x-bw/2,h,.699),w.point(x+bw/2,h,.699),q,q)
        w.batch.quad(brick,w.point(x-bw/2+.562,h+.067,.714),w.point(x+bw/2-.562,h+.067,.714),
          w.point(x,apex-.29,.714),w.point(x,apex-.29,.714))
        for(const s of [-1,1]){
          const a=x+s*(bw/2+.291)
          w.bar(dark,[a,h,.797],[x,apex+.07,.797],.102,4)
          w.batch.quad(0x3e5270,...(s===-1?[[a,h,.779],[x,apex,.779],[x,apex,-2.61],[a,h,-2.61]]:
            [[a,h,-2.61],[x,apex,-2.61],[x,apex,.779],[a,h,.779]]).map(v=>w.point(...v)))
        }
        w.arch(ivory,x,h+.044,.739,1.017,.665)
        w.arch(0x5d554c,x,h+.046,.759,.731,.504)
      }
    }
    const xs=bay?(road?[.103,.69,.879]:[.122,.317]):width>6.61?[.243,.7]:[.5]
    for(let k=1;k<b.levels;k++){
      const y=3.654+(k-.477)*rise,seed=residenceSeed(b.id,i,j,k)
      if(bay)homeGlass(w,x,y,.575,bw-.133,1.735,seed,true)
      for(const [a,f]of xs.entries())
        homeGlass(w,u+f*width,y,.044,f===.69?1.151:1.829,1.575,seed+a+3)
      if(w.detail&&wide&&seed%16===3){
        w.box(0xb8afa0,u+width*.031,y-.765,.29,.744,.586,.466)
        w.rect(0x605e58,u+width*.026,y-.764,.534,.417,.409)
      }
    }
    if(road||j%2)w.box(blue,u+.081,h*.498,.117,.127,h,.122)
  }
  w.box(0xa8593d,L/2,h-.189,.089,L,.336,.195)
  w.box(dark,L/2,h+.012,.109,L,.152,.246)
}
function underpass(w,i,L){
  const q=w.b.crossing72
  const cut=q&&(i===0||i===2)
  const section=(a,b)=>{
    bricks(w,a,0,3.686,b-a,.001,w.b.id===10507?brick:red)
    w.rect(dark,(a+b)*.5,.456,.025,b-a,.941)
  }
  if(!cut)return section(0,L)
  const [a,b]=i===2?[q.start,q.end]:[q.back,q.finish]
  section(0,a)
  section(b,L)
  w.rect(brick,(a+b)/2,(q.base+3.696)/2,.017,b-a,3.696-q.base)
  w.rect(0x733e34,(a+b)/2,q.base+.049,.036,b-a+.18,.106)
  if(i===2){
    const wall=(p,y)=>[p.x,y,p.z]
    for(const [x,z]of [[q.a,q.d],[q.c,q.b]]){
      const p=[wall(x,-.088),wall(z,-.088),wall(z,q.base),wall(x,q.base)]
      w.batch.quad(0x985442,...p)
      w.batch.quad(0x985442,...p.reverse())
    }
    w.batch.quad(0x978577,...[q.a,q.d,q.c,q.b].map(p=>wall(p,q.base)))
    if(w.detail)for(const d of [-2.38,-8.712])w.box(0xf3e7d0,(a+b)/2,q.base-.044,d,.165,.053,.693)
  }
}
function home(w,d){
  const x=d.porch.u
  const s=w.g.world.sites.courtyardSteps.find(p=>p.porch===d.porch)
  steps(w,x,s,false)
  w.rect(iron,x,1.411,.091,1.552,2.273)
  w.rect(0x634039,x,1.405,.112,1.138,2.222)
  w.box(iron,x,2.681,.692,2.157,.143,1.442)
  w.box(blue,x,2.672,1.408,2.161,.145,.075)
  if(w.detail){
    w.box(0xd3c0ac,x+.46,1.235,.197,.038,.391,.088)
    w.rect(0xd5ccbd,x-1.11,1.698,.091,.516,.706)
    caption(w,x,2.359,.167,.674,.251,'№ '+d.porch.stairNo,'#2b476f')
  }
}

function sideFlight(w,d,label,bg){
  const x=d.proletarskaya72.u,clinic=d.proletarskaya72.key==='equipment'
  const {start:a,depth:b,height:h,shift:z,half,count:n}=d.stairs
  const side=clinic?0xbb7363:0xdc8f93,front=z+half
  w.box(side,x,h/2,z,2*a,h,half*2)
  w.rect(iron,x,h+1.062,.087,1.35,2.124)
  w.box(0xbcb2a6,x+.424,h+.942,.149,.061,.428,.121)
  w.box(0x726760,x,h+2.331,z,2*a+.461,.153,2*z+.183)
  for(const u of [x-a,x+a])w.box(side,u,h+1.132,front-.093,.221,2.265,.21)
  const stride=(b-a)/n
  for(let i=0;i<n;i++){
    const u=x+a+(i+.5)*stride,y=h*(1-i/n)
    w.box(cement,u,y/2,z,stride+.007,y,half*2)
    if(w.detail)w.rect(side,u,y/2,front+.028,stride+.009,y+.023)
  }
  for(const v of [z-half+.009,front+.052]){
    for(const y of [.467,.988])w.bar(iron,[x+a,h+y,v],[x+b,y,v],.027,5)
    for(let i=0;i<=n;i+=w.detail?2:4){
      const f=i/n,u=x+a+f*(b-a)
      w.cylinder(iron,u,h*(1-f),v,.025,1.011,.025,5)
      if(w.detail&&i<n)w.ring(iron,u+.115,h*(1-f)+.66,v,.127,.106,7)
    }
  }
  for(const y of [.475,.988])w.bar(iron,[x-a,h+y,front],[x+a,h+y,front],.029)
  caption(w,x,h+1.78,front+.057,clinic?2.871:1.757,.567,label,bg)
}

function flatsBase(w,L,i){
  const b=w.b
  underpass(w,i,L)
  const all=b.doors.map(d=>({d,p:d.proletarskaya72||d.porch})).filter(({p})=>p?.i===i)
  const opening=b.crossing72
  const centers=i===2&&opening?[opening.start,opening.end]:i===0&&opening?[opening.back,opening.finish]:[Infinity,Infinity]
  if(b.id===10512&&i===8)retailRow(w)
  else if(i!==3||b.id!==10508){
    const n=Math.floor(L/3.2)
    for(let j=0;j<n;j++){
      const u=(j+.5)*L/n
      if(u>centers[0]-1&&u<centers[1]+1||all.some(({p,d})=>u>p.u-2.327&&u<p.u+(d.stairs?.side?d.stairs.depth+.79:2.259)))continue
      if(b.id===10512&&(i===1||i===2)||b.id===10507&&i===1)continue
      const high=b.id===10507||b.id===10508
      glazing(w,u,high?2.483:1.943,.061,1.612,high?1.267:1.676,3,ivory)
      if(w.detail&&high)for(let k=-3;k<=3;k++)w.rect(0x6a6561,u+k*.206,2.483,.153,.025,1.303)
    }
  }
  for(const {d,p}of all){
    if(d.porch){home(w,d);continue}
    const k=p.key,u=p.u,s=d.stairs
    if(k==='salon'||k==='equipment')sideFlight(w,d,k==='salon'?'НИКОЛЬ':'Эталон-Мед',k==='salon'?'#af341d':'#732e2b')
    if(k==='watch'||k==='angler'){
      const watch=k==='watch'
      steps(w,u,s,false)
      doors(w,u,s.height,.163,1.374,2.061,watch?iron:ivory)
      const roof=s.height+2.345
      w.box(blue,u,roof,.529,s.half*2+.394,.112,1.341)
      for(const side of [-1,1]){
        const x=u+side*s.half
        if(watch){
          const post=x+side*.029
          w.box(red,post,s.height*.5,s.start*.5,.087,s.height,s.start)
          w.bar(red,[post,s.height,s.start],[post,.019,s.depth],.055,4)
        }
        w.bar(iron,[x,s.height,1.101],[x,roof,1.101],.06)
        w.bar(iron,[x,s.height+.939,1.101],[x,.939,s.depth],.029)
        w.bar(iron,[x,0,s.depth],[x,.944,s.depth],.029)
        if(w.detail){
          for(let j=0;j<4;j++)w.bar(iron,[x,s.height,1.1-.279*j],[x,roof,1.1-.279*j],.014,4)
          w.bar(iron,[x,roof,1.1],[x,s.height,0],.024,4)
          w.bar(iron,[x,s.height,1.1],[x,roof,0],.024,4)
        }
      }
      caption(w,u,roof-.245,1.256,s.half*2+.129,.562,watch?'ЧОП  ОХРАНА':'ПРИВАЛ',
        watch?'#426988':'#962919',watch?'#f2eade':'#ffdf75')
    }
  }
}

function retailRow(w){
  const {ortho,maks,parcel,cheese}=w.g.world.sites.proletarskaya72.gates
  const entries=[[ortho,'ОртоЛайф','#417d46',5.876],[maks,'МАКСАВИТ','#a82e28',4.338],
    [parcel,'Яндекс Маркет','#9b281d',4.965],[cheese,'СЕРНУРСКИЙ','#cd8e22',4.161]]
  for(const [d,t,bg,width]of entries){
    const x=d.proletarskaya72.u
    w.rect(0x704237,x,1.589,.057,width+.03,3.126)
    doors(w,x,.059,.139,1.41,2.354,ivory)
    for(const k of [-1,1]){
      const ww=(width-1.534)/2
      glazing(w,x+k*(.747+ww*.5),1.571,.092,ww-.167,1.683,2,ivory)
    }
    w.box(dark,x,2.869,.527,width,.672,.979)
    caption(w,x,2.882,1.041,width-.028,.663,t,bg)
  }
  glazing(w,29.272,1.882,.078,1.686,1.067,2,ivory)
  caption(w,29.272,2.883,.143,3.352,.673,'OZON','#714174')
  glazing(w,41.914,1.573,.089,2.619,1.64,3,ivory)
  caption(w,41.953,2.88,.989,2.945,.684,'МЕДТЕХНИКА','#b13226')
  if(w.detail){
    caption(w,4.852,2.39,1.042,2.223,.281,'МАРИСУВЕНИР','#945535')
    caption(w,38.77,2.334,1.042,2.174,.322,'РУКОДЕЛЬНИЦА','#77292f')
    caption(w,13.03,2.727,.111,.648,.402,'40','#29517d')
  }
}

function annex(w,L,i){
  bricks(w,0,0,3.719,L,.001,red)
  w.rect(0x88392b,L/2,.137,.031,L,.294)
  w.box(blue,L*.5,3.743,.151,L+.356,.137,.375)
  if(i===5||i===0||i===4)w.box(0xc53226,L*.5,3.296,.295,L+.427,.773,.697)
  if(i===0){
    caption(w,L*.49,3.277,.674,6.063,.698,'ФерМама','#b63822','#f7eee2')
    w.rect(0x9a3726,L*.5,1.71,.033,L-.11,2.284)
    for(let k=0;k<4;k++){
      const u=(k+.5)*L/4
      w.rect(0xb75639,u,1.682,.059,2.685,2.172)
      w.ring(0xe4c695,u,1.724,.077,.852,.798,16)
      if(w.detail)caption(w,u,1.685,.099,1.751,.415,['МЯСО','ГОВЯДИНА','КУРИЦА','СВИНИНА'][k],'#963126')
    }
    return
  }
  if(i!==5)return
  const {april,meat}=w.g.world.sites.proletarskaya72.gates
  for(const [j,x]of [2.4,6.226,9.786,13.421,16.494].entries()){
    const width=j===4?1.434:2.144
    const reveal=j<4?.771:.117
    // Rounded heads, inset dark panes and an iron grille across each arch.
    w.arch(ivory,x,.747,reveal,width,1.864,.48)
    w.arch(0x423e37,x,.837,reveal+.022,width-.147,1.679,.416)
    glazing(w,x,1.512,reveal+.048,width-.209,1.249,1,0x423f3a,0x9c9d98)
    if(j<4){
      w.box(red,x,1.391,.332,3.672,2.761,.748)
      w.box(0xb06854,x,.522,.781,3.611,.069,.081)
    }
    if(!w.detail)continue
    for(let k=-3;k<=3;k++)w.rect(0x423c33,x+k*width*.116,1.512,reveal+.142,.027,1.294)
    for(let k=-1;k<=1;k++)w.ring(iron,x+k*width*.274,1.21,reveal+.161,width*.127,width*.111,9)
  }
  w.box(blue,14.95,1.56,.126,.112,3.132,.135)
  for(const d of [april,meat]){
    const x=d.proletarskaya72.u,s=d.stairs,pharmacy=d===april
    steps(w,x,s,false)
    const col=pharmacy?0x2d4376:0xb12e25
    w.rect(col,x,s.height+1.074,.133,1.524,2.209)
    w.rect(iron,x,s.height+1.094,.157,.028,2.163)
    w.box(0xddd4c7,x-.115,s.height+1.03,.185,.048,.29,.081)
    w.box(0xbd2e25,x,3.206,.989,4.942,.78,2.041)
    caption(w,x,3.198,2.053,4.885,.706,pharmacy?'АПРЕЛЬ':'ФерМама','#c3342a')
  }
  w.box(0xe8dfce,21.704,1.779,1.536,.736,2.532,.647)
  w.box(0x9a826b,21.704,1.613,1.536,.761,.033,.661)
}

export function proletarskayaWalls72(g,b,detail){
  const wing=b.id===20027
  const shared=b.id===10508?3:b.id===10512?1:wing?3:null
  for(let i=0;i<b.p.length/2;i++){
    const e=edge(b.p,i),w=venueWall(g,b,detail,e)
    if(i===shared){
      if(b.id===10508)bricks(w,0,19.719,b.h,e.length,0,ivory)
      continue
    }
    if(wing)annex(w,e.length,i)
    else{
      flats(w,e.length,i)
      flatsBase(w,e.length,i)
    }
  }
  roofs(g,b,{frame:roofFrame(b),roofTile:10,hip:true,cap:0x385478,soffit:0x734333,peak:b.roofHeight||0},detail)
  if(detail)for(const d of b.doors)entryWalk(g,d.porch||d,b,!!d.porch)
}
