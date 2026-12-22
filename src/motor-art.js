// Small, self-contained illustrations for the parts counter. One SVG is
// mounted at a time; it does not allocate textures in the street renderer.
const ink='#152334',dark='#293849',steel='#9caebd',white='#eaf4f5',amber='#ffb337',blue='#4da2ce'
const path=(d,c='none',s=ink,w=1.6)=>'<path d="'+d+'" fill="'+c+'" stroke="'+s+'" stroke-width="'+w+'"/>'
const line=(d,s=steel,w=2)=>path(d,'none',s,w)
const rect=(x,y,w,h,c,r=3)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'"/>'
const circle=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>'
const caption=(x,y,c,size,s)=>'<text x="'+x+'" y="'+y+'" fill="'+c+'" font-size="'+size+'" text-anchor="middle" font-weight="900">'+s+'</text>'
const spin=(x,y,n,piece)=>Array.from({length:n},(_,i)=>'<g transform="rotate('+i*360/n+' '+x+' '+y+')">'+piece+'</g>').join('')
function wheel(k){
  const tone=k==='rain'?blue:k==='trail'?amber:steel
  const rim=k==='rim'
  return '<g transform="translate(-1 0)">'+(rim?'':circle(87,44,37,ink)+rect(72,7,16,74,ink)+
    spin(87,44,22,path(k==='trail'?'M81 3h7v7h-7z':'M81 6h6l6 3h-5z',dark,dark,.8))+
    circle(74,44,38,'#192736')+circle(74,44,35,dark)+circle(74,44,32,ink)+circle(74,44,30,tone))+
    circle(74,44,28,white)+circle(74,44,26,steel)+circle(74,44,22,dark)+
    spin(74,44,6,path('M73 40l-5 -18h6l3 18z',white,white,.6))+
    circle(74,44,10,steel)+spin(74,44,6,circle(74,36,1.3,ink))+circle(74,44,4,dark)+'</g>'
}
const tags={shampoo:'ШАМПУНЬ',foam:'ПЕНА',oil:'5W-40',atf:'ATF',fluid:'−20°',coolant:'G12',spray:'СТЕКЛО',
  wax:'ВОСК',gas:'АИ-92',premium:'АИ-95',diesel:'ДТ',tractor:'10 Л',seal:'АВТО',tank:'БАК'}
