import {refreshWingDoors} from './wings46.js'
import {indexNumberedHomes} from './medvedevo-homes41.js'

// Card pins at the meeting of two walls belong to the same stairwell.
// Project them onto the safe side of the recess, keeping the sequence.
export const foldHomes=[
  [29934,'Пролетарская улица, 46',5,3,[
    [1,14.18,null],[1,31.09,null],[1,46.3,null],
    [2,19.57,7169],[2,37.7,7170],[2,56.35,7171],
    [2,74.55,null],[3,11.67,null],[3,30.33,null]]],
  // No. 1 is on the side of the adjoining one-storey wing. The flat
  // on the main wall is hidden inside that wing. Keep all existing
  // residences on their original footprint for old room saves.
  [7884,'улица Прохорова, 36',1,3,[[2,4.64,null]]],
  [1068,'улица Прохорова, 36',5,3,[
    [13,18.68,4529],[13,40.73,4530],[13,50.98,4531],[13,72.26,4532],[13,80.53,null],
    [0,11.13,null],[0,21.72,null],[3,1.96,null]],2],
  [184,'Водопроводная улица, 91',5,4,[
    [25,4.07,null],[1,12.72,null],[3,15.26,null],[5,12.94,null],[7,10.88,3056]]],
  [8186,'улица Димитрова, 64А',10,5,[
    [28,10.94,5739],[28,30.49,5740],[1,3.54,null]]],
  [8187,'улица Димитрова, 64А',10,5,[
    [0,6.69,null],[4,6.81,null],[8,6.53,null]],4],
  [109,'Ленинский проспект, 45',4,3,[
    [1,12.7,null],[0,25.8,null],[0,9.7,2971]]],
  [6220,'Советская улица, 154',4,3,[[2,18.88,5481]]],
  [6222,'Ленинский проспект, 19',4,3,[
    [3,41.08,null],[3,32.98,5483],[3,11.48,5482]],2],
  [12773,'улица Яна Крастыня, 2',11,4,[
    [0,15.84,6072],[1,2.24,6071],[1,16.11,null]]],
  [12772,'улица Яна Крастыня, 2',11,4,[
    [6,12.13,6067],[6,27.12,6068],[6,42.12,6069],[6,62.31,6070],[6,77.3,null],
    [0,11.38,null],[0,27.59,null]],4],
  [91,'Первомайская улица, 101',9,5,[
    [1,12.52,2945],[1,38.85,2946],[1,65.87,2947]]],
  [92,'Первомайская улица, 101',9,5,[
    [7,10.46,null],[7,31.44,null]],4],
  [8324,'улица Анциферова, 7А',6,3,[
    [2,9.44,5759],[2,25.12,null],[2,40.26,5760],[2,55.94,5761],[2,71.07,5762],[2,86.21,null]]],
  [29964,'улица Васильева, 7',5,3,[
    [5,12.2,7208],[5,25.2,7209],[5,38.21,null],[5,53.98,7210],[5,67.42,7211],[5,81.51,null]]],
  [1034,'улица Труда, 24А',5,3,[
    [5,4.31,null],[8,8.04,null],[8,20.44,null],[9,16.67,4473]]],
  [13222,'улица Мира, 8',9,4,[
    [34,4.52,null],[30,5.82,null],[25,2.44,null],[20,1.869,6193],[16,2.12,null]]],
  [29748,'Фестивальная улица, 69',9,4,[
    [13,4.02,7018],[21,3.54,null],[31,3.54,null],[41,2.55,null]]],
  [29974,'улица Суворова, 20',9,4,[
    [15,6.1,null],[19,6.13,null],[23,5.51,7222]]],
  [86,'Первомайская улица, 86',5,3,[
    [2,9.02,2939],[2,25.58,2940],[2,39.52,null],[2,56.61,2941]]],
  [96,'Комсомольская улица, 155',5,3,[
    [0,10.77,2952],[0,27.87,null],[0,42.51,2953],[0,59.42,2954],
    [0,81.22,2955],[0,99.35,null],[0,114,2956],[0,130.9,2957]]]
]

export function foldPorches(w){
  if(!w.sites.lebedeva52||w.sites.folds53)return
  const first=w.doors.length
  indexNumberedHomes(w,{first,profiles:foldHomes},'folds53')
  if(w.doors.length===first)return
  for(const [id]of foldHomes)refreshWingDoors(w.buildings[id])
  for(const id of [7884,8187,6222,12773,92])w.buildings[id].structure??='brick'
  // The eastern wing shares a courtyard with Sovetskaya 154. Its
  // businesses and historic address stay on Leninsky Avenue.
  for(const d of w.buildings[6222].doors){
    if(d.porch?.suburb==='folds53')d.porch.lobbyAddress=w.buildings[6220].addr
  }
  w.sites.folds53={first,count:w.doors.length-first}
}
