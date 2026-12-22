import {caption,doors,steps} from './venue-parts.js'
import {entryFrame} from './arrival-parts.js'

const ivory=0xefe9dc,shade=0x44342d,bronze=0x664535
const sideNames={
  best:[['BEST МАНГАЛ','#362a26','#fce0a7']],
  cinema:[['СИНЕМА','#633d77','#f7eef5']],
  wb:[['WILDBERRIES','#ac267e','#fff3ff']],
  april:[['Бор','#433a33','#e9dfd0'],['АПРЕЛЬ','#eee7d9','#3a3272']],
  red:[['Красное&Белое','#faf3df','#be2f28'],['BOTANIC BAR','#353e33','#e2c283']]
}
const names={
  cards:['АВТОКАРД','#c9a67c','#f6f1e4'],
  radio:['МариМедиа','#dabe93','#754838'],
  office:['ОФИСМАГ','#ecdcba','#b53628'],
  ajax:['АЯКС','#f6ede6','#40669b'],
  flowers:['ЦВЕТЫ','#693c2e','#fff0e4'],
  tea:['ТИЛЭНД','#713a25','#f2d19b'],
  salon:['ЧИО ЧИО','#edeee9','#a5382c'],
  nitka:['НИТКА','#f4e3cd','#a84d69'],
  parts:['YO-PARTS','#3c3e3d','#d5d9bb']
}

// Fabric hood on curved dark ribs. The canopy is attached below the
// existing roof edge and does not extend into a neighbouring wall.
function hood(w,tone,r,depth){
  let a=[r,2.658]
  for(let n=1;n<=10;n++){
    const t=n*Math.PI/10,b=[r*Math.cos(t),2.658+.478*Math.sin(t)]
    w.batch.quad(tone,w.point(...a,.035),w.point(...a,depth),w.point(...b,depth),w.point(...b,.035))
    w.bar(0x543a30,[...a,depth],[...b,depth],.032)
    if(n===4||n===7)w.bar(0x493533,[...b,.056],[...b,depth],.025)
    a=b
  }
  for(const s of [-1,1])w.bar(0x54382a,[r*s,2.289,.04],[r*s,2.649,depth],.03)
}

function sovetskaya(w,d){
  const key=d.wingShop,high=d.stairs.height
  const signs=sideNames[key]
  for(const p of d.wingFlights){
    const flight=entryFrame(w.g,p,true)
    steps(flight,0,p,false,0x80695d)
    for(const run of p.rails)for(let i=1;i<run.length;i++){
      const [u,v]=run[i-1],[x,z]=run[i],y=z<=p.start?high:0
      for(const h of [.506,.886])flight.bar(0x423e37,[u,high+h,v],[x,y+h,z],.029)
      if(z===.83)flight.bar(0x514b44,[u,high+.106,v],[x,high+.884,z],.019)
      else{
        const t=y?z:z-.073
        flight.cylinder(0x423e37,x,y,t,.028,.91,.029,5)
        flight.cylinder(0x423e37,x,y,t,.063,.057,.058,5)
      }
    }
  }
  w.arch(ivory,0,high,.109,1.756,2.282,.574,10)
  w.arch(0x5c5145,0,high,.138,1.619,2.184,.502,10)
  doors(w,0,high,.164,1.398,1.972,ivory,0x98a0a0)
  hood(w,key==='cinema'?0x65383a:0x9b543c,1.061,1.346)
  for(const [j,[name,bg,ink]] of signs.entries()){
    const u=j===0?-2.335:2.335
    caption(w,u,2.89,.198,2.429,.543,name,bg,ink)
  }
}

function offices(w,d){
  const s=d.stairs,high=s.height,key=d.wingShop,shop=key==='office'
  const half=s.half+.146
  steps(w,0,s,false,0xb27568)
  w.rect(shade,0,1.558,.095,2.737,2.905)
  doors(w,0,high,.148,2.311,2.174,shop?ivory:bronze,0xbab9ad)
  w.rect(0x665342,0,high+2.318,.186,2.32,.306)
  for(const k of [-1,1]){
    w.rect(ivory,k*.559,high+2.309,.203,1.063,.207)
    // The pilasters remain inside the reveal to leave the full width
    // of the steps free. The stone cornice projects over the pavement.
    w.box(0xcab08a,k*half,1.34,.116,.272,2.683,.229)
    w.box(0x906352,k*half,.173,.147,.289,.339,.295)
  }
  w.box(0xd5b98d,0,3.051,.586,half*2+.292,.689,1.224)
  w.box(0xf1dfbc,0,3.405,.636,half*2+.432,.139,1.319)
  w.box(0xb49875,0,3.512,.629,half*2+.532,.096,1.399)
  caption(w,0,3.039,1.22,half*1.798,.529,...names[key])
  if(key==='radio')caption(w,1.51,1.571,.166,.556,.886,'ОФИС 4','#644937','#efe7ce')
}

function ajax(w,d){
  const key=d.wingShop,s=d.stairs,high=s.height
  const cherry=0x8c4334,main=key==='flowers'||key==='ajax'
  steps(w,0,s,true,key==='tea'?cherry:0xb0806b)
  w.rect(0x724735,0,1.642,.118,s.half*1.828,2.919)
  doors(w,0,high,.137,main?2.234:1.591,1.957,main?ivory:0x3f584b,0x9aaca7)
  const [name,bg,ink]=names[key]
  if(main){
    const width=key==='ajax'?2.936:3.415
    w.box(0xbda991,0,3.066,.611,width,.115,1.264)
    if(key==='flowers'){
      caption(w,-.817,3.296,1.269,1.532,.393,'OZON','#eceae2','#185ab5')
      caption(w,.82,3.296,1.269,1.567,.393,'ПЛЁС','#fff7ef','#51478b')
      caption(w,2.5,2.423,.236,1.84,.492,name,bg,ink)
    }else caption(w,0,3.312,1.268,width,.431,name,bg,ink)
    for(const k of [-1,1])w.box(cherry,k*(s.half+.044),.578,.634,.093,1.176,1.265)
  }else{
    hood(w,key==='tea'?0x27483b:0x5b584a,.975,1.191)
    caption(w,0,3.318,.151,2.915,.362,name,bg,ink)
  }
}
export function wingEntrance(g,d){
  const w=entryFrame(g,d,true)
  if(d.wingFlights)return sovetskaya(w,d)
  if(d.b.id===30313)return offices(w,d)
  ajax(w,d)
}