function jug(k){
  const c=['premium','coolant','atf','wax'].includes(k)?'#e85743':['diesel','foam','tractor'].includes(k)?'#64bb96':
    ['spray','shampoo','fluid','tank'].includes(k)?blue:amber
  return path('M45 31L49 16H67L76 23H99L113 36V75L108 80H45Z',dark)+
    path('M40 31L44 16H62L73 23H99L108 35V75L103 80H45L40 74Z',c)+
    rect(44,8,18,9,dark,1)+line('M47 11H60',steel)+path('M75 26H96L102 34H74Z',ink)+
    rect(45,37,58,33,ink,2)+rect(48,40,52,5,c,1)+caption(74,59,white,k.length>5?9:13,tags[k])+
    line('M49 65H91',steel)+line('M46 76H100',ink,1)
}
function light(k){
  const c=k==='tail'?'#f35743':white
  return path('M27 27L113 18L128 32L115 66L62 69L27 50Z',ink)+path('M31 30L113 22L122 32L110 60L62 63L31 48Z',dark)+
    circle(93,41,17,c)+circle(93,41,14,dark)+circle(93,41,12,c)+circle(93,41,8,steel)+circle(90,38,4,white)+
    circle(58,43,11,c)+circle(58,43,7,steel)+path('M34 33L44 32L45 51L34 47Z',amber)+line('M55 56L64 60L107 57L114 49',c)
}
function packageArt(k){
  const c=k==='battery'?blue:k==='case'||k==='plug'?amber:'#eb6941'
  return (k==='battery'?rect(47,15,12,11,steel)+rect(98,15,12,11,steel):line('M62 23V13H90V23',dark,6))+
    path('M29 27L42 21H115L124 28V67L114 74H34Z',ink)+rect(30,26,85,48,dark,5)+
    rect(32,27,82,10,c,3)+rect(37,39,71,26,ink,2)+rect(39,44,6,17,steel,1)+rect(99,44,6,17,steel,1)+
    (k==='battery'?caption(72,55,white,13,'АКБ')+line('M42 32H50M92 32H100M96 29V35',white):
    line('M57 56L68 45L70 48L59 59M80 44V58M86 46V58M92 51V58',steel,3)+circle(58,56,4,c))+
    line('M34 69H110',steel,1)
}
function doors(k){
  if(k==='bumper')return path('M17 25L35 35H113L136 23L131 59L114 69H34L21 60Z',blue)+
    path('M42 60L51 46H101L110 60Z',ink)+line('M24 50H37M116 50H129',white,5)
  if(k==='door'||k==='used')return path('M34 74V38L59 9H108L116 39V74Z',k==='door'?blue:steel)+
    path('M41 37L62 14H104L109 37Z',ink)+line('M36 45H113M38 66H111',white,1.5)+rect(94,49,13,4,ink)
  return path('M17 66L35 17H117L135 66Q85 79 17 66Z',dark)+path('M23 63L39 21H113L129 63Q85 72 23 63Z',blue)+
    path('M45 64L79 22H89L56 64Z',white,white,1)+line('M63 63L95 23',white,3)+
    (k==='rear'?Array.from({length:6},(_,i)=>line('M39 '+(26+i*6)+'h72',ink,.8)).join(''):'')
}
function electronics(k){
  if(k==='remote'||k==='tag')return '<g transform="rotate(18 76 41)">'+circle(75,73,11,steel)+circle(75,73,8,ink)+
    rect(52,5,47,63,steel,10)+rect(54,7,43,59,dark,9)+rect(58,11,35,27,blue,4)+
    path('M63 27L69 19H80L87 27V30H63Z',white)+circle(68,30,3,ink)+circle(82,30,3,ink)+
    rect(59,42,15,10,amber)+rect(77,42,15,10,steel)+line('M62 58H88',steel)+'</g>'
  if(k==='bass')return [49,102].map(x=>circle(x,47,28,ink)+circle(x,47,24,steel)+circle(x,47,22,dark)+
    spin(x,47,6,circle(x,28,1.5,ink))+circle(x,47,16,ink)+circle(x,47,12,dark)+circle(x,47,8,amber)).join('')
  return rect(18,19,116,52,steel,5)+rect(20,21,112,48,ink,4)+circle(37,44,11,steel)+circle(37,44,9,dark)+
    line('M35 37L36 42',amber,2)+rect(53,26,72,29,dark)+caption(88,46,amber,13,'FM   101.2')+
    Array.from({length:6},(_,i)=>rect(53+12*i,59,11,5,steel,1)).join('')
}
function special(k){
  if(k.startsWith('helmet')){
    const c=['#be3725','#d7c6a9','#334a71'][Number(k.at(-1))-1]
    return path('M33 59C18 8 81 -6 109 26L114 42L127 66L94 78L79 67L45 69Z',c)+
      path('M67 28L112 25L118 44L106 53L76 49Z',ink)+
      path('M76 32L109 28L114 41L105 46L81 42Z',steel)+
      line('M37 40L68 55',white,3)+circle(68,37,8,dark)+circle(68,37,4,steel)+
      line('M103 61L116 56M107 67L120 62',dark,2)
  }
  if(k==='filter')return rect(51,19,50,50,amber)+Array.from({length:11},(_,i)=>line('M'+(54+4.4*i)+' 22v47',ink,.8)).join('')+
    rect(50,63,52,11,dark)+rect(50,11,52,11,dark)+rect(58,9,36,6,steel)
  if(k==='belt')return line('M51 71Q18 60 41 36L83 11Q109 1 121 32L97 65Q83 77 51 71Z',dark,8)+circle(57,49,21,steel)+circle(57,49,16,ink)+circle(57,49,7,white)+circle(98,28,15,ink)+circle(98,28,7,steel)
  if(k==='bulb')return [51,100].map(x=>'<g transform="translate('+x+' 0)">'+rect(-10,8,20,37,white,10)+
    line('M-3 40V18L2 22V42',dark)+rect(-19,41,38,6,steel)+rect(-11,46,22,18,dark,1)+line('M-7 64V76M7 64V76',steel,5)+'</g>').join('')
  if(k==='fuse')return ['#df614f',blue,amber].map((c,i)=>rect(27+34*i,22,30,29,c)+
    line('M'+(34+34*i)+' 48V69 M'+(49+34*i)+' 48V69',steel,7)+caption(42+34*i,41,ink,11,[10,15,20][i])).join('')
  if(k==='cloth')return [amber,blue,white].map((c,i)=>path('M28 '+(61-i*16)+'l20 -16h66l12 16l-16 10H44Z',c)).join('')
  if(k==='check')return rect(48,10,56,67,dark)+rect(51,14,50,59,white)+rect(62,7,28,11,amber)+
    [28,42,56].map(y=>line('M56 '+y+'l3 3l6 -6','#278c72',2)+line('M69 '+y+'h25',ink)).join('')
  if(k==='jet')return rect(45,9,44,58,dark)+rect(50,14,34,41,amber)+circle(67,35,11,ink)+circle(67,35,9,steel)+
    circle(51,69,11,ink)+circle(81,69,11,ink)+line('M87 52C120 82 121 41 103 43L109 9',ink,5)+line('M106 36L110 11',steel)
  if(k==='lift')return path('M18 45V31L33 29L48 11H88L102 25L128 29V45Z',blue)+path('M39 28L51 15H84L95 26Z',ink)+
    [41,110].map(x=>circle(x,43,11,ink)+circle(x,43,6,steel)+rect(x-6,57,12,18,steel)).join('')+
    rect(21,54,110,5,amber)+rect(22,76,108,5,dark)
  if(k==='polish')return rect(40,34,74,25,dark)+rect(36,23,56,23,amber)+rect(11,60,78,10,white)+rect(13,54,75,7,ink)+rect(94,40,45,11,dark)
  return packageArt(k)
}

export function motorArt(k){
  const shape=tags[k]?jug(k):['rain','trail','city','rim','spare'].includes(k)?wheel(k):
    ['head','tail'].includes(k)?light(k):['remote','tag','radio','bass'].includes(k)?electronics(k):
    ['glass','side','rear','bumper','door','used'].includes(k)?doors(k):special(k)
  return '<svg class="motor-art" viewBox="0 0 152 88" aria-hidden="true" stroke-linejoin="round"><ellipse cx="76" cy="79" rx="56" ry="5" fill="#08101a" opacity=".34"/>'+shape+'</svg>'
}
