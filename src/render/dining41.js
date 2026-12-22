// These are additions to the standard hinged entrance, sharing its sill,
// doors and walk-up. Text is still drawn by the district sign atlas.
export function diningEntry(g,w,d){
  const first=d.tenants[0]
  const label=(title,x,y,v,width,h,bg,ink)=>g.sign(title,...w.point(x,y,v),d.nx,d.nz,width,h,bg,ink)
  const black=0x26282a,cream=0xeee7d6
  for(const s of [-1,1]){
    w.rect(0x282e2d,s*.464,1.249,.191,.808,2.093)
    w.rect(0x405257,s*.464,1.497,.193,.734,1.361)
    w.rect(0x283e44,s*.464,1.239,.195,.724,.806)
    for(let i=0;i<4;i++)w.rect(0x243437,s*.464,1.213+i*.081,.197,.715,.026)
    w.box(0xdac6a0,s*.14,1.243,.231,.042,.406,.049)
  }
  w.rect(0xd8c600,0,1.077,.211,.009,.815)
  w.rect(cream,-.491,1.376,.209,.309,.348)
  for(let i=0;i<4;i++)w.rect(black,-.491,1.28+.066*i,.21,.203,.014)
  if(first.name==='Shavi'){
    // All four businesses are reached through the same arch.
    for(const s of [-1,1]){
      w.box(0x994535,s*1.217,1.314,.111,.38,2.638,.231)
      for(let j=0;j<6;j++)w.rect(0xe4c6a9,s*1.217,j*.436+.167,.237,.389,.038)
    }
    w.ring(0x944438,0,2.542,.157,1.413,1.034,15,0,Math.PI,.634)
    w.ring(0xe4c6a9,0,2.542,.159,1.427,1.369,15,0,Math.PI,.634)
    const bakery=d.tenants.find(t=>t.name==='Мука и Фартук')
    const italian=d.tenants.find(t=>t.name==='Dito Italiano')
    const second=d.tenants.find(t=>t.name==='Вася из Гуанчжоу')
    const col=bakery&&italian?1.197:0
    w.box(black,0,2.81,.423,2.416+2*col,.679,.231)
    label(first.name,-col,2.972,.546,2.316,.311,'#e2dfcb','#252827')
    if(second)label(second.name,-col,2.626,.546,2.316,.312,'#812825','#fff0d9')
    if(col){
      label(bakery.name,col,2.972,.546,2.316,.311,'#efdcbc','#492b1c')
      label(italian.name,col,2.626,.546,2.316,.312,'#b5382f','#fff0d9')
    }
  }else if(first.name==='Театр Вкуса'){
    w.ring(black,0,2.472,1.096,1.224,0,12,0,Math.PI,.629)
    w.ring(0x543823,0,2.472,1.102,1.228,1.194,12,0,Math.PI,.631)
    label(first.name,0,2.711,1.109,1.991,.378,'#261e1b','#ffba7d')
    for(const s of [-1,1])w.box(0x40241d,s*.982,1.233,.153,.082,2.481,.214)
  }else if(first.name==='Шкаф'){
    w.box(cream,0,2.833,.969,2.616,.538,.347)
    label(first.name,0,2.839,1.149,2.509,.479,'#f3efe0','#282125')
    for(const s of [-1,1]){
      w.box(cream,1.094*s,1.252,.162,.178,2.452,.271)
      w.box(0x70442d,1.125*s,.383,.409,.351,.449,.402)
      for(let j=0;j<5;j++)w.cylinder(j%2?0x3e5b35:0x558547,1.128*s,.594+j*.179,.415,.239-j*.037,.339,.139-j*.027,7)
    }
  }else{
    w.box(black,0,2.971,.313,3.376,.881,.698)
    label(first.name,0,2.972,.671,3.236,.75,'#353432','#e1bf8d')
    for(const s of [-1,1]){
      w.box(cream,s*1.298,1.344,.116,.469,2.607,.307)
      w.box(black,s*1.298,.313,.141,.493,.607,.306)
      for(let j=0;j<4;j++)w.rect(0xb1a59a,s*1.295,.81+j*.436,.277,.461,.012)
    }
  }
  const number=first.addr.split(', ').at(-1)
  label(number,-1.62,2.098,.298,.727,.397,'#214c76','#fff4ec')
}
