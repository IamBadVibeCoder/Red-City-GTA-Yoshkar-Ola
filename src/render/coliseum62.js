import {plane} from './retail-base.js'
import {caption,steps,doors,glint,flank} from './venue-parts.js'
import {entryWalk} from './entry-walk45.js'

const rose=0xe0c2b5,plaster=0xe9dfd1,white=0xf6f2e7,tile=0x9f6452,
  stone=0x855144,rust=0xa84335,grey=0x786f6a,green=0x296345,bronze=0x72513a
const both=[-1,1]
function panes(w,x,y,d,width,h,count,color,split=.68){
  const pitch=width/count
  w.rect(0x69696a,x,y,d,width,h)
  if(!w.detail)return
  for(let i=0;i<count;i++){
    const u=x+pitch*(i+.5-count*.5)
    glint(w,u,y,d+.016,pitch-.069,h-.061,color)
    w.rect(plaster,u-pitch*.5,y,d+.037,.063,h+.035)
    if(split)w.rect(white,u,y+h*(split-.5),d+.035,pitch,.052)
  }
  w.rect(plaster,x+width*.5,y,d+.039,.063,h+.035)
  for(const s of both)w.rect(white,x,y+s*h*.5,d+.037,width,.063)
}
function upper(w){
  const l=w.width,h=w.b.h,n=w.id===0?25:w.id===2?23:7,a=l/n
  w.rect(rose,0,h*.5,.002,l+.023,h)
  w.rect(stone,0,.309,.015,l,.638)
  w.box(plaster,0,h-.149,.014,l+.19,.249,.37)
  w.box(grey,0,h-.018,.015,l+.221,.065,.411)
  for(let j=0;j<n;j++){
    const x=(j+.5-n/2)*a
    if(w.id===3||w.id===1){
      if(j!==1&&j!==5)continue
    }
    const front=w.id===0
    for(const k of [0,1]){
      const y=6.136+3.455*k,width=a-(front?.286:1.021)
      panes(w,x,y,.019,width,2.075,front?3:2,k?0x8e9ba8:0x838991)
      w.box(grey,x,y-1.075,.082,width+.094,.09,.207)
    }
    if(front){
      w.box(plaster,x-a*.5,7.88,.124,.275,7.216,.49)
      w.rect(0xb49f94,x-a*.5+.167,7.973,.038,.061,7.117)
    }
  }
  if(!w.id)w.box(plaster,l*.5,7.89,.114,.281,7.245,.49)
}
function wing(w,d){
  const left=d.coliseum62.key==='left',x=d.coliseum62.u-w.width*.5
  const shade=left?'#8f271d':'#135539',sign=left?'КОЛИЗЕЙ':'ДОМ     КНИГИ'
  steps(w,x,d.stairs,false,tile)
  w.box(rose,x,2.227,.092,4.87,3.349,.303)
  doors(w,x,d.stairs.height,.258,left?2.767:2.328,2.405,white,left?0x809291:green,2)
  if(left){
    caption(w,x,3.284,.281,4.334,.637,'Книга +','#282427','#efc673')
    caption(w,x,4.155,1.176,4.773,.853,sign,'#d7cfc2',shade)
    for(const s of both){
      w.rect(0x862018,x+s*2.813,4.146,1.162,.333,.33)
      w.ring(0xe5caaf,x+s*2.813,4.146,1.183,.126,.097,12)
      caption(w,x+s*5.79,4.118,1.156,4.715,.472,'ТОРГОВЫЙ ЦЕНТР','#d7cfc2',shade)
    }
  }else{
    caption(w,x,4.123,1.173,7.278,.805,sign,'#d7cfc2',shade)
    w.ring(green,x-.288,4.218,1.191,.206,0,12)
    w.rect(green,x-.288,4.018,1.192,.118,.253)
    caption(w,x,3.205,.279,3.871,.449,'КНИГОПОРТ','#1f533c','#fff0d4')
    for(const s of both){
      caption(w,x+s*.54,2.306,.407,.796,.354,'КНИГИ','#1b5439','#fff1d2')
      w.rect(green,x+s*1.956,1.932,.19,1.165,2.812)
    }
  }
  for(const s of both){
    const u=x+s*(d.stairs.half+.367)
    w.box(tile,u,.301,.785,.715,.579,1.697)
    w.box(0xc3b5ab,u,.601,.78,.765,.072,1.782)
  }
}
function front(w){
  const l=w.width,x0=-l/2,units=w.b.doors.filter(d=>d.coliseum62.i===0)
  w.box(0xe1d7c9,0,4.098,.521,l+.19,1.026,1.246)
  w.box(0x873128,0,4.595,.482,l+.279,.152,1.492)
  w.box(0x9b8270,0,3.588,.52,l+.216,.081,1.334)
  if(w.detail)for(let i=0;i<190;i++)w.rect(0xb9afa4,x0+l*(i+.5)/190,4.069,1.15,.011,.847)
  const [a,b]=units.map(d=>d.coliseum62.u)
  for(const [lo,hi] of [[.157,a-2.418],[a+2.418,b-2.418],[b+2.418,l-.18]]){
    const n=Math.round((hi-lo)/2.143),width=(hi-lo)/n
    for(let i=0;i<n;i++){
      const u=lo+(i+.5)*width,x=x0+u
      panes(w,x,2.074,.039,width-.094,2.946,1,0x899899,.819)
      w.box(0xbdb9ad,x-width*.5,2.043,.093,.132,3.109,.216)
      if(!w.detail)continue
      if(u>b-14){
        w.rect(0x405760,x,3.248,.092,width-.074,.568)
        if(u>b&&i<5)caption(w,x,3.23,.118,width-.104,.553,'КНИГИ'[i],'#314639','#e5b563')
        else{
          for(let j=0;j<4;j++)w.rect([0xb76c54,0xc3a475,0xdbc0a2,0xa7583b][j],x+width*(j-1.5)/4,3.127,.112,width*.217,.209+j*.071)
          w.rect(green,x,.728,.107,width,.237)
        }
        if(i%3===0)caption(w,x,1.842,.124,1.707,.469,i%2?'КНИГИ':'КАНЦТОВАРЫ','#2c6548','#fff3dc')
      }else if(Math.abs(u-a)<14.6){
        const j=(i+1)%4
        const title=['ТЕКСТИЛЬ','СУВЕНИРЫ','ОДЕЖДА','КУХНИ'][j]
        w.rect(j===2?0xa38b7c:0xdbccba,x,1.779,.095,width-.129,2.243)
        caption(w,x,2.554,.121,width-.228,.357,title,'#714136','#f3e7d8')
        for(let k=0;k<3;k++){
          const y=1.556-k*.219
          w.rect([0x865651,0xb87760,0x867561][k],x,y,.103,width*(.67-.136*k),.088)
        }
      }
    }
  }
  for(const d of units)wing(w,d)
}
function confectionery(w,d){
  const x=d.coliseum62.u-w.width*.5
  steps(w,x,d.stairs,false,0xb6ab99)
  w.rect(0xeddace,0,2.135,.018,w.width,3.217)
  w.box(0x583f35,x,1.858,.022,2.915,3.656,.161)
  if(w.detail)for(let j=0;j<19;j++)w.rect(bronze,x,.504+.167*j,.123,2.866,.017)
  doors(w,x,d.stairs.height,.167,1.706,2.462,plaster,0x66544c,2)
  panes(w,x,3.047,.17,1.769,.738,4,0x68665d,0)
  for(let j=0;j<9;j++){
    const a=1.22*(j-4)*.279
    const y=3.592-a*a*.251
    w.box(0xdeceb5,x+a,y,.481,.367,.048,.965)
    w.box(0x574431,x+a,y+.039,.946,.367,.057,.044)
  }
  for(const s of both){
    const u=x+s*.995
    w.bar(bronze,[u,.184,.731],[u,1.057,.731],.026)
    w.bar(bronze,[u,1.057,.731],[u,1.057,.21],.026)
    w.box(0x77412e,u,.931,.611,.305,.184,.247)
    w.box(0x547345,u,1.077,.615,.349,.144,.233)
    for(let i=0;i<3;i++)w.box(i===2?0xeee7c6:0xb04329,u+(i-1)*.117,1.168,.61,.082,.067,.088)
    const wing=flank(w,x-1.487,0,s*Math.PI*.5)
    caption(wing,s*.54,2.547,.048,1.037,.552,'Три шоколада','#e7c999','#4d2d23')
  }
  w.box(bronze,x-1.487,2.539,.53,.069,.657,1.104)
  caption(w,x+1.222,1.837,.144,.484,.369,'9–20','#56281f','#f4e3bf')
}
export function coliseumExterior62(g,b,detail){
  g.use('plain').horizontal(0x88877b,b,b.h)
  for(let i=0;i<4;i++){
    const w=plane(g,b,i,detail)
    upper(w)
    if(!i)front(w)
    if(i===3)confectionery(w,b.doors.find(d=>d.coliseum62.i===3))
    if(i===2)for(let j=0;j<22;j++)panes(w,(j-10.5)*w.width/22,2.209,.038,2.074,1.98,2,0x888b8d)
  }
  if(detail)for(const d of b.doors)entryWalk(g,d,b,false)
}
