import {display,desk} from './retail-fixtures.js'
import {marker} from './restaurant-art.js'
import {text} from './press.js'

const ivory=0xefe9e1,steel=0xa7a8a9,ink=0x3f4146,coral=0xad272c,oak=0xba916e
const turn=Math.PI/2

// Shared vestibule at Sverdlova 32. The marked passages open the same
// tenant records (including prices and opening hours) as the street list.
export function lobby51(r){
  const {width:w,depth:d,height:h}=r
  const rear=display(r,0,d*.5-4.178),span=w*.5-1.144
  rear.box(ivory,0,h-.406,0,w,.827,.183)
  marker(rear,'АПТЕКА     МАКСАВИТ',coral,0,h-.429,.112,3.719,.461)
  for(const s of [-1,1]){
    const x=(span*.5+1.144)*s
    rear.box(ivory,x,(h-.8)*.5,0,span,h-.8,.158)
    rear.block(x,0,span,.196)
    rear.box(steel,s*1.117,1.197,0,.065,2.411,.202)
    rear.label('pharmacyDoor51',256,344,(g,a,b)=>{
      g.fillStyle='#be1a2a'
      g.fillRect(0,0,a,b)
      for(let j=0;j<7;j++)for(let i=0;i<2;i++){
        const x=(i+.5)*a*.5,y=(j+.5)*b/7,logo=(i+j)%2
        text(g,logo?'МАКСАВИТ':'АПТЕКА',x,y,a*.406,'bold 17px Arial','#fbe5da')
        if(logo){
          g.strokeStyle='#ffeedc'
          g.beginPath()
          g.ellipse(x,y,56,19,0,0,Math.PI*2)
          g.stroke()
        }
      }
    },x,1.207,.099,span-.071,2.367)
  }
  r.portals=[]
  r.directory=[]
  const others=r.door.tenants.filter(t=>t!==r.tenant)
  for(const [j,t] of others.entries()){
    const s=j===1?-1:1,z=d*.5-[3.111,2.183,1.163][j]
    const f=display(r,s*w/2,z,-s*turn)
    f.box(steel,0,1.187,.063,1.339,2.374,.112)
    f.box(ivory,0,1.146,.117,1.193,2.294,.047)
    f.box(0x9ca6a6,0,1.462,.151,1.032,1.271,.025)
    f.box(0x718387,-.418,1.149,.209,.029,.527,.085)
    marker(f,t.name,[0x6a2c25,0x844339,0x387257][j],0,2.57,.097,1.804,.29)
    f.block(0,.097,1.285,.175)
    r.directory.push({door:r.door,tenant:t})
    r.portals.push({door:r.door,tenant:t,x:s*(w/2-1.054),z,r:.92,ground:0})
  }
}

export function office51(r){
  const {kit:k,width:w,depth:d,zCounter:z}=r
  desk(r,oak,ivory,2.841)
  const rear=display(r,0,-d*.5)
  marker(rear,'ГозПоддержка',coral,0,2.197,.057,3.143,.586)
  const shelf=display(r,-w*.5+.039,.418,turn)
  shelf.box(oak,0,1.003,.166,2.107,1.958,.347)
  for(let i=0;i<4;i++){
    const y=.223+i*.404
    shelf.box(ivory,0,y,.381,1.999,.042,.41)
    for(let j=0;j<12;j++){
      const x=(j-5.5)*.148
      shelf.box([ink,coral,steel][(j+i*3)%3],x,y+.193,.383,.122,.341,.293)
      shelf.box(ivory,x,y+.237,.537,.094,.185,.011)
    }
  }
  shelf.block(0,.319,2.157,.686)
  for(const x of [-1.122,.912])for(let i=0;i<4;i++)k.box(i===2?coral:ivory,x,1.017+i*.015,z,.241,.015,.283,.027*i)
  const seats=display(r,w*.5-.093,.413,-turn)
  marker(seats,'КОНСУЛЬТАЦИИ',ink,0,1.845,.073,1.841,.277)
  for(const s of [-1,0,1]){
    const x=s*.581
    seats.box(coral,x,.446,.411,.527,.114,.485)
    seats.box(coral,x,.747,.165,.53,.52,.085)
    seats.rod(ash,x,.221,.408,.075,.39,.075)
    seats.rod(ash,x,.039,.41,.449,.052,.449)
  }
  seats.block(0,.384,1.756,.656)
}
const ash=0x6a615f

export function tailor51(r){
  const work=display(r,-r.width/2+.563,.901,turn)
  for(const x of [-.454,.454]){
    work.rod(0xeb8b31,x,.484,.805,.441,.08,.431)
    for(const s of [-1,1])for(const a of [-1,1])work.box(steel,x+s*.143,.223,.807+a*.139,.027,.441,.027)
    work.block(x,.8,.453,.436)
  }
  // The sewing table in the workshop has a little yellow duck beside
  // the reels. It sits clear of the needles and the walking surface.
  const x=.021
  work.ball(ivory,x,1.083,.137,.174,.241,.138)
  work.ball(0xf6c42b,x,1.275,.137,.219,.209,.195)
  work.box(0xee8521,x,1.248,.242,.077,.034,.064)
  for(const s of [-1,1]){
    work.ball(ink,x+s*.047,1.299,.221,.022,.03,.021)
    work.ball(0xee8521,x+s*.061,.966,.156,.073,.03,.093)
  }
  const dress=display(r,.897,r.zCounter-.041)
  dress.box(0x155f60,0,1.033,.067,.494,.04,.419)
  dress.box(0x21736e,.022,1.08,.059,.429,.041,.403)
  dress.box(0x165552,.021,1.102,.258,.436,.041,.034)
}
