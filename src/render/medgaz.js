import {flank,doors,caption,venueWall} from './venue-parts.js'
import {side,face} from './academic-base.js'
import {panel} from './retail-base.js'

// Chekhova, Medvedevo. Match the as-built contractor's last photo:
// blue headers, red number panels, two cabinets outside the canopy and
// the shop with corner glass. The proposed artwork had different colours.
const ink=0x143469,deep=0x102e5a,sky=0x1e4c85,red=0xc42631
const ice=0xefefee,grey=0xc7c8c4,black=0x20272c,zinc=0x616d75,wood=0x955841

function ribbon(w,L,y,h,shop){
  const half=L*.5,r=h*.4
  w.rect(ice,half,y,0,L+.006,h)
  w.rect(deep,half,y-h*.5+.022,.026,L,.059)
  for(const k of [-1,1]){
    const x=half+k*L*.315
    w.rect(sky,half+k*L*.421,y,.036,L*.158+.01,h)
    // Sloping blue and red ribbons with short curved ends.
    for(let i=0;i<5;i++){
      const point=(j,m)=>w.point(x+(Math.sin((j/5-.5)*Math.PI)*r+m*h)*k,.5*h+y-j*h/5,.042)
      const quad=(c,l,a)=>w.batch.quad(c,point(i,l),point(i+1,l),point(i+1,a),point(i,a))
      quad(ink,-.966,-.626)
      quad(red,-.479,-.18)
      quad(sky,-.05,.006+L*.071/h)
    }
  }
  if(shop)caption(w,half,y,.073,L*.423,h*.764,'МИНИМАРКЕТ','#efefee','#bb2635')
  else{
    const part=Math.min(1.514,L*.161)
    caption(w,half-part*.5-.129,y,.073,part,h*.733,'МЕД','#efefee','#bc2734')
    caption(w,half+part*.5+.129,y,.073,part,h*.733,'ГАЗ','#efefee','#183969')
    for(const k of [-1,1]){
      const p=(u,v)=>w.point(half+u*h*k,y+v*h*k,.054)
      w.batch.quad(k>0?sky:red,p(.112,-.429),p(.179,.053),p(-.086,.425),p(.028,-.017))
    }
  }
}
function miniMarket(g,b,d,detail){
  const h=3.882
  g.use('plain').horizontal(zinc,b,h+.014)
  for(let i=0;i<4;i++){
    const w=side(g,b,detail,b.p,i),L=w.len
    w.rect(ice,L/2,1.83,0,L+.025,3.813)
    if(i!==2){
      const offset=i===1?0:i===3?L*.543:0
      const length=i===0?L:L*.457
      const n=i===0?8:3
      for(let j=0;j<n;j++){
        const x=offset+length*(j+.5)/n
        w.rect(black,x,1.589,.013,length/n+.016,3.151)
        panel(w,(i===0&&j>=2&&j<6)?16+j:10+j%5,x,1.654,.045,length/n-.073,2.822,0xb0c3cd)
        w.rect(black,x,2.415,.073,length/n+.006,.061)
      }
      if(i){
        const x=i===1?length+1.246:L-length-1.246
        face(w,wood,x,1.594,.064,2.471,3.224,0)
        if(i===3)face(w,0x542a24,.843,1.22,.093,1.227,2.536,16)
      }
    }
    w.rect(black,L/2,.095,.092,L,.254)
    w.box(ice,L/2,3.548,.351,L+1.443,.677,.743)
    const cap=flank(w,-.721,.728,0)
    if(i===0)ribbon(cap,L+1.441,3.548,.681,true)
    else{
      cap.rect(ink,(L+1.441)*.5,3.548,.029,L+1.456,.687)
      cap.rect(red,(L+1.441)*.5,3.322,.043,L+1.456,.068)
    }
    w.box(grey,L/2,.068,.617,L+2.434,.177,1.29)
  }
  const w=venueWall(g,b,detail,{...d,angle:Math.atan2(-d.nx,d.nz)})
  doors(w,0,.151,.117,2.073,2.269,black)
  if(detail){
    w.box(black,0,.178,.617,2.171,.036,1.084)
    w.box(ice,0,2.933,.453,2.361,.421,.784)
    caption(w,0,2.94,.859,1.253,.269,'ВХОД','#efefee','#164276')
    w.rect(ice,.544,1.614,.216,.343,.383)
    w.rect(ink,.544,1.734,.235,.289,.052)
  }
}
function head(w){
  const L=11.768,B=10.196,x=3.167
  w.box(0xbdbfbc,x,4.935,0,L,.59,B)
  for(const k of [-1,1]){
    const a=flank(w,x-k*L*.5,k*B*.5,k<0?Math.PI:0)
    ribbon(a,L,5.144,1.009,false)
    const b=flank(w,x+k*L*.5,k*B*.5,-k*Math.PI/2)
    ribbon(b,B,5.144,1.009,false)
  }
  w.box(0xb5b8b5,x,5.6,0,L,.103,B)
  if(!w.detail)return
  for(let i=1;i<6;i++)w.box(0xa6a7a4,x+L*(i/6-.5),4.641,0,.018,.01,B)
  for(let i=0;i<4;i++)w.box(0x989d9a,x,4.64,B*((i+.5)/4-.5),L,.018,.014)
  for(const k of [-1,0,1])w.box(0xece7dd,x+k*4.426,4.615,0,.28,.044,3.411)
}
function cabinet(w,u,v,gas,numbers){
  const top=gas?2.846:4.673,end=gas?.828:1.518
  w.box(zinc,u,.089,v,.978,.196,end*2+.549)
  for(const k of [-1,1]){
    w.box(ice,u,top*.5,v+k*end,.641,top,gas?.316:.482)
    w.box(gas?ink:red,u,.358,v+k*(end+.089),.733,.596,.417)
  }
  w.box(ink,u,1.189,v,.786,1.391,gas?1.171:2.5)
  w.box(ice,u,top-.539,v,.814,1.077,end*2+.231)
  w.box(ink,u,top-1.017,v,.833,.179,end*2+.293)
  for(const k of [-1,1]){
    const m=flank(w,u+k*.401,v,-k*Math.PI*.5)
    m.rect(black,0,1.494,.008,gas?1.089:2.395,.747)
    const x=gas?.443:.897
    if(numbers[k])caption(m,x,top-.428,.031,.525,.487,String(numbers[k]),'#bd2735','#f8f6f1')
    // From the street, indicate the same lane IDs as the map. Where
    // both sides work, place the two numbers in their physical order.
    const tip=flank(w,u,v+k*(end+.133),k<0?Math.PI:0)
    const both=numbers[1]&&numbers[-1]
    for(const dir of [-1,1])if(numbers[dir])
      caption(tip,both?dir*k*.139:0,top-.423,gas?.043:.116,both?.246:.447,.42,
        String(numbers[dir]),'#bd2735','#f8f6f1')
    if(!w.detail)continue
    for(const [j,l] of (gas?['ГАЗ']:['92','95','ДТ']).entries())
      caption(m,-x,top-.319-j*.196,.046,.33,.173,l,'#efefee','#1d3153')
    m.rect(ice,0,.881,.018,.717,.472)
    m.rect(0x91c7ac,0,1.62,.02,.56,.241)
    m.rect(black,0,1.618,.028,.574,.039)
    m.ring(0xe8c288,0,1.287,.014,.078,.032,8)
    for(const j of [-1,1])for(let i=0;i<(gas?1:3);i++){
      const p=(gas?.458:.56+i*.218)*j
      m.rect([0x288ebb,0x24ad5f,red][i],p,1.381,.031,.094,.311)
      const t=p+j*.109
      m.bar(black,[p,1.285,.056],[t,.371,.086],.024,4)
      m.bar(black,[t,.371,.086],[p,.281,.038],.024,4)
    }
  }
}

export function medgaz(g,b,d,r,detail,w){
  miniMarket(g,b,d,detail)
  head(w)
  let next=0
  for(const [i,[u,v,side]] of r.islands.entries()){
    const numbers={}
    for(const k of side?[side]:[-1,1])numbers[k]=d.fuelPumps[next++].number
    cabinet(w,u,v,i>1,numbers)
  }
  const s=g.use('paving')
  const [x,,z]=w.point(.329,0,-12.982),[a,,c]=w.point(.329,0,12.917)
  s.strip(0xd0cdc4,x,z,a,c,29.24,-.005,3.46)
}
