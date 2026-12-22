const guide={family:'sernur',code:'cheese-museum',mode:'workshop',evidence:'part',
  w:12.32,d:10.73,h:3.446,linear:true,grid:.541,rib:0x9a8b7b,color:0xe9e0c9,
  accent:0x563323,ceiling:0xc2b7a3,tiles:0x976541,wood:true}
const front={family:'fresh',vendor:'sernur',code:'cheese',evidence:'part',
  w:10.38,d:8.38,h:3.403,accent:0x553727,color:0xede6d7,ceiling:0x493227,tiles:0xba9e84}
const chain={family:'fresh',vendor:'sernur',code:'sernur',evidence:'chain',h:3.277,
  accent:0x414877,color:0xeee9db,ceiling:0xd9d8d1,tiles:0xc4b4a1}
const markets=new Set(['Первомайская улица, 115','бульвар Чавайна, 16','улица Баумана, 16'])

export function cheesePlan(door,t){
  const address=t.addr||door.b?.addr
  if(address==='улица Эшкинина, 10Г'){
    if(t.type==='museum'&&['Музей сыра','Сырный комплекс'].includes(t.name))return guide
    if(t.type==='cheese'&&t.name==='Сырная лавка')return front
  }
  if(t.type!=='dairy'||t.name!=='Сернурский сырзавод')return
  // Other branches share the products and shop colours. No museum props
  // or assumptions about a street-facing window at a market counter.
  const hash=[...address||''].reduce((s,c)=>(11*s+c.codePointAt(0))>>>0,593)
  const stall=markets.has(address)
  const compact=stall||(door.tenants?.length||0)>=4||door.b?.type==='retail'
  const spread=.121*(hash%7)
  const w=(compact?5.743:7.613)+spread,d=(compact?6.578:8.145)+.318*(hash%5)
  return {...chain,w,d,stall,compact,side:hash%2?-1:1,variation:hash%3}
}
