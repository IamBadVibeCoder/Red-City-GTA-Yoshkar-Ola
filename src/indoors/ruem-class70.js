import {text} from './press.js'

// A new drawing for the wall atlas. The school photo shows a light blue
// periodic table beside a white frame, opposite the row of windows.
function chart(c,w,h){
  c.fillStyle='#fffcf2'
  c.fillRect(0,0,w,h)
  c.fillStyle='#397abb'
  c.fillRect(0,0,w,31)
  text(c,'Периодическая система химических элементов',w/2,16,w-20,'bold 18px Arial')
  const rows=[
    'H.................He',
    'Li Be..........B C N O F Ne',
    'Na Mg..........Al Si P S Cl Ar',
    'K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr',
    'Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe',
    'Cs Ba * Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn',
    'Fr Ra ** Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og',
    '...La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu',
    '...Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr'
  ]
  const colors=['#f5c2c2','#f9e485','#9fcdde','#badc9c']
  rows.forEach((s,j)=>{
    const y=36+j*22+(j>6?8:0)
    s.replaceAll('.',' . ').trim().split(/\s+/).forEach((word,i)=>{
      if(word==='.')return
      const x=6+28*i
      c.fillStyle=colors[j>6?3:i<2||j===0?0:i<12?2:1]
      c.fillRect(x,y,27,21)
      text(c,word,x+13.5,y+11,26,'bold 14px Arial','#24435f')
    })
  })
  text(c,'Д. И. Менделеев',243,64,200,'bold 16px Georgia','#2f6aac')
  text(c,'*   Лантаноиды',86,230,110,'11px Arial','#284977','right')
  text(c,'**  Актиноиды',86,252,110,'11px Arial','#284977','right')
}

export function ruemClass70(room,side){
  const {width:w,depth:d,profile:p,kit:k}=room
  const y=.747,h=1.19
  for(const s of [-1,1]){
    k.box(p.accent,s*(w/2-.011),y,0,.022,h,d-.043)
    k.box(p.accent,0,y,s*(d/2-.011),w,h,.022)
  }
  // The door is painted shut like the doors next to the cabinets in
  // other schools. The exit to the street stays behind the desks.
  const door=-1.944
  side.box(0xbbbeb9,door,1.083,.034,1.181,2.166,.053)
  side.box(0xecece4,door,1.034,.065,.982,2.067,.046)
  for(const i of [-1,1])side.box(0xf7f6f1,door+.561*i,1.078,.087,.086,2.156,.128)
  side.box(0xf7f6f1,door,2.164,.087,1.222,.086,.128)
  side.box(0x687579,door+.393,1.048,.118,.043,.236,.047)
  side.box(0x919491,door+.332,1.068,.146,.155,.026,.037)
  side.box(0xe3e6e2,door+.813,1.173,.037,.106,.114,.044)
  side.box(0x879293,door+.813,1.178,.063,.078,.073,.021)
  side.box(0xdcdad0,.486,1.926,.055,2.921,1.165,.073)
  side.box(0x95bdcf,.486,1.926,.092,2.848,1.102,.021)
  side.label('ruem-chemistry',516,265,chart,.486,1.926,.106,2.825,1.084)
}
