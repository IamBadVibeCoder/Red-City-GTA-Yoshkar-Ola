import {caption,doors,steps,venueWall} from './venue-parts.js'

const metal=0x45474a,blue=0x20448c,milk=0xe6e1d6
const signs={
  parts:['РАДАР','#b42127','#ffdc7f',4.564],
  shoe:['РЕМОНТ ОБУВИ','#e7ba44','#9f221d',1.045],
  dent12:['СТОМАТОЛОГИЯ 12','#284272','#fff4da',4.122],
  dent:['СТОМАТОЛОГИЯ','#24566a','#fff4da',3.632],
  zven:['ЗВЕНИГОВСКИЙ','#9e1d24','#fff5d4',4.776]
}
function wing(w,x,y,d,width,height,color,frame=milk){
  w.box(frame,x,y,d,width,height,.139)
  w.rect(color,x,y,d+.079,width-.14,height-.166)
  w.box(frame,x,y,d+.09,.045,height,.027)
}
export function baumanaEntry(g,d){
  const w=venueWall(g,d.b,true,{x:d.x,z:d.z,angle:Math.atan2(-d.nx,d.nz)})
  const h=d.stairs.height,k=d.baumana
  const parts=k==='parts',shoe=k==='shoe',zven=k==='zven',dental=!parts&&!shoe&&!zven
  const [title,bg,fg,width]=signs[k]
  steps(w,0,d.stairs,false,dental?0x936e5e:zven?0xbc8872:0xbdb5a8)
  const tone=shoe?0x70849c:zven?0xf9d89e:dental?0xe2dfd5:0xb0bec3
  const W=shoe?4.304:parts?5.016:width
  w.box(tone,0,h+1.278,.121,W,2.656,.266)
  const canopy=parts?.818:1.425
  w.box(shoe?0x42759f:metal,0,h+2.617,canopy/2,W+.082,.129,canopy)
  if(shoe){
    for(let i=0;i<34;i++)w.box(i%3?0x326698:0x295a8f,(i-16.5)*.127,h+2.72,.715,.128,.169,1.554)
    w.box(0x505664,0,h+1.117,.295,1.112,2.225,.097)
    w.rect(0x243341,0,h+1.714,.349,.934,.751)
    caption(w,-1.153,h+1.541,.277,width,.745,title,bg,fg)
    wing(w,1.321,h+1.239,.293,1.292,2.251,0x83979f)
    for(let i=0;i<7;i++)w.box(milk,1.32,h+.427+i*.287,.427,1.18,.032,.036)
  }else{
    const trim=parts?0xbcbbbb:dental?0x513a33:milk
    doors(w,0,h,.278,dental?1.321:1.875,2.266,trim,0x65727a,dental?1:2)
    w.box(dental?blue:zven?0x9e2219:0xba1638,0,h+2.83,canopy-.046,W,.499,.102)
    caption(w,0,h+2.83,canopy+.014,width-.069,.48,title,bg,fg)
  }
  if(parts){
    for(const s of [-1,1]){
      wing(w,s*1.443,h+1.343,.333,.995,1.778,0x576a75)
      w.box(milk,s*2.235,h+1.294,.441,.611,2.555,.72)
      w.box(0x21242a,s*2.235,h+.138,.445,.636,.276,.744)
      for(let j=0;j<3;j++)w.box(blue,s*2.235,h+2.486-.166*j,.449,.62,.086,.74)
    }
    w.box(0xcfd4d9,-4.619,h+1.365,.143,4.212,2.728,.263)
    w.rect(0x204987,-4.619,h+1.188,.286,4.093,2.231)
    w.rect(0xc83a26,-4.619,h+2.309,.292,4.134,.064)
    caption(w,-4.619,h+2.572,.301,4.125,.387,'LECAR Store      LADA Деталь','#e5e7db','#224e85')
    caption(w,-4.619,h+1.636,.302,3.717,.457,'ЗАПЧАСТИ ДЛЯ АВТОМОБИЛЕЙ','#214687','#f4f4eb')
    for(let i=0;i<7;i++){
      const x=-6.253+i*.54,y=h+.44+(i%3)*.07
      w.rect(i%2?0xa2b4c1:0x71879f,x,y,.302,.459,.62+(i%3)*.14)
      w.rect(0x154580,x,y+.094,.309,.459,.131)
    }
  }else if(zven){
    w.box(0x722e1e,-4.147,h+1.45,.232,3.578,2.889,.453)
    wing(w,-4.147,h+1.188,.45,3.487,2.177,0xcac49c)
    for(let i=0;i<27;i++)w.rect(i%4?0xd4cfa8:0xc2ba8a,-5.7+i*.119,h+1.18,.535,.111,1.962)
    caption(w,-4.147,h+2.639,.491,3.484,.41,'ФИРМЕННЫЙ МАГАЗИН','#952426','#fff4da')
  }else if(dental){
    caption(w,-1.151,h+1.308,.29,.642,.443,'ПРИЁМ','#20417c','#fff2d6')
    w.box(0x653d28,0,h+.011,.733,.944,.033,.54)
  }
}
