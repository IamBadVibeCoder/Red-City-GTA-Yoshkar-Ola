// Brand-level references describe the public counter or merchandise.
// No branch inherits an address-specific observation from another city.
const cream=0xf5ebdf,white=0xe7e6e1,iron=0x343546
// Type of display, wall, accent, shelf, trim, tile, ceiling and light.
const themes={
  ples:['home',0xe8ecf1,0x18458b,white,0x2559ad,0xd4d3ce,0xf1f0eb,0xe5f6ff],
  econom:['home',0xf3ebd7,0xb42726,0xdbdfdb,0xf7c829,0xcec4b8,0xf0f0ec,0xfffcfb],
  local:['home',0xecf1e7,0x268078,white,0x8dbb75,0xd3cfc5,0xe9ebe5,0xebffe7],
  beauty:['makeup',0xe8c4ac,0xb51266,0xe9dcce,0xe44c98,0xe6d6c6,0xb4846e,0xfff0df],
  violet:['makeup',0xa07eae,0x753f97,0x282731,0x9b7ac4,0xd2c6bd,0x333139,0xe1e6ff],
  amber:['makeup',0xf4eadc,0x944253,0xe1c7ac,0x2d3e4c,0xdfcbbb,cream,0xffefda],
  mint:['makeup',0xe3ebe5,0x294345,white,0x234d4b,0xe0d5c9,0xedeee9,0xe7fff7],
  plants:['botanical',0xe1dbbc,0x75852c,0xb89668,0x475332,0xcfb992,0xf3ecdc,0xfff1cb],
  blue:['perfume',0xece6dc,0x153db1,white,0xe0b14a,0xe0dcd8,0xebe4da,0xfffaf2],
  baltic:['perfume',0xf4e8d9,0x653541,0xdedacc,0xa37243,0xc0ad9a,0xeddfcf,0xffefd7],
  perfume:['island',0xeee9e1,0x242735,0xeaeae6,0xc5995a,0xdfded6,0xe4e4e6,0xf3ffff],
  milk:['island',white,iron,white,0xe2b29e,0xd3c6b8,0xf1ebdf,0xfffdf3]
}
const catalog={
  'Плёс':['ples','goods'],'Плес':['ples','goods'],'Рубль Бум':['econom','analogue'],
  'Магнит Косметик':['beauty','chain'],'М.Косметик':['beauty','chain'],'Улыбка Радуги':['violet','chain'],
  'Лэтуаль':['blue','chain'],'Yves Rocher':['plants','chain'],
  'S Parfum&Cosmetics':['perfume','chain'],'Mixit':['milk','analogue'],
  'Dzintars':['baltic','analogue'],'Белита-Витэкс':['mint','analogue'],
}
const known=new Set(['cosmetics','chemist','perfumery'])
// Estimated widths and depths of the trade floors, excluding stockrooms.
// The long narrow wings on Uraeva and Eshkinina run parallel to the street.
const cosmetics=[
  null,
  [10.26,14.2,3.22,0xe3e1dc],[12.35,14.65,3.26,0xd4d8d8],
  [10.11,12.76,3.23,0xcdcfce],[11.3,15.2,3.24,0xe4e1d8],
  [11.77,12.09,3.21,0xddd8cd],[10.61,14.8,3.23,0xd5d4ce],
  [11.4,14.41,3.22,0xd4d4d0],[10.16,16.3,3.21,0xe3dcd4],
  [9.97,11.67,3.2,0xe1e1dc],[12.6,15.9,3.22,0xd2c5b3],
  [12.5,16.05,3.72,0xd4d2cc],[11.4,12.76,3.26,0xdbd9d3]
]
export function beautyPlan(door,t){
  if(!known.has(t?.type))return
  if(t.festival69==='raduga')return {
    family:'beauty',mode:'makeup',code:'raduga',evidence:'hall',
    w:11.327,d:12.163,h:3.294,color:0xe9b697,accent:0x272429,shelf:0x28252c,trim:0x252229,
    tiles:0xd9cbb6,ceiling:0xedece8,glow:0xfff8ef,side:1,variation:2,
    wood:false,grid:.605,rib:0xada59b,linear:true
  }
  if(t.trade48==='rainbow')return {
    family:'beauty',mode:'makeup',code:'violet',evidence:'hall',
    w:8.56,d:12.181,h:3.257,color:0xf0f0ec,accent:0x833966,shelf:0x2d292a,trim:0x171719,
    tiles:0xddd8d0,ceiling:0xf1f1ef,glow:0xfafaff,side:-1,variation:1,
    wood:false,grid:.614,rib:0xc2b7aa,linear:true
  }
  if(t.petrovaUnit==='ples26')return {
    family:'beauty',mode:'home',code:'ples',evidence:'hall',
    w:8.83,d:12.467,h:3.298,color:0xe9e5e0,accent:0xb8a285,shelf:0xeeeae4,trim:0x292929,
    tiles:0xd3cfc5,ceiling:0xf2f2ef,glow:0xeff5ff,side:-1,variation:1,
    wood:false,grid:.584,rib:0xc2b7aa,linear:true
  }
  if(t.villageUnit==='ples')return {
    family:'beauty',mode:'home',code:'ples',evidence:'goods',semyonovka:true,
    w:9.89,d:13.21,h:3.227,color:0xe6e5e2,accent:0xbba58c,shelf:0xeeeae4,trim:0x292929,
    tiles:0xd9d3c8,ceiling:0xf2f2ef,glow:0xeff5ff,side:-1,variation:1,
    wood:false,grid:.584,rib:0xc2b7aa,linear:true
  }
  const branch=t.poleUnit==='cos'&&t.addr==='Полевая улица, 19А'?12:t.beautyBranch
  if(cosmetics[branch]&&t.name==='М.Косметик'&&t.addr===(door.b?.addr||door.b?.otherAddress)){
    const [w,d,h,tiles]=cosmetics[branch]
    return {family:'beauty',mode:'makeup',code:'beauty',evidence:'chain',w,d,h,tiles,branch,
      color:0xf1efea,accent:0xb71a67,shelf:0xeeeef1,trim:0xd43a81,
      side:branch%2?1:-1,variation:branch%8,wood:false,grid:.605,linear:true,blind:branch===11,
      ceiling:branch===11?0x383939:0xe9e9e9,glow:0xf0faff,rib:0xbebebb,windowRise:t.level===2?3.55:0}
  }
  if(t.kyrli72==='ples'&&t.type==='chemist')return {
    family:'beauty',mode:'home',code:'ples',evidence:'hall',w:9.236,d:10.624,h:3.244,
    color:0xf4f3e9,accent:0x17467a,shelf:0xebece6,trim:0xb89c6d,tiles:0xd6d2c7,checker:'chevron',
    side:1,variation:3,wood:false,grid:.583,linear:true,ceiling:0xf5f5ef,glow:0xfff9e4,rib:0xcbc8c1
  }
  const name=t.name?.trim().replace(/['’;]/g,'')||''
  const row=catalog[name.replace(/^ЛЭ/,'Лэ')]
  const [code,evidence]=row??[t.type==='chemist'?'local':'amber','analogue']
  const [mode,color,accent,shelf,trim,tiles,ceiling,glow]=themes[code]
  const key=name+(t.addr||door.b?.addr||'')
  const seed=[...key].reduce((a,c)=>(a*113+c.codePointAt(0))>>>0,73)
  const big=code==='blue'||code==='violet'||code==='beauty'
  const home=mode==='home'
  const booth=mode==='island'
  const w=(booth?6.614:big?10.047:home?8.673:7.158)+.31*(seed%7)
  const d=(booth?7.613:big?12.109:home?9.477:8.629)+.51*((seed>>>4)%7)
  const h=big?3.805:booth?3.624:3.379
  return {family:'beauty',mode,code,evidence,w,d,h,color,accent,shelf,trim,tiles,ceiling,glow,
    side:seed%2?-1:1,variation:(seed>>8&7),wood:mode==='botanical',grid:big?.731:.61,
    rib:code==='violet'?0x575360:code==='beauty'?0xbc9178:0xc9c7bc,linear:true}
}
