import {side,cladding,soffitLamp,officeGlass} from './academic-base.js'
import {caption,doors,steps,glint,venueWall} from './venue-parts.js'

const chalk=0xefece7,blue=0x8eabba,cold=0xa8adb3,warm=0xded7c8,steel=0x656f78,iron=0x36393a
const ruby=0xb72631,brick=0xc58a7c
function sheet(w,c,u,y,d,W,H,pitch=1.05){
  w.rect(c,u,y,d,W,H)
  if(!w.detail)return
  const n=Math.max(1,Math.round(W/pitch)),m=Math.max(1,Math.round(H/pitch))
  for(let i=1;i<n;i++)w.rect(0x747678,u+W*(i/n-.5),y,d+.006,.018,H)
  for(let j=1;j<m;j++)w.rect(0x747678,u,y+H*(j/m-.5),d+.007,W,.019)
}
function pane(w,u,y,d,W,H,n,m=1,tint=blue,tone=steel){
  w.rect(tone,u,y,d,W+.141,H+.12)
  glint(w,u,y,d+.021,W,H,tint)
  if(!w.detail)return
  for(let i=1;i<n;i++)w.rect(tone,u+W*(i/n-.5),y,d+.057,.06,H)
  for(let i=1;i<m;i++)w.rect(tone,u,y+H*(i/m-.5),d+.058,W,.06)
  w.rect(chalk,u,y-H*.5-.041,d+.055,W+.174,.04)
}
function base(w,h,c){
  sheet(w,c,w.len*.5,h*.5-.063,0,w.len+.02,h+.126)
  w.rect(steel,w.len*.5,.166,.032,w.len,.375)
  w.rect(steel,w.len*.5,h-.089,.025,w.len+.068,.178)
}
function fascia(w,u,y,W,H,title,bg,ink='#fff',v=.174){
  w.box(iron,u,y,v-.054,W+.057,H+.061,.105)
  caption(w,u,y,v+.009,W,H,title,bg,ink)
}
function danada(g,b,detail){
  const h=b.h
  g.use('plain').horizontal(steel,b,h-.024)
  for(let i=0;i<4;i++){
    const w=side(g,b,detail,b.p,i),L=w.len
    base(w,h,0xa0a5aa)
    if(i===1){
      // A red stair tower with a full-height glazed slot, then the
      // entrance under the supermarket canopy towards the northern corner.
      w.box(0xd1d4d7,2.896,8.242,.119,5.79,h,.238)
      pane(w,2.812,8.141,.267,2.248,13.644,2,7,0x84959d)
      w.box(0xd2d4d7,15.151,h-.925,.118,20.44,1.824,.236)
      for(const y of [6.671,11.156])pane(w,16.125,y,.101,15.212,.936,14,1)
      for(let j=0;j<5;j++)pane(w,6.873+j*4.348,1.96,.102,1.158,2.455,1,3)
      w.rect(ruby,15.343,4.323,.095,19.268,1.493)
      w.box(ruby,30.095,8.846,-.461,9.149,17.832,1.612)
      sheet(w,ruby,30.095,8.846,.348,9.141,17.808,1.29)
      pane(w,28.944,7.011,.388,4.286,12.58,3,7,0xa7c0d3,0x353c47)
      pane(w,36.686,9.424,.09,4.021,10.367,3,6,0xb6c4ce)
      w.box(0xb2b7bb,41.885,8.399,.088,5.862,16.779,.176)
      sheet(w,0xb2b7bb,41.885,8.399,.187,5.84,16.74)
      for(const y of [8.44,13.815])pane(w,46.283,y,.092,.936,1.14,1,2)
      w.box(ruby,41.124,3.911,1.328,13.205,1.222,2.656)
      for(const u of [35.417,38.601,43.04,46.645]){
        w.box(cold,u,1.644,2.309,.424,3.332,.435)
        if(detail)soffitLamp(w,u,3.293,1.127,.334,.416)
      }
      pane(w,36.768,1.656,.125,3.819,3.263,3,3)
      pane(w,45.142,1.656,.124,4.431,3.263,4,3)
      doors(w,40.92,.025,.225,4.071,2.721,iron,0xc0c7ca,4)
      pane(w,40.92,2.991,.169,3.94,.449,4)
      if(!detail)continue
      for(const u of [10.394,13.811,17.199,20.711])w.box(iron,u,16.862,-.342,.054,1.364,.086)
      fascia(w,12.35,17.811,4.104,1.951,'Да','#e7e7e2','#be1b2c',-.121)
      fascia(w,17.686,17.811,6.574,1.951,'Нада','#e7e7e2','#253f87',-.121)
      w.bar(ruby,[10.029,16.41,.138],[20.702,16.502,.138],.084)
      w.bar(0x293d76,[11.422,16.227,.163],[20.712,16.414,.163],.064)
      fascia(w,41.124,3.924,12.709,1.111,'smart     •     Низкие цены','#b0242b','#fff',2.719)
      fascia(w,41.816,14.572,5.342,1.319,'Эконом','#534f53','#fff',.293)
      fascia(w,41.816,11.066,4.414,2.107,'Оза','#eee','#a62226',.298)
      fascia(w,41.816,9.313,4.414,.953,'Хозмаг','#e5e3e1','#d32224',.299)
      fascia(w,11.226,4.36,5.745,1.032,'М.Косметик','#b12339')
      fascia(w,17.11,4.36,5.07,1.032,'Здравсити','#ad2433')
      fascia(w,22.323,4.36,4.588,1.032,'Томас','#ae2632')
      fascia(w,12.553,8.747,7.217,1.569,'DDX Fitness','#32313b','#ff8734')
      fascia(w,37.187,2.23,1.077,.668,'30','#2e4371','#fff',.245)
    }else{
      const end=i===0?37.67:L-8.67
      for(const y of [6.681,11.169]){
        for(let x=6;x<end;x+=11.038)pane(w,x,y,.095,8.016,.944,8,1,0x8e9ba8)
      }
      w.rect(ruby,L*.5,4.343,.081,L,1.194)
      if(i===0){
        w.box(ruby,48.09,8.46,-.261,8.381,16.946,1.072)
        pane(w,49.178,6.865,.299,4.22,12.66,3,8)
        for(let x=12;x<42;x+=5.972)pane(w,x,1.871,.075,1.151,2.211,1,3)
      }
      if(detail)for(let x=3;x<L-1;x+=8.019)w.rect(steel,x,2.16,.124,1.426,.431)
    }
  }
}

