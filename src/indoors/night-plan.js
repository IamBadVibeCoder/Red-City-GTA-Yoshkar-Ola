// A named room needs the public address as well as a matching business.
// A chain with a shared photo gallery is never upgraded to an exact hall.
const sites={
  'Stone club':['Первомайская улица, 109','stone','club'],
  'Бульдог':['бульвар Чавайна, 33','bulldog','brick'],
  'Сода':['Комсомольская улица, 124В','soda','wicker'],
  'Токио':['Красноармейская улица, 46','tokio','sushi','part'],
  'Серая зебра':['улица Лермонтова, 6','zebra','sushi'],
  'Зебра':['улица Пушкина, 20','zebra','sushi'],
  'Старый георг':['улица Анциферова, 37','georg','irish'],
  'Сарай':['Красноармейская слобода, 57','loft','karaoke'],
  'DeD':['Архангельская слобода, 7','ded','arch'],
  'Патрик':['улица Кирова, 14','patrick','irish'],
  'Fox':['улица Воинов-Интернационалистов, 18','fox','irish'],
  'Freedom':['Ленинский проспект, 22В','freedom','lounge','part'],
  'На Луне':['Ленинский проспект, 11Е','moon','karaoke'],
  'Мюллер Холл':['Ленинский проспект, 6','muller','bowl'],
  'Баррель':['Красноармейская улица, 107','barrel','rock'],
  'Light Lounge':['Козьмодемьянский тракт, 127','light','game','chain'],
  'Light Lounge 2.0':['Козьмодемьянский тракт, 127','light','game','hall'],
  'Oblaka Lounge':['проспект Гагарина, 9','clouds','arch','part'],
  'Дублин':['улица Воинов-Интернационалистов, 24Б','dublin','brick'],
}
const local={
  'Кутёж':'karaoke','Ангел':'lounge','Пив Пав':'brick','Пивной пункт':'brick','Ласковые сети':'velvet',
  'Beerлога':'irish','Тортуга':'marine','Балтика':'marine','Маяк':'marine','Каспий':'wicker',
  'Старая гавань':'marine','Ривьера':'wicker','Буххауз':'irish','Продукты':'brick','Второе дыхание':'rock',
  'Жак':'wicker','Земляк':'rock','Турал':'wicker','XO':'velvet','Реал':'irish','Городок':'marine',
}
export function nightPlan(door,t){
  if(!['bar','pub','nightclub','hookah_lounge'].includes(t?.type))return
  const site=sites[t.name],addr=t.addr||door.b?.addr,found=site&&site[0]===addr
  if(t.type==='hookah_lounge'&&t.boulevard67==='hookah'&&door.b?.id===29876)
    return {family:'night',mode:'lounge',code:'hookah67',evidence:'hall',w:7.88,d:16.26,h:3.548,
      accent:0x994637,color:0x373432,chair:0x3b4147,ceiling:0x282427,tiles:0x624d3d,rib:0x232429,
      linear:true,blind:true,wood:true,grid:1.324,bpm:0}
  if(t.type==='hookah_lounge'&&t.boulevard67==='atmosfera'&&door.b?.id===879)
    return {family:'night',mode:'lounge',code:'atmosfera67',evidence:'hall',w:9.85,d:15.046,h:3.721,
      accent:0x9cad57,color:0x303535,chair:0x829087,ceiling:0x242625,tiles:0x645648,rib:0x282521,
      linear:true,blind:true,wood:true,grid:1.324,bpm:0}
  if(t.type==='bar'&&t.bar66==='stoika'&&addr==='бульвар Чавайна, 33')
    return {family:'night',mode:'brick',code:'stoika66',evidence:'hall',w:11.984,d:12.912,h:3.757,
      accent:0xe9a537,color:0x44332f,chair:0x653325,ceiling:0x30251e,tiles:0x554237,rib:0x352623,
      linear:true,blind:true,grid:1.518,bpm:100}
  if(t.type==='bar'&&t.bar66==='smena'&&addr==='бульвар Чавайна, 36')
    return {family:'night',mode:'brick',code:'smena66',barMusic:true,evidence:'hall',w:11.785,d:13.223,h:4.245,
      accent:0xd32330,color:0xf2eee3,chair:0x54645d,ceiling:0xe7dfd7,tiles:0xb6aca6,rib:0x29232a,
      linear:true,blind:true,grid:1.466,bpm:0}
  if(t.type==='bar'&&t.bar66==='sangrita'&&addr==='бульвар Чавайна, 36')
    return {family:'night',mode:'wicker',code:'sangrita66',barMusic:true,evidence:'hall',w:9.482,d:18.866,h:5.94,entryPositions:[0],
      accent:0xfba935,color:0xe9ddc9,chair:0xe45c4f,ceiling:0xf2e5ce,tiles:0x866955,rib:0x77583e,
      linear:true,blind:true,grid:1.219,bpm:0}
  if(t.century61==='alibi'&&t.type==='bar'&&addr==='Кремлёвская улица, 19')
    return {family:'night',mode:'brick',code:'alibi61',evidence:'hall',w:7.878,d:13.489,h:3.393,
      accent:0xe98e31,color:0x50342e,chair:0x573235,ceiling:0x27242a,tiles:0x706965,rib:0x30292b,
      linear:true,blind:true,grid:1.291,bpm:0}
  if(t.nagorny50==='nightshop'&&t.type==='bar'&&addr==='улица Лебедева, 57Б')
    return {family:'night',mode:'tap',code:'nagorny57',evidence:'analogue',w:8.008,d:7.161,h:3.2,
      accent:0xcbac60,color:0x80735a,chair:0x56352c,ceiling:0xddd4c4,tiles:0x928670,rib:0xbdb6a3,
      linear:true,grid:1.291,bpm:0}
  if(t.poleUnit==='tap'&&t.name==='Полторашка'&&addr==='Полевая улица, 19А')
    return {family:'night',mode:'tap',code:'pint19',evidence:'hall',w:6.738,d:8.864,h:3.31,
      accent:0xe3aa35,color:0x393631,chair:0x352d23,ceiling:0x282727,tiles:0xbfb8ac,rib:0x34362f,
      linear:true,blind:true,grid:1.291,bpm:0}
  if(t.semUnit==='pint1'&&t.name==='Полторашка'&&addr==='Молодёжная улица, 1В')
    return {family:'night',mode:'tap',code:'pint1',evidence:'hall',w:6.769,d:9.428,h:3.276,
      accent:0xcca34f,color:0x413d3e,chair:0x322c25,ceiling:0x363839,tiles:0x9d947d,rib:0x34362f,
      linear:true,blind:true,grid:1.291,bpm:0}
  const mode=found?site[2]:t.type==='nightclub'?'club':t.type==='hookah_lounge'?
    (t.name==='Light'?'game':'arch'):local[t.name]||'brick'
  const code=found?site[1]:mode
  if(t.source==='dining41'&&t.type==='bar'&&t.name==='Пивная Культура'&&addr==='Первомайская улица, 109')
    return {family:'night',mode:'bowl',code:'culture',evidence:'hall',w:41.9,d:17.95,h:4.324,
      accent:0xf2bc48,color:0x76513a,chair:0x654130,linear:true,blind:true,wood:true,
      ceiling:0x484035,tiles:0x865f3a,rib:0x342622,grid:1.524,bpm:0}
  if(t.type==='bar'&&t.name==='Мост'&&addr==='Воскресенский проспект, 17')
    return {family:'night',mode:'most',code:'most',evidence:'hall',w:11.6,d:14.2,h:3.72,
      windowRise:3.16,accent:0xb12c29,color:0x736359,chair:0x252327,linear:true,blind:true,
      ceiling:0xa42924,tiles:0x645d57,rib:0x7d201e,grid:3.55,bpm:0}
  if(t.type==='bar'&&t.name==='ReLab'&&addr==='Воскресенская набережная, 38')
    return {family:'night',mode:'relab',code:'relab',evidence:'hall',w:17.496,d:9.271,h:6.443,
      accent:0xf1799b,color:0x9d3429,chair:0xa62b29,neon:true,linear:true,blind:false,wood:false,
      ceiling:0x4b1a1f,tiles:0x4b3641,checker:true,rib:0x45212f,grid:2.713,bpm:0}
  if(found&&code==='zebra'&&t.pushkina77==='zebra')
    return {family:'night',mode,code,evidence:'hall',zebra77:true,w:10.448,d:11.613,h:3.631,
      accent:0xd98639,color:0x958f8b,chair:0x686460,neon:false,linear:true,blind:false,wood:false,
      ceiling:0xa69b91,tiles:0x695a4d,checker:false,grid:1.291,rib:0x322d29,bpm:0}
  if(found&&code==='light'&&t.saturn64==='light')
    return {family:'night',mode:'game',code,evidence:'hall',w:10.448,d:12.206,h:6.601,
      accent:0x29edb8,color:0x172734,chair:0x187577,ceiling:0x1c242c,tiles:0x404550,rib:0x282c33,
      linear:true,blind:true,grid:1.291,bpm:0,neon:true,secondFloor:true}
  const evidence=found?site[3]||'hall':t.name==='Light'?'chain':'analogue'
  const club=mode==='club',dance=club||mode==='karaoke',bowling=mode==='bowl'
  const neon=dance||['lounge','arch','game','velvet'].includes(mode)
  const w=bowling?41.9:dance?code==='stone'?16.8:14.42:mode==='rock'||code==='fox'?12.61:code==='dublin'?8.94:10.448
  const d=bowling?17.95:dance?13.37:code==='dublin'?9.86:11.613
  const h=bowling?4.324:club?4.71:dance?4.17:3.631
  const color=bowling?0x283971:code==='zebra'?0xdcae73:code==='patrick'?0xc5ac71:
    mode==='irish'?0x36554a:mode==='rock'?0xe2d2b7:mode==='marine'?0x456473:
    mode==='brick'?0x7d5037:mode==='wicker'?0xb79a83:code==='stone'?0x5c342c:neon?0x2d293b:0x5d483e
  const accent=bowling?0xf9a348:code==='stone'?0xe1b256:code==='loft'?0x48e5ec:code==='ded'?0xff4645:
    code==='moon'?0xffcb43:mode==='marine'?0x66c4ca:neon?0xee76cc:0x94543d
  const chair=bowling?0xdc642a:code==='bulldog'?0x312320:code==='stone'?0x869268:code==='loft'?0xaa6248:code==='ded'?0x716a70:
    code==='patrick'||mode==='rock'?0xa13634:mode==='sushi'||mode==='wicker'||code==='dublin'?0xd5c4a4:
    mode==='marine'?0x233d4a:neon?0x523653:code==='fox'?0x242225:0x684034
  return {family:'night',mode,code,evidence,w,d,h,accent,color,chair,neon,linear:true,blind:neon||bowling,wood:['brick','irish','rock'].includes(mode)&&code!=='patrick'&&code!=='barrel',
    ceiling:bowling?0x263874:code==='zebra'?0x992124:mode==='wicker'?0x926b4b:neon?0x201e2b:0x533523,
    checker:code==='patrick'||code==='barrel',tiles:bowling?0x392c36:code==='patrick'?0x987245:code==='barrel'?0xab7956:
      neon?0x353248:mode==='wicker'?0x463c3d:0x78503a,
    grid:neon?1.52:1.291,rib:bowling?0x5367a1:neon?0x454051:0x302427,bpm:club?120:dance?100:0}
}
