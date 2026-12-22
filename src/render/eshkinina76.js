import {entryFrame} from './arrival-parts.js'
import {edge} from '../geo/blocks.js'
import {venueWall,caption,steps,glint} from './venue-parts.js'

const white=0xefece5,shadow=0x404346,steel=0x444248,porcelain=0xe7dcd6

function pitched(w,h){
  const high=h+3.082,low=h+2.448,depth=1.584
  for(const k of [-1,1]){
    const x=k*1.391
    const a=w.point(x,low,.018),b=w.point(x,low,depth)
    const c=w.point(0,high,depth),d=w.point(0,high,.018)
    w.batch.quad(0x675e57,...(k>0?[a,b,c,d]:[a,d,c,b]))
    w.batch.quad(0x645852,...(k>0?[a,d,c,b]:[a,b,c,d]))
    w.bar(steel,[x,low,.011],[x,low,depth],.079)
    w.bar(steel,[x,low,depth],[0,high,depth],.076)
    w.bar(steel,[x,low,depth],[0,low,depth],.061)
    w.bar(steel,[k*1.153,h+.03,1.263],[k*1.153,low,1.263],.071)
    w.bar(steel,[k*1.153,low-.338,1.263],[k*.784,low,1.263],.045)
    for(let j=1;j<=4;j++){
      const u=j*.197
      w.bar(steel,[x*(1-u),low,depth],[x*(1-u),low+(high-low)*u,depth],.026)
    }
  }
  w.bar(steel,[0,high,0],[0,high,depth],.066)
}

function indigo(w,s){
  const h=s.height
  steps(w,0,s,true,0x897165,0x443938)
  w.rect(0xb58982,-.818,.667,.126,5.234,1.403)
  w.rect(porcelain,-.818,2.38,.129,5.234,2.035)
  w.rect(white,-.876,2.386,.163,4.236,2.249)
  for(const [u,width]of [[-2.332,1.14],[-1.147,1.111],[-.478,.133],[.041,.762],[.831,.704]]){
    w.rect(0x423e42,u,h+1.481,.187,width,2.052)
    w.rect(0xb9c6c2,u,h+2.209,.208,width,.051)
  }
  w.rect(0x97707f,-1.521,h+.832,.202,2.636,.758)
  w.rect(white,.379,h+.237,.218,1.501,.413)
  w.box(white,-.276,h+1.09,.244,.045,.463,.074)
  w.rect(0xfaf2d8,-.716,h+1.552,.236,.592,.405)
  caption(w,-.718,h+1.497,.274,.556,.267,'РЕМОНТ ОБУВИ','#e6c11f','#332319')
  caption(w,-1.959,h+1.098,.257,1.814,.353,'СТУДИЯ КРАСОТЫ ИНДИГО','#422735','#fff5ef')
  pitched(w,h)
}

function board(w,h,west){
  const x=-1.195
  w.box(white,x,h+1.227,.254,.904,1.086,.034)
  caption(w,x,h+1.702,.284,.426,.116,west?'ВХОД 1':'ВХОД 2','#f7f6f0','#1e2025')
  const labels=west?{4:'ПОДОЛОГИЯ',9:'СТРАХОВАНИЕ'}:{21:'ТРИЕСТ',22:'НЕДВИЖИМОСТЬ',23:'ЮВЕЛИРНАЯ',25:'AMI',30:'СУПЕР ЗВЕЗДА',31:'HAIR ROOM'}
  for(let n=20;n<=33;n++){
    const text=labels[west?n-19:n]
    const u=x+(n>=27?.219:-.219),y=h+1.574-(n-20)%7*.122
    w.rect(0x343338,u,y+.059,.28,.414,.008)
    w.rect(0x353639,u+.153,y,.28,.103,.101)
    if(text)caption(w,u-.046,y,.284,.315,.074,text,'#f7f6f0','#29282d')
  }
}