function shutters(w,u,y,W,d,j){
  w.rect(iron,u,y,d,W+.13,1.682)
  officeGlass(w,8+j%7,u,y,d+.017,W,1.559,0xd3d0c8,.91)
  if(w.detail){
    w.rect(chalk,u+.194*W,y,d+.047,.058,1.536)
    w.rect(chalk,u,y+.752,d+.049,W,.052)
    w.rect(chalk,u,y-.784,d+.048,W+.151,.092)
  }
}
function residences(w,front,h,sideWall){
  const L=w.len
  const n=Math.max(1,Math.round(L/(front?5.448:4.876))),unit=L/n
  const bottom=front?4.983:-.156,rise=(h-5)/13
  cladding(w,front?0xdbcec1:brick,L*.5,(h+bottom)*.5,0,L,h-bottom,0,.98)
  if(L<2.8)return
  for(let j=0;j<n;j++){
    const x=(j+.5)*unit
    const vertical=front?j%5===2:j%5===1||j%5===2,loggia=front?!vertical:!sideWall&&j%3===0
    const tone=vertical?0xe1948d:0xd9d3c7
    if(!loggia)cladding(w,tone,x,(h+bottom)*.5,.015,unit,h-bottom,0,.945)
    for(let i=0;i<13;i++){
      const y=5+(i+.53)*rise
      if(loggia){
        const W=unit-.063
        w.rect(iron,x,y,.04,W,rise)
        const span=W*.966
        officeGlass(w,8+(j+i)%7,x,y+.358,.091,span,1.926,0xc2cbcd,.86)
        const col=i%4===2&&j%3===0?cold:tone
        w.rect(col,x,y-1.159,.103,W,1.066)
        w.rect(steel,x,y-1.683,.109,W,.102)
        if(w.detail){
          for(let k=1;k<5;k++)w.rect(i%5===3?steel:chalk,x+span*(k/5-.5),y+.355,.142,.037,1.893)
          w.rect(chalk,x,y-.622,.149,W,.066)
          w.rect(0xc0bfb6,x+W*.492,y,.142,.125,rise)
        }
      }else if(front){
        shutters(w,x,y,.92,.05,i+j)
      }else if(unit>3.9){
        for(const s of [-1,1])shutters(w,x+s*.238*unit,y,Math.min(1.678,unit*.31),.042,i+j)
      }else shutters(w,x,y,unit*.571,.046,i+j)
    }
  }
}
function dwelling(g,b,p,detail){
  const h=p.h
  g.use('plain').horizontal(steel,p,h-.021)
  for(const [i,index] of p.outerWall.entries()){
    const w=side(g,b,detail,p.p,i)
    residences(w,index<0,h,index===1||index===2||index>4)
    if(index>=0){
      const ps=p.porches.filter(q=>q.i===index)
      for(const q of ps){
        const u=(q.x-w.x)*w.cos+(q.z-w.z)*w.sin
        w.rect(0xad7369,u,1.511,.082,3.656,3.104)
        doors(w,u,.154,.139,1.526,2.155,iron,0x767f82,2)
        w.box(warm,u,2.816,.888,3.432,.202,1.776)
        if(detail){
          const stair=g.world.steps(q.x+.957*q.nx,q.z+.957*q.nz)
          if(stair?.count)steps(w,u,stair,false,steel)
          soffitLamp(w,u,2.703,.873,.468,.266)
          caption(w,u-.982,1.99,.18,.445,.257,'№ '+q.stairNo,'#214478')
          caption(w,u,2.51,.19,1.839,.236,'Подъезд № '+q.stairNo,'#324355')
        }
      }
      if(w.len>7)for(let x=2.2;x<w.len-1.6;x+=3.792){
        if(ps.some(q=>Math.abs(x-((q.x-w.x)*w.cos+(q.z-w.z)*w.sin))<2.776))continue
        shutters(w,x,1.616,1.534,.059,3)
      }
    }
    w.rect(steel,w.len*.5,h-.076,.17,w.len,.148)
  }
}
const bands=[
  [6.71,7.449,'Сбербанк','#198358'],[16.435,6.58,'Вита Экспресс','#22734f'],
  [24.837,6.817,'Томас','#f8922f'],[34.062,9.366,'Канцлер','#24477a'],
  [51.317,10.263,'Йола-маркет','#493938'],[62.508,7.558,'Магнит','#be1931'],
  [83.868,6.371,'Ozon','#174eda'],[91.018,5.71,'Вкус морей','#214277'],
  [97.552,5.894,'Хлебница','#49302b'],[105.023,5.282,'МТС','#c6272d']
]
function lowWing(g,b,p,detail){
  g.use('plain').horizontal(0x817e79,p,p.h-.025)
  for(const [i,index] of p.outerWall.entries()){
    if(index<0)continue
    const w=side(g,b,detail,p.p,i)
    base(w,p.h,0xcfcfce)
    if(index!==13&&index!==0)continue
    const land=p.doors.filter(d=>d.nx*(-w.sin)+d.nz*w.cos>.999)
    const points=land.map(d=>[(d.x-w.x)*w.cos+(d.z-w.z)*w.sin,d])
    const front=index===13,L=w.len
    w.rect(chalk,L*.5,3.314,.054,L,.196)
    const lo=front?66.961:1000,hi=79.632
    if(front){
      w.box(0x9ea0aa,(lo+hi)/2,3.282,-.045,hi-lo,6.675,.45)
      sheet(w,0x999ca5,(lo+hi)/2,3.282,.197,hi-lo,6.676,1.31)
      w.ring(0xb7252c,68.661,6.847,.314,1.38,0,31)
      w.ring(0xffdf77,68.661,6.847,.336,.772,0,31)
      w.ring(0xed8833,68.661,6.847,.362,.48,0,23)
      for(let k=0;k<23;k++){
        const a=k*.27318
        w.bar(0xfdf7e4,[68.661+.477*Math.cos(a),6.847+.477*Math.sin(a),.382],
          [68.661+.988*Math.cos(a),6.847+.988*Math.sin(a),.382],.071)
      }
      if(detail){
        fascia(w,74.619,7.033,8.806,1.631,'Ананас','#625c52','#ffd932',.276)
        fascia(w,73.299,5.147,7.005,.911,'Офисмаг','#e7e4de','#b52124',.313)
        fascia(w,71.031,3.572,3.23,.608,'Ермолино','#ae221d','#fff',.351)
        fascia(w,74.388,3.572,2.976,.608,'Фото','#faf8ec','#303338',.349)
        fascia(w,77.28,3.572,2.103,.608,'T2','#312d34','#fff',.348)
        fascia(w,67.542,2.195,.799,.512,'16','#23477d','#fff',.342)
        for(const [u,W,title,c] of bands)fascia(w,u,4.107,W,.841,title,c)
      }
    }else if(detail){
      fascia(w,44.038,4.037,7.977,1.038,'Бристоль','#95222b')
      fascia(w,29.348,4.037,7.821,1.038,'Звениговский','#197d48')
    }
    for(let x=1.91;x<L-1.2;x+=3.041){
      if(points.some(([u])=>Math.abs(x-u)<2.842)||x+1.6>=lo&&x-1.6<=hi)continue
      pane(w,x,1.835,.077,2.562,2.38,3,2,blue,chalk)
      w.box(steel,x,.431,.091,2.723,.143,.213)
    }
    for(const [u,d] of points){
      const main=d.id===2452
      const dep=u>lo&&u<hi?.301:.145
      const wide=main?4.531:2.232
      w.rect(iron,u,1.565,dep,wide+.211,3.052)
      doors(w,u,.055,dep+.045,wide,2.453,chalk,blue,main?4:2)
      pane(w,u,2.821,dep+.031,wide-.114,.439,main?4:2,1,blue,chalk)
    }
  }
}
export function mallExterior(g,b,detail){
  if(b.danada46)return danada(g,b,detail)
  for(const p of b.volumes){
    if(p.levels===1)lowWing(g,b,p,detail)
    else dwelling(g,b,p,detail)
  }
}

