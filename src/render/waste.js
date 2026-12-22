// The reusable meshes use a common pivot at the tyre contacts.
// Containers stream with destructible furniture, the roof with the block.
const coal=0x26282a,galvanised=0x888781,iron=0x423e38
export function wasteCart(b,kind){
  const blue=kind==='blueCart',rusty=kind==='rustCart',round=kind==='domed',wire=kind==='recycle',x=wire?.475:.616,z=wire?.456:.491
  const side=blue?0x225181:rusty?0x874936:round?0x48484b:wire?0xb06031:0x284737,lip=blue?0x2e578a:rusty?0x713e2e:round?0x555355:wire?0xb7642e:0x355949
  for(const s of [-1,1])for(const t of [-1,1]){
    // Castor and metal fork, with the tyre profile facing the street.
    const u=s*(x-.151),v=t*(z-.124)
    b.box(galvanised,u,.159,v,.072,.149,.061)
    b.cylinder(0x17181a,u,.008,v,.084,.144,.084,7)
    b.box(0x646361,u,.079,v+.075,.084,.065,.016)
  }
  b.box(iron,0,.225,0,x*1.82,.076,z*1.81)
  for(const s of [-1,1]){
    b.box(side,0,1.118,s*z,2*x+.032,.086,.051)
    b.box(side,s*x,1.118,0,.052,.086,2*z+.052)
    if(!wire){
      b.quad(side,[-s*.858*x,.24,s*.833*z],[s*.858*x,.24,s*.833*z],[s*x,1.106,s*z],[-s*x,1.106,s*z])
      b.quad(side,[s*.858*x,.24,s*.833*z],[s*.858*x,.24,-s*.833*z],[s*x,1.106,-s*z],[s*x,1.106,s*z])
    }else{
      b.box(side,s*x,.705,-z,.061,.984,.058)
      b.box(side,s*x,.705,z,.061,.984,.058)
      for(let j=1;j<=6;j++){
        b.box(0x7f6048,0,.235+j*.122,z*s,2*x,.015,.013)
        b.box(0x7f6048,x*s,.235+j*.122,0,.014,.015,2*z)
      }
      for(let j=-3;j<=3;j++){
        b.box(lip,j*.126,.666,z*s,.013,.874,.013)
        b.box(lip,x*s,.666,j*.122,.014,.874,.014)
      }
    }
    b.box(iron,s*(x+.021),1.004,0,.079,.153,.197)
    b.box(galvanised,s*(x+.041),.987,.027,.062,.105,.148)
    if(!wire){
      for(const j of [-1,1]){
        b.box(lip,j*x*.754,1.019,s*z,.063,.149,.035)
        b.box(0xa6a597,j*x*.823,1.118,s*(z+.028),.093,.052,.008)
      }
      b.box(0x1d2121,0,1.074,s*(z+.022),.254,.041,.046)
    }
  }
  if(wire){
    for(let i=0;i<18;i++){
      const u=(i*17%19)/23-.38,v=(i*31%29)/37-.379
      b.cylinder([0x708482,0x596f67,0x959995,0x736e60][i%4],u,.246,v,.071,.27+.115*(i%5),.059,5)
    }
    b.box(lip,0,1.236,0,2*x+.052,.158,2*z+.029)
    b.box(0x282522,0,1.239,z+.016,.519,.113,.011)
    b.box(0xe9e0ca,0,.905,z+.022,.541,.205,.026)
    b.box(0x486245,0,.925,z+.04,.291,.045,.009)
  }else if(round){
    const p=(u,a)=>[u,1.137+.337*Math.cos(a),.524*Math.sin(a)]
    for(let i=0;i<10;i++){
      const a=i*Math.PI/10-Math.PI/2,d=a+Math.PI/10
      b.quad(i===6?iron:lip,p(-.647,a),p(-.647,d),p(.647,d),p(.647,a))
      for(const s of [-.647,.647]){
        const mid=[s,1.138,0]
        b.quad(side,p(s,s>0?a:d),p(s,s>0?d:a),mid,mid)
      }
    }
    b.box(coal,0,1.259,.497,.626,.075,.103)
  }else{
    b.box(coal,0,1.163,0,1.276,.043,1.012)
    b.box(lip,0,1.208,0,1.294,.071,1.043)
    b.box(side,0,1.252,0,1.173,.045,.902)
    for(const a of [-.46,-.296,.296,.46])b.box(lip,a,1.282,0,.035,.038,.677)
    for(const a of [-.47,.47])b.box(coal,a,1.223,-.486,.213,.169,.083)
  }
}

