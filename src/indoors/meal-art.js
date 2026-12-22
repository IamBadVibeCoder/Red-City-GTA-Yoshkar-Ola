// Original small menu illustrations. Shared shapes cost no textures, imports
// or network requests. They are built on demand for the current counter.
const shape=(d,c)=>'<path fill="#'+c+'" d="'+d+'"/>'
const oval=(x,y,r,s,c)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+r+'" ry="'+s+'" fill="#'+c+'"/>'
const box=(x,y,w,h,r,c)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="#'+c+'"/>'
const cream='fff1ca',tan='e7ab53',ochre='ba5828',gold='ffcd55',brown='80381c',ink='323035',red='d53e32',green='8faa42'
const leaf=shape('M25 14Q23 3 35 5Q34 13 25 14','589735')+shape('M24 13Q23 5 15 7Q15 14 24 13',green)
const cross=shape('M23 18h6v5h5v6h-5v5h-6v-5h-5v-6h5z','fffbf6')
const berries=oval(20,14,4,4,red)+oval(25,11,4,4,'a62337')+oval(30,14,4,4,red)+leaf
const piece=box(9,24,34,11,5,ochre)+box(9,19,34,10,5,cream)+box(9,14,34,9,5,tan)
const cup=c=>shape('M10 15h31l-4 17q-1 5-11 5q-11 0-12-5z','ffdbaa')+oval(26,15,16,5,cream)+oval(26,16,14,3,c)+shape('M39 17Q50 15 47 24Q46 29 36 29L37 26Q49 22 39 20',cream)
const teal='559aac',mint='7fb2a3',blue='4485ca',paper='ebf3ee'
const packColor=id=>id.startsWith('ch-')?'a6bd35':id.startsWith('ln')?'fbad29':id.startsWith('py-')?red:
  id.startsWith('mg-')?'af2f23':id.startsWith('pc-')?'578445':id.startsWith('ak-')?'83a733':
  id.startsWith('z-')?'8a3228':id.startsWith('y-')?'cb263c':id.includes('juice')?ochre:teal
