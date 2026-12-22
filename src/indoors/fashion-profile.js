// All dimensions refer to the playable area in metres. See docs/fashion.md
// for address-specific images, network samples and model limitations.
const outfits=new Set(['clothes','shoes','bag','tailor','second_hand','fashion_accessories',
  'dry_cleaning','shoemaker','shoe_repair'])
const slide=0xf2eee6,iron=0x323234,black=0x24252a,cream=0xe6ded1
const essen='улица Кирова, 6',forum='улица Карла Маркса, 99'
const pewter={rack:0x55595b,ceiling:0xdddcd7,rib:0x9a9c98}
const dark={ceiling:0x2a2a2d,rib:0x454246,grid:.235}
const chainSlavia={rack:0x454246,ceiling:0xaaa79f,grid:.19,rib:0xf5f2e7}

export function fashionProfile(door,tenant){
  if(!outfits.has(tenant?.type)&&!(tenant?.type==='sports'&&tenant.name==='Спортмастер'))return
  const {name='',type}=tenant
  // Bridal salons have a separate layout, including the fallback where
  // no address is known. Keep their footprint-based sizing intact.
  if(name==='Мир свадьбы')return
  const address=tenant.addr||door.b?.addr
  const salt=[name,address??''].join(' ').split('').reduce((v,c)=>(Math.imul(v,33)^c.charCodeAt(0))>>>0,15)
  const shop=(code,kind,evidence,w,d,accent,extra)=>({
    family:'fashion',code,kind,evidence,salt,w,d,h:3.47,accent,color:slide,
    rack:iron,ceiling:0xefeae5,rib:0xbdb7af,...extra,
  })
  if(tenant.begemot77&&type==='shoes')return shop('top77','shoes','part',6.9,9.12,0x197e7e,
    {...pewter,shelf:0xe9e9dd,tiles:0xdaccbc,ceiling:0xf3f1e8})
  if(tenant.begemot77&&type==='clothes')return shop('children77','casual','part',7.243+(salt%5)*.352,
    8.527+(salt%4)*.585,name.startsWith('Виталий')?0x58457e:0x277776,
    {rack:0xaaaaa4,shelf:0xe4ddca,tiles:0xd4c4b8,ceiling:0xe9e9e9})
  if(tenant.service55==='dom'&&type==='tailor'&&address==='Красноармейская улица, 43'){
    if(name==='Стиль')return shop('stil55','tailor','typical',6.43,7.23,0x865067,{color:0xefe9e2,tiles:0xd9d3cf})
    if(name==='Меховое ателье')return shop('fur55','tailor','typical',7.03,7.86,0x5c3325,{wood:true})
  }
  if(tenant.sverdlova51==='passage'&&type==='tailor')
    return shop('atelier','tailor','hall',6.316,7.208,0x247573,{color:0xe9dbbc,tiles:0xd9cdb9,ceiling:0xf0efea,h:3.227})
  if(type==='bag'){
    if(name==='Slavia'){
      if(address===essen)return shop('bags6','bags','hall',6.82,7.89,0x423e3e,{...chainSlavia,balloons:true})
      if(address==='Красноармейская улица, 43')
        return shop('bags43','bags','hall',7.72,8.52,0x643675,{...pewter,suitcase:0x7d6593})
      if(address==='улица Баумана, 16')
        return shop('bags16','bags','hall',8.12,10.65,0x372129,{...chainSlavia,screen:true})
      return shop('slavia','bags','chain',7.24,8.86,0x47383d,chainSlavia)
    }
    return shop('bags','bags','typical',7.34,8.73,0x713745,{wood:true})
  }
  if(type==='fashion_accessories')return shop('accessories','accessories','typical',7.02,8.44,0x6a415c,{rack:0xd9bf82})
  if(type==='dry_cleaning'){
    if(name==='SneakNFresh')return shop('sneak','laundry','typical',6.49,7.78,0x282f9d,{spot:0xe6579a})
    return shop('laundry','laundry','typical',7.68,8.32,0x3f5471,pewter)
  }
  if(type==='shoe_repair'&&tenant.eshkinina76==='indigo')
    return shop('cobbler76','mend','part',5.39,6.48,0x806444,{wood:true,color:0xe1daeb,rack:0x493423,ceiling:0xdfdbde})
  if(type==='shoemaker'||type==='shoe_repair')return shop('cobbler','mend','typical',5.51,6.78,0x534135,{wood:true})
  if(type==='tailor')return shop('atelier','tailor','typical',7.21,7.44+salt%4*.557,0x763e44,{wood:true})
  if(type==='shoes'||name==='Вестфалика'){
    if(tenant.arcade71==='arcade')return shop('obuv71','shoes','part',6.932,8.214,0x4d4647,{...pewter,shelf:0xc9c9c8,tiles:0xe3dccd})
    if(name==='Белвест'&&address===essen)
      return shop('belwest6','shoes','part',11.84,12.67,0x282929,{...dark,shelf:0xcca47b,spot:0xd6e8ac})
    if(/belwest|белвест/i.test(name))return shop('belwest','shoes','chain',8.12,10.82,0x313133,{...dark,shelf:0xcca47b})
    if(name==='Kari')return shop('kari','shoes','chain',13.28,14.57,0x8c1f56,
      {...dark,wood:true,shelf:0xe8e3d8,spot:0xce266b})
    const active=/sportplace|арена/i.test(name)
    const felt=/вален/i.test(name)
    return shop(felt?'felt':active?'sneakers':'shoes','shoes','typical',
      7.72+salt%5*.632,8.18+salt%4*.759,active?0x285e86:felt?0x944535:0x544557,
      {...pewter,active,felt,wood:!active,shelf:[0xd8cec3,0xffffff,0x90725e][salt%3]})
  }
  if(name==='Спортмастер')return shop('sportStore','sports','chain',14.57,15.92,0x1b518f,{...pewter,active:true,track:true})
  if(name==='Мегахенд'){
    if(address===forum)return shop('mega99','sale','chain',13.52,17.4,0x134e8a,{...pewter,spot:0xf4ca47})
    if(address==='улица Суворова, 42А')return shop('mega42','sale','part',12.22,15.28,0x114f95,{...pewter,spot:0xf8d443})
  }
  if(name==='Гардероб12'){
    const exact=address==='Советская улица, 105'
    return shop(exact?'garderob105':'garderob','studio',exact?'part':'chain',8.42,8.96,0x81315f,
      {...dark,spot:0xf853ab,color:0xb6b0ad,neon:true})
  }
  if(name==='Gloria Jeans')return shop('gloria','denim','chain',14.28,15.31,0x182338,
    {...dark,rack:0xe2e1de,strips:true,spot:0xb52a32})
  if(/^o['’]stin$/i.test(name))return shop('ostin','studio','chain',12.49,14.32,0x414040,
    {color:0xe8e3db,spot:0x6f83ab,rack:0x51535b,bars:true})
  if(name==='Befree')return shop('befree','studio','chain',12.53,13.43,0x39749c,
    {color:0xebe1da,rack:0xd8d9d3,screen:true,spot:0xb8cede,bars:true})
  if(name==='Zarina')return shop('zarina','studio','chain',11.03,13.18,0x89251f,
    {color:0xe7dacf,rack:0xa5885c,spot:0xa7281d,bars:true})
  if(type==='second_hand'||/ярмарка|смешные|по карману|familia/i.test(name))
    return shop('sale','sale','typical',10.34,11.21+salt%3,0xab343c,pewter)
  if(/спецодежда|формекс/i.test(name))return shop('workwear','work','typical',9.73,10.42,0x273c51,{...pewter,spot:0xed9b31})
  if(/спор|21shop|colin/i.test(name))return shop('activeWear','sports','typical',9.83,10.52,0x2c4655,{...dark,active:true})
  if(/incanto|milavitsa|calzedonia|palmetta|noskoff/i.test(name))
    return shop('lingerie','soft','typical',7.12,8.58,0x74435b,{rack:0xb69877,color:0xf4e4dc,wood:true})
  if(name==='Твое')return shop('tvoe','casual','typical',10.17,11.85,0xad2924,pewter)
  if(name==='FunDay')return shop('funday','casual','typical',11.64,12.75,0x1f5982,{...pewter,spot:0xc8492e})
  const dress=/стиля|nin[eе]l|elis|boho|флоренция|снежная|love republic/i.test(name)
  return shop(dress?'boutique':'wear',dress?'studio':'casual','typical',8.49+salt%5*.621,
    8.67+salt%4*.548,[0x2c4c56,0x633947,0x492c30,0x2c313d][salt%4],
    {wood:dress,color:dress?cream:slide,rack:dress?0x8b6a45:black,bars:dress})
}
