import {display,desk} from './retail-fixtures.js'
import {plaque} from './hardware-desk.js'
import {bottle} from './food-display.js'
import {surface} from './retail-surface.js'
import {eating} from './night-furniture.js'

const ink=0x262524,gold=0xd6ac53,pale=0xe7d9ba,walnut=0x866340
const tones=[0x7d4387,0x4583a7,0xe29d3b,0x48835b,0x9d3e47,0x807589,0xe4c8ae]
function shelving(f,w,pet){
  f.box(ink,0,1.228,.189,w,2.427,.358)
  f.block(0,.26,w,.526)
  const n=pet?4:6,pitch=1.891/n,count=Math.floor(w/(pet?.246:.184))
  for(let j=0;j<n;j++){
    const y=.381+pitch*j
    f.box(ink,0,y,.263,w,.054,.507)
    for(let i=0;i<count;i++){
      const u=(i+.5)*w/count-w/2
      const color=tones[(7*i+j*3+Math.floor(i/3))%tones.length]
      const h=pet?.337:.188+.048*(i%2)
      const width=pet?.21:.151
      f.box(color,u,y+.028+h*.5,.402,width,h,.154)
      f.box(pale,u,y+.021+h*.534,.482,width*.724,h*.348,.009)
      if(!pet)continue
      f.box(color,u,y+.063+h,.386,width,.05,.052)
      f.rod(ink,u,y+.184,.489,.048,.009,.048,0,0,Math.PI/2)
      for(const x of [-.027,0,.027])f.rod(ink,u+x,y+.216,.489,.016,.009,.016,0,0,Math.PI/2)
    }
  }
  for(const s of [-1,1])f.box(ink,s*w*.5,1.25,.408,.051,2.412,.223)
  f.lamp(0xffefd7,0,2.337,.434,w-.052,.035,.092)
}

// Retailers with short wall cases instead of general grocery shelving.
export function smallCounter(room){
  const {kit:k,width:w,depth:d,zCounter:z,profile:p}=room,pet=p.code==='pet24'
  const f=display(room,0,-d*.5)
  const span=w*.719
  desk(room,pet?p.accent:ink,0xdecebb,3.019)
  shelving(f,span,pet)
  if(p.code!=='time26')plaque(f,0,2.713,.146,span,.481,room.scene.name,p.accent)
  for(const side of [-1,1]){
    const v=display(room,side*(w*.5-.031),.859,-side*Math.PI/2)
    const length=d-4.542
    shelving(v,length,pet)
    if(pet)plaque(v,0,2.758,.149,length,.43,side<0?'ДЛЯ КОШЕК':'ДЛЯ СОБАК',p.accent)
  }
  if(pet){
    for(let i=0;i<3;i++){
      const x=.46+i*.38
      k.flare(tones[i+2],x,1.069,z,.258,.113,.331)
      k.rod(ink,x,1.128,z,.215,.008,.215)
    }
  }else{
    k.box(0x393839,.853,1.174,z,.477,.316,.165)
    k.box(0x726963,.853,1.173,z+.087,.453,.211,.009)
  }
}

// The 1В counter has two honey-coloured illuminated crosses with black
// reveals, a long line of numbered taps above the service shelf and low
// cases for snacks. A single side table leaves the central aisle clear.
export function tapRoom(room){
  const {kit:k,width:w,height:h,depth:d,zCounter:z}=room
  const rear=display(room,0,-d*.5),span=4.212
  const pole=room.profile.code==='pint19'
  desk(room,pole?pale:walnut,ink,span)
  k.box(pole?pale:walnut,0,.476,z+.397,span-.032,.812,.038)
  if(pole){
    const front=display(room,0,z)
    plaque(front,0,.527,.439,1.537,.474,'ПОЛТОРАШКА',ink)
    for(let i=0;i<10;i++)rear.box(i%2?0xa66023:0xbd782e,2.382+i*.092,1.321,.121,.093,2.608,.067)
  }else for(let i=0;i<16;i++)k.box(0x63472d,0,.13+.047*i,z+.418,span-.056,.005,.006)
  for(const side of [-1,1]){
    const x=side*1.382
    if(!pole)for(const dir of [-1,1]){
      const angle=Math.atan(.552)*dir
      k.box(ink,x,.475,z+.439,1.622,.118,.049,0,angle)
      k.lamp(0xffcb43,x,.475,z+.472,1.59,.061,.022,0,angle)
    }
    for(const a of [-1,1])k.box(ink,x+a*.666,.47,z+.448,.081,.896,.116)
    const unit=display(room,side*(w*.5-.014),-.49,-side*Math.PI/2)
    unit.box(ink,0,1.171,.166,3.73,2.323,.304)
    unit.block(0,.354,3.75,.734)
    for(let i=0;i<3;i++){
      const y=.331+i*.659
      unit.box(0xaf8858,0,y,.412,3.705,.045,.615)
      if(side<0){
        for(let j=0;j<12;j++)bottle(unit,(j-5.5)*.291,y+.023,.573,j+i)
      }else for(let j=0;j<14;j++){
        const u=(j-6.5)*.256
        unit.box(tones[(j+i*3)%tones.length],u,y+.244,.597,.222,.419,.197,0,.055*(j%3-1))
        unit.box(pale,u,y+.328,.702,.147,.079,.009)
      }
      unit.lamp(0xffebbd,0,y+.553,.623,3.61,.043,.075)
    }
    for(let j=-1;j<=1;j++)unit.box(ink,.61+j*1.22,1.174,.718,.044,2.295,.079)
  }
  rear.box(pole?0xe9e2d7:0x9b7753,0,1.331,.127,span+.326,2.605,.244)
  rear.block(0,.243,span+.356,.472)
  rear.box(ink,0,1.965,.267,span+.329,.627,.053)
  for(let j=0;j<17;j++){
    const u=(j-8)*.246
    rear.box(0x53504b,u,1.853,.336,.186,.202,.176)
    rear.rod(0x9b9587,u,1.694,.402,.043,.21,.043)
    rear.rod(ink,u,2.06,.431,.047,.213,.047)
    rear.box([gold,0x45607d,0x922729,pale][j%4],u,2.33,.327,.218,.204,.049)
    rear.label('tap-number-'+j,54,49,(c,W,H)=>{
      c.fillStyle='#efe9dd'
      c.fillRect(0,0,W,H)
      c.fillStyle='#302920'
      c.textAlign='center'
      c.font='bold 34px Arial'
      c.fillText(String(j+1),W*.5,37)
    },u,1.88,.43,.134,.116)
  }
  rear.lamp(0xfff1de,0,2.531,.396,span+.133,.046,.09)
  rear.box(ink,0,1.206,.339,span+.269,.088,.32)
  for(const side of [-1,1])k.lamp(0xf4eee1,0,h-.066,side*d*.239,3.287,.048,.107)
  room.fabric=surface(room,'Сиденья')
  eating(room,-w*.5+1.236,d*.5-1.719,true)
  room.fabric.finish()
}