function offices(w,s,west){
  const h=s.height
  steps(w,0,s,false,0xaaa69e)
  w.box(0x454954,0,2.943,.11,5.628,5.89,.178)
  w.box(0x343643,0,5.351,.184,6.522,1.191,.206)
  w.rect(0x222533,0,h+1.333,.219,1.297,2.658)
  w.rect(0x2d3f52,0,h+1.182,.23,1.098,2.231)
  w.rect(0xafb7ae,.519,h+1.077,.244,.054,2.148)
  w.box(0xc0c0b9,-.424,h+1.13,.263,.038,.478,.074)
  for(const k of [-1,1]){
    const u=k*2.087
    w.rect(white,u,h+1.322,.229,.951,2.23)
    w.rect(0x425057,u,h+1.322,.245,.845,2.129)
    w.box(0x8f8e89,k*s.half,h*.581,s.depth*.5,.135,h*1.175,s.depth)
    w.box(0xc0bbb3,k*s.half,h*1.17,s.depth*.5,.16,.069,s.depth+.04)
    w.rect(0x454954,k*1.586,h+1.32,.236,.192,2.227)
  }
  for(let i=0;i<7;i++)w.rect(0x171b27,0,h+2.668+i*.06,.235,1.304,.034)
  w.box(0x222328,-.712,h+1.211,.245,.128,.372,.043)
  board(w,h,west)
  if(west)caption(w,0,5.365,.298,4.282,.814,'OZON','#0550fb','#fff')
}

export function eshkininaEntry76(g,d){
  const w=entryFrame(g,d,true),key=d.eshkinina76.key
  if(key==='indigo')return indigo(w,d.stairs)
  if(key==='south'||key==='west')return offices(w,d.stairs,key==='west')
  if(key==='vet')return vet(g,d)
  return shop(w,d,key)
}

