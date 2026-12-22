// The entire playable bank stays fictional. Evidence here refers only to
// visible finishes and furniture from public customer-facing photos.
export function lobbyStyle(door,tenant){
  const name=tenant.name||'',address=tenant.addr||door.b?.addr
  const lobby=(code,accent,seat,trim,extra={})=>({
    code,accent,seat,trim,evidence:'typical',...extra,
  })
  if(name==='Сбербанк'){
    const main=address==='улица Карла Маркса, 109Б'
    const east=address==='улица Воинов-Интернационалистов, 21А'
    return lobby(main?'sber109':east?'sber21':'sber',0x138058,0x44464a,0xd1ad86,
      {evidence:main?'part':'chain',seats:'low',fins:true,green:true,coffee:main||east,
        play:main||east,reference:east?'description':undefined})
  }
  if(name==='Альфа-Банк'){
    const first=address==='Первомайская улица, 164',river=address==='улица Эшкинина, 10Д'
    return lobby(first?'alfa164':river?'alfa10':'alfa',0xcc2536,0x938e89,0xd8c8ad,
      {evidence:first?'hall':river?'part':'chain',seats:'round',flowers:true,wood:first,
        leaves:first,color:river?0xd4d3d5:0xf0ebdf})
  }
  if(name==='ВТБ'){
    const centre=address==='Комсомольская улица, 88',east=address==='улица Воинов-Интернационалистов, 22/2'
    return lobby(centre?'vtb88':east?'vtb22':'vtb',0x0053a9,0x1862ad,0xb88a68,
      {evidence:centre?'hall':east?'part':'chain',seats:'high',laptop:true,diagonal:true,
        color:0xe1e4eb,pendant:centre})
  }
  if(tenant.poleUnit==='sovcom'&&name==='Совкомбанк'&&address==='Полевая улица, 5')
    return lobby('sovcom5',0xc12434,0xbc2331,0xdec6aa,
      {edge:0x264094,seats:'low',evidence:'hall',color:0xf0f0eb,halva:true})
  if(tenant.poleUnit==='rural'&&name==='Россельхозбанк'&&address==='Полевая улица, 4')
    return lobby('rshb4',0x316745,0x9badaa,0xb38b5b,
      {edge:0x8e6945,seats:'low',evidence:'hall',color:0xeeeae0,localDesk:true})
  if(name==='Совкомбанк')return lobby('sovcom',0x243979,0x3e5582,0xcecdcf,{edge:0xe9474d,seats:'low'})
  if(name==='Ак Барс Банк')return lobby('akbars',0x14736a,0x5d887b,0xbfb9a2,{edge:0x97be53,seats:'round'})
  if(name==='Россельхозбанк')return lobby('rshb',0x335e47,0x567966,0xb79b6d,{edge:0xe4b745,seats:'low'})
  if(/Йошкар-Ола/i.test(name))return lobby('local',0x345481,0x474653,0xb89470,{seats:'low',fins:true})
  if(tenant.type==='money_lender')return lobby('credit',0x426092,0x779096,0xa9aea8,{edge:0x3fb56d,seats:'low'})
  return lobby('public',0x36557c,0x626e83,0xa9abaf,{seats:'low'})
}
