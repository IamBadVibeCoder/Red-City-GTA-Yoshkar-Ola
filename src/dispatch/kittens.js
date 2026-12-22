import { Wall, oval } from '../render/masonry.js'
import { kittensAt } from './places.js'

// Original little bronze sculptures. Each has a different object or pose
// associated with its address on the city's seven-kitten walking route.
const heading={iriska:.39,businka:-1.22,dymka:.9,vasily:1.95,murzik:.37,barsik:-2.78,sberik:2.52}
const bronze=0x8d683d, dark=0x483729, worn=0xd2a86b, edge=0xad8251, green=0x576a58

function sculpture(f,id){
  const round=(c,x,y,z,w,h,d=w,n=7)=>oval(f,c,x,y,z,w,h,d,n)
  f.cylinder(0x675e56,0,.005,0,.237,.065,.222,12)
  f.cylinder(0x373c3b,0,.07,0,.149,.71,.13,10)
  f.cylinder(0x65513e,0,.78,0,.154,.067,.194,12)
  f.cylinder(0x8c704a,0,.847,0,.207,.04,.203,14)
  f.box(edge,0,.642,.144,.171,.124,.014)
  for(const x of [-.069,.069])for(const y of [.6,.685])round(dark,x,y,.154,.005,.005,.004,4)
  for(const y of [.625,.65,.675])f.rect(dark,0,y,.152,.108-(y===.65?0:.036),.009)

  const ballet=id==='businka', backpack=id==='vasily'
  const head=ballet?1.271:1.214
  round(bronze,0,head-.17,0,.105,ballet?.127:.157,.093,10)
  round(edge,0,head,.01,.139,.118,.123,11)
  for(const dir of [-1,1]){
    const x=dir*.079
    f.cylinder(bronze,x,head+.051,.01,.064,.115,.003,6)
    f.cylinder(dark,x,head+.064,.039,.037,.079,.001,5)
    round(dark,dir*.055,head+.022,.121,.023,.027,.014)
    round(worn,dir*.052,head+.032,.134,.006,.007,.004,5)
    round(worn,dir*.027,head-.025,.128,.037,.027,.021)
    for (let j=0;j<2;j++) {
      f.bar(edge,[.047*dir,head-.032+j*.012,.141],[.144*dir,head-.055+j*.043,.122],.0025,3)
    }
    const foot=ballet?.032:.063
    f.bar(bronze,[dir*.063,head-.2,.007],[dir*foot,.921,.062],ballet?.027:.038,7)
    round(ballet?worn:edge,dir*foot,.919,.069,ballet?.028:.052,.032,.066)
    const hand=ballet?[dir*.216,1.171,.029]:[dir*.065,1.046,.137]
    f.bar(bronze,[x,head-.118,.014],hand,.028,7)
    round(edge,...hand,.035,.038,.035)
  }
  round(dark,0,head-.012,.15,.018,.012,.01)
  const tail=[[-.062,.998,-.045],[-.153,.937,-.083],[-.2,.997,-.079],[-.203,1.102,-.071],[-.172,1.124,-.054]]
  for(let i=1;i<tail.length;i++)f.bar(bronze,tail[i-1],tail[i],.016,6)
  if (id==='iriska') {
    f.cylinder(worn,.034,1.001,.168,.006,.113,.044,8)
    round(edge,.034,1.129,.168,.048,.045)
    round(worn,.046,1.159,.169,.031,.023)
  } else if (ballet){
    f.cylinder(worn,0,1.038,0,.181,.045,.086,13)
    for(const dir of [-1,1])f.bar(worn,[.07*dir,1.148,.067],[0,1.104,.094],.008)
  } else if (id==='dymka'){
    f.box(dark,.067,.965,.159,.217,.138,.085)
    for (const x of [-.003,.14])f.box(edge,x,.965,.159,.011,.147,.093)
    f.box(worn,.065,1.039,.169,.067,.012,.024)
  } else if (backpack){
    f.box(green,0,1.043,-.092,.199,.208,.129)
    f.box(edge,0,1.091,-.151,.202,.085,.027)
    for(const dir of [-1,1])f.bar(green,[dir*.082,1.14,-.066],[dir*.05,1.019,.098],.013)
    f.box(worn,0,1.033,.139,.111,.091,.022)
  } else if (id==='murzik'){
    round(worn,-.062,1,.153,.069,.081,.026)
    round(worn,.003,1.026,.156,.051,.056,.027)
    f.bar(dark,[.025,1.041,.16],[.197,1.139,.15],.015,5)
    round(bronze,.198,1.141,.151,.032,.023,.015)
    round(dark,-.02,1.022,.182,.022,.021,.005)
  } else if (id==='barsik'){
    round(green,0,1.046,.155,.091,.043,.027)
    round(worn,.053,1.057,.18,.009,.009,.005)
    f.bar(edge,[-.061,1.046,.152],[-.135,1.092,.152],.014)
    f.bar(edge,[-.061,1.046,.152],[-.135,1.002,.152],.014)
  } else {
    round(worn,0,1.034,.164,.071,.071,.01,11)
    f.ring(edge,0,1.034,.175,.064,.059,12)
    f.rect(dark,0,1.031,.176,.01,.067)
    f.rect(dark,.012,1.066,.176,.04,.008)
    f.rect(dark,.012,1.037,.176,.04,.008)
    f.rect(dark,.03,1.05,.176,.008,.03)
    f.rect(dark,0,1.023,.176,.037,.008)
  }
}

export function kittens(world) {
  return Object.entries(kittensAt).map(([id,[x,z,name]])=>{
    const make=batch=>{
      const w=new Wall(batch,x,z,heading[id])
      if(id==='businka'){
        const h=world.floor(x,z)
        w.point=(u,y,d)=>Wall.prototype.point.call(w,u,y+h,d)
      }
      sculpture(w,id)
    }
    make.bronze=true
    return ['Йошкины котята · '+name,x,z,48,make]
  }).filter(([,x,z])=>world.near(x,z,3,'pois').some(q=>q.type==='artwork' && Math.hypot(q.x-x,q.z-z)<2))
}
