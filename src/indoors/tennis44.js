import {display} from './retail-fixtures.js'
import {pi,white,chrome,sides} from './sport-floor.js'

export function courtShell(r){
  const {kit:k,width:w,depth:d,height:h}=r,n=28,base=1.09
  const p=i=>[d*.5*Math.cos(i*pi/n),base+(h-base-.042)*Math.sin(i*pi/n)]
  for(let i=0;i<n;i++){
    const [z,y]=p(i),[u,v]=p(i+1)
    const b=Math.hypot(u-z,v-y),a=-Math.atan2(v-y,u-z)
    k.box(i%2?0xa9b8b1:0xa8b4ae,0,(y+v)/2,(z+u)/2,w,.086,b+.036,0,0,a)
    for(let j=0;j<3;j++)k.box(0x819589,0,y+(v-y)*j/3,z+(u-z)*j/3,w,.139,.04,0,0,a)
  }
  for(const s of sides){
    const f=display(r,w*s/2,0,-s*pi/2)
    f.box(0x116346,0,2.16,.104,d,4.343,.206)
    for(let i=-30;i<=30;i++)f.box(0x708e82,i*.266,6.871,.059,.026,5.081,.051)
    f.box(chrome,0,4.334,.216,d,.062,.059)
    if(s<0){
      f.box(chrome,6.48,1.196,.237,1.212,2.398,.062)
      f.lamp(0xe8f5ee,6.48,1.156,.28,.991,2.225,.041)
    }
    for(let j=-6;j<=6;j++){
      const x=j*2.691
      k.box(chrome,x,5.37,7.371*s,.514,.293,.647)
      k.lamp(white,x,5.229,7.138*s,.468,.165,.247)
    }
  }
  r.canopy=(x,z)=>base+(h-base-.19)*Math.sqrt(Math.max(0,1-(2*z/d)**2))
}
