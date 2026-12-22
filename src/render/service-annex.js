import {side,face,sash} from './academic-base.js'

const iron=0x5c6262,brick=0xb57157,shade=0x49392f
// OSM gives the two separate bodies of the former water tower. The
// lower projection ends at 11 m, not at the top of the main shaft.
export function suvorovTower(g,b,detail){
  const [shaft,annex]=b.parts
  const p=shaft.p,n=p.length/2
  const cap=g.use('plain'),top=[-1063.21,shaft.h+shaft.roofHeight,455.815]
  for(let i=0;i<n;i++){
    const w=side(g,b,detail,p,i),L=w.len
    for(let k=0;k<6;k++){
      const lo=k*shaft.h/6,h=shaft.h/6
      face(w,k<4?brick:0xb5745c,L/2,lo+h*.5,0,L+.019,h+.015,0,.722+(i*13%9)*.018)
      if(k<4&&(i===3||i===4||i===5||i===6))continue
      if(k>0&&k<4&&i%3===0||k===4&&i%2===0){
        const y=lo+h*.477
        w.rect(shade,L/2,y,.037,.473,1.551)
        w.rect(iron,L/2,y,.043,.298,1.359)
        if(detail){
          w.rect(0x2d3536,L/2,y,.051,.215,1.287)
          w.box(iron,L/2,y-.814,.084,.625,.098,.172)
        }
      }
    }
    w.rect(0x70685e,L/2,.521,.035,L+.022,1.16)
    for(const y of [14.703,21.729]){
      w.box(shade,L/2,y,.074,L+.16,.284,.272)
      w.box(0x915740,L/2,y+.151,.109,L+.167,.183,.334)
    }
    if(detail){
      w.box(0x9a5945,0,7.598,.025,.253,13.638,.172)
      for(const y of [5.178,10.168,13.439,18.022,20.567])w.rect(0x6d5f55,L/2,y,.106,L+.068,.062)
    }
    const a=w.point(-.114,shaft.h,.331),z=w.point(L+.114,shaft.h,.331)
    const tip=t=>[top[0]+(t[0]-top[0])*.017,top[1],top[2]+(t[2]-top[2])*.017]
    cap.quad(iron,a,z,tip(z),tip(a))
  }
  cap.cylinder(iron,top[0],top[1]-.041,top[2],.173,.049,.166,12)
  for(const i of [0,1,4]){
    const w=side(g,b,detail,annex.p,i),L=w.len
    for(let k=0;k<3;k++){
      face(w,brick,L/2,1.795+k*3.679,0,L+.024,3.717,0)
      if(!i&&!k)face(w,0x453d37,L/2,1.316,.056,1.452,2.573,16)
      else sash(w,L*.49,1.897+k*3.609,.062,1.078,1.558,i+k,0x736f6d,true)
    }
    w.box(iron,L/2,10.983,.094,L+.28,.284,.288)
  }
  cap.horizontal(iron,annex,annex.h)
}

export function medvedevoUnit(g,b,detail){
  const c=0x425677
  for(let i=0;i<4;i++){
    const w=side(g,b,detail,b.p,i),L=w.len
    face(w,0xc0c5c6,L/2,1.82,0,L+.018,3.763,11)
    w.box(c,L/2,3.55,.055,L+.174,.311,.212)
    w.rect(iron,L/2,.262,.016,L,.612)
    if(i===0){
      face(w,iron,4.074,1.513,.051,4.37,2.952,5)
      face(w,c,7.459,1.225,.06,1.113,2.382,16)
      for(const u of [10.193,12.956])sash(w,u,1.798,.046,1.63,1.347,9,0xa7b0be,true)
    }
  }
  g.use('plain').horizontal(iron,b,b.h)
}
