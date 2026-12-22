import {side,face,sash,soffitLamp} from './academic-base.js'
import {caption,doors,steps} from './venue-parts.js'
import {panel} from './retail-base.js'
import {residenceSeed} from './home-lights.js'

const ivory=0xefe9dc,linen=0xd4c9b3,iron=0x473d35,ash=0x7d716a
const honey=0xd6a461,cream=0xe6d7bd,maroon=0x7a3335

function windowPane(w,x,y,d,width,floor,slot,glazed=false){
  const k=residenceSeed(w.b.id,slot,floor,slot*3+floor)
  const h=glazed?1.683:1.381
  const trim=k%9===1?0x9d8b74:ivory
  w.rect(iron,x,y,d,width+.153,h+.161)
  face(w,k%3?0xc0beba:0xafb3b5,x,y,d+.017,width,h,(glazed?30:20)+k%10,.97,k)
  if(!w.detail)return
  const n=glazed?5:width>1.82?3:2
  for(let i=0;i<=n;i++)w.rect(trim,x+width*(i/n-.5),y,d+.051,.048,h+.059)
  for(const s of [-1,1])w.rect(trim,x,y+s*h*.5,d+.059,width+.06,.059)
  if(glazed||k%7===1)w.rect(trim,x,y+h*.236,d+.054,width,.043)
  w.box(linen,x,y-h*.5-.056,d+.033,width+.243,.076,.187)
}
function loggia(w,x,y,d,width,base,floor,j,tone,modern){
  const k=residenceSeed(w.b.id,floor,j,77)
  const col=modern?tone:[0xbfb8a7,0xa3a59b,0xccc6ad,0xaba58e,0xb8ab9c,0x9d825e][k%6]
  w.box(col,x,base+.575,d*.5,width,1.176,d)
  w.box(ash,x,base+.04,d*.5,width+.113,.099,d+.105)
  if(!modern&&k%7===2){
    windowPane(w,x-.324,y+.03,.07,1.552,floor,j)
    if(w.detail)for(let l=-6;l<=6;l++)w.rect(0x73695d,x+l*width/14,base+.613,d+.014,.021,.983)
    return
  }
  w.box(0x7c7669,x,base+2.012,d*.5,width,1.696,d-.04)
  windowPane(w,x,base+1.972,d+.013,width-.143,floor,j,true)
  if(!w.detail)return
  if(!modern){
    for(let k=1;k<7;k++)w.rect(0x746e64,x,base+.159*k,d+.008,width,.014)
  }else face(w,cream,x,base+.577,d+.014,width,1.034,1,.948)
  for(const s of [-1,1])w.box(cream,x+s*(width*.5-.035),base+1.975,d*.492,.075,1.829,d)
}
function flats(w,i){
  const b=w.b,L=w.len,H=b.h,n=b.levels
  const modern=b.id===19241||b.id===2538,med9=b.id===1281,old=b.id===2366
  const faces=b.porches?.filter(p=>p.i===i)||[]
  const wide=L>25
  const paper=modern?(b.id===19241?honey:0xd9bf9f):old?0xd4caba:med9?0xccbfac:0xcbbca3
  const foot=modern?maroon:old?0x93806a:0x8c7d68
  const bottom=modern?1.056:.94,depth=(H-bottom-.305)/n
  const amount=wide?(med9?22:b.id===1275?19:old?12:b.id===19241?15:12):4
  const pitch=L/amount
  for(let j=0;j<amount;j++){
    const u=pitch*(j+.5)
    let tone=paper
    const stair=faces.find(p=>Math.abs(p.u-u)<=pitch*.502)
    const bay=modern&&!stair&&wide&&(b.id===19241?[1,4,8,11,13]:[0,3,7,10]).includes(j)
    const return9=med9&&!wide&&i===1&&(j===1||j===2)
    const terrace=!modern&&!old&&!stair&&(wide?(!faces.length?j%4===0||j%4===3:j%5===1):return9&&j===1)
    if(modern&&wide&&(stair||j===6))tone=b.id===19241?0xb27550:0xb68862
    for(let k=0;k<n;k++)face(w,tone,u,H*(k+.5)/n,0,pitch+.007,H/n+.005,1,.953,j)
    for(let k=0;k<n;k++){
      const lo=bottom+k*depth,y=lo+depth*.526
      if(med9&&!k&&(i===1||i===0&&(u<15.531||u>L-13.414)))continue
      if(modern)w.rect(0xb2835b,u,lo-.054,.027,pitch+.006,.106)
      if(!wide){
        if(return9&&j===2)continue
        if(med9&&i===1&&(j===0||j===3))continue
        if(med9&&i===3&&j!==0&&j!==3)continue
        if(!med9&&(j===0||j===3))continue
      }
      if(stair){
        if(k>0)windowPane(w,stair.u,lo+.36,.052,1.284,k,j)
        continue
      }
      if((bay||terrace&&k>0)&&!faces.some(p=>Math.abs(p.u-u)<pitch*.5+1.47)){
        loggia(w,return9?L*.494:u,y,bay?.451:.737,return9?5.143:pitch*.91,lo,k,j,cream,modern)
        continue
      }
      if(faces.some(p=>Math.abs(u-p.u)<2.334))continue
      const width=modern?j%4===1?1.316:1.981:j%4===3?1.856:1.477
      windowPane(w,u,y,.048,width,k,j)
      if(w.detail&&k>0&&residenceSeed(b.id,i,j,k)%18===2){
        w.box(0xc8beac,u+.939,y-.914,.242,.684,.422,.353)
        w.ring(0x86867b,u+.881,y-.914,.431,.153,0,9)
      }
    }
    w.rect(foot,u,bottom*.5,.047,pitch+.005,bottom)
    if(w.detail&&j%3===2&&!stair&&!med9)w.rect(iron,u,.41,.068,.524,.338)
  }
  w.box(ash,L*.5,H-.16,.041,L+.09,.212,.31)
  if(w.detail&&wide)for(let x of [.462,L-.461]){
    if(med9&&i===0)continue
    w.cylinder(0x8c8070,x,.326,.153,.062,H-.517,.064,6)
    w.bar(0x80776e,[x,.356,.149],[x,.203,.326],.069)
  }
}
function barred(w,x,d,width){
  panel(w,12,x,1.692,d,width,1.921,0xb7bdb5)
  w.rect(0xcac8bf,x,1.067,d+.036,width,.062)
  for(let i=0;i<=9;i++)w.rect(0xe4ddca,x+width*(i/9-.5),1.693,d+.042,.029,1.957)
  for(let i=0;i<5;i++)w.rect(0xe6dbcc,x,.753+.469*i,d+.051,width,.026)
}
function endStores(w,i){
  const end=i===1,front=end?0:60.251,L=end?11.884:w.len-front
  const d=w.b.doors.find(d=>d.medical67?.key===(end?'kare':'shelf')),u=d.medical67.u
  const center=front+L*.5
  w.box(end?0xbab7b2:0xb9a7a4,center,1.596,.058,L,3.257,.244)
  w.box(0xd0cdc4,center,3.203,.313,L+.183,.313,.782)
  w.box(iron,center,3.399,.324,L+.298,.089,.836)
  w.rect(end?0x722e2a:0x244475,u,1.675,.198,end?1.029:1.658,2.184)
  w.box(linen,u-.421,1.509,.239,.04,.329,.096)
  steps(w,u,d.stairs,true,end?0xb1aba4:0x8c8681)
  if(end){
    barred(w,7.867,.214,3.433)
    w.rect(0xeae3dc,u+1.487,2.507,.211,1.537,.758)
    if(w.detail){
      caption(w,u+1.487,2.501,.229,1.487,.631,'Ателье Каре','#eddfd7','#934344')
      caption(w,u-1.157,2.531,.24,1.11,.492,'ПАРИКМАХЕРСКАЯ','#eee1d9','#864a46')
    }
  }else{
    for(let j=0;j<2;j++)barred(w,61.76+j*2.568,.21,2.218)
    w.box(0x312f3a,u,2.865,.263,2.047,.639,.14)
    if(w.detail){
      caption(w,u,2.863,.352,1.981,.588,'OZON','#312f3a','#f7ece7')
      caption(w,u+2.446,2.051,.233,1.693,.439,'САЙТ ПОКУПОК','#7b355c','#fff0e7')
      w.box(iron,u+.801,1.609,.212,.041,2.177,.062)
    }
  }
}
function grocery(w){
  const d=w.b.doors.find(d=>d.medical67?.key==='fasol'),u=d.medical67.u
  w.box(0x287838,7.127,1.563,.079,14.334,3.122,.193)
  w.box(0x235f36,7.116,3.113,.417,14.42,.155,.926)
  for(let i=0;i<14;i++)w.rect(0x265332,.388+i*1.022,1.555,.193,.025,3.093)
  for(let k=0;k<4;k++)w.rect(0x204730,7.097,.525+k*.664,.194,14.283,.021)
  doors(w,u,.122,.221,1.717,2.314,0xb3b6af,0xb6b9b1)
  steps(w,u,d.stairs,false)
  for(let j=0;j<3;j++){
    const x=5.873+j*3.102
    w.rect(ivory,x,1.653,.21,2.248,1.889)
    panel(w,3+j,x,1.674,.235,2.087,1.739,0xd1d2b7)
  }
  w.box(0x3c8138,u,2.783,.239,3.812,.588,.151)
  if(!w.detail)return
  caption(w,u,2.793,.339,3.676,.561,'Фасоль','#33813e','#fff8d5')
  soffitLamp(w,u,3.015,.681,4.234,.093)
  w.cylinder(0xd5a434,.187,.178,.249,.043,2.952,.045,5)
}
export function medicalWall67(g,b,i,detail){
  const w=side(g,b,detail,b.p,i)
  flats(w,i)
  if(b.id===1281&&b.medical67){
    if(i===0)grocery(w)
    if(i===0||i===1)endStores(w,i)
    if(i===3)w.box(0x2d853e,w.len-1.172,1.525,.067,2.401,3.087,.235)
  }
}
export function bakery67(g,b,detail){
  g.use('plain').horizontal(0x72685a,b,b.h)
  for(let i=0;i<4;i++){
    const w=side(g,b,detail,b.p,i),u=w.len*.5
    face(w,0xe2cca0,u,b.h*.5,0,w.len+.022,b.h,0)
    w.box(0x67452d,u,.165,.056,w.len+.017,.33,.13)
    w.box(0x67412a,u,3.245,.085,w.len+.185,.933,.232)
    w.box(0x4c3b2b,u,3.692,.09,w.len+.207,.073,.267)
    if(i===2){
      doors(w,5.02,.04,.094,1.453,2.39,ivory,0xc0b8a4,1)
      for(const x of [2.609,7.644,9.813]){
        sash(w,x,1.511,.065,1.632,1.737,4,0xc5ad8f)
      }
    }else if(i===1){
      w.rect(0x714532,u,1.365,.044,w.len,2.733)
      for(let j=1;j<5;j++)w.rect(0x503428,j*w.len/5,1.441,.072,.054,2.476)
      panel(w,4,w.len-1.311,1.571,.08,1.966,1.984,0xd7b683)
    }else{
      if(i===3)panel(w,4,u,1.467,.047,3.534,1.849,0xd4ba96)
      sash(w,1.16,1.603,.078,1.023,1.452,12,0xc7c5aa)
    }
    if(!detail)continue
    for(let k=0;k<w.len/.21;k++)w.rect(k%2?0xc3a766:0xf0dda8,.1+k*.21,2.675,.166,.192,.251)
    if(i===2)caption(w,3.899,2.194,.197,.485,.294,'9Б','#264779','#f5ede3')
    if(i===1){
      caption(w,u,3.248,.239,w.len-.42,.756,'Пекарня  Хлебница','#593725','#fff8dc')
    }else{
      caption(w,u,3.248,.239,Math.min(w.len-1.18,5.899),.784,'Хлебница','#68422b','#fff5dc')
      soffitLamp(w,u,2.757,.169,3.547,.098)
    }
  }
}
