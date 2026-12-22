import {pubEntry,shoeEntry,frontPines,patioPines,fences} from '../geo/friends68.js'
import {pavement,doors,caption} from './venue-parts.js'
import {panel} from './retail-base.js'

const chalk=0xf5ebdf,wine=0x613631,brick=0x9d503c,brass=0xb48c44,steel=0x383538
function pine(w,u,d,h){
  w.cylinder(chalk,u,.006,d,.163,.429,.227,9)
  w.cylinder(0x584d43,u,.421,d,.207,.04,.203,9)
  w.cylinder(0x343b20,u,.448,d,.037,.341,.025,5)
  // Stagger the shoots around the trunk. Reuse the wall batch so they
  // have no per-pot runtime cost or additional draw calls.
  w.cylinder(0x243e26,u,.531,d,.17,h,.022,6)
  if(!w.detail)return
  w.cylinder(0xdacdc1,u,.389,d,.232,.054,.237,9)
  for(let n=0;n<21;n++){
    const a=2.399963*n+.6*u,spread=.142-.00468*n
    const light=Math.sin(a)*.5+.5
    const tone=[0x243c22,0x34502a,0x355532,0x476239,0x66834b][Math.min(4,Math.floor(light*2+n*.123))]
    w.cylinder(tone,u+Math.cos(a)*spread,.495+(n*.041+.036*Math.cos(4*a))*h,d+Math.sin(a)*spread,
      .107-.00275*n,h*(.236+.073*light),.006,4)
  }
}
function rustication(w,start,end){
  const u=(start+end)/2,width=end-start
  w.rect(0xe4ccbf,u,1.52,.053,width,3.126)
  w.rect(0x673e37,u,.222,.08,width,.464)
  if(w.detail)for(let k=0;k<8;k++){
    const y=.482+k*.332
    w.rect(0xa38879,u,y,.069,width,.018)
    w.rect(0xf5ddd6,u,y+.018,.069,width,.014)
  }
}
function window(w,u,index){
  w.rect(wine,u,1.588,.089,3.202,1.934)
  w.rect(chalk,u,1.585,.105,3.145,1.886)
  panel(w,8+index%4,u,1.585,.123,3.005,1.741,0xabb3b1,.788)
  for(const s of [-1,1])w.rect(chalk,u+s*.701,1.58,.15,.062,1.796)
  w.box(chalk,u,.658,.144,3.241,.078,.203)
  if(!w.detail)return
  w.rect(0xddd2bb,u,2.184,.149,3.069,.055)
  w.rect(0x8e7567,u,.565,.099,3.213,.085)
}
function sovetskaya(w){
  rustication(w,22.298,w.len)
  for(let k=0;k<4;k++)window(w,24.171+k*3.939,k)
  for(const u of frontPines)pine(w,u,.512,1.021)
  w.box(0xe2c8bc,31.153,2.789,.124,11.86,.545,.167)
  w.box(wine,31.153,2.565,.107,11.89,.054,.072)
  if(!w.detail)return
  caption(w,28.357,2.804,.248,4.703,.493,'Г А С Т Р О П А Б','#dcc3b7','#432624')
  caption(w,33.85,2.797,.246,3.974,.531,'ФрендЫ','#decac1','#771d1b')
  for(const x of [25.164,30.897,36.809]){
    w.bar(steel,[x,2.985,.128],[x,2.868,.514],.028,5)
    w.box(steel,x,2.846,.517,.268,.122,.174)
    w.rect(0xffe1ad,x,2.797,.61,.201,.03)
  }
}
function canopy(w){
  rustication(w,.016,14.689)
  w.box(0x8d7060,8.96,2.949,1.446,7.011,.124,2.896)
  for(const x of [5.64,12.27]){
    w.box(chalk,x,1.463,2.742,.135,2.948,.135)
    w.box(chalk,x,2.798,1.412,.108,.184,2.764)
  }
  w.box(chalk,8.955,2.61,2.745,6.771,.061,.082)
  w.box(chalk,8.955,2.918,2.745,6.826,.091,.119)
  w.rect(0x812d27,pubEntry,1.224,.094,2.29,2.551)
  doors(w,pubEntry,.012,.16,1.563,2.339,chalk,0x98a39f)
  w.box(wine,pubEntry,2.493,.19,2.837,.301,.185)
  w.box(0x97633e,12.242,1.251,1.481,.097,2.6,2.692)
  w.box(0x312c29,pubEntry,.009,.691,1.836,.024,1.097)
  pavement(w,.09,2.412,14.69,2.412,4.816,0xc0ad98,-.004)
  for(const x of patioPines)pine(w,x,.395,.801)
  const u=fences[0][0]
  for(const y of [.177,.913])w.box(steel,u,y,1.462,.062,.061,2.615)
  if(!w.detail)return
  caption(w,pubEntry,2.498,.307,2.745,.267,'Гастропаб ФрендЫ','#613631','#fff3cd')
  for(let k=0;k<20;k++){
    const x=5.64+k*.3315,y=k%2?2.871:2.616,h=2.707-.109*Math.abs((k%6)-3)/3
    w.bar(chalk,[x,y,2.745],[x+.3315,5.487-y,2.745],.025,4)
    w.box(k%2?0x704734:0xb2794d,12.178,1.262,.18+k*.131,.089,2.538,.101)
    w.bar(steel,[x,h,1.69],[x+.332,h+.036*((k%6)<3?1:-1),1.69],.008,3)
    if(k%2===0)w.cylinder(0xffe9ad,x,h-.056,1.69,.041,.067,.031,5)
  }
  for(let k=0;k<14;k++){
    const z=.236+k*.186
    w.bar(steel,[u,.188,z],[u,.919,z],.017,4)
    if(k%2===0)w.bar(steel,[u,.178,z],[u,.907,z+.184],.016,4)
  }
  for(const s of [-1,1])for(let i=0;i<9;i++)
    w.rect(i%2?brick:chalk,pubEntry+s*1.126,.14+i*.258,.139,.284,.227)
  w.rect(0xfff1d5,7.366,1.656,.135,.58,.406)
  caption(w,7.366,1.656,.161,.543,.306,'МЕНЮ','#ffecc7','#743834')
  w.cylinder(brass,.271,0,.205,.048,2.946,.048,6)
  w.bar(brass,[.272,2.938,.205],[5.387,2.938,.205],.045,6)
  w.box(0x81705f,.287,1.291,.215,.263,.371,.211)
}
export function friendsWall(w,i){
  if(i===1)canopy(w)
  else sovetskaya(w)
}
export function shoeShop(w,glazing){
  const u=shoeEntry,green=0x577e65
  glazing(w,22.633,u-1.024,2.546,0xc3b89e,.311)
  w.rect(green,u,1.25,.107,2.204,2.54)
  doors(w,u,.041,.145,1.672,2.315,chalk,0xb5c3c0)
  w.box(0x355d49,27.792,2.687,.159,10.36,.573,.203)
  if(!w.detail)return
  caption(w,27.792,2.687,.287,4.711,.527,'ОБУВЬ','#355d49','#fffcdf')
  for(const x of [24.249,31.357]){
    w.ring(0xffe8a4,x,2.709,.277,.89,.837,26,0,Math.PI*2,.263)
    caption(w,x,2.693,.291,1.346,.29,'СВЭНС','#355d49','#ffecb3')
  }
  for(const [x,title] of [[23.732,'ОБУВЬ'],[29.892,'ОСЕНЬ']]){
    w.rect(0xeae3d8,x,1.413,.098,1.418,1.637)
    w.rect(0xad3735,x,1.455,.116,1.253,.64)
    caption(w,x,1.422,.144,1.24,.449,title,'#ac312f','#fff7db')
  }
}
