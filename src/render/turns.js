import {Wall} from './masonry.js'
import {caption} from './venue-parts.js'

const ivory=0xeee7d3,blue=0x16478c,vermillion=0xe83e1f
function facing(g,s,n,sign){
  const w=new Wall(g.use('plain'),n.x,n.z,Math.atan2(s.dx*sign,-s.dz*sign))
  w.g=g
  return w
}

// Delineators are set in the gravel verge outside the road. The white
// side faces oncoming traffic, the red reflector faces the same lane.
function marker(w,x,d,detail){
  w.box(0xd8d5c6,x,.34,d,.124,.928,.108)
  w.rect(0x232527,x,.623,d+.055,.125,.186)
  if(detail){
    w.rect(x>0?vermillion:ivory,x,.619,d+.057,.078,.073)
    w.box(0x414442,x,.011,d,.234,.109,.195)
  }
}
function routePanel(w,x,d,ref,detail){
  w.box(0x737678,x,1.52,d,.084,3.239,.075)
  w.box(0xbcc0bc,x,2.526,d+.073,1.241,1.762,.094)
  w.rect(blue,x,2.526,d+.125,1.166,1.689)
  // U-turn symbol with the arrow tip on the left.
  w.ring(ivory,x,2.721,d+.14,.377,.237,12,0,Math.PI)
  w.rect(ivory,x+.307,2.552,d+.14,.14,.351)
  w.rect(ivory,x-.307,2.641,d+.14,.14,.176)
  const p=(u,h)=>w.point(x+u,h,d+.14)
  const tip=p(-.307,2.31)
  w.batch.quad(ivory,p(-.49,2.57),p(-.124,2.57),tip,tip)
  if(detail)caption(w,x,1.926,d+.152,.965,.252,ref,'#16478c','#fff4dc')
}
function chevron(w,x,d,detail){
  w.box(0x878a85,x,.933,d,.068,2.036,.068)
  w.box(ivory,x,1.641,d+.056,1.624,.713,.067)
  for(const a of [-.526,0,.526]){
    const p=(u,y)=>w.point(x+a+u,1.641+y,d+.094)
    for(const k of [-1,1])
      w.batch.quad(vermillion,p(-.218,0),p(.053,.331*k),p(.277,.331*k),p(.008,0))
  }
  if(detail)w.box(0x4f5355,x,.101,d,.224,.312,.227)
}
function endBoard(w,side,track,detail){
  // The last 18 m are a stopping reserve, never a hard barrier placed
  // on the existing OSM way. Keep posts well off the navigable axis.
  w.box(0x606465,side,.917,1.716,.078,2.051,.078)
  w.box(ivory,side,1.692,1.787,.859,.859,.087)
  w.rect(blue,side,1.692,1.837,.819,.819)
  w.rect(ivory,side,1.591,1.842,.163,.418)
  w.rect(ivory,side,1.891,1.842,.483,.184)
  w.rect(vermillion,side,1.891,1.847,.424,.134)
  if(detail&&!track){
    w.box(0xaaa79c,side,1.036,1.769,1.064,.213,.071)
    caption(w,side,1.036,1.814,1.064,.212,'Граница карты','#dfd8cc','#222325')
  }
}
function stopStripe(g,w,d,width){
  const a=w.point(-width*.435,.026,d),b=w.point(width*.435,.026,d)
  g.use('stripes').strip(ivory,a[0],a[2],b[0],b[2],.269,a[1])
}
export function localTurn(g,s,detail){
  const source=s.source||s,sign=source.exit
  if(sign){
    const n=sign>0?s.b:s.a
    if(!n.exit)return
    const w=facing(g,s,n,sign),width=s.r.width
    const track=s.r.type==='track'||s.r.surface==='earth'
    if(!track)stopStripe(g,w,.74,width)
    endBoard(w,width*.5+1.062,track,detail)
    for(const k of [-1,1])marker(w,k*(width*.5+.849),-.08,detail)
    return
  }
  if(s.id===6328||s.id===21993){
    const w=facing(g,s,s.b,1)
    stopStripe(g,w,s.id===6328?2.945:1.381,s.r.width)
    if(s.id===6328){
      w.box(0x454947,2.846,.986,.54,.088,2.201,.092)
      w.box(ivory,2.846,1.823,.602,1.12,.388,.058)
      if(detail)caption(w,2.846,1.823,.642,1.108,.353,'ПРОЕЗД','#ece4d7','#3a4850')
    }
    return
  }
  if(s.frontier||source.frontier){
    if(!s.r.drive||s.r.width<5)return
    const w=facing(g,s,s.b,1)
    if(s.b===source.b){
      if(s.id===93275||s.id===93282){
        routePanel(w,s.r.width*.5+1.071,26,s.id===93275?'88К-001':'А-295',detail)
        if(s.id===93275)chevron(w,.925,-6.083,detail)
      }
      if(s.id===93299)chevron(w,0,-6.167,detail)
      if(s.id===93302||s.id===93304||s.id===93306)chevron(w,4.291,2.312,detail)
    }
    if(s.len<35)return
    const side=s.r.width*.5+.981
    for(let n=23;n<s.len-10;n+=24){
      marker(w,side,n,detail)
      marker(w,-side,n,detail)
    }
  }
}
