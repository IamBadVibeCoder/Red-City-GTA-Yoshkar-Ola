// Address-level evidence and the links to the reference photographs are in
// docs/retail.md. Floor dimensions are estimates for the accessible sales area.
const hall=(code,w,d,color,accent)=>({
  family:'retail',department:'books',code,w,d,h:3.26,color,accent,evidence:'hall',
})
const worldBook=new Map([
  ['улица Петрова, 23',hall('petrova23',8.55,8.2,0xf2ebe4,0x144c98)],
  ['улица Строителей, 13',hall('stroiteley13',7.4,8.97,0xcd926c,0x194479)],
  ['бульвар Чавайна, 14',hall('chavaina14',7.52,10.43,0xf4eee2,0x2d56a2)],
  ['улица Машиностроителей, 77',hall('mashin77',6.82,10.1,0xf1dfc4,0xb02a2e)],
])
const flowers={family:'retail',department:'florist',color:0xf4e8df,accent:0xb85670}
const books={family:'retail',department:'books',color:0xf5ebdf,accent:0x155176}

export function retailProfile(door,tenant){
  if(!tenant)return
  const address=tenant.addr||door.b?.addr
  const name=tenant.name
  if(tenant.coliseum62&&tenant.type==='books'&&name===(tenant.coliseum62==='left'?'Книга+':'Дом книги')&&address==='Комсомольская улица, 110'){
    const plus=tenant.coliseum62==='left'
    return {...hall(plus?'plus62':'dom62',plus?8.67:9.362,plus?11.2:11.752,0xeee9e2,plus?0x282425:0x316347),
      h:3.372,linear:true,grid:.618,rib:0xbab3a4,tiles:plus?0xd4bfad:0xd9d3c8,ceiling:0xf0f0ec}
  }
  if(name==='Мир свадьбы'&&address==='Ленинский проспект, 49')
    return {family:'retail',department:'wedding',code:'wedding49',w:12.45,d:8.6,h:3.46,
      color:0xfbeada,accent:0x86495b,ceiling:0xf2ebe5,evidence:'analogue'}
  if(tenant.kyrli72==='flower'&&address==='улица Йывана Кырли, 23')
    return {...flowers,code:'flower23',w:5.314,d:6.413,h:3.214,accent:0x155346,color:0x387567,
      ceiling:0xf0f0ec,tiles:0xe9e5e2,linear:true,grid:.564,rib:0x929996,evidence:'part'}
  if(name==='Зелёный мир'&&address==='Молодёжная улица, 19')
    return {...flowers,code:'green19',w:6.667,d:8.79,h:3.25,accent:0x333735,color:0x706f6c,
      tiles:0x9e948c,linear:true,rib:0x40403f,ceiling:0x484645,evidence:'hall'}
  if(name==='Botanic bar'&&address==='улица Петрова, 22')
    return {...flowers,code:'botanic22',w:6.512,d:7.351,h:3.2,accent:0x927341,color:0x666560,
      tiles:0xbcb2a8,ceiling:0xe0dbd9,evidence:'part'}
  if(name==='7цветик'&&tenant.poleUnit==='bloom4'&&address==='Полевая улица, 4')
    return {...flowers,code:'bloom4',w:6.893,d:6.409,h:3.26,accent:0xb44364,color:0xe5e5ce,tiles:0xe6ded4,evidence:'part'}
  if(name==='7цветик'&&tenant.poleUnit==='bloom19'&&address==='Полевая улица, 19')
    return {...flowers,code:'bloom19',w:6.631,d:6.421,h:3.24,accent:0x658047,color:0xf2e5e3,evidence:'part'}
  if(name==='7цветик'&&address==='Молодёжная улица, 17')
    return {...flowers,code:'flower17',w:6.742,d:7.642,h:3.27,accent:0xa94461,color:0xf2e5e3,evidence:'goods'}
  if(name==='Цветы Делюкс'&&address==='Молодёжная улица, 1В')
    return {...flowers,code:'flowers1',w:6.382,d:7.263,h:3.29,accent:0x674551,color:0xe7d8d1,evidence:'analogue'}
  if(name==='7цветик'&&address==='улица Терешковой, 20')
    return {...flowers,code:'tereshkova20',w:6.62,d:6.45,h:3.24,evidence:'analogue'}
  if(name==='Зелёный Мир'&&address==='Ленинский проспект, 5')
    return {...flowers,code:'green5',w:7.13,d:7.09,h:3.23,accent:0x365534,color:0xdfebdb,evidence:'chain'}
  if(tenant.retail47==='arcade'&&name==='СССР'&&address==='улица Машиностроителей, 61')
    return {...hall('second61',6.73,8.92,0xe6e1d7,0x944024),tiles:0xd9d3c8,linear:true,grid:.618,rib:0xbeb9b0,ceiling:0xeeeae5}
  if(name==='Мир книги')return worldBook.get(address)
  if(name==='Хорошие книги'&&address==='Красноармейская улица, 45')
    return {...books,code:'books45',w:9.64,d:13.29,h:3.34,evidence:'analogue'}
  if(name==='Читай-город'&&address==='улица Баумана, 16')
    return {...books,code:'planeta16',w:14.94,d:11.82,h:3.51,color:0x343338,
      ceiling:0x232327,rib:0x222226,accent:0x00898c,evidence:'chain'}
}

export function retailStyle({profile,tenant}){
  if(profile)return profile.family==='retail'?profile:undefined
  if(tenant?.type==='florist')return flowers
  if(tenant?.type==='books'||tenant?.type==='stationery')return books
}
