import {medicalRows} from '../geo/medical-lane65.js'
import {Wall} from './masonry.js'
import {panel} from './retail-base.js'
import {caption,doors,steps,venueWall} from './venue-parts.js'
import {bays} from './grade-bands52.js'
import {residenceSeed} from './home-lights.js'

const ivory=0xefe1c4,clay=0xb38264,slate=0x46474b,brick=0x685352,brown=0x423739
const bright='#f9f8ed',red='#c8322d',grey='#46474b',yellow='#ffd952'

// The return on each end is a blind buff wall with two dark brick strips.
// The tower has eight rows of flats above the continuous shop plinth.
export function medicalWall65(g,b,e,i,detail,face){
  const front=i===3,rear=i===1,L=e.length,H=b.h
  const w=venueWall(g,b,detail,e),f=new Wall(g.use('district'),e.x,e.z,e.angle)
  const base=4.21,pitch=(H-base-.34)/8
  const strips=front||rear?30:8,stride=L/strips
  for(let j=0;j<strips;j++){
    const u=stride*(j+.5),end=!front&&!rear
    const light=end?j!==2&&j!==5:j%3===0,glazed=!end&&j%3===2
    const tint=light?ivory:glazed?slate:clay
    const extent=glazed?.021:.097
    const feature=j%6===2||j%6===3
    for(let k=0;k<8;k++){
      const lo=base+k*pitch,y=lo+pitch/2
      face(f,1,tint,u,y,extent,stride+.007,pitch+.01,.975)
      if(end)continue
      const code=residenceSeed(b.id,i,j,k)
      const width=glazed?2.492:1.602,h=glazed?2.113:1.574
      const center=y+.053
      w.rect(brown,u,center,extent+.037,width+.183,h+.182)
      face(f,(glazed?30:20)+code%10,glazed?0xb7bdbe:0xc2bdb3,u,center,extent+.061,width,h,.975,code)
      if(!detail)continue
      w.rect(0x9d8b7b,u,center-h*.5,extent+.076,width+.125,.064)
      if(glazed){
        w.rect(0x3e3735,u,center,extent+.093,.064,h)
        w.rect(0x52463f,u,center-h*.225,extent+.086,width,.069)
      }else if(k<6&&code%19===3){
        w.box(0xc5c3b6,u+1.273,y-.577,.286,.717,.422,.309)
        w.rect(0x777979,u+1.184,y-.577,.453,.424,.321)
      }
    }
    if(!end){
      for(const s of [-1,1])w.box(ivory,u+s*(stride/2-.138),(base+H)/2,.132,.276,H-base,glazed?.299:.233)
    }
    const crown=feature&&!end?.589:.214
    w.box(ivory,u,H-.338+crown/2,.137,stride+.003,crown,.365)
    w.rect(0x89796a,u,H-.332+crown,.331,stride,.067)
    face(f,1,brick,u,base/2,0,stride+.011,base)
    w.rect(0x524840,u,.165,.04,stride,.33)
  }
  if(front)return street(w,L)
  bays(L,(u,l)=>{
    w.box(slate,u,3.737,.084,l,.949,.235)
    if(!rear||b.doors.some(d=>d.porch&&Math.abs(d.porch.u-u)<2.359))return
    w.rect(brown,u,1.996,.054,1.684,1.93)
    panel(w,9,u,1.996,.075,1.53,1.79,0x899093)
  },3.54)
}

