import {coffeeSteps,ladder} from '../geo/coffee-pier.js'
import {Wall} from './masonry.js'

const {stairs,landing,start,end,n,bottom,half,width,pierEnd,step}=coffeeSteps
const steel=0x323837,stone=0xb4ada1,shade=0x746e64,rail=0xb9c1bd
const level=i=>bottom*i/n

function sidewall(f,k,detail){
  const d=k*half,fit=k<0?6.718:9.188
  // The concrete wing is cut into the slope and remains high at the rim.
  f.box(shade,(fit+start)/2,-1.615,d,fit-start,3.376,.209)
  f.box(stone,(fit+start)/2,.057,d,fit-start+.052,.123,.243)
  if(detail){
    for(let i=1;i<6;i++)f.rect(0x5e5952,start+i*(fit-start)/6,-1.561,d-.111*k,.024,3.116)
  }
  for(const h of [.402,.963]){
    f.box(steel,(fit+.405)*.5,h,d,fit-.405,.052,.054)
  }
  for(let i=0;i<6;i++){
    const u=.405+(fit-.405)*i/5
    f.box(steel,u,.507,d,.059,.975,.069)
    f.box(0x70685b,u,.123,d,.144,.091,.156)
  }
  // Descending handrails sit on separate posts below the parapets.
  for(const h of [.61,.956]){
    f.bar(rail,[start,h,d-.131*k],[end,h+bottom,d-.131*k],.031,6)
    if(fit>end)f.box(rail,(end+fit)*.5,bottom+h,d-.131*k,fit-end,.045,.047)
  }
  for(let i=0;i<=4;i++){
    const x=start+(end-start)*i/4
    f.box(rail,x,bottom*i/4+.431,d-.131*k,.041,1.103,.047)
  }
}

function float(f,detail){
  const len=landing.length
  f.box(steel,len*.5,bottom-.262,-width*.5,len,.388,width)
  const plank=[0x845d40,0x95684c,0x8a5e3d,0x835337,0x9e774f]
  const count=detail?37:2
  for(let i=0;i<count;i++){
    f.box(plank[i%5],(i+.5)*len/count,bottom-.04,-width*.5,len/count-.009,.08,width)
  }
  for(const d of [.03,-width-.03]){
    f.box(0x644533,len/2,bottom-.203,d,len+.041,.215,.069)
    if(!detail)continue
    for(let i=0;i<3;i++){
      const u=len*(i+.54)/3
      if(d>0&&i===0)continue
      f.ring(0x292822,u,-3.089,d+(d>0?.051:-.051),.213,.134,12)
      f.ring(0x423e38,u,-3.089,d+(d>0?.068:-.068),.174,.143,12)
      f.cylinder(steel,u,bottom,d+(d>0?-.126:.126),.047,.098,.047,6)
      f.cylinder(0x555652,u,bottom+.093,d+(d>0?-.126:.126),.073,.04,.073,7)
    }
  }
  // Descend from the lake side in line with the narrow mouth of the steps.
  const {u,run,half:clear,n,depth}=ladder
  for(const k of [-1,1]){
    const x=u+clear*k
    f.box(rail,x,bottom+.35,-width+.247,.059,.711,.059)
    f.box(rail,x,bottom+.708,-width+.124,.059,.059,.268)
    f.bar(rail,[x,bottom+.708,-width],[x,bottom+.707-depth,-width-run],.034,6)
    f.bar(steel,[x,bottom-.069,-width],[x,bottom-depth-.069,-width-run],.051,5)
    for(const i of [0,.5,1])f.box(rail,x,bottom+.31-depth*i,-width-run*i,.055,.804,.056)
  }
  for(let j=0;j<n;j++){
    f.box(j%2?steel:rail,u,bottom-j*depth/n-.027,-width-run*j/n,clear*2,.054,run/n)
  }

}

export function coffeePier(g,detail){
  const b=g.use('venue')
  const f=new Wall(b,stairs.x,stairs.z,stairs.angle)
  const p=g.use('paving')
  // OSM 1325279722 first follows the walkway before turning along the bank.
  p.strip(0xdacdb9,2269.9,-1209.8,2276.6,-1225.7,2.18,-.013,3.541,.03)
  const a=stairs.at(-1.184,0),c=stairs.at(start+.035,0)
  p.strip(0xd4c4ac,a.x,a.z,c.x,c.z,2.73,-.009,3.327,.03)
  const e=stairs.at(-3.331,5.791),h=stairs.at(9.986,5.791)
  p.strip(0xd6c6b8,e.x,e.z,h.x,h.z,3.24,-.011,3.72,.03)
  const q=stairs.at(8.749,2.458),r=stairs.at(8.749,5.27)
  p.strip(0xdacdb9,q.x,q.z,r.x,r.z,2.37,-.007,3.417,.031)
  for(const k of [-1,1])sidewall(f,k,detail)
  for(let i=0;i<=n;i++){
    const u=start+(i-.5)*step,d=i===0?start:u,v=i===n?end:u+step
    f.box(i%2?stone:0xaaa79f,(d+v)/2,level(i)-.117,0,v-d+.001,.233,half*2.08)
    if(detail&&i<n)f.box(0xe4dfcd,v-.033,level(i)+.004,0,.067,.012,half*1.745)
  }
  const span=pierEnd-end
  f.box(steel,end+span/2,bottom-.203,0,span,.392,half*2)
  if(detail)for(let i=0;i<15;i++){
    const length=span/15
    f.box(0x907052,end+(i+.5)*length,bottom-.024,0,length-.008,.048,half*2)
  }
  float(new Wall(b,landing.x,landing.z,landing.angle),detail)
}
