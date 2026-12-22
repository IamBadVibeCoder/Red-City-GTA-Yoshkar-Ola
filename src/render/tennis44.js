import {edge} from '../geo/blocks.js'
import {caption,doors,venueWall} from './venue-parts.js'

const slate=0x343e4a,steel=0x90999e,dark=0x252c31,ochre=0xc98941
export function tennisHall(g,b,detail){
  const e=edge(b.p,2)
  const front=venueWall(g,b,detail,{...e,...e.point(-18)}),rear=venueWall(g,b,detail,edge(b.p,6))
  const n=detail?22:12
  for(const x of [9,27,45]){
    const center=x===27
    const base=1.1,rise=center?9.13:8.622,d=center?0:-3.86
    const point=(i,z)=>front.point(x-9*Math.cos(Math.PI*i/n),base+rise*Math.sin(Math.PI*i/n),z)
    front.box(dark,x,base*.5,(d-37.4)*.5,18,base,37.4+d)
    front.arch(slate,x,0,d+.014,18,base+rise,rise,n)
    rear.arch(slate,x,0,.014,18,base+rise,rise,n)
    for(let i=0;i<n;i++){
      front.batch.quad(i%2?0x515e69:0x4d5763,point(i,d),point(i+1,d),point(i+1,-37.4),point(i,-37.4))
    }
    if(!detail)continue
    for(let j=-31;j<=31;j++){
      const u=j*.282,h=base+rise*Math.sqrt(1-(u/9)**2)
      front.rect(0x2a333f,x+u,h/2,d+.024,.037,h-.1)
    }
    front.rect(0x626568,x,.258,d+.035,18,.516)
    front.ring(center?steel:dark,x,base,d+.066,9.023,8.898,n,0,Math.PI,rise/9)
    for(const s of [-1,1])front.rect(center?steel:dark,x+8.94*s,base/2,d+.071,.123,base)
  }
  for(const s of [-1,1])front.box(slate,27+s*8.985,.57,-1.92,.1,1.14,3.862)
  for(const [off,y] of [[0,8.86],[2.25,8.055],[-2.25,8.055],[4.42,7.432],[-4.42,7.432],
    [6.43,5.86],[-6.43,5.86],[5.1,2.0],[-5.1,2.0],[7.38,1.73],[-7.38,1.73]])
    front.box(ochre,27+off,y,.047,.298,1.355,.068)
  for(const s of [-1,1]){
    front.box(dark,27+s*3.834,2.072,.075,.858,1.933,.064)
    front.rect(0x92a6b0,27+s*3.834,1.92,.116,.651,1.37)
    if(detail)for(let j=0;j<7;j++)front.rect(0x556875,27+s*3.834,2.411-.113*j,.128,.563,.032)
  }
  doors(front,27,.02,.103,5.291,3.438,dark,0x829699,4)
  front.box(0x12342e,26.215,4.274,.18,9.646,1.534,.269)
  caption(front,23.771,4.532,.324,4.274,.759,'ТЕННИСНЫЙ','#0f553d','#f1f3eb')
  caption(front,23.771,3.801,.324,4.274,.693,'ЦЕНТР','#0f553d','#f1f3eb')
  caption(front,29.023,4.215,.326,3.572,1.314,'ДРУЖБА','#0f553d','#f4f4dc')
  front.ring(0xe4cc51,26.496,4.262,.367,.704,0,18)
  front.ring(0xfffdea,25.884,4.167,.384,.596,.526,12,-1.14,1.23)
  front.ring(0xfffdea,27.107,4.357,.384,.596,.526,12,Math.PI-1.14,Math.PI+1.23)
}
