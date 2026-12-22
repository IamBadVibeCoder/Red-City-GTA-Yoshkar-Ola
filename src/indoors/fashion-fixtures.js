import {print,text,css} from './press.js'
import {boot,dye,outfit,purse} from './fashion-stock.js'

const iron=0x32353a,metal=0xa79f91,ivory=0xf2eee3,wood=0xb88e65,black=0x262428
const half=Math.PI/2

function tag(k,x,y,z,id){
  const cost=[790,1290,1590,1850,2100,2990][id%6]
  k.label('tag'+cost,89,44,(c,w,h)=>{
    c.fillStyle='#fffbec';c.fillRect(0,0,w,h)
    text(c,String(cost)+' ₽',w*.5,h*.406,w-8,'bold 21px Arial','#22252b')
    for(let i=0;i<34;i++)c.fillRect(6+2.25*i,31,1+i%2,9)
  },x,y,z,.114,.055)
}

export function folded(k,x,y,z,i,p,total=4){
  for(let j=0;j<total;j++){
    const h=y+j*.057+.029
    const c=dye(p,(i+j)%3===1?i:i+1)
    const a=x+.007*Math.sin(i+j),b=z+.027*Math.sin(j)
    k.box(c,a,h,b,.326,.051,.292,.037*(i%3-1))
    k.box(c,a,h+.024,b+.018,.301,.009,.246)
    if(j===total-1||p.kind==='denim')k.box(ivory,a+.086,h+.013,b+.15,.048,.027,.014)
  }
}

export function rail(m,k,width,p,first=0,displayed=false){
  const height=displayed?1.556:1.961
  const area=width-.137
  for(const s of [-1,1]){
    k.box(p.rack,s*area/2,.044,0,.068,.085,.731)
    k.box(p.rack,s*area/2,height*.5,0,.035,height,.033)
  }
  k.box(p.rack,0,height,0,area+.05,.035,.041)
  if(!displayed){
    k.box(p.shelf||0xcfc7b8,0,.164,0,width-.026,.066,.61)
    k.box(p.rack,0,height+.179,-.044,width,.05,.537)
    for(const s of [-1,1])k.box(p.rack,s*(area/2-.117),height+.093,0,.037,.19,.037)
    const piles=Math.floor((area-.086)/.391)
    for(let j=0;j<piles;j++){
      const x=(j-(piles-1)/2)*.391
      folded(k,x,height+.211,-.014,first+j,p,2+((j+first)%3))
      if(p.kind==='laundry'||p.kind==='sale'&&j%3===0)continue
      if(p.kind==='sports'||p.kind==='work'||p.kind==='studio'&&j%3!==1){
        boot(m,k,x,.197,.133,first+j,p,0,.823)
      }else{
        const c=p.kind==='denim'?0x404966:j%2?0xa98c6c:0x82776f
        for(let l=0;l<=j%2;l++){
          k.box(c,x,.273+l*.152,.017,.333,.149,.408)
          k.box(p.kind==='work'?ivory:0x4c4947,x,.327+l*.152,.017,.343,.035,.416)
          k.box(ivory,x-.073,.267+l*.152,.228,.087,.043,.013)
        }
      }
      if(j%2)tag(k,x,.166,.312,first+j)
    }
  }
  const n=Math.floor((area-.059)/(displayed?.21:.179))
  const slot=(area-.052)/n
  for(let i=0;i<n;i++){
    const x=(i-(n-1)/2)*slot
    outfit(m,k,x,height-.134,0,first+i,p)
  }
  if(displayed&&p.kind==='sale'){
    const color=p.spot||p.accent
    k.box(p.rack,.384,height+.167,0,.022,.351,.019)
    k.box(color,.384,height+.418,0,.434,.308,.038)
    k.label('sale'+color,143,97,(c,w,h)=>{
      c.fillStyle=css(color);c.fillRect(0,0,w,h)
      text(c,'СКИДКА',w/2,18,w-12,'bold 22px Arial','#292a34')
      text(c,'−30%',w/2,63,w-12,'bold 52px Arial','#292a34')
    },.384,height+.418,.024,.424,.298)
  }
  k.block(0,.01,width+.023,.778)
}