function draw(key,id){
  const stripe=packColor(id)
  switch(key){
  case 'draught':return box(30,14,15,17,5,cream)+box(32,18,9,9,3,brown)+box(9,11,26,26,4,paper)+
    box(11,14,22,20,3,/dark|velvet/.test(id)?brown:ochre)+box(23,16,6,16,2,tan)+box(14,16,4,16,2,gold)+
    [15,22,30].map((x,i)=>oval(x,i===1?10:12,7,6,cream)).join('')+box(11,12,5,11,3,cream)
  case 'bottle':case 'stem':case 'spirits':{
    const tall=key==='stem',strong=key==='spirits'
    const glass=strong?(id==='spirit-clear'||id==='spirit-gin'?paper:ochre):tall?'433737':brown
    const band=id.includes('zero')?blue:id.includes('wheat')?gold:strong?ink:tall?cream:id.includes('cider')?green:red
    return box(22,4,8,14,2,glass)+box(21,3,10,4,1,band)+shape('M22 10L30 10L36 18L16 18Z',glass)+
      box(strong?13:16,16,strong?26:20,22,3,glass)+box(16,21,20,11,1,band)+box(19,23,14,2,1,tall?red:cream)+
      box(22,27,8,2,1,tall?red:cream)+box(18,16,2,4,1,tan)
  }
  case 'dried':return shape('M8 11L16 17Q35 8 45 21Q37 34 16 26L7 32L9 22Z',ochre)+
    shape('M17 18Q38 14 44 21Q33 28 17 24Z',tan)+oval(39,20,2,2,ink)+shape('M27 21L18 17V24Z',cream)
  case 'carton':return shape('M13 13L20 6H37L42 15V37H12Z',paper)+
    shape('M12 14H33L40 9L42 15V37H12Z',stripe)+shape('M34 14L39 8L42 15V37H34Z','d2dccb')+
    box(18,4,19,4,1,stripe)+shape('M23 16Q12 30 23 32Q35 30 23 16Z',cream)
  case 'tub':return shape('M9 13H43L38 35Q25 39 14 35Z',paper)+box(12,21,28,8,2,blue)+
    oval(26,13,18,6,stripe)+oval(26,12,14,4,paper)+oval(26,13,6,2,gold)
  case 'chocolate':return box(9,8,34,27,3,brown)+[0,1,2,3,4,5].map(i=>box(10+(i%3)*11,9+13*(i>>1),9,10,1,'b4754d')).join('')+
    shape('M8 16L26 27H43V37H8Z',red)+box(12,29,17,3,1,gold)
  case 'sliced':return box(6,5,40,34,5,paper)+box(9,8,34,28,4,ink)+
    [0,1,2,3].map(i=>oval(16+6*i,17+3*i,8,8,'e79b85')+oval(16+6*i,17+3*i,6,6,'c7645c')).join('')+
    box(8,26,17,8,1,stripe)+box(11,28,11,2,1,cream)
  case 'sausage':return shape('M4 23L13 28L7 36L2 33Z M38 12L47 4L51 11L43 17Z',ochre)+
    shape('M14 37Q0 28 16 19L32 10Q44 6 46 20Q46 25 40 27L23 36Z',brown)+
    shape('M16 19L30 11L40 27L26 35Z',stripe)+oval(27,22,6,6,cream)+
    oval(16,30,9,8,'e7c4a0')+oval(16,30,7,6,'d47767')
  case 'poultry':return shape('M14 28Q0 8 24 6Q43 4 41 25Q27 40 14 28',tan)+
    [13,37].map(x=>box(x-2,26,4,11,1,paper)+box(x-5,33,10,5,2,paper)+oval(x,23,8,9,ochre)).join('')
  case 'meat':return shape('M7 26Q3 13 18 7Q29 4 41 19Q51 33 31 37H16Q6 35 7 26',cream)+
    shape('M10 26Q7 14 19 10Q29 6 39 21Q46 32 30 34H17Q9 32 10 26','ba4542')+oval(32,25,5,5,tan)+oval(32,25,3,3,cream)
  case 'fish':return shape('M4 11Q12 17 17 17Q35 2 49 23Q34 43 17 27Q11 27 4 33L7 22Z',teal)+
    shape('M18 27Q33 40 45 25Q33 30 18 27',paper)+shape('M20 20L30 17L30 25Z',blue)+oval(39,20,3,3,paper)+oval(39,20,1.5,1.5,ink)
  case 'tin':return box(8,10,36,26,3,'b7c8ca')+box(8,15,36,17,1,red)+oval(26,10,18,6,paper)+
    oval(26,10,14,4,'98a6a7')+oval(21,10,6,3,paper)+oval(21,10,3,2,'a4b7c7')+box(13,20,26,5,2,gold)
  case 'banana':return shape('M8 9Q20 38 43 14Q46 35 25 37Q5 35 5 10Z',gold)+
    shape('M7 8Q28 24 42 5Q43 22 22 24Q7 24 5 9Z','ffe981')+box(4,5,6,5,1,brown)
  case 'grape':return [0,1,2,3,4,5,6].map((x,i)=>oval(14+12*(i%3)+(i>=6?12:0),13+10*(i/3|0),6,6,i%2?'774789':'ac6995')).join('')+leaf
  case 'orange':case 'tomato':return oval(16,23,13,13,key==='tomato'?red:'fc9a2c')+
    oval(34,24,13,13,key==='tomato'?'f16849':gold)+leaf+oval(10,18,3,2,'fed7b2')
  case 'cuke':return shape('M7 23L32 6Q46 2 41 15L15 34Q4 38 7 23','699549')+
    [0,1,2].map(i=>oval(27+7*i,31-i*3,7,6,'416b35')+oval(27+7*i,30-i*3,6,5,'bcd36c')).join('')
  case 'carrot':return shape('M34 10Q44 8 42 20L8 38Q3 35 34 10','ed792b')+
    shape('M36 8L36 1L41 6L46 2L45 8L51 11L44 16Z',green)+shape('M21 21L26 24L19 24L14 29L17 30L12 31Z',gold)
  case 'tater':return [[16,21],[29,14],[34,27],[19,31]].map(([x,y])=>oval(x,y,10,8,tan)+oval(x-3,y-2,2,1,ochre)).join('')
  case 'bag':return shape('M10 5H42L40 12L43 33L40 38H12L9 32L12 10Z',gold)+
    box(10,5,32,4,1,red)+box(11,14,30,9,1,cream)+[0,1,2,3,4].map(i=>oval(15+i*5,29+i%2,3,4,ochre)).join('')
  case 'cookie':return [[14,22],[26,15],[36,25]].map(([x,y])=>oval(x,y,11,10,tan)+
    [[-4,-2],[3,4],[5,-3],[-3,5]].map(([u,v])=>oval(x+u,y+v,1.7,1.6,brown)).join('')).join('')
  case 'water':case 'cola':case 'soda':return shape('M21 8H31Q31 12 38 17V34Q38 39 33 39H19Q14 39 14 34V17Q21 12 21 8',key==='water'?'9bdafc':key==='soda'?gold:brown)+
    box(20,4,12,6,1,key==='water'?blue:red)+box(13,20,26,11,1,key==='soda'?green:key==='water'?blue:red)+box(18,23,16,4,1,paper)
  case 'roll':return box(8,20,36,15,3,paper)+box(8,29,36,4,0,mint)+oval(26,19,18,11,cream)+oval(26,19,8,6,tan)+oval(26,19,6,4,brown)
  case 'napkin':return box(4,13,44,21,4,mint)+box(10,17,32,12,3,teal)+shape('M17 23L12 7L24 10L32 4L37 22Z',paper)
  case 'cotton':return box(12,6,28,31,5,paper)+box(11,11,30,17,2,teal)+cross+oval(35,32,12,7,'bfcfda')+oval(35,30,12,7,paper)
  case 'mask':return oval(10,22,9,9,paper)+oval(10,22,7,7,ink)+oval(42,22,9,9,paper)+oval(42,22,7,7,ink)+
    box(9,10,34,24,4,'91cada')+[15,21,27].map(y=>box(11,y,30,3,1,teal)).join('')
  case 'earplugs':return [12,30].map(x=>box(x,6,12,26,6,gold)+box(x-1,24,14,8,3,ochre)).join('')
  case 'egg':return oval(25,27,21,9,'b7a89d')+oval(17,21,10,14,cream)+oval(32,20,10,15,'e5b985')+oval(29,15,3,4,cream)
  case 'yuzu':case 'mocktail':return shape('M9 10H43L30 27H22Z M24 26H28V35H33V37H18V35H24Z',cream)+
    shape('M12 12H40L29 24H23Z',key==='yuzu'?'f8cd7b':'fd7e2a')+oval(16,12,6,6,gold)+oval(16,12,4,4,cream)+
    shape('M30 18L38 4L40 6L32 18Z',green)+oval(36,12,4,3,key==='yuzu'?'eb8c74':red)
  case 'mochi':case 'olives':return oval(25,27,22,10,cream)+
    [[17,15],[29,14],[39,24],[20,27]].map(([x,y],i)=>oval(x,y,7,6,key==='olives'?(i%2?'628339':green):(i%2?'fdc7c7':'ffc068'))+oval(x-2,y-2,2,1,cream)).join('')
  case 'chips':return [5,17,29].map((x,i)=>shape('M'+x+' '+(24-5*(i%2))+'l9-20 10 20Z',i===1?ochre:gold)).join('')+
    [6,21,36].map((x,i)=>box(x,25,11,11,3,cream)+oval(x+5.5,26,6,3,[red,tan,green][i])).join('')
  case 'dog':return box(5,9,42,19,10,tan)+box(1,14,50,12,6,red)+
    shape('M6 17L11 21L17 16L23 21L29 16L35 21L41 16L46 19V23L41 20L35 25L29 20L23 25L17 20L11 25L6 21Z',gold)+
    box(5,24,42,12,6,tan)+[14,21,30,38].map(x=>oval(x,28,2,1,cream)).join('')
  case 'shell':return shape('M5 18H47Q47 39 26 39T5 18','aa2f21')+oval(26,18,21,9,cream)+
    [0,1,2,3,4,5,6].map(i=>{const x=26+Math.sin(i*2.85)*(20-i*2),y=18+Math.cos(i*2.85)*5
      return oval(x,y,7,9,'243e55')+oval(x,y+3,5,4,'ef9026')}).join('')+leaf
  case 'pho':case 'pilaf':return shape('M5 19H47Q42 39 26 39T5 19','b1dcdf')+
    oval(26,19,21,9,cream)+oval(26,18,19,7,key==='pho'?'c88d48':gold)+
    Array.from({length:14},(_,i)=>oval(25+14*Math.sin(i*3.47),19+4*Math.cos(i*2),3.7,1.67,[brown,cream,ochre,green][i%4])).join('')+leaf
  case 'knots':return [[14,20],[35,19],[26,33]].map(([x,y])=>oval(x,y,10,7,tan)+
    shape('M'+(x-10)+' '+y+'q2-6 7-8v-6h6v6q5 1 7 8q-8 9-20 0',cream)+oval(x,y-5,1.25,4,tan)).join('')
  case 'boat':return shape('M2 32Q8 10 50 7Q41 38 2 32',ochre)+shape('M3 29Q9 9 49 6Q40 33 3 29',tan)+
    oval(26,19,14,8,cream)+oval(27,18,6,6,'ec8f10')
  case 'strips':return [8,18,28].map(x=>box(x,8+x%7,15,22,6,ochre)+box(x,5+x%7,15,21,6,tan)+
    oval(x+5,16+x%7,2,3,gold)).join('')
  case 'baguette':return box(4,23,44,12,6,tan)+box(5,20,42,9,5,red)+box(3,14,46,9,5,green)+
    box(4,8,44,13,9,tan)+[16,24,32].map(x=>oval(x,12,2,4,cream)).join('')
  case 'donut':return [15,34].map(x=>oval(x,25,12,9,ochre)+oval(x,22,12,9,tan)+oval(x,20,11,7,'fff5e0')+oval(x,21,6,4,brown)).join('')
  case 'cake':return shape('M5 15L46 21V31L5 35Z',tan)+shape('M5 11L46 18V29L5 32Z',cream)+shape('M5 12Q12 2 22 6L46 19L5 21Z',gold)+leaf
  case 'crescent':return shape('M6 17Q21 3 46 20Q42 37 22 36Q5 35 6 17',ochre)+
    shape('M6 17Q22 1 46 19Q43 34 24 33Q8 32 6 17',gold)+
    Array.from({length:8},(_,i)=>oval(25+17*Math.cos(i*.444),19+11*Math.sin(i*.444),2,1.3,tan)).join('')+
    shape('M19 19l7-6 7 6-7-2Z',tan)
  case 'cone':return shape('M14 18H39L27 41Z',tan)+shape('M18 18l14 11-2 3-14-12zm16 2-11 13-2-3 10-12',ochre)+
    oval(26,16,14,12,cream)+shape('M13 14Q26-7 39 15L34 11L29 16L25 12L19 17Z',ochre)
  case 'sundae':return box(23,21,6,20,3,tan)+box(14,4,24,27,9,brown)+
    box(18,9,4,16,2,ochre)+[0,1,2,3,4,5].map(i=>oval(24+8*Math.sin(i),12+i*2,1.7,1,tan)).join('')
  case 'nuts':case 'fruit':return [14,22,32,12,19,29,39,14,26,34].map((x,i)=>oval(x,[30,33,32,21,23,23,25,11,13,16][i],
    i%2?7:5,5,i%2?key==='fruit'?brown:ochre:key==='fruit'?gold:tan)).join('')+leaf
  case 'latte':return cup(ochre)+oval(26,15,12,5,tan)+shape('M19 15Q26 7 33 15Q26 24 19 15',cream)
  case 'bagel':return oval(26,23,21,14,ochre)+oval(26,20,21,14,tan)+oval(26,20,9,6,ochre)+oval(26,22,8,4,ink)+
    Array.from({length:13},(_,i)=>oval(26+15*Math.cos(i*.491),20+10*Math.sin(i*.491),1.6,.9,cream)).join('')
  case 'berry':case 'milk':case 'lemon':return box(19,5,14,17,3,'d9e8dc')+box(13,13,26,25,6,'d9e8dc')+
    box(15,16,22,20,5,key==='berry'?'ac3049':key==='milk'?cream:gold)+box(17,4,18,5,1,red)+box(18,18,3,12,1,cream)+leaf
  case 'coffee':return cup(brown)+oval(26,15,8,2,cream)
  case 'herbs':return cup(ochre)+leaf
  case 'honey':case 'cakes':case 'waffles':return piece+(key==='honey'?box(11,12,30,4,2,cream):berries)+
    (key==='waffles'?shape('M17 17h3v7h-3zm7 0h3v7h-3zm7 0h3v7h-3z',ochre):'')
  case 'loaf':case 'bun':return box(6,14,40,22,10,key==='loaf'?brown:ochre)+box(6,10,40,19,9,key==='loaf'?'a45b33':tan)+
    shape('M16 10h4l-3 10h-4zm10 0h4l-3 10h-4zm10 0h4l-3 10h-4z',cream)
  case 'apple':return oval(20,23,11,14,'da363a')+oval(31,23,11,14,'f45135')+oval(17,18,3,4,'ffba69')+leaf
  case 'sweet':return [17,27,37,21,32,14,25,36].map((x,i)=>oval(x,[27,30,26,19,18,17,11,12][i],7,7,i%2?tan:'f87a2e')).join('')
  case 'pie':case 'sandwich':case 'cheese':case 'pizza':return shape('M6 17L45 22V31L6 36Z',brown)+shape('M6 14L45 20V28L6 32Z',key==='sandwich'?green:tan)+shape('M6 14Q14 5 21 7L45 20L6 26Z',key==='sandwich'?cream:gold)+
    [15,22,30].map((x,i)=>oval(x,[19,13,19][i],3,2,key==='pizza'?red:ochre)).join('')
  case 'wrap':return box(14,12,24,25,5,cream)+oval(26,14,12,6,green)+oval(21,10,6,4,red)+oval(32,12,5,5,ochre)+shape('M14 18L38 30V35Q13 42 14 31Z',tan)
  case 'dumplings':return [[14,30],[25,16],[31,31]].map(([x,y])=>oval(x+3,y-2,10,7,tan)+shape('M'+(x-10)+' '+(y+1)+'q11-26 21-4q-12 8-21 4',cream)).join('')+leaf
  case 'salad':case 'soup':case 'beet':case 'mash':return shape('M6 17h40Q43 38 26 38Q7 36 6 17','e8d1b3')+oval(26,17,21,8,cream)+oval(26,17,18,6,key==='beet'?'b62c3c':key==='salad'?green:tan)+oval(24,16,7,5,key==='mash'?brown:cream)+leaf
  case 'fries':return shape('M10 9h6v14h3V6h6v17h2V8h6v15h3V4h6v25H10Z',gold)+shape('M8 16Q26 26 44 16L39 37H13Z',red)+oval(26,28,5,5,cream)
  case 'burger':return box(8,26,36,10,5,tan)+box(6,20,40,9,4,brown)+shape('M5 19H47L30 28L25 24L5 22Z',gold)+box(6,15,40,6,3,green)+shape('M7 17Q11 4 26 5Q41 4 45 17Z',tan)
  case 'sushi':return [8,20,32].map((x,i)=>box(x,i===1?10:17,14,18,4,ink)+oval(x+7,i===1?10:17,7,4,cream)+oval(x+6,i===1?10:17,4,3,i===1?green:'eb6039')).join('')
  case 'grill':return shape('M5 34L43 8L45 10L7 36Z',cream)+box(9,21,12,12,3,ochre)+box(20,15,12,12,3,brown)+box(31,8,12,12,3,red)+leaf
  case 'cream':return shape('M13 18H39L33 38H19Z',tan)+oval(26,18,13,9,cream)+berries
  case 'kit':return box(18,6,16,15,4,'dfb887')+box(6,12,40,26,5,red)+cross
  case 'pack':return box(11,8,30,30,5,'53b899')+box(13,9,26,4,2,cream)+cross
  case 'patch':return box(6,17,40,17,8,tan)+box(16,16,20,19,4,ochre)+cross
  default:return piece
  }
}
export function illustration(art,id=''){
  return '<svg class="meal-art" viewBox="0 0 52 44" aria-hidden="true">'+oval(26,36,21,4,'141820')+draw(art,id)+'</svg>'
}