// Both parcel counters in the apartment block occupy former stairwell bays.
// Preserve the residential windows and the brickwork on either side.
function counter(w,d){
  const wb=d.id!==1199
  const plaster=wb?0xc2b7a3:0x9ca5af
  w.box(plaster,0,1.281,.048,2.667,2.68,.17)
  w.box(iron,0,1.183,.145,1.903,2.198,.064)
  for(const s of [-1,1]){
    w.rect(wb?0x783c30:s<0?0x282625:0x5a5d64,s*.452,1.205,.186,.886,2.101)
    w.box(0x303131,s*.087,1.151,.214,.049,.364,.072)
    w.box(0xe4ddcf,s*1.204,.185,.318,.156,.39,.61)
    w.box(plaster,s*1.204,.367,.258,.166,.081,.56)
  }
  w.box(chalk,0,2.751,.496,3.349,.63,1.112)
  w.box(steel,0,3.079,.483,3.438,.07,1.172)
  soffitLamp(w,0,2.427,.683,1.043,.184)
  caption(w,0,2.773,1.066,wb?1.013:2.097,.558,wb?'WB':'Ozon','#f9f6ec',wb?'#d62387':'#184dbe')
  w.box(iron,-1.154,1.436,.175,.153,.326,.081)
  w.rect(0x9daf6b,-1.154,1.471,.22,.102,.069)
  fascia(w,-1.243,2.095,.507,.402,wb?'WB':'9',wb?'#a01d81':'#245985','#fff',.275)
}
export function mallRetail(g,d,b){
  const w=venueWall(g,b,true,{x:d.x,z:d.z,angle:Math.atan2(-d.nx,d.nz)})
  w.box(0xb9afa0,0,.074,.333,2.395,.167,.732)
  w.box(0x8e8073,0,.052,.806,2.411,.111,.264)
  if(b.prokhorova46)return counter(w,d)
  const ozon=d.id===2065,supermarket=d.id===2319,pharmacy=d.id===2320,dairy=d.id===7496
  const width=ozon?3.29:supermarket?4.827:pharmacy?3.31:dairy?4.056:4.227
  const tone=ozon?0x237544:supermarket?0x338c54:pharmacy?0x78817b:0x663827
  const name=d.tenants[0].name
  const bg=ozon?'#196639':supermarket?'#b52931':pharmacy?'#e1cd48':dairy?'#87532f':'#8c3229'
  if(ozon||supermarket){
    sheet(w,tone,0,1.35,.116,width,2.771,.885)
    // Keep the glazed panels away from the adjacent supermarket doorway.
    const extra=ozon?.566:1.034
    for(const s of [-1,1])pane(w,s*(width-extra-.106)*.5,1.409,.158,extra,1.481,1,1,0x829c99,tone)
    w.box(ruby,supermarket?7.065:0,3.12,.19,supermarket?18.953:width,.707,.349)
  }else{
    w.box(tone,0,2.527,.303,2.634,.09,.718)
    w.box(0x544e49,0,1.306,.101,2.179,2.372,.087)
  }
  doors(w,0,.156,.182,ozon?1.837:2.048,2.273,tone,0x9dadae)
  if(ozon){
    w.box(tone,0,2.575,.21,width,.421,.328)
    fascia(w,0,2.594,1.967,.453,name,bg,'#fff',.387)
    return
  }
  fascia(w,0,supermarket?3.107:2.923,width-.163,supermarket?.602:.631,name,bg,pharmacy?'#504328':'#fff',.391)
  if(pharmacy||dairy)fascia(w,-1.419,2.021,.535,.347,'51','#1e4065','#fff',.197)
}