export function shoes(m,k,width,p,seed=0,rows=5){
  const boxed=p.code==='kari'
  const shelf=boxed?0xddd5ce:p.shelf||ivory
  const levels=rows*.414+.155
  const span=width-.12
  k.box(shelf,0,levels/2,-.214,width,levels,.076)
  k.box(p.rack,0,.08,0,width,.142,.483)
  for(const s of [-1,1])k.box(shelf,s*width/2,levels/2,0,.038,levels,.489)
  for(let j=0;j<=rows;j++){
    const y=.16+j*.414
    k.box(shelf,0,y,0,width,.046,.483)
    k.box(p.rack,0,y-.006,.246,width,.031,.013)
    if(j===rows)continue
    const n=Math.floor(span/.362)
    for(let i=0;i<n;i++){
      const x=(i-(n-1)/2)*span/n
      const idx=seed+3*j+i
      const stock=boxed&&(j===0||j===3||idx%7===0)
      if(stock){
        if(i%2===0)tag(k,x,y,.254,idx)
        const c=idx%3===0?0xc12d49:idx%3===1?0x2d4376:0x343448
        for(let l=0;l<2;l++){
          k.box(c,x,y+.107+.181*l,0,.335,.164,.312)
          k.box(0x643536,x,y+.171+.181*l,0,.345,.033,.325)
          k.box(ivory,x+.091,y+.082+.181*l,.159,.087,.063,.014)
        }
      }else{
        boot(m,k,x,y+.021,.055,idx,p,j,idx%2?.985:1.115)
        if(i%2===0)tag(k,x+.057,y,.254,idx)
      }
    }
    if(j%2===1)k.lamp(0xffecc8,0,y+.391,.141,width-.101,.022,.046)
  }
  k.block(0,.019,width+.047,.548)
}

export function bags(m,k,width,p,first=0,levels=5){
  const h=levels*.478+.112
  const bays=Math.max(1,Math.floor(width/1.26)),step=width/bays
  for(let i=0;i<=bays;i++)for(const dz of [-.167,.187])
    k.box(p.rack,-width/2+step*i,h*.5,dz,.026,h,.026)
  k.box(p.rack,0,.051,0,width,.089,.383)
  for(let j=0;j<=levels;j++){
    const y=.112+j*.478
    k.box(0xe3ddd6,0,y,0,width,.038,.391)
    k.box(p.rack,0,y+.006,.197,width,.026,.008)
    if(j===levels)continue
    for(let i=0;i<bays;i++){
      const n=Math.floor((step-.033)/.384)
      const x=-width/2+step*(i+.5)
      for(let u=0;u<n;u++)purse(m,k,x+(u-(n-1)/2)*step/n,y+.021,.002,
        first+j*3+i*5+u,p)
      tag(k,x,y,.205,first+j+i)
    }
    if(j===levels-1)k.lamp(0xfff0cc,0,y+.445,.118,width-.087,.027,.076)
  }
  k.block(0,0,width+.046,.449)
}

export function island(m,k,p,seed=0){
  const crimson=p.code==='zarina'
  const base=crimson?p.accent:p.code==='befree'?wood:p.shelf||ivory
  const mode=p.kind
  const h=.823
  const w=mode==='bags'?1.644:1.814
  for(const s of [-1,1]){
    if(crimson)k.box(base,s*.603,.398,0,.124,.794,.699)
    else for(const dz of [-.326,.326]){
      if(p.code==='befree'){
        k.box(wood,s*.557,.415,dz,.095,.923,.083,0,s*.538)
        k.box(wood,s*.336,.488,dz,.074,.787,.085,0,-s*.594)
      }else k.box(p.rack,s*(w/2-.067),.416,dz,.037,.804,.037)
    }
  }
  k.box(base,0,h-.032,0,w,.061,.791)
  if(!crimson)k.box(base,0,.217,0,w-.048,.037,.681)
  for(let i=0;i<4;i++){
    const x=(i-1.5)*(w-.043)/4
    if(mode==='bags'){
      purse(m,k,x,h,0,seed+i,p)
      purse(m,k,x,.242,-.043,seed+i+5,p)
    }else if(mode==='shoes'){
      boot(m,k,x,h,.173,i+seed,p,1,-.324)
      boot(m,k,x,.243,0,i+seed+3,p,0)
    }else{
      folded(k,x,h,.059,i+seed,p,3+i%3)
      if(!crimson)folded(k,x,.24,0,i+seed+4,p,4)
    }
    tag(k,x,h-.035,.401,seed+i)
  }
  k.block(0,0,w+.041,.836)
}

