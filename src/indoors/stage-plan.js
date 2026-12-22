// Public performances share the same 36-second ticket flow. Recreate only
// the hall visible to visitors, scaled to the footprint by plan().
const ink=0x23232c,claret=0x8e2533,cream=0xe7d9bb
function hall(code,w,d,h,accent,color,ceiling,options={}){
  return {family:'stage',code,mode:'drama',w,d,h,accent,color,ceiling,rib:ceiling,grid:2,
    linear:true,blind:true,wood:true,tiles:0x9c6d4c,seat:claret,evidence:'hall',...options}
}
const oldStyle=0xe2d0b6
const rooms={
  'Зелёная улица, 45':[/^Пембинский сельский клуб$/u,hall('pemba',13.16,11.9,5.352,0x346357,0xdedbc0,0xe6e1d4,
    {seat:0x36574e,tiles:0xbc855d,evidence:'analogue'})],
  'Школьная улица, 30':[/^Куярский центр культуры$/u,hall('kuyar',16.43,14.18,6.12,0x8c3d42,0xe2d6c6,0xe6ddce,
    {seat:0x785251,evidence:'analogue'})],
  'Советская улица, 2':[/^Шеклянурский центр культуры$/u,hall('sheklyanur',14.62,13.43,5.61,0x3f5783,0xe2dfda,0xe8e5e0,
    {seat:0x334a6a,tiles:0xb28a69,evidence:'analogue'})],
  'улица Победы, 5':[/^Знаменский дом культуры$/u,hall('znamen',17.62,15.46,6.65,0xaf334d,0xeeeae0,0xe6e5df,{seat:0x5d4141})],
  'площадь Ленина, 2':[/Шкетана/u,hall('shketan',26.4,22.58,11.3,claret,0xdeddb9,0xecdcb9,{arc:true})],
  'Комсомольская улица, 130':[/Сапаева/u,hall('opera',28.63,23.2,12.58,0x75192b,0xb7c591,0xd4cca1,{arc:true})],
  'Вознесенская улица, 87':[/театр/iu,hall('youth',23.24,17.38,7.88,0x31538a,0x85848a,0x353639,
    {seat:0x343338,wood:false,tiles:0xbcb7ab})],
  'Вознесенская улица, 75':[/Филармония/iu,hall('concert',26.78,19.5,9.21,0x993523,0xe5ca9f,0xeddabd,{seat:0x392525})],
  'Царьградский проспект, 35':[/кукол/iu,hall('marionette',21.82,17.32,7.62,0x995130,0xf5dfb9,cream,{evidence:'exterior',seat:0x7d3036})],
  'улица Машиностроителей, 22А':[/Ленина/u,hall('lenin',46.024,23.72,8.42,0x812132,0xe5ccab,0xe0be8d,
    {seat:0xc0182d,stageDepth:8.5,stageHeight:6.4})],
  'улица Героев Сталинградской Битвы, 35':[/Армии/u,hall('rusarmy',20.27,16.13,7.7,0x912538,0xcebb9d,cream,{evidence:'part'})],
  'Первомайская улица, 109':[/Победы/u,hall('jubileeDK',22.61,18.6,7.87,0x1f447c,cream,oldStyle,{seat:0x293f65,evidence:'part'})],
  'Ленинский проспект, 26Б':[/дружбы/iu,hall('friendship',19.12,15.26,6.663,claret,0xe4cfaf,cream,{evidence:'part',tiles:0xd9c7a6,wood:false})],
  'улица Кирова, 6':[/Super\s*8/iu,hall('super8',21.5,17.21,6.41,0x443d89,0x413b39,ink,
    {mode:'film',seat:0xd6ac91,tiles:0x292739,wood:false})],
  'Кремлёвская улица, 21':[/Октябрь/u,hall('october',23.58,16.47,6.4,claret,0x432d3a,ink,
    {mode:'film',seat:0xa53436,tiles:0x322433,wood:false,evidence:'equipment'})],
  'улица Йывана Кырли, 25':[/Синема/u,hall('cinemaEL',20.39,24.63,6.48,0x6e3ba4,0x2d292e,ink,
    {mode:'film',tiles:0x212332,seat:0xc92135,wood:false,evidence:'part'})]
}
export function stagePlan(door,t){
  if(!['theatre','community_centre','cinema'].includes(t?.type)||door.b?.drama)return
  const exact=rooms[t.addr||door.b?.addr]
  if(exact&&exact[0].test(t.name))return exact[1]
  if(t.type==='cinema')return
  const small=/Ровесник|клуб|Полион|Лидер/iu.test(t.name)
  const tint=[0x903231,0x2a5e67,0x28417e,0x764455][(t.name||'').length%4]
  return hall(small?'smallclub':'club',small?13.16:17.25,small?11.9:14.81,small?5.352:6.62,
    tint,small?0xefe1ce:0xdebf99,0xe2dcd4,{seat:tint,evidence:'analogue'})
}