// Northern stationers and post office share the green fascia. The last
// bay by the pedestrian passage and the adjoining wing have grey ribs.
export function eshkininaWing76(g,b,e,i,detail){
  const w=venueWall(g,b,detail,e),L=e.length,h=b.h,north=b.id===23574
  const front=i===(north?4:2),end=north&&i===3,pass=north&&i===6||!north&&i===1
  const depth=1.255,glassTop=4.399
  w.rect(pass?0xc1aa91:0xdbd1c0,L*.5,h*.5,.002,L,h)
  w.rect(pass?0xa58063:0x873f32,L*.5,.715,.015,L,1.548)
  if(!front&&!end){
    if(pass)w.rect(0x817264,L*.5,3.664,.028,L,.241)
    return
  }
  const split=north?(end?0:38.52):0
  for(const [a,z,tint]of [[0,split,0x2b7953],[split,L,end?0xe2d3b8:0xa7a093]]){
    if(z-a<.08)continue
    const u=(a+z)*.5
    w.box(tint,u,(glassTop+h)*.5,.053,z-a,h-glassTop,.174)
    if(detail)for(let k=0;k<16;k++)w.rect(split&&a===0?0x285e4a:0x878478,u,glassTop+.096+k*.145,.148,z-a,.044)
  }
  w.box(0x746e64,L*.5,h-.102,.118,L,.208,.301)
  w.box(white,L*.5,glassTop-.025,.11,L,.129,.225)
  const site=g.world.sites.eshkinina76
  if(north&&front&&site?.flights){
    for(const s of site.flights){
      const f=entryFrame(g,s,detail)
      steps(f,0,s,false,0xb7afa6)
      if(!detail)continue
      for(const k of [-1,1]){
        const u=k*s.half
        f.bar(steel,[u,s.height+.88,s.start],[u,.88,s.depth],.036)
        for(let j=0;j<=4;j++)f.box(steel,u,s.height*(1-j/4)+.44,s.start+j*(s.depth-s.start)/4,.054,.92,.054)
      }
    }
    w.rect(0x2d679c,L-.198,2.4,.17,.412,.58)
  }
  const cuts=b.doors.map(d=>d.eshkinina76).filter(d=>d?.i===i)
  const n=Math.max(2,Math.round(L/1.741))
  for(let k=0;k<n;k++){
    const u=L*(k+.5)/n,width=L/n
    if(front&&!north&&Math.abs(u-5.96)<1.1||cuts.some(c=>Math.abs(u-c.u)<1.583)||!north&&u>45||north&&!end&&u>44)continue
    const lower=k%5===1?depth+.096:depth+.281
    const center=(lower+glassTop)*.5,high=glassTop-lower
    w.rect(white,u,center,.039,width-.014,high)
    glint(w,u,center,.05,width-.116,high-.146,k%3===0?0x5d6866:0x55686b)
    if(!detail)continue
    w.rect(white,u,glassTop-.49,.067,width-.105,.047)
    w.box(0xbdb6a9,u,lower,.071,width-.02,.088,.181)
    if(!end&&north&&u<26){
      // Gift wrap, cards and stationery in the low display window.
      for(let j=-2;j<=2;j++){
        const a=u+j*.276,d=.074+.002*j,tint=[0x9dab37,0xea9d31,0xc25368,0x246e89,0xe5ddd0][(k+j+2)%5]
        const span=.436+.148*((k+j+7)%4)
        w.rect(tint,a,lower+span*.5+.063,d,.252,span)
        w.rect(white,a,lower+span*.72,d+.011,.115,.076)
      }
    }else if(!north&&u>35){
      // Milk-white blinds and red notices on the pharmacy windows.
      w.rect(0xd0d8dd,u,lower+1.123,.077,width-.143,2.054)
      w.rect(0xb03243,u,lower+1.082,.084,.775,1.251)
      for(let j=0;j<4;j++)w.rect(0xf6ebe5,u,lower+1.571-.104*j,.093,j%2?.445:.591,.039)
      w.rect(0xeeece8,u,lower+.741,.093,.423,.271)
    }else if(!north&&u>18&&u<31&&k%5!==0){
      const hue=k%2?0x96bac3:0x9daebf
      w.rect(hue,u,lower+1.125,.078,width-.197,2.061)
      w.rect(0xece7df,u,lower+1.825,.086,.849,.076)
      for(let j=0;j<3;j++){
        const x=u+(j-1)*.328,y=lower+.545
        w.rect(j===1?0x678098:0xe6dbb9,x,y+.31,.087,.234,.544)
        w.rect(white,x,y+.612,.09,.165,.074)
        w.rect(0x916674,x,y+.316,.094,.133,.107)
      }
    }
  }
  if(front&&!north&&site?.vacant){
    const s=site.vacant.stairs
    steps(w,5.96,s,true)
    w.rect(white,5.96,2.184,.123,1.64,2.346)
    w.rect(0x4c5c58,5.96,2.22,.138,1.382,2.016)
    w.rect(white,6.266,2.21,.159,.059,2.024)
    w.box(steel,5.969,1.585,1.283,2.131,1.144,.082)
    w.rect(0x535756,5.969,1.624,1.334,1.384,.647)
  }
  if(!front||!detail)return
  if(north){
    caption(w,11.27,5.232,.189,7.248,1.167,'Восход-Мари','#f4f3e2','#be3941')
    caption(w,26.86,5.248,.19,2.52,.802,'OZON','#125bd5','#fff')
    caption(w,29.904,5.248,.19,1.891,.802,'WB','#a93280','#fff')
    caption(w,35.35,5.218,.191,7.819,.914,'ПОЧТА РОССИИ','#205283','#fff')
    caption(w,47.182,5.274,.189,6.486,.922,'Цифровой Фото Экспресс','#1c709e','#f7f6f1')
  }else{
    w.box(0xb83066,24.158,4.868,.178,12.888,1.07,.082)
    w.box(0xa93332,38.346,4.868,.178,14.988,1.07,.082)
    caption(w,24.455,4.899,.244,7.815,1.004,'М.Косметик','#be396f','#fff')
    caption(w,38.102,4.885,.247,2.675,.739,'АПТЕКА','#bb382a','#fff')
    caption(w,40.092,4.885,.249,1.232,.482,'МАКСАВИТ','#fff','#ac312b')
    caption(w,41.898,4.885,.247,2.229,.739,'ЭМГУДО','#bb382a','#fff')
    caption(w,44.446,4.971,.244,2.676,.611,'МАГНИТ','#c63130','#fff')
    caption(w,44.603,4.553,.244,1.312,.219,'У ДОМА','#b52d29','#fff')
    caption(w,7.513,3.224,.184,3.026,.573,'АРЕНДА','#f5ede3','#923527')
  }
}

