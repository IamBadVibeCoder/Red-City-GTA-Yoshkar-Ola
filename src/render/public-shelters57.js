import {Wall} from './masonry.js'

// Walls face the arriving passengers. Route plates and bins remain
// separately streamed fixtures and can still be damaged and restored.
export function streetCanopies(g,x,z,within,detail){
  for(const s of g.world.sites.publicShelters57||[]){
    if(Math.abs(x-s.x)>92||Math.abs(z-s.z)>92||!within(s.x,s.z))continue
    const w=new Wall(g.use(detail?'details':'plain'),s.x,s.z,s.angle)
    const {half:h,seat:a}=s,clinic=s.id===242
    const paint=clinic?0x22518a:0x435569,trim=clinic?0xb84639:0xd9d3c4
    for(const u of [-h,h]){
      for(const d of [-.762,.812])w.box(paint,u,1.195,d,.091,2.39,.084)
      w.box(paint,u,.308,.025,.085,.081,1.526)
      w.box(0x758189,u,1.21,.025,.043,1.74,1.462)
      w.box(paint,u,1.166,.025,.066,.059,1.49)
      if(detail)w.box(paint,u,1.21,-.16,.067,1.79,.042)
    }
    const width=h*2/3
    for(const i of [-1,0,1]){
      w.box(i===1?paint:0x778893,i*width,1.319,-.762,width-.012,1.969,.069)
      if(i!==-1)w.box(paint,(i-.5)*width,1.202,-.762,.084,2.4,.093)
    }
    for(const y of [.302,1.174,2.32])w.box(paint,0,y,-.762,h*2,.087,.096)
    for(const u of [-a*.78,a*.78])w.box(paint,u,.21,-.457,.094,.423,.335)
    for(const d of [-.55,-.406,-.262])w.box(0x856042,0,.423,d,a*2,.081,.132)
    w.box(0xd8d7ce,0,2.425,.074,h*2+.262,.089,1.984)
    // Transverse curve of the light-gauge roof over a white soffit.
    for(let i=0;i<8;i++){
      const d=(i-3.5)*.255
      w.box(trim,0,2.636-.163*d*d,.075+d,h*2+.341,.079,.261)
    }
    if(!detail)continue
    for(const u of [-h,h])w.box(trim,u,2.486,.074,.11,.103,2.021)
    w.box(0xe4ddca,width,1.551,-.702,.619,.824,.042)
    for(let i=0;i<9;i++)
      w.box(i?paint:0xba3e28,width,1.872-.079*i,-.671,.506,i?.012:.059,.022)
    for(const d of [-.756,.912])w.box(trim,0,2.492,d,h*2+.354,.107,.116)
  }
}

// Both kiosks are visible behind one shallow pitched canopy. The
// cladding and condenser are on the back of the food kiosk.
export function serviceKiosk(g,b,detail){
  const {opening:[a,c],base}=b.stopKiosk
  const x=b.p[6],z=b.p[7],dx=b.p[0]-x,dz=b.p[1]-z,L=Math.hypot(dx,dz)
  const angle=Math.atan2(dz,dx),w=new Wall(g.use(detail?'details':'plain'),x,z,angle)
  const white=0xe6e1d8,rim=0x9b4838,blue=0x405166
  for(const [k,l,r] of [[0,0,a],[1,c,L]]){
    const width=r-l
    w.box(white,(l+r)/2,base*.5,-3.067,width,base,4.243)
    w.box(blue,(l+r)/2,.196,-3.067,width+.037,.37,4.305)
    for(let i=0;i<3;i++){
      const u=l+width*(i+.5)/3,d=width/3-.184
      w.rect(0x807d72,u,1.606,-.927,d,1.579)
      w.rect(i===2?0x405153:0x566268,u,1.606,-.908,d-.104,1.454)
      w.rect(white,u,2.035,-.886,d,.069)
      w.rect(white,u,1.606,-.886,.059,1.484)
      w.box(0xa6a6a0,u,.809,-.821,d+.053,.067,.312)
    }
    if(!detail)continue
    for(const u of [l+.075,r-.075])w.box(0xc9cbc8,u,1.567,-.93,.085,2.832,.064)
    for(let j=1;j<width/.36;j++){
      w.rect(0xd0cec6,l+j*.36,1.62,-.936,.011,2.426)
      if(!k)continue
      w.box(0xd4d3ca,l+j*.36,1.62,-5.178,.014,2.426,.05)
    }
  }
  const width=L+.26
  w.box(white,L/2,base+.061,-2.584,width,.122,5.403)
  for(const [d,top] of [[.06,base+.143],[-5.252,base+.143]]){
    w.box(rim,L/2,top,d,width+.075,.319,.136)
    if(detail)w.box(0x793f35,L/2,top-.134,d,width+.137,.057,.184)
  }
  // Ribbed metal on the two roof slopes.
  for(let j=0;j<20;j++){
    const t=-2.584+(j-9.5)*.274,y=b.h-.202*Math.abs(t+2.584)
    w.box(j%3===0?0x943f2f:0x9f4b39,L/2,y-.025,t,width+.036,.089,.29)
  }
  for(const y of [.5,.579])w.box(0x77523c,c-.295,y-.078,-3.051,.419,.072,3.124)
  for(const t of [-1.732,-3.072,-4.386])w.box(blue,c-.295,.213,t,.243,.429,.083)
  if(!detail)return
  w.box(0xbabbb3,1.46,2.016,-5.332,1.216,.728,.386)
  for(let j=0;j<7;j++)w.box(0x686b66,1.46,1.752+.08*j,-5.533,1.019,.025,.02)
  const sign=(text,u,y,d,width,height,front=true)=>{
    const [X,Y,Z]=w.point(u,y,d),k=front?1:-1
    g.sign(text,X,Y,Z,-w.sin*k,w.cos*k,width,height,'#e1ddc9','#272625')
  }
  sign('Дом быта',(c+a)/2,2.904,.192,3.92,.441)
  sign('ШАУРМА',a*.5,2.571,-.803,3.104,.394)
  const door=b.doors.find(d=>d.id===2435)
  if(door){
    const t=new Wall(g.use('details'),door.x,door.z,Math.atan2(-door.nx,door.nz))
    t.box(0x747979,0,1.223,.066,1.856,2.426,.144)
    for(const k of [-.429,.429]){
      t.rect(0x435355,k,1.241,.154,.794,2.295)
      t.rect(0xc9c7bc,k,.281,.164,.794,.367)
      t.box(0xd8d5c7,k*.21,1.118,.182,.047,.34,.078)
    }
    t.box(0x96948b,0,.071,.213,2.049,.135,.478)
    t.box(0xe4e0d7,0,2.521,.27,2.186,.099,.612)
    t.ring(0x3c3935,-1.924,1.728,.113,.681,.638,24)
    t.ring(0x3c3935,-1.924,1.728,.113,.536,.513,24)
    sign('ШАУРМА',a-1.958,1.728,-5.389,1.375,.324,false)
  }
  for(const t of [-4.56,-2.891,-1.192])w.box(0x848786,(a+c)/2,base-.041,t,c-a,.094,.084)
  w.box(0xe6e2cf,(a+c)/2,base-.106,-2.891,1.71,.077,.161)
}