export function wasteShelters(g,x,z,within,detail){
  const {world}=g
  if(!world.layers.wasteSites)return
  for(const site of world.near(x,z,96,'wasteSites')){
    if(!within(site.x,site.z))continue
    const {at,width,depth,angle}=site,a=width*.5,b=depth*.5
    const batch=g.use('details')
    const box=(c,u,y,v,w,h,d)=>{
      const p=at(u,v)
      batch.box(c,p.x,y,p.z,w,h,d,angle)
    }
    box(0x5d5650,0,.026,0,width+.046,.086,depth+.187)
    if(site.style!=='brick'){
      sheetSurround(box,a,b,site.style,detail)
      continue
    }
    box(0x746e63,0,.747,-b+.14,width,1.384,.229)
    box(0x4b3932,0,2.312,0,width,.064,depth)
    box(0x84392d,0,2.383,0,width+.197,.086,depth+.145)
    for(const s of [-1,1]){
      box(0x83796b,s*(a-.14),.746,0,.213,1.387,depth)
      box(0xb2a599,s*(a-.14),1.443,0,.255,.056,depth+.072)
      for(const k of [-1,1])box(iron,s*(a-.14),1.869,k*(b-.14),.071,.89,.075)
      box(iron,s*(a-.14),2.248,0,.091,.119,depth)
    }
    if(!detail)continue
    box(0x9e4735,0,2.326,b+.068,width+.206,.119,.052)
    box(0xafa08b,0,1.451,-b+.14,width-.328,.067,.267)
    for(const u of [-a*.5,0,a*.5])box(iron,u,1.874,-b+.14,.077,.861,.072)
    for(let k=0;k<=9;k++){
      // Light mortar on the two exposed returns and the rear wall.
      const y=.126+.134*k
      box(0xaba395,0,y,-b+.257,width-.445,.014,.014)
      for(const s of [-1,1]){
        box(0xb2a490,s*(a-.14),y,b,.217,.015,.012)
        box(0x9b9384,s*(a-.251),y,0,.012,.014,depth)
        box(0xaca394,s*(a-.029),y,0,.012,.014,depth)
      }
    }
    for(let u=-a+.06;u<a;u+=.213)box(0x703529,u,2.435,0,.046,.026,depth+.141)
  }
}

// Red sheet-metal shelters, open steel yards and the low block walls have
// different heights. Keep the vehicle-facing side open in all three.
function sheetSurround(box,a,b,style,detail){
  if(style==='bare')return
  const green=style==='pine',wood=style==='timber'
  const blue=style==='cobalt'
  const closed=blue||style==='steel'||green||wood,stone=style==='block'
  const h=closed?2.29:stone?1.425:1.68,w=a*2,d=b*2
  const side=blue?0x2a4477:green?0x3a6457:wood?0x834328:closed?0x733e34:stone?0xb7a58d:0x426451
  const back=blue?0x78797e:green?0x39504c:wood?0x754533:closed?0x514b44:stone?0xaba591:0x9ea3a0
  if(style==='wire'){
    for(let i=0;i<=Math.ceil(w/2);i++)
      box(iron,(i/Math.ceil(w/2)-.5)*(w-.214),.834,-b+.14,.077,1.674,.071)
    for(const dir of [-1,1])box(iron,dir*(a-.11),.834,b-.137,.077,1.674,.071)
    for(let i=0;i<=(detail?8:1);i++){
      const y=.23+i*(detail?.177:1.415)
      const width=i===0||y>1.55?.045:.012
      box(iron,0,y,-b+.14,w-.174,width,width)
      for(const dir of [-1,1])box(iron,dir*(a-.11),y,0,width,width,d-.246)
    }
    return
  }
  box(back,0,h*.5,-b+.14,w-.211,h,.118)
  box(iron,0,h-.039,-b+.14,w-.137,.078,.164)
  if(closed){
    box(0x403633,0,2.32,0,w+.134,.095,d+.206)
    box(green?0x33564b:0x64473b,0,2.39,0,w+.182,.071,d+.227)
  }
  for(const s of [-1,1]){
    const x=s*(a-.14)
    box(side,x,h*.5,0,.138,h,d-.086)
    box(stone?0x8e8477:iron,x,h-.035,0,.201,.072,d-.072)
    box(stone?0x80766b:iron,x,h*.5,b-.13,.172,h,.092)
    if(!detail)continue
    for(let i=1;i<12;i++){
      const v=-b+.09+(d-.18)*i/12
      if(stone||wood)box(wood?0x653d26:0x978c79,x,h*i/12,0,.149,.023,d-.1)
      else box(blue?0x324579:wood?0x68351f:closed&&!green?0x66362e:0x405e4e,x,h*.5,v,.18,h-.14,.052)
    }
  }
  if(!detail)return
  const n=Math.ceil(w/1.49)
  for(let i=1;i<n;i++)box(iron,i*w/n-a,h*.5,-b+.212,.06,h,.063)
  if(closed)box(iron,0,h,b+.01,w,.144,.146)
  if(stone)for(let i=1;i<12;i++)box(0x948978,0,h*i/12,-b+.207,w-.425,.023,.023)
  else box(iron,0,h*.46,-b+.207,w-.425,.053,.064)
}
