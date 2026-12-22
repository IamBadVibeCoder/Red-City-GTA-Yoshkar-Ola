const electronics=new Set(['electronics','electronics_repair','computer','mobile_phone','telecommunication',
  'radiotechnics','hifi','vacuum_cleaner','internet_cafe'])

// Names identify a shop's product range. Only the exact branch of a
// photographed venue may select an address-specific finish.
export function techProfile(door,t){
  if(!electronics.has(t?.type))return
  const name=t.name||'',type=t.type,address=t.addr||door.b?.addr
  const n=((door.id||0)%3+3)%3
  const tiny=7.24+n*.48,small=8.42+n*.71
  const oak=0xbf976d,white=0xe6e5e3,coal=0x262831
  function scheme(code,kind,w,d,accent,base,options={}){
    return {family:'tech',evidence:'typical',code,kind,w,d,h:w>13?4.05:3.34,
      color:0xe9e5e1,ceiling:0xf0f0ee,rib:0xa8a6a0,accent,base,variant:n,...options}
  }
  if(t.century61==='main'&&name==='Яблоко'&&address==='Кремлёвская улица, 19')
    return scheme('apple61','mobile',6.452,8.031,0x29303e,0xf2f1e8,
      {evidence:'hall',tiles:0xd9d3be,color:0xf7f7f6,ceiling:0xf4f5ef,grid:.605,rib:0xbac0c5,linear:true})
  if(t.torg58==='phones'&&name==='Chestore'&&address==='Первомайская улица, 113')
    return scheme('chestore58','mobile',5.631,7.877,0xf56918,oak,
      {evidence:'part',tiles:0xb99872,color:0x212324,oak:true,ceiling:0xe9e5e3})
  if(t.medCentres57==='med'&&name==='Экономка'&&address==='Юбилейная улица, 1')
    return scheme('eco57','mobile',7.29,8.448,0x236349,0xefe9e2,
      {evidence:'part',tiles:0xd9d3c9,color:0xdfdbce,grid:.608,linear:true,ceiling:0xdfded5})
  if(t.source==='service55'&&address==='Красноармейская улица, 43'&&type==='electronics_repair'){
    if(name==='Rafa Service')return scheme('rafa55','repair',7.23,8.084,0x284778,0xbfc6ce,{evidence:'part'})
    if(name==='MobiRound')return scheme('mobi55','repair',7.973,8.51,0x67963d,white,{evidence:'goods',color:0xf2eee3})
  }
  const chain={evidence:'chain'}
  const open={grid:.28,ceiling:0x242631,rib:0x41444c}
  if(type==='internet_cafe'){
    const arena=name==='Hardmode'&&address==='улица Баумана, 11Б'
    return scheme(arena?'hardmode':'cyber','arena',arena?16.8:12.4,arena?20.5:14.7,0xcf211c,0x151925,
      {...open,evidence:arena?'hall':'typical',color:0x1e222b,tiles:0x36393f,linear:true})
  }
  if(name==='Флэш-Плюс'&&address==='бульвар Чавайна, 36'&&type==='hifi'){
    return scheme('flash36','computer',7.72,10.5,0x184991,0x342c28,
      {evidence:'archive',color:0xf4f5f2,checker:true,rib:0xccccce})
  }
  if(/мтс/i.test(name)){
    const forum=address==='улица Карла Маркса, 99'
    return scheme(forum?'mtsForum':'mts','mobile',forum?8.28:tiny,forum?10.84:small,0xd41624,white,
      {...chain,rib:0xb9b7b3,tiles:0x969493,oak:true})
  }
  if(/билайн/i.test(name))return scheme('beeline','mobile',tiny,small,0xffcb13,0x28272c,
    {...chain,...open,color:0x443d36,tiles:0xb1aba3})
  if(/мегафон/i.test(name))return scheme('megafon','mobile',9.36,10.42,0x00a259,oak,
    {...chain,...open,tiles:0x807d79,round:true,linear:true})
  if(/алло[ -]?весло/i.test(name))return scheme('allo','mobile',6.82,9.12,0x292a30,0xc0ad96,
    {...chain,...open,grid:.172,color:0xece9e5,rib:0x414144,slats:true})
  if(/теле2|tele2|^t2$/i.test(name))return scheme('t2','mobile',tiny,small,0x24202b,0x26252e,
    {...open,color:0xe3e1e4})
  if(name==='Яблоко'||name==='Xiaomi'){
    const apple=name==='Яблоко'
    return scheme(apple?'apple':'xiaomi','mobile',tiny,small,apple?0x395b45:0xff6e1d,apple?oak:white)
  }
  if(type==='vacuum_cleaner')return scheme('cleaner','vacuum',9.8,11.46,0xffcc18,0x252629,{rib:0xa1a3a4})
  if(type==='electronics_repair'||/ремонт|сервис|тсц|профи-|телеателье/i.test(name))
    return scheme('techService','repair',tiny,small,0x216779,0xcfd4d9)
  if(type==='telecommunication')return scheme(/ростелеком/i.test(name)?'rt':'broadband','cable',tiny,small,
    /ростелеком/i.test(name)?0x6635ad:0x12597e,0xe6e5ea)
  if(type==='mobile_phone')return scheme('mobile','mobile',tiny,small,0x3f628a,white)
  if(type==='radiotechnics')return scheme('radio','parts',7.16,9.4,0x285777,0x979b9d)
  if(type==='computer'&&!/днс/i.test(name)||type==='hifi')return scheme('laptops','computer',small,11.24,0x45496a,coal)
  if(/^(днс|dns)/i.test(name)){
    const hyper=['улица Кирова, 6','улица Баумана, 16'].includes(address)
    return scheme(hyper?'dnshyper':'dns','large',hyper?21.72:17.44,hyper?23.26:18.9,0xf1781f,0x343338,
      {...chain,...open,grid:.54,color:0x37373b,tiles:0x999693,linear:true})
  }
  if(/м[.]?видео/i.test(name))return scheme('mvideo','large',18.9,19.65,0xd8202b,0x353639,
    {...chain,...open,color:0xefeeec,tiles:0xbebcba})
  return scheme('electro','appliances',9.7+n*.74,12.88+n,0x2a608b,0x57595b)
}