export function softGrid(k,w,p){
  const n=Math.floor(w/.244)
  k.box(0xdcdad4,0,1.321,-.084,w,2.38,.093)
  for(const s of [-1,1])k.box(p.rack,s*w/2,1.234,.022,.044,2.461,.191)
  for(let j=0;j<4;j++){
    const y=.554+j*.527
    k.box(p.rack,0,y+.147,.014,w,.023,.091)
    for(let i=0;i<n;i++){
      const x=(i-(n-1)/2)*(w-.042)/n
      const c=dye(p,j+Math.floor(i*.463))
      k.box(p.rack,x,y+.138,.096,.018,.033,.176)
      k.box(i%2?ivory:0xddc3aa,x,y,.142,.195,.32,.052)
      k.box(c,x,y-.044,.174,.165,.209,.029)
      if(p.kind==='accessories'){
        k.rod(0xe2c895,x,y-.047,.205,.117,.037,.117,0,0,half)
        k.rod(c,x,y-.047,.227,.098,.014,.098,0,0,half)
      }
      if(i%3===0)k.box(ivory,x-.034,y+.062,.198,.064,.027,.016)
    }
  }
  k.block(0,.064,w+.049,.388)
}

export function bench(k,p,wide=1.437){
  const pad=p.spot||0x63544c
  const split=p.code==='kari'
  if(split){
    for(const s of [-1,1]){
      for(const q of [-1,1])k.box(metal,s*.631,.213,q*.238,.036,.409,.039)
      k.box(pad,s*.414,.365,0,.531,.382,.556)
    }
  }else{
    k.box(black,0,.147,0,wide-.087,.299,.537)
    k.box(pad,0,.312,0,wide,.338,.589)
    k.box(pad,0,.489,0,wide-.058,.053,.507)
  }
  k.block(0,0,wide+.030,.619)
}

export function tracks(room){
  const {depth:d,width:w,kit:k}=room
  const dist=Math.min(w*.265,3.271)
  const len=d-4.961
  for(const s of [-1,1]){
    k.box(0x335983,s*dist,.021,1.007,1.737,.015,len)
    for(const dx of [-.814,-.27,.27,.814])k.box(ivory,s*dist+dx,.033,1.007,.043,.007,len)
  }
}

export function poster(room,x,z,title,color){
  print(room,'autumn-lookbook'+color,201,298,(c,w,h)=>{
    c.fillStyle=css(color);c.fillRect(0,0,w,h)
    c.globalAlpha=.519;c.fillStyle='#ebba70'
    c.beginPath();c.arc(157,171,126,0,2*Math.PI);c.fill()
    c.globalAlpha=1
    for(const [x,y,a,l] of [[43,136,.33,1],[147,159,1.26,.84],[95,88,-2.62,.633]]){
      c.save();c.translate(x,y);c.rotate(a);c.scale(l,l)
      for(let i=0;i<5;i++){
        c.fillStyle=i%2?'#9a422b':'#d28839'
        c.beginPath();c.moveTo(0,0);c.lineTo(-16,-32);c.lineTo(0,-64);c.lineTo(16,-32);c.fill();c.rotate(.48)
      }
      c.restore()
    }
    text(c,title.toUpperCase(),w/2,219,177,'bold 24px Arial')
    text(c,'ОСЕНЬ  •  2026',w/2,251,181,'600 14px Arial')
  },x,1.611,z,1.264,1.875)
}
