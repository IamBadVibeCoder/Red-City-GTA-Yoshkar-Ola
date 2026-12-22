export function giftPlan(d,t){
  if(t?.begemot77&&t.name==='Праздник Проказник')return {
    family:'gifts',code:'party77',mode:'party',w:7.417,d:8.31,h:3.392,grid:.603,rib:0x999998,
    accent:0x178892,color:0xf4f1ef,ceiling:0xf1f1ef,tiles:0xdbcdbe,evidence:'part'}
  if(t?.type!=='gift'&&t?.type!=='craft'&&!(t?.type==='kiosk'&&t.name==='Сувениры'))return
  if(t.mashin63==='balloons'&&t.name==='Улыбки')return {
    family:'gifts',code:'balloons63',mode:'party',w:7.615,d:9.816,h:3.298,grid:.538,rib:0xbcb8b2,
    accent:0xdd8631,color:0xefdfd1,ceiling:0xeee9e5,tiles:0xcdc0ad,evidence:'hall'}
  if(t.source==='zatey'&&(t.addr||d.b?.addr)==='Комсомольская улица, 124Б')
    return {family:'gifts',code:'zatey',mode:'party',w:8.125,d:8.42,h:3.413,accent:0x107391,
      color:0xeeefec,ceiling:0xf0f0ec,tiles:0xd4d3c8,grid:.602,evidence:'hall'}
  const mode=t.type==='craft'?'paint':t.name==='Le Parfum'?'perfume':
    t.name==='Вкусные сувениры из Марий Эл'?'honey':t.name==='Индустрия'?'stamp':
    t.name==='Йошки-матрёшки'?'toy':'local'
  const small=mode==='local'&&(t.name==='Сувениры'||d.id===2194)
  const [w,depth]=small?(d.id===2194?[6.42,7.77]:[5.2,6.4]):
    mode==='toy'?[9.47,10.77]:mode==='honey'?[7.588,12.227]:d.id===1977?[7.22,8.5]:[7.55,9.59]
  const accent=mode==='honey'?0x615422:mode==='paint'?0x155579:mode==='perfume'?0x372238:
    mode==='stamp'?0x28485e:mode==='toy'?0xa22528:[0x1d5167,0x743522,0x254d39][d.id%3]
  return {family:'gifts',code:mode+'-'+d.id,mode,small,w,d:depth,h:small?3.2:3.47,accent,
    color:mode==='perfume'?0xf2e5e9:mode==='paint'?0xe2edee:0xf2e4cc,
    wood:['local','toy','honey'].includes(mode),evidence:'analogue'}
}