function vet(g,d){
  const e=edge(d.b.p,d.eshkinina76.i)
  const w=venueWall(g,d.b,true,{x:d.x,z:d.z,angle:e.angle})
  const h=g.world.sites.eshkinina76.flights?.[0]?.height||0
  w.rect(0xcebba8,0,h+1.208,.033,1.452,2.425)
  w.rect(0x55615d,0,h+1.129,.048,1.193,2.242)
  w.rect(white,-.066,h+1.432,.068,.784,.884)
  w.rect(0x707b7a,-.066,h+1.427,.078,.698,.779)
  w.box(white,.466,h+1.01,.082,.041,.294,.083)
  caption(w,1.188,h+1.496,.078,.92,.503,'ЛОХМАТЫЕ ЛАПЫ','#236ca1','#fff')
}

function canopy(w,h){
  const width=1.92,depth=1.958
  for(let i=0;i<12;i++){
    const a=i/12*Math.PI,b=(i+1)/12*Math.PI
    const point=(v,t)=>w.point(Math.cos(t)*width,h+2.442+.825*Math.sin(t),v)
    const p=point(.13,a),q=point(.13,b),r=point(depth,b),s=point(depth,a)
    w.batch.quad(0xd8d6c6,p,q,r,s)
    w.batch.quad(0xc8c6ba,s,r,q,p)
    w.bar(white,[width*Math.cos(a),h+2.442+.825*Math.sin(a),depth],
      [width*Math.cos(b),h+2.442+.825*Math.sin(b),depth],.049)
  }
  for(const k of [-1,1]){
    w.box(white,k*width,h+1.213,depth,.073,2.483,.073)
    w.bar(white,[k*width,h+2.442,depth],[k*width,h+2.442,.052],.058)
    w.bar(white,[k*width,h+2.442,depth],[k*width,h+1.756,.067],.043)
  }
}

function shop(w,d,key){
  const s=d.stairs,h=s.height,kb=key==='kb'
  const finish=key==='gallery'||key==='magnit'?0x727675:white
  if(key!=='gallery')steps(w,-(s.approach??0),s,true,kb?0xcebcac:0x9b938b,kb?0xae2e24:0x666762)
  const wide=key==='post'||key==='voshod',full=wide?2.611:1.995
  w.box(0x4b4442,0,h+1.19,.083,full,2.407,.154)
  w.rect(finish,0,h+1.176,.174,full-.089,2.322)
  const dim=(full-.263)*.5
  for(const k of [-1,1]){
    const x=k*(dim+.072)*.5
    w.rect(0x485858,x,h+1.295,.189,dim,1.852)
    w.rect(finish,x,h+.613,.198,dim,.041)
    w.box(0xc1c4bd,k*.126,h+1.097,.237,.044,.319,.085)
  }
  if(kb)caption(w,0,4.669,.201,5.974,1.033,'Красное&Белое','#c6322a','#fff')
  if(key==='post')caption(w,-1.752,h+1.401,.188,1.122,.824,'424033','#1f598f','#fff')
  if(key==='konica')caption(w,-1.29,h+1.489,.186,.512,.457,'Konica','#fff','#26659f')
  if(key==='cosmetic')canopy(w,h)
  if(key==='magnit'){
    w.box(0x57595b,-1.131,h+2.426,.756,4.912,.165,1.512)
    w.box(0xb83c39,-1.131,h+2.713,1.436,4.888,.475,.117)
    w.rect(0xdfdfdd,-1.131,h+2.919,1.502,4.818,.047)
    w.rect(0x9d3553,-.081,h+2.699,1.505,.294,.307)
    w.rect(0x46834f,.202,h+2.699,1.505,.228,.307)
    caption(w,.684,h+2.689,1.516,.521,.38,'М','#fef1e7','#bc3532')
  }
}
