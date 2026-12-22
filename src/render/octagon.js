import {edge} from '../geo/blocks.js'
import {venueWall,caption,doors} from './venue-parts.js'
import {panel} from './retail-base.js'
import {coffeeHatch} from './street-stalls.js'

// The eight domes share the same 2.8–3 m eaves and five-metre roof
// specified by OSM. Retain the mapped facets instead of a regular prism.
const lead=0x30474d,slate=0x4a6369,trim=0x99a59d,glass=0x5b6866
const wood=0x775944,cream=0xe6d9c2,coal=0x282e2d
const schemes={
  florist:[0x673847,0x76504b,'#702949','#ffdabe','ЦВЕТЫ'],
  lottery:[0x323336,0x546365,'#efbb17','#24201f','СТОЛОТО'],
  gift:[0x67372d,0x664938,'#933d2e','#fff2c6','СУВЕНИРЫ'],
  newsagent:[0x314251,0x405964,'#2d4d74','#ffffff','ПРЕССА'],
  coffee:[0x203b34,0x795b43,'#194736','#fff8e6','COFFEE LIKE'],
  other:[0x45433f,0x506365,'#443a4a','#fff2d6']
}
function dome(g,b,detail,far=false){
  const layers=far?[[2.91,1.093],[4.231,.811],[4.983,.061]]:
    [[2.929,1.137],[3.109,1.127],[3.852,.988],[4.443,.736],[4.839,.407],[4.98,.081]]
  for(let i=0;i<8;i++){
    const x=b.p[i*2]-b.x,z=b.p[i*2+1]-b.z
    const u=b.p[(i*2+2)%16]-b.x,v=b.p[(i*2+3)%16]-b.z
    const point=(s,height,r)=>[b.x+(x+(u-x)*s)*r,height,b.z+(z+(v-z)*s)*r]
    if(far){
      g.quad(0x5f625e,point(0,-.045,1),point(1,-.045,1),point(1,2.833,1),point(0,2.833,1))
      g.quad(cream,point(0,2.789,1.07),point(1,2.789,1.07),point(1,3.015,1.07),point(0,3.015,1.07))
    }
    for(let k=1;k<layers.length;k++){
      const [y,a]=layers[k-1],[h,c]=layers[k]
      g.quad(k===1?lead:i%2?0x526a6d:slate,point(0,y,a),point(1,y,a),point(1,h,c),point(0,h,c))
      if(detail&&k>1)for(const d of [0,.5]){
        g.quad(trim,point(d,y,a+.006),point(d+.011,y,a+.006),point(d+.011,h,c+.006),point(d,h,c+.006))
      }
    }
  }
  g.cylinder(lead,b.x,4.935,b.z,.224,.063,.097,8)
}
export function octagonDistance(g,b){dome(g,b,false,true)}

function products(w,t,i){
  if(t?.type==='florist'){
    // Small pots in the lit lower part of the window.
    for(let j=0;j<4;j++){
      const x=-.467+j*.308,y=.952+(i+j)%3*.047
      w.rect(0x774838,x,.76,.045,.216,.283)
      w.rect(0x3f6938,x,y,.048,.193,.349)
      for(let k=-1;k<=1;k++){
        w.rect(0x43663a,x+k*.08,y+.152,.05,.024,.169)
        w.ring([0xd76b7e,0xffd0a9,0xc44a4c,0xe39c49][(i+j+k+1)%4],x+k*.076,y+.251-Math.abs(k)*.074,.057,.073,0,6)
      }
    }
  }else if(t?.type==='lottery'||t?.name==='Пресса'){
    for(let row=0;row<3;row++){
      for(let k=-2;k<=2;k++){
        const c=[0xd9c38b,0x906449,0x417588,0xc9534b,0xe6dcca][(k+row+i+2)%5]
        const x=k*.24,y=.851+row*.322
        w.rect(c,x,y,.056,.195,.275)
        w.rect(cream,x,y+.071,.059,.157,.046)
      }
    }
  }else{
    for(let j=-1;j<=1;j++){
      w.rect(wood,0,1.298+j*.424,.047,1.379,.041)
      for(let k=-2;k<=2;k++){
        const x=k*.246,y=1.46+j*.424
        w.rect(0x9c8355,x,y,.052,.158,.264)
        w.rect(cream,x,y+.015,.056,.123,.123)
      }
    }
  }
}
function display(w,t,i,width,c){
  const apron=width-.149
  w.rect(glass,0,1.226,0,width,2.603)
  w.rect(c,0,.298,.012,width,.627)
  w.rect(0x282f30,0,1.487,.021,apron,1.771)
  panel(w,8+i%6,0,1.49,.029,apron-.104,1.646,0xaab4bb,.618)
  w.rect(coal,0,2.132,.057,apron,.057)
  if(!w.detail)return
  w.rect(0x49362c,0,.287,.038,apron,.376)
  w.rect(c,0,.287,.039,apron-.057,.327)
  w.box(coal,0,.636,.039,width,.089,.148)
  if(i%2===0)products(w,t,i)
  w.rect(trim,0,2.088,.078,apron,.016)
}
export function octagonKiosk(g,b,detail){
  const door=b.doors[0],t=door?.tenants[0]
  const name=t?.name||''
  const style=name==='Coffee Like'?'coffee':name==='Пресса'?'newsagent':t?.type
  const p=schemes[style]||schemes.other
  const [band,base,bg,ink,label]=p,venue=g.use('venue')
  dome(venue,b,detail)
  for(let i=0;i<8;i++){
    const e=edge(b.p,i),L=e.length
    const w=venueWall(g,b,detail,{...e.point(L*.5),angle:e.angle})
    const entrance=door&&door.nx*e.nx+door.nz*e.nz>.97
    const serving=i===door?.streetCounter?.i
    w.box(lead,0,2.906,0,L*1.169,.184,.491)
    w.rect(trim,0,2.921,.251,L*1.127,.036)
    if(serving)coffeeHatch(w,door,p,L)
    else{
      if(entrance){
        w.rect(base,0,1.232,0,L,2.487)
        doors(w,0,.047,.036,1.163,2.245,coal,0xb7c7c0,1)
        w.box(trim,0,.028,.074,1.318,.067,.201)
      }else display(w,t,i,L,base)
      w.rect(band,0,2.575,.062,L+.041,.487)
      if(detail&&(i%2===0||entrance))caption(w,0,2.561,.079,L-.064,.366,label||name,bg,ink)
    }
    if(!entrance)w.rect(0x43433c,0,.064,.041,L,.158)
    if(detail){
      w.box(lead,L*.5,1.427,.059,.098,2.875,.107)
      w.rect(trim,L*.5-.028,1.46,.116,.016,2.689)
      w.rect(0x241e1b,0,2.796,.074,L,.056)
    }
  }
}
