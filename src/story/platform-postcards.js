// The same little print is pinned up in a waiting room and filed in
// the passenger's notebook. Only the local save determines access.
export const stops={'Нолька':1695,'Аксаматово':632,'Куяр':1582,'Ключевая':2479}
export const notes={
  'Аксаматово':'Сын вырезал мне свисток. С тех пор поезд со мной здоровается вторым.',
  'Нолька':'Утром считал туман по столбам. На седьмом кончился. Лес начался.',
  'Куяр':'Везли чернику в Казань. Доехала только эмалированная кастрюля.',
  'Ключевая':'Мы садимся последними. Значит, из окна обязательно кто-нибудь машет.',
}

export function drawCard(c,w,h,local,name){
  const pine=local.code==='nolka'||local.code==='aksamatovo'
  const color='#'+local.accent.toString(16).padStart(6,'0')
  const pi=Math.PI
  const g=c.createLinearGradient(0,0,0,h)
  g.addColorStop(0,pine?'#87a6ad':'#cd8860')
  g.addColorStop(.7,pine?'#eee2bf':'#f5da99')
  c.fillStyle=g;c.fillRect(0,0,w,h)
  const circle=(x,y,n,color)=>{c.fillStyle=color;c.beginPath();c.arc(x,y,n,0,2*pi);c.fill()}
  const path=(color,...p)=>{
    c.fillStyle=color;c.beginPath();c.moveTo(p[0],p[1])
    for(let j=2;j<p.length;j+=2)c.lineTo(p[j],p[j+1])
    c.fill()
  }
  const a=name.length
  circle(250+6*a,82,27,'#f8eab9')
  for(let i=0;i<34;i++){
    const b=13*i,x=b-10,y=122+7*Math.sin(i*a)
    const n=20+17*Math.sin(a+i*.41)
    if(pine)path(i%2?'#627d68':'#758c7e',x-n*.6,y,x,y-2*n,x+n*.6,y)
    else circle(x,y-8,n*.76,i%2?'#c16b2e':'#ac6328')
  }
  c.fillStyle='#9f8c56';c.fillRect(0,116,w,122)
  path('#532d28',0,h,w,h,304,112,290,112)
  for(let j=0;j<15;j++){
    const n=(j/15)**2
    const x=290-277*n,y=112+n*(h-112)
    c.fillStyle='#946446';c.fillRect(x,y,15+385*n,2+6*n)
  }
  path('#f0d7b1',71,h,91,h,297,112,295,112)
  path('#f0d7b1',332,h,349,h,303,112,301,112)
  c.fillStyle='#cec097';c.fillRect(28,66,156,71)
  path(color,14,68,54,24,160,24,196,68)
  for(let j=0;j<4;j++){
    c.fillStyle='#f0dea8';c.fillRect(36+36*j,78,32,49)
    c.fillStyle='#393d43';c.fillRect(40+36*j,82,24,41)
    c.fillStyle='#dfb76e';c.fillRect(42+36*j,84,8,37)
  }
  if(local.code==='kuyar'){
    const red=color
    c.fillStyle='#e2d9bf';c.fillRect(97,49,97,96)
    path(red,88,49,146,18,202,49)
    circle(145,96,35,red)
    circle(145,96,31,'#454e54')
    for(let j=-1;j<=1;j++){
      c.fillStyle='#efddad';c.fillRect(143+13*j,68,4,56)
    }
  }else if(local.code==='nolka'){
    c.fillStyle='#f3dfb8';c.fillRect(17,58,98,79)
    path('#bc5d42',9,58,66,21,121,58)
    for(let j=0;j<5;j++){
      c.fillStyle='#52626b';c.fillRect(23+j*18,64,15,66)
    }
    c.fillStyle='#f3dfb8';c.fillRect(116,34,32,103)
    c.fillStyle='#3d5a5d';c.fillRect(121,38,21,93)
    path('#537862',116,34,132,9,147,34)
  }
  c.fillStyle=color;c.fillRect(0,h-51,w,51)
  c.textAlign='center';c.textBaseline='middle';c.font='bold 32px serif'
  c.fillStyle='#faf2d4';c.fillText(name.toUpperCase(),205,214,363)
}
