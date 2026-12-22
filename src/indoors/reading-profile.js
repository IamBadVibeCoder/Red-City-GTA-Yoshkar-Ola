const cream=0xf5ebd6,white=0xe6e1d3,pine=0xd6ac78,walnut=0x613f29,blue=0x28578a,
  brick=0xab392b,green=0x45833d,orange=0xe27921,brown=0x995831,coal=0x24232a

// Desk colour, shelf type, curtains and wall detail are independent. Sources
// for each reading room and which parts of it have been seen are in docs/reading.md.
const halls={
  'улица Эшкинина, 10':['columba',17.6,18.3,0xf2dabf,white,blue,0xeea568,
    {title:'Библиотека В. Х. Колумба',counter:orange,trim:walnut,accent:0xb04e12,desk:pine,
      h:3.72,tiles:0xe9d2b1,wing:'castle',computers:true}],
  'улица Пушкина, 28':['art28',15.84,16.26,0xe6ded0,pine,coal,0x762532,
    {h:4.28,sparse:true,art:true,wing:'easel',wood:true,title:'Искусство',accent:0x735238}],
  'Красноармейская улица, 71':['marsu',18.4,17.1,cream,walnut,brick,0x912239,
    {h:4.85,student:true,arched:true,computers:true,title:'Научная библиотека МарГУ',accent:0x6d1621,desk:0x88442a}],
  'улица Волкова, 64':['braille',11.1,12.12,0xc0daca,pine,blue,white,
    {braille:true,title:'Специальная библиотека',desk:pine,accent:0x235b70}],
  'улица Прохорова, 30':['wings',13.5,15.2,0xf4f2e7,pine,blue,white,
    {wing:'wings',title:'Центральная библиотека',accent:0x155f83,desk:white,tiles:0xebb977}],
  'бульвар Чавайна, 11':['fil3',11.58,12.14,cream,walnut,coal,white,{wing:'cloth'}],
  'улица Зарубина, 1А':['fil8',10.94,12.33,cream,walnut,coal,white,
    {wing:'tree',sparse:true,case:green,desk:pine}],
  'Молодёжная улица, 9':['fil12',12.46,12.88,cream,pine,orange,white,
    {wing:'screen',color2:0xb2d041,desk:white}],
  'Пролетарская улица, 30':['fil29',11.23,11.86,0xb6dacb,walnut,blue,cream,
    {wing:'craft',desk:white,color2:0xb0cddd}],
  'улица Якова Эшпая, 166А':['fil25',13.13,13.47,cream,pine,orange,white,
    {wing:'round',desk:white,color2:0xa7c850,tiles:0xb9b7b2}],
  'улица Воинов-Интернационалистов, 22/2':['children',11.28,12.97,0xe0e0df,white,blue,white,
    {wing:'craft',title:'Детская библиотека',desk:white}],
  'улица Анциферова, 2А':['fil1',11.91,12.83,0xebeade,white,coal,orange,
    {wing:'craft',counter:0xf2c52a,trim:0xf6d053,desk:white,tiles:0xa9a6a2}],
  'улица Клары Цеткин, 32':['fil7',9.81,10.96,white,walnut,coal,0xd39844,
    {wing:'craft',desk:pine}],
  'улица Якова Эшпая, 84':['fil27',10.47,11.65,cream,brown,coal,white,
    {wing:'craft',desk:brown}],
  'улица Йывана Кырли, 17Б':['fil28',10.94,11.46,cream,pine,coal,white,
    {wing:'yarn',desk:walnut,evidence:'analogue'}],
  'улица Победы, 10':['ruem',9.97,10.94,0xeee7b5,brown,coal,white,
    {wing:'screen',desk:pine}],
  'улица Павленко, 58':['fil19',14.1,13.98,cream,white,orange,0xc0d035,
    {wing:'round',counter:orange,desk:white,color2:0xf57822,tiles:0xd9d3c3}],
  'площадь Ленина, 3':['polytech',14.3,13.92,cream,pine,blue,white,
    {student:true,computers:true,title:'Научно-техническая библиотека',evidence:'analogue'}],
}
export function readingPlan(d,t){
  const addr=t.addr||d.b?.addr
  const [code,w,depth,color,frame,chair,blinds,features]=halls[addr]||
    ['local',10.6,11.35,cream,walnut,blue,white,{wing:'craft',evidence:'analogue'}]
  return {family:'library',mode:'library',evidence:'part',code,w,d:depth,h:3.39,accent:0x325653,color,
    tiles:0xd0bea2,frame,case:frame,counter:brown,trim:pine,chair,blinds,desk:frame,
    title:(t.name||'Читальный зал').replace('Библиотека-филиал','Библиотека'),...features}
}