function street(w,L){
  const list=w.b.doors.filter(d=>d.medical65||d.tap63)
  const at=d=>(d.medical65||d.tap63).u
  for(const [a,end,c] of [[0,46.21,slate],[46.21,L,0xc8322d]]){
    bays(end-a,(dx,l)=>{
      w.box(c,a+dx,3.726,.498,l,.979,1.155)
      w.rect(0x383432,a+dx,3.233,1.079,l,.057)
      if(w.detail)w.rect(0x5c4041,a+dx-l/2,3.732,1.08,.015,.931)
    },1.47)
  }
  bays(L,(x,l)=>{
    if(list.some(d=>Math.abs(at(d)-x)<(d.id===2180?3.15:2.41)))return
    w.rect(brown,x,1.844,.064,1.737,2.112)
    panel(w,9,x,1.844,.087,1.573,1.976,0x798486)
    if(!w.detail)return
    const jamb=x>30&&x<43?0x448568:0x493937
    for(const dir of [-1,1])w.rect(jamb,x+dir*.82,1.846,.111,.078,2.16)
    w.rect(jamb,x,2.399,.107,1.621,.058)
    if(x<46.21){
      w.box(0x574843,x,.241,.235,2.032,.379,.372)
      for(let j=0;j<9;j++)w.rect(0x413331,x+j*.214-.856,.237,.439,.018,.402)
    }
    w.rect(0x423735,x,1.588,.118,.053,1.421)
    w.box(0x524641,x,.78,.142,1.766,.061,.284)
  },3.708)
  for(const d of list){
    const u=at(d),large=d.id===2180
    const span=large?3.089:2.261,c=large?0xc52c2c:0x514342
    steps(w,u,d.stairs,false,0xbfb5a4)
    for(const s of [-1,1]){
      const x=u+s*(span/2+.198)
      w.box(c,x,1.625,.441,.388,3.25,.875)
      if(w.detail&&!large)for(let k=0;k<21;k++)w.rect(0x786960,x,.1+k*.153,.889,.388,.013)
    }
    w.rect(0x463738,u,1.765,.138,span,2.934)
    doors(w,u,d.stairs.height,.156,large?2.206:1.269,2.559,brown,0x8e958d,large?2:1)
    if(!w.detail)continue
    w.cylinder(0xfee8b9,u,3.19,.531,.13,.033,.125,8)
    if(!large){
      // End rails sit entirely outside the walkable width of each flight.
      const iron=0x666f76,z=d.stairs.start,r=u+d.stairs.half+.09
      for(const depth of [.354,z+.033])w.cylinder(iron,r,.45,depth,.028,.912,.028,5)
      for(const y of [.568,.937])w.bar(iron,[r,y,.271],[r,y,z+.124],.046)
      w.box(0x735446,u-.412,1.227,.222,.245,2.032,.064)
      w.rect(0x523632,u,2.244,.236,1.266,.101)
      if(d.id===7518||d.id===9304){
        w.box(0x393336,u-1.416,.292,1.162,.343,.584,.339)
        w.rect(0x94662a,u-1.416,.312,1.341,.278,.437)
        for(let j=-1;j<2;j++)w.rect(0x352d23,u-1.416+j*.075,.312,1.35,.03,.458)
      }
    }
    if(d.id===2180)caption(w,u-1.339,1.498,.211,.43,.305,'OZON','#2557b8')
    else if(d.id===9305)w.rect(0x1997bc,u,.663,.222,1.006,.659)
    else w.rect(0xc6b797,u+.156,1.631,.225,.407,.295)
  }
  if(!w.detail)return
  // White parking dividers stop short of the through drive. The crossing
  // is in the open interval between the first and the second parking rows.
  const mark=(a,c,b,d,width,height)=>{
    const [x,,z]=w.point(a,0,c),[u,,v]=w.point(b,0,d)
    w.g.use('details').strip(0xe2dbca,x,z,u,v,width,height,3.588,.06)
  }
  for(const [u,n] of medicalRows)for(let k=0;k<=n;k++){
    const x=u+(k-n*.5)*2.84
    mark(x,10.384,x,16.029,.073,.018)
  }
  for(let k=0;k<6;k++){
    const x=32.139+k*.795
    mark(x,10.411,x,15.992,.442,.020)
  }
  const sign=(x,l,name,ink=bright,bg=grey,h=.713,y=3.726)=>caption(w,x,y,1.122,l,h,name,bg,ink)
  sign(6.713,3.118,'СЕРНУРСКИЙ',yellow,grey,.361,3.927)
  sign(6.713,3.118,'СЫРЗАВОД',yellow,grey,.359,3.545)
  sign(10.186,2.81,'ЙОЛА-маркет')
  sign(18.53,6.097,'МЕДВЕДЕВСКОЕ',yellow)
  sign(24.012,2.631,'БЫТ ХИМИЙ КЕВЫТ','#25304b',bright,.279)
  sign(29.738,4.071,'Плёс')
  sign(34.15,2.851,'МАГАЗИН БЫТОВОЙ ХИМИИ','#25304b',bright,.278)
  sign(39.068,4.135,'Здравсити')
  sign(42.504,2.215,'АПТЕКА',bright,grey,.49)
  w.rect(0x29b973,44.381,3.736,1.116,.267,.792)
  w.rect(0x29b973,44.381,3.736,1.132,.792,.267)
  sign(84.974,3.859,'OZON',bright,red)
  sign(95.701,5.962,'М  МАГНИТ',bright,red,.785)
  w.rect(0xdfb049,35.6,4.257,.248,14.01,.054)
  caption(w,1.76,3.012,.133,1.647,.396,'Медицинская 11','#233f78',bright)
  caption(w,L*.49,6.166,.394,.852,.688,'11','#1d4e99')
}
