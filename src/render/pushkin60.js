import {plane,glass} from './retail-base.js'
import {caption,steps,doors,glint} from './venue-parts.js'
import {entryWalk} from './entry-walk45.js'

const ivory=0xded6c4,white=0xefe9dc,chrome=0xabb9c5,steel=0x828e94,
  brown=0x937760,stone=0x4c4a4b,iron=0x343a3d,frame=0x555d64

// Composite cassette walls, mostly silver with beige corners. Keep the
// rounded corner strips on the footprint so the return wall closes cleanly.
function tiles(w,x,d,bottom,top,width,tint){
  const y=(bottom+top)*.5,h=top-bottom
  w.rect(tint,x,y,d,width,h)
  if(!w.detail)return
  const n=Math.max(1,Math.round(width/.948)),k=Math.max(1,Math.round(h/.86))
  for(let i=1;i<n;i++)w.rect(0x818682,x+(i/n-.5)*width,y,d+.006,.014,h)
  for(let i=1;i<k;i++)w.rect(0x818682,x,bottom+i*h/k,d+.007,width,.014)
}
function ribbon(w,x,d,width,y,h,n,continuous){
  const step=width/n
  for(let j=0;j<n;++j){
    const u=x+(j+.5-n*.5)*step,span=continuous?step:step*.545
    w.rect(iron,u,y,d,span,h)
    if(!w.detail)continue
    glint(w,u,y,d+.031,span-.131,h-.13,0x899cab)
    w.rect(steel,u-.06,y,d+.043,.055,h)
    w.rect(white,u,y-h/2,d+.045,span+.035,.074)
    if(span>1.82)w.rect(steel,u,y+h*.192,d+.053,span,.056)
  }
}
function main(w){
  const o=-w.width*.5,s=w.b.doors.find(d=>d.id===1103).stairs,c=o+13.174,h=w.b.h
  steps(w,o+13.34,s,false,0x505054)
  tiles(w,c,0,1.35,5.699,26.35,ivory)
  w.box(chrome,c,(5.71+h)*.5,.841,26.375,h-5.71,1.694)
  tiles(w,c,1.7,5.71,h-.195,26.375,chrome)
  tiles(w,c,1.713,11.67,14.536,26.371,brown)
  w.box(iron,c,11.622,1.748,26.429,.163,.119)
  w.box(white,c,h-.14,1.743,26.438,.212,.194)
  ribbon(w,c,1.74,25.223,13.053,1.663,9,false)
  ribbon(w,c,1.739,25.21,10.245,.931,15,true)
  const u=o+29.924
  tiles(w,u,.024,0,h,7.18,chrome)
  for(const y of [2.78,6.71,10.245,13.062])ribbon(w,u,.046,6.17,y,y===10.245?.93:1.524,3,y<11)
  for(const x of [.92,8.35,17.92,25.61]){
    const a=o+x
    w.box(ivory,a,3.54,1.136,.671,4.355,.675)
    w.box(frame,a,1.561,1.136,.681,.399,.685)
    if(w.detail)for(let y=2.327;y<5.7;y+=.742)w.rect(steel,a,y,1.486,.667,.012)
  }
  for(const [x,width] of [[6.734,1.906],[10.498,2.638],[16.19,2.326],[19.556,1.716],[24.087,1.352]]){
    const u=o+x
    tiles(w,u,.024,2.222,4.542,width+.226,0x948477)
    ribbon(w,u,.086,width,3.396,1.743,width<1.9?1:2,true)
  }
  const names=[['БЕКАР-МЕДИА','#334b5b'],['T2','#221f23'],['ОРФЕЙ','#954138'],['НП-ТУР','#0b6268'],
    ['TNL PROFI','#493845'],['НАШИМ ДЕТЯМ','#9c4026'],['ОКНА ГРЕТА','#b3322d'],['СУМКИ','#9c702e']]
  for(const [j,[name,bg]] of names.entries()){
    if(!w.detail&&j!==1)continue
    const a=o+1.822+j*3.227
    w.box(iron,a,7.518,1.769,2.831,1.853,.121)
    caption(w,a,7.518,1.842,2.738,1.739,name,bg,'#fffada')
  }
  for(const x of [-4.62,-2.31,0,2.31,4.62])w.box(steel,c+x,h+.344,1.521,.082,.756,.063)
  caption(w,c,h+.673,1.594,9.671,1.084,'ОТЦ ПУШКИНСКИЙ','#244b72','#efefeb')
}
function mallSide(w,first){
  const l=w.width,h=w.b.h,i=w.id
  if(first&&i>=2&&i<=5){
    tiles(w,0,.03,0,h,l,ivory)
    glint(w,0,h*.525,.058,l-.111,h*.907,0xa0b9ca)
    for(let n=1;n<9;n++)w.rect(chrome,0,h*n*.109+.367,.083,l,.074)
    return
  }
  if(!first&&i>=8&&i<=11){
    tiles(w,0,.027,0,h,l,chrome)
    glass(w,0,.061,l-.05,1.328,h-.436,Math.max(1,Math.round(l/1.49)),0xadd0df)
    if(w.detail)for(let j=0;j<3;j++){
      const name=[['АВЕНА','АТЕЛЬЕ','ЛЕСТНИЦА 12'],['GIPS TIME','FOX ART','С-МЕБЕЛЬ'],
        ['ДЛЯ УЮТА','ВИКТОРИЯ','ОКОННЫЙ КВАРТАЛ'],['FABERLIC','ГРАВИРОВКА','РЕМОНТ ОДЕЖДЫ']][i-8][j]
      caption(w,(j-1)*l/3,2.284,.146,l/3-.13,.871,name,['#3d625c','#af4d37','#1c5386'][j],'#fff4dd')
    }
    return
  }
  const small=!first&&i===5
  tiles(w,0,.026,0,h,l,small?0xe0d5c6:chrome)
  w.rect(stone,0,.571,.043,l,1.142)
  if(first){
    tiles(w,0,.047,11.671,14.538,l,brown)
    tiles(w,0,.047,1.144,5.683,l,i===8?ivory:0xb8ab94)
  }
  if(small){
    tiles(w,0,.057,5.422,8.523,l,brown)
    ribbon(w,0,.088,l-.881,6.75,1.822,4,false)
    ribbon(w,-l*.5+3.356,.087,3.883,2.506,1.602,1,false)
    return
  }
  if(l<6)return
  const n=Math.max(2,Math.round(l/3.48))
  if(first){
    ribbon(w,0,.087,l-.845,13.044,1.589,n,false)
    ribbon(w,.121*l,.087,l*.56,10.242,.959,n,true)
    ribbon(w,.078*l,.087,l*.615,6.765,1.427,n,true)
    if(i===8)ribbon(w,.15*l,.087,l*.565,3.317,1.445,n,true)
  }else if(i!==7&&i!==12){
    for(const y of [3.123,6.599,10.024])ribbon(w,0,.087,l-.857,y,1.49,n,y===6.599)
  }
}
function entrances(w){
  for(const d of w.b.doors){
    const a=d.pushkin60
    if(a?.i!==w.id)continue
    const x=a.u-w.width*.5,y=d.stairs?.height??0,name=a.key
    const tools=name==='tools',salon=name==='salon',side=name==='corner'||name==='second'
    const span=tools||salon?1.062:name==='first'||side?3.416:2.158
    if(salon)steps(w,x,d.stairs,true,0x858280)
    w.rect(iron,x,y+1.374,.116,span+.142,2.765)
    doors(w,x,y,.152,span,2.694,salon?0x704838:white,0xc0cfd3,span<1.6?1:span>3?4:2)
    if(tools){
      tiles(w,x+1.086,.072,0,3.216,5.006,ivory)
      ribbon(w,x+1.937,.135,2.578,1.677,2.069,2,true)
      w.box(stone,x+1.921,.244,.21,2.721,.485,.312)
    }
    if(!side){
      const [s,bg,fg,width]={
        first:['ОТЦ ПУШКИНСКИЙ','#e6e3db','#19528c',4.723],
        sport:['SKY PAR   •   НП-ТУР','#403d39','#ffc960',4.438],
        windows:['ВОТ ТАКИЕ ОКНА!','#9d372b','#fffaf3',4.325],
        salon:['НАДЕЖДА','#46332c','#ead1a2',2.241],
        tools:['МЕГАИНСТРУМЕНТ','#8aaf29','#1e3311',5.094]
      }[name]
      const deep=tools?1.107:.242,at=tools?x+1.091:x
      w.box(frame,at,y+3.119,deep*.5,width+.113,.691,deep)
      caption(w,at,y+3.119,deep+.014,width,.622,s,bg,fg)
      continue
    }
    const cornice=name==='corner'?4.011:4.639
    for(let j=-5;j<=5;j++){
      const u=x+j*cornice/11,depth=1.896*Math.sqrt(1-(j/6)**2)
      w.box(white,u,3.646,depth*.5,cornice/11+.019,1.086,depth)
      w.box(steel,u,3.145,depth*.5,cornice/11+.036,.071,depth+.045)
    }
    caption(w,x,3.632,1.944,cornice,.737,'ПУШКИНСКИЙ','#e9e5db','#215684')
    if(w.detail)for(const k of [-1,1])w.cylinder(steel,x+k*1.813,0,1.131,.041,3.128,.041,6)
    if(name==='corner')caption(w,x,2.887,.174,3.538,.381,'Мастер образа','#af304c','#fff0e3')
  }
}
export function pushkinExterior60(g,b,detail){
  const first=b.id===7948
  g.use('plain').horizontal(0x939393,b,b.h)
  for(let i=0;i<b.p.length/2;i++){
    const w=plane(g,b,i,detail)
    w.rect(0x8a8681,0,b.h/2,-.019,w.width+.017,b.h)
    if(first&&i===7)main(w)
    else mallSide(w,first)
    entrances(w)
  }
  if(detail)for(const d of b.doors)entryWalk(g,d,b,false)
}
