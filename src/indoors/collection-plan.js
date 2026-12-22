// The plan identifies a public exhibition, never a basement or back office.
// Matching both name and address avoids importing a room into a namesake.
const exhibitions={
  'Советская улица, 153':['Евсеева','forest','hall',14.86,13.4,4.52,0xcacdb7,0x645038,'Природа края'],
  'улица Гоголя, 15':['изобразительных','canvas','part',13.37,12.41,4.18,0xeee9e2,0x4d635e,'Два берега'],
  'Советская улица, 125':['вышивки','stitch','analogue',12.648,12.648,3.54,0xdbe0cb,0x9a2c31,'Живая нить'],
  'Вознесенская улица, 39':['истории города','town','hall',13.51,13.15,3.81,0xd2c3a6,0x66162b,'Дом у реки'],
  'Советская улица, 104':['Пампалче','tales','hall',13.63,12.31,3.74,0xead8b9,0x77412e,'Сказочный двор'],
  'улица Чернышевского, 23':['народно-прикладного','silver','part',12.38,11.86,3.59,0xeee0ca,0x711f34,'Серебро и лён'],
  'Кооперативная улица, 7':['художественный музей','loom','hall',13.349,12.91,3.59,0xca9f7d,0x68513e,'У старого стана'],
  'Воскресенская набережная, 12':['православия','bells','hall',13.17,11.32,3.89,0xe6e1d3,0x656e54,'Тихий звон'],
  'улица Льва Толстого, 25':['Палантая','violin','equipment',9.82,10.521,3.268,0xd6d2b9,0x535f49,'Кабинет композитора'],
  'Первомайская улица, 160':['Шоу-техника','show','analogue',12.32,10.72,3.47,0xdfdedd,0x462e35,'Музыкальные инструменты'],
  'улица Машиностроителей, 2А':['Nosferatu','chime','part',10.63,12.35,3.48,0x74504a,0x542a37,'Дом с тремя голосами']
}
export function collectionPlan(d,t){
  if(!['museum','gallery','musical_instrument','escape_game'].includes(t?.type))return
  const exhibit=exhibitions[t.addr||d.b?.addr]
  if(!exhibit||!t.name?.includes(exhibit[0]))return
  const [,code,evidence,w,depth,h,color,accent,title]=exhibit
  return {family:'collections',mode:code,code,evidence,w,d:depth,h,color,accent,title,wood:true,
    linear:true,blind:!['show','violin'].includes(code),tiles:0x9b6b4c,
    ceiling:code==='chime'?0x58413b:0xf2e5cf,rib:code==='chime'?0x241d1c:0xeddec2,grid:1.524}
}
