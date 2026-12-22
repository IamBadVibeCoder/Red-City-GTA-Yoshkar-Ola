import {doors,steps,venueWall} from './venue-parts.js'

const white=0xe6e1d7,pink=0xbf326b,red=0xcd302c,bronze=0x714734

function archedCanopy(w){
  // The barrel-vaulted entrance on Eshkinina faces the street. The roof
  // follows the rising stair, with supports on the actual rail lines.
  for(let i=0;i<7;i++){
    const v=.23+i*.186
    w.ring(0xe4ddbb,0,2.822,v,1.661,1.514,16,0,Math.PI,.417)
  }
  for(const s of [-1,1]){
    w.box(white,s*1.52,1.647,1.04,.061,2.343,.071)
    w.box(white,s*1.552,2.817,.752,.139,.118,1.304)
  }
  for(let j=0;j<16;j++){
    const pt=(i,d)=>w.point(1.656*Math.cos(i*Math.PI/16),2.82+.69*Math.sin(i*Math.PI/16),d)
    w.batch.quad(0xd0c8b3,pt(j,.091),pt(j+1,.091),pt(j+1,1.369),pt(j,1.369))
  }
}

export function surveyShop(g,d){
  const t=d.shop41,k=t.beautyBranch
  const w=venueWall(g,d.b,true,{x:d.x,z:d.z,angle:Math.atan2(-d.nx,d.nz)})
  const label=(title,x,y,v,width,h,bg,ink)=>g.sign(title,...w.point(x,y,v),d.nx,d.nz,width,h,bg,ink)
  const stair=d.stairs,base=stair?.height||.144
  const glass=k===10?0x7595b1:k===3?0xb5bba0:0xc2cbcd
  const color=k===10?bronze:k===3?0xdfb141:k===11?0x71777a:white
  if(k===3||k===4){
    // Both are corner units. Stop at the return and retain the apartment
    // entrance and the next shop on the same long wall.
    const side=k===3?2.871:-2.871
    w.rect(k===3?0xaca99f:0x684338,side,1.445,.159,2.519,2.891)
    w.rect(k===3?0xd2c7af:0xe9e5d6,side,1.562,.171,2.167,1.927)
    w.rect(0x648086,side,1.562,.182,2.059,1.815)
    for(let i=0;i<15;i++)w.rect(0x88a5a5,side,.73+i*.118,.186,2.058,.064)
    w.rect(0xb9c2c2,side,1.562,.191,.051,1.915)
    w.box(0x584e4c,side,.614,.153,2.211,.064,.209)
    if(k===3)w.box(red,side,2.954,.16,2.419,.612,.174)
  }
  if(stair)steps(w,0,stair,!k||k===8,k===8?0xc19478:k?0x9b9792:0xb28673)
  else w.box(0x958779,0,.056,.298,2.567,.167,.771)
  const height=k===10?2.16:2.252,cap=height+base
  const span=k===10?1.914:3.156
  w.box(color,0,base+height*.5,.087,span,height+.043,.195)
  doors(w,0,base,.198,1.819,height,color,glass)
  for(const s of [-1,1]){
    if(k!==10)doors(w,1.211*s,base,.186,.623,height,color,glass,1)
    w.box(k===5?pink:color,s*(span*.5-.031),cap*.5,.197,.133,cap,.246)
    if(k){
      w.rect(k===11?red:pink,s*.447,base+1.079,.246,.801,.081)
      w.ring(0xffedcc,s*.447,base+1.081,.247,.057,.032,11)
    }
  }
  w.rect(0xe2ddd1,-.507,base+1.495,.251,.239,.303)
  for(let i=0;i<4;i++)w.rect(0x5c5661,-.507,base+1.411+.049*i,.253,.168,.013)
  const awning=k===8&&d.alternate!=null
  if(awning)archedCanopy(w)
  else if(k){
    w.box(k===3?0x74776a:white,0,cap+.071,.596,span+.271,.148,1.296)
    w.rect(k===11||k===6?red:pink,0,cap+.073,1.251,span+.281,.121)
  }
  const main=d.tenants[0]
  if(!k){
    // The high landing raises the red awning above the old ground-floor datum.
    w.box(0x913a2d,0,cap+.055,.756,4.976,.117,1.603)
    w.box(bronze,0,3.291,1.465,5.061,.591,.207)
    label('МЕБЕЛЬ',-1.339,3.294,1.578,2.334,.552,'#eee8df','#7a4930')
    label('ГРАД',.574,3.294,1.579,1.481,.552,'#83472a','#ffe375')
    label('в Нагорном',1.915,3.287,1.581,1.121,.297,'#83472a')
  }else if(main!==t){
    const mall=k===11
    const width=mall?5.172:3.531
    w.box(red,0,cap+.564,.248,width+.069,.768,.312)
    label(main.name,0,cap+.566,.417,width,.71,'#b72521')
    if(mall){
      w.box(0x616668,3.555,1.636,.391,1.669,1.411,.131)
      let i=0
      for(const shop of d.tenants.slice(1,5))
        label(shop.name,3.555,2.111-.316*i++,.467,1.582,.272,shop===t?'#c2286d':'#3e4248')
    }else{
      const y=k===7?5.725:k===2?3.985:cap+1.294
      w.box(pink,0,y,.252,4.386,.708,.319)
      label(t.name,0,y,.427,4.175,.635,'#c12a69')
    }
  }else{
    const y=k===6?5.916:k===10?6.121:awning?3.929:k===1||k===5?3.093:cap+.571
    const width=k===10?2.807:k===6?3.888:k===4?4.219:3.732
    const centre=awning?-3.793:0
    w.box(pink,centre,y,.246,width+.091,.693,.331)
    label(t.name,centre,y,.424,width,.628,'#bc2866')
    if(k===6||k===10)label('2 этаж',0,cap+.311,1.264,1.132,.342,'#b62864')
    if(k===4)w.rect(pink,-3.104,y,.222,2.059,.692)
  }
  const number=t.addr.split(', ').at(-1)
  label(number,k===10?-.717:1.291,base+1.841,.324,k===10?.511:.471,.313,'#24416a')
}
