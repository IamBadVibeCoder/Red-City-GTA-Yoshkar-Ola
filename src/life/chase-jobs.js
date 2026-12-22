// Merge into the existing story step. Keep its saved step ID, branches,
// dialogue and reward. Chase timing starts on arrival in a car.
function chase(mode,x,z,route,variant,color,label,radius=48) {
  return {kind:'chase',mode,x,z,route,variant,color,label,radius,deadline:undefined,action:'Вести машину'}
}
export const chaseJobs={
  5:{from:{x:3245.5,z:-39.7},...chase('tail',3227,-77,[{x:3378.1,z:-244.3}],1,0xdfa145,
    'Проследите за жёлтой машиной до свидетеля',39)},
  24:{from:{x:-604.1,z:2881.4},...chase('intercept',-599.8,2949.8,[{x:-513.6,z:3334.9}],2,0x366687,
    'Остановите синий фургон у Чигашева',44)},
  39:{from:{x:-3233.6,z:-720.2},...chase('intercept',-3130,-727.1,[{x:-2862.9,z:-745.2},{x:-2243.6,z:-1010}],0,0xb33c39,
    'Перехватите красный седан покупателя')},
  51:{from:{x:-2407.5,z:-1958.1},...chase('tail',-2343,-1963.55,[{x:-2526.3,z:-2557.6}],2,0xd08b39,
    'Идите за маршруткой в Тарханово')},
  55:{from:{x:885,z:-1220},...chase('escape',911.3,-1269.2,[{x:1212,z:-1266.3}],1,0x31343b,
    'Оторвитесь от серой машины на пути к Вараксинскому мосту',26)},
}
