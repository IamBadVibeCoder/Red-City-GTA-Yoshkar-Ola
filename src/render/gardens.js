import {ridePaths} from '../geo/rides.js'
import {avenue,parkPoint,treeOfLife,memoryWalls} from '../geo/park.js'
import {Wall,turn} from './masonry.js'

function paving(g){
  const slabs=g.use('paving')
  const road=(x,z,u,v,width,color,y=-.016)=>{
    const a=parkPoint(x,z),b=parkPoint(u,v)
    slabs.strip(color,a.x,a.z,b.x,b.z,width,y,3.8,.046)
  }
  const ivory=0xefe1c9,red=0xc0785f,dark=0x9e7664,gray=0xc6bfb7
  function square(u,d,x,v,color,y){
    road(u,(d+v)/2,x,(d+v)/2,v-d,color,y)
  }
  function disk(x,z,r,color,y){
    const p=[]
    for(let i=0;i<32;i++)p.push(x+r*Math.cos(i*turn/32),z+r*Math.sin(i*turn/32))
    slabs.horizontal(color,{p},y,4)
  }
  return {road,square,disk,ivory,red,dark,gray}
}
function inscriptions(g){
  function lettering(ring,j,text,y,width,height=.278){
    const a=parkPoint(...ring[j]),b=parkPoint(...ring[j+1])
    const dx=b.x-a.x,dz=b.z-a.z
    const scale=(ring===memoryWalls[0]?-1:1)/Math.hypot(dx,dz)
    const nx=-dz*scale,nz=dx*scale
    g.sign(text,(a.x+b.x)*.5+nx*.494,y,(a.z+b.z)*.5+nz*.494,nx,nz,width,height,'#44413b')
  }
  const [south,north]=memoryWalls
  lettering(south,4,'Памяти жертв радиационных катастроф и аварий',1.693,6.43)
  lettering(south,2,'И упала горькая звезда Полынь',3.04,4.997,.221)
  lettering(south,0,'Чернобыль  Семипалатинск  Маяк  Тоцк',1.693,6.658)
  lettering(south,0,'Новая Земля',1.384,2.139,.239)
  lettering(north,2,'Павшим воинам',1.121,2.978,.245)
}
export function parkPaving(g,within){
  if(!g.world.sites.centralPark)return
  if(within(104.8,-410.4)){
    const paving=g.use('paving')
    for(const [x,z,u,v,d] of ridePaths)paving.strip(0xdacdb9,x,z,u,v,d,-.018,3.44,.37)
    const p=g.world.sites.rides.find(k=>k.key==='booth')
    g.sign('Касса',p.x-p.s*1.451,2.804,p.z+p.c*1.451,-p.s,p.c,1.968,.357,'#29513d')
  }
  if(within(39.9,-171.8)){
    const paving=g.use('paving')
    paving.strip(0xdacdb9,34.8,-168.31,46.84,-176.74,7.44,-.018,3.44,.37)
    paving.strip(0xe3c9b0,20.72,-162.12,35.04,-159.06,9.23,-.017,3.44,.37)
  }
  const p=parkPoint(avenue.len,0)
  if(within(avenue.x,avenue.z)){
    const {square,road,ivory,red,dark,gray}=paving(g)
    square(-7.54,-7.41,7.66,7.34,gray)
    square(-18.9,-1.29,17,1.12,ivory)
    square(-1.32,-17.85,1.34,17.33,ivory)
    for(const k of [-1,1]){
      const v=k*16.96-.3
      road(-17.73,v,17.48,v,.82,gray)
      road(k*17.27,-17.23,k*17.27,16.79,.93,gray)
      road(-18.55,k*20.78,34.88,k*20.78,6.7,ivory)
      square(31.94,k*31.7-2.27,39.43,k*31.7+2.27,gray)
      road(35.42,k*25,35.42,k*31.7,3.24,gray)
    }
    square(17.28,-17.78,34.88,17.17,ivory,-.0226)
    square(17.83,-5.65,87.29,-.75,red)
    square(17.83,.75,87.29,5.29,red)
    square(17.83,-.75,87.29,.75,red)
    for(const k of [-1,1]){
      const d=k*5.31-.16
      road(17.89,d,89.07,d,.24,ivory,-.0091)
      road(34.85,d+k*.51,88.95,d+k*.51,.449,gray)
      road(35,k*25-.63,93,k*25-.63,3.34,dark)
    }
  }
  if(within(p.x,p.z)){
    inscriptions(g)
    const {square,road,ivory,red,dark,gray}=paving(g)
    square(87.29,-18.54,123.38,17.52,red)
    square(93.7,-6.31,116.22,6.26,dark,-.0079)
    square(98.13,-5,111.48,5,0xab9391,-.0048)
    square(123.38,-5.89,159.7,5.91,ivory)
    for(const k of [-1,1]){
      const z=k*24.8-.51
      road(104.94,k*17.62,104.94,k*35.1,7.56,red)
      road(90,z,138,z,3.57,dark)
      road(122.49,k*5.21,158.7,k*5.21,.38,red,-.0085)
      const normal=k===1?1:-1
      const a=memoryWalls[k===1?0:1]
      const path=[[102.8,normal*24.46],[108.4,normal*24.46],...a.slice().reverse()]
      const ring=path.flatMap(([u,d])=>{const q=parkPoint(u,d);return [q.x,q.z]})
      g.use('paving').horizontal(ivory,{p:ring},-.018,4)
    }
  }
  if(within(treeOfLife.x,treeOfLife.z)){
    const {road,disk,red,ivory}=paving(g)
    road(159.7,-.29,327.5,4.52,11.38,ivory)
    for(const k of [-1,1]){
      road(159.7,k*4.68-.29,327.5,4.52+k*4.68,.78,red,-.0084)
      road(159.7,k*3.96-.29,327.5,4.52+k*3.96,.14,red,-.0084)
    }
    const {x,z,angle}=treeOfLife
    disk(x,z,10.08,0xb87e66,-.0103)
    disk(x,z,8.97,ivory,-.0079)
    disk(x,z,3.82,0xd18a70,-.003)
    const w=new Wall(g.use('plain'),x,z,angle)
    for(const k of [-1,1]){
      const a=parkPoint(250.91,1.81+k*10.15),b=parkPoint(250.91+1.86*k,1.81+k*36.46)
      g.use('paving').strip(ivory,a.x,a.z,b.x,b.z,4.29,-.017,4.12)
      for(let j=0;j<3;j++){
        const d=23.74+j*5.38
        w.box(0x9d6f5f,k*6.37,.177,d,1.119,.42,1.08)
        w.box(0xe4ddca,k*6.37,.425,d,1.206,.128,1.152)
        w.cylinder(0x61804b,k*6.37,.448,d,.565,.248,.412,7)
      }
    }
  }
}
