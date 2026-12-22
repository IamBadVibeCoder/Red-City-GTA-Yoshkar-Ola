// Floor estimates and the evidence for each address are in docs/service.md.
// Keep the original maintenance / sale action on the mapped tenant.
const units=new Set(['car_parts','car_repair','tyres','vehicle_inspection'])
const blue=0x165ca2,slate=0x263646
const wall=0xe6e5e1

export function serviceProfile(door,tenant){
  if(!units.has(tenant?.type)||tenant.name==='63 Колеса')return
  const {name='',type}=tenant
  const address=tenant.addr||door.b?.addr
  const salt=[name,address??''].join(' ').split('').reduce((v,c)=>(Math.imul(v,31)^c.charCodeAt(0))>>>0,15)
  const scheme=(code,kind,evidence,w,d,h,accent,c,extra)=>({
    family:'service',code,kind,evidence,w,d,h,accent,color:c,salt,...extra,
  })
  if(type==='tyres'&&name==='Kolobox'&&address==='улица Строителей, 93Д')
    return scheme('kolobox93','wheels','hall',12.46,12.12,5.67,0x353639,0xd3cabc,
      {ceiling:0xbdb9b2,rib:0x858687})
  if(type==='car_repair'&&name==='Шиномонтаж'&&address==='улица Прохорова, 37')
    return scheme('pro37','workshop','analogue',11.74,9.43,4.24,0xa12621,wall,
      {grid:1.6,rib:0x546168,ceiling:0xb4bdbe,lift:blue,tyres:true})
  if(type==='car_repair'){
    const side=name==='Бош Сервис'&&address==='улица Суворова, 3'
    if(side||(name==='Авто Центр Марий Эл'&&address==='улица Кирова, 14'))
      return scheme(side?'diag3':'diag14','workshop','chain',side?17.88:18.2,side?11.33:12.41,side?4.68:5.07,
        0x215791,wall,{diagnosis:true,linear:true,lift:blue,tiles:0xbcb8ac,grid:1.373,rib:0x919494,ceiling:0xc2c4c0})
  }
  if(type==='car_parts'&&name==='Магазин автозапчастей'&&address==='Сернурский тракт, 20')
    return scheme('sernur20','parts','analogue',10.71,8.48,3.54,0x252731,wall,
      {ceiling:0x363436,rib:0x292a2b,slats:true,sofa:true})
  if(type==='car_parts'&&name==='Auto-euro'&&address==='Красноармейская улица, 70')
    return scheme('auto70','parts','analogue',8.62,9.31,3.4,0xa01e2a,wall,{sofa:true})
  if(name==='Лада Деталь'&&type==='car_parts')
    return scheme('lada','parts','chain',7.23+salt%4*.53,7.36+salt%5*.62,3.37,0x07549a,0xf2f2eb,{lada:true})
  if(type==='tyres')
    return scheme('wheelStore','wheels','typical',9.43+salt%3,9.23,3.74,slate,wall)
  if(type==='car_parts'){
    const sound=/studia/i.test(name),security=/starline/i.test(name)
    const clean=/kärcher|для автомойки/i.test(name)
    const stock=['oil','parts','filter'][salt%3]
    const code=security?'security':sound?'audio':clean?'washStock':stock
    const accent=[0x243b51,0x7d1e23,0x254532,0x375681][salt%4]
    return scheme(code,'parts','typical',7.36+salt%5*.831,7.69+salt%4*.86,3.33,accent,wall,
      {sofa:salt%3===0,clean,sound,security})
  }
  const tyres=/шиномонтаж|колёс/i.test(name)
  const detail=/detail|детейл/i.test(name)
  const truck=/truck/i.test(name)
  const accent=detail?0x415159:[0x1e4d7e,0x314047,0x973423,0x4c5539][salt%4]
  const code=tyres?'tyreFit':detail?'detailing':truck?'diesel':type==='vehicle_inspection'?'check':'workshop'
  const h=truck?5.25:Math.min(4.23,Math.max(3.21,(door.b?.h||4.4)-.12))
  return scheme(code,'workshop','typical',truck?13.72:10.47+salt%3,truck?12.42:8.89+salt%4*.847,
    h,accent,detail?0x383b42:wall,{ceiling:detail?0x393e47:0xb7bbb8,
      lift:salt%2?0x245e94:0x943124,detail,truck,tyres,grid:1.37,rib:0x6a6d6f})
}
