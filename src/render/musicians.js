import {treeOfLife} from '../geo/park.js'
import {Wall,lathe,oval,tube,turn} from './masonry.js'
const bronze=0x674c36,fold=0x543d2f,dark=0x392f2a,cloth=0x5c4333,high=0x926a42

// Three bronze players share a plinth. The player at the harp sits facing
// the square and thus can also be seen from behind on the main approach.
function musician(w,role,y){
  const small=role===1,seated=role===2
  const p=(u,v,d)=>w.point(u,y+v,d)
  const bar=(c,a,b,r,t=r,n=7)=>tube(w.batch,c,p(...a),p(...b),r,t,n)
  const orb=(c,x,v,z,a,b,d,n=9)=>oval(w,c,x,y+v,z,a,b,d,n)
  const H=small?1.83:2.19
  lathe(w,bronze,0,y,0,[[.68,small?.247:.32,.225],[1.09,.212,.176],[H-.637,.247,.155],
    [H-.316,.347,.211],[H-.22,.241,.15],[H-.167,.085,.119]],11)
  const waist=H-.633
  if(!seated){
    lathe(w,cloth,0,y,0,[[small?.799:.54,.344,.322],[waist,.216,.224],[H-.316,.304,.212]],12)
    for(let i=0;i<9;i++){
      const a=i/8*3.76+2.72
      bar(i%2?cloth:fold,[.221*Math.cos(a),waist,.206*Math.sin(a)],
        [.341*Math.cos(a),small?.811:.531,.326*Math.sin(a)],.027,.058,4)
    }
  }
  for(const k of [-1,1]){
    const hip=[k*.138,small?.83:1.04,-.048]
    const knee=[k*(small?.19:.157),.593,seated?.404:k*.099+.074]
    const heel=[k*(small?.205:.159),.117,seated?.553:k*.125+.038]
    if(seated)hip[1]=.645
    bar(bronze,hip,knee,.163,.126)
    bar(fold,knee,heel,.112,.071)
    orb(dark,heel[0],.066,heel[2]+.066,.089,.092,.183)
    for(let i=0;i<3;i++){
      const t=.17+i*.056
      const x=heel[0]+(knee[0]-heel[0])*t,z=heel[2]+(knee[2]-heel[2])*t
      w.cylinder(i%2?bronze:fold,x,y+heel[1]+(knee[1]-heel[1])*t,z,.095,.023,.086,7)
    }
  }
  w.cylinder(patina(role),0,y+H-.233,.001,.097,.171,.089,8)
  const face=small?.127:.141
  orb(bronze,0,H,.025,face,.188,.149)
  orb(fold,0,H+.051,-.027,face*1.084,.166,.14)
  orb(bronze,0,H-.018,.17,.025,.048,.041,6)
  orb(dark,0,H-.081,.153,.045,.009,.011,5)
  for(const k of [-1,1]){
    bar(fold,[k*.018,H+.019,.168],[k*.084,H+.032,.14],.016,.009,5)
    orb(dark,k*.067,H+.007,.15,.018,.009,.01,4)
    orb(patina(role),k*.14,H,-.011,.03,.044,.026,6)
    bar(patina(role),[k*.103,H-.183,.145],[k*.16,H-.319,.189],.067,.041,5)
  }
  if(role===0){
    w.cylinder(fold,0,y+H+.109,0,.231,.023,.229,14)
    w.cylinder(patina(role),0,y+H+.132,0,.161,.14,.149,12)
    w.cylinder(dark,0,y+H+.139,0,.167,.05,.164,12)
  }else if(small){
    lathe(w,fold,0,y+H+.06,0,[[0,.165],[.039,.176],[.13,.124,.143,-.023],[.166,0,0,-.061]],10)
    bar(bronze,[-.162,H+.06,.106],[.112,H+.186,.096],.027)
  }else{
    lathe(w,bronze,0,y+H-.09,.06,[[-.223,.021,.047,0,.097],[-.074,.095,.074,0,.065],[.019,.103,.08]],9)
  }
  const arms=small?[[[-.425,1.379,.044],[-.125,1.529,.317]],[[.415,1.349,.058],[.496,1.021,.265]]]:
    seated?[[[-.346,1.61,.111],[-.233,1.34,.437]],[[.379,1.579,.143],[.194,1.205,.439]]]:
    [[[-.367,1.498,.061],[-.241,1.489,.364]],[[.308,1.539,.106],[.061,1.64,.454]]]
  for(let i=0;i<2;i++){
    const [elbow,hand]=arms[i]
    bar(patina(role),[(i-.5)*.443,H-.321,.006],elbow,.151,.117)
    bar(patina(role),elbow,hand,.113,.083)
    orb(high,...hand,.084,.093,.067,7)
  }
  if(small){
    // Drum with cross lacing and beaters.
    bar(patina(role),[-.096,1.445,.315],[-.096,1.137,.432],.253,.269,13)
    for(let i=0;i<10;i++){
      const a=i*turn/10,q=a+.25
      const top=[-.096+.253*Math.cos(a),1.445+.091*Math.sin(a),.315+.243*Math.sin(a)]
      const low=[-.096+.27*Math.cos(q),1.137+.098*Math.sin(q),.432+.251*Math.sin(q)]
      bar(high,top,low,.012,.014,4)
    }
    bar(bronze,[.469,1.079,.229],[.662,.867,.455],.014,.018,5)
    bar(bronze,[-.141,1.517,.329],[.113,1.593,.485],.014,.014,5)
    bar(bronze,[.235,1.509,.097],[-.151,1.218,.45],.048,.043)
  }else if(seated){
    w.box(fold,0,y+1.128,.398,.76,.134,.366)
    bar(bronze,[-.393,1.082,.481],[-.272,1.482,.41],.041)
    bar(bronze,[-.272,1.482,.41],[.397,1.111,.48],.042)
    for(let i=0;i<11;i++)bar(high,[-.276+i*.055,1.149,.49],[-.276+i*.055,1.477-i*.03,.418],.006,.005,3)
  }else{
    orb(bronze,-.11,1.663,.326,.219,.291,.162,11)
    const pipe=[[0,2.117,.181],[-.179,2.044,.318],[-.232,1.772,.401],[-.247,1.463,.395],[-.263,1.226,.527]]
    for(let i=1;i<pipe.length;i++)bar(high,pipe[i-1],pipe[i],.023+i*.005,.027+i*.005)
    bar(bronze,pipe[4],[-.291,1.12,.643],.056,.091)
    orb(dark,-.291,1.119,.642,.077,.058,.056,6)
  }
}
function patina(role){return [cloth,bronze,fold][role]}

export function treeOfLifeSculpture(b){
  const {x,z,angle}=treeOfLife
  const f=new Wall(b,x,z,angle)
  f.cylinder(0x9d7e70,0,.001,0,1.941,.091,1.926,24)
  f.cylinder(0x836153,0,.092,0,1.87,.184,1.814,24)
  f.cylinder(0x775744,0,.268,0,1.744,.415,1.684,21)
  f.cylinder(0x655045,0,.68,0,1.686,.088,1.671,21)
  for(const [role,u,d,r] of [[0,-.839,.443,-.462],[1,.819,.393,.594],[2,0,-.477,Math.PI]]){
    const [a,,q]=f.point(u,0,d)
    musician(new Wall(b,a,q,angle+r),role,.784)
  }
  const line=(c,a,d,r,t=r,n=7)=>tube(b,c,f.point(...a),f.point(...d),r,t,n)
  line(fold,[-.637,.934,-.32],[.644,1.14,-.329],.39,.266)
  const trunk=[[-.42,.823,0],[-.097,1.494,.09],[.151,2.076,.224],[.186,2.749,.243],
    [.077,3.54,.127],[.129,4.056,.023],[.02,4.597,.353]]
  for(let i=1;i<trunk.length;i++){
    line(i%2?fold:bronze,trunk[i-1],trunk[i],.216-.025*i,.196-.019*i,10)
    const [u,h,d]=trunk[i]
    if(i>2){
      line(patina(i%3),[u,h,d],[u+(i%2?.464:-.59),h+.12,d-.172],.077,.026)
      oval(f,bronze,u+(i%2?.49:-.58),h+.171,d-.146,.263,.093,.194,6)
    }
  }
  for(let i=0;i<11;i++){
    const a=turn*i/11,x=Math.cos(a),z=Math.sin(a),h=4.389+.27*Math.sin(a*2)
    const start=[x*.664,h-.287,z*.612],end=[x*1.209,h,z*.934]
    line(fold,[.117,3.682,.19],start,.078,.047,6)
    line(bronze,start,end,.061,.033,6)
    for(let j=0;j<3;j++){
      const u=x*(1.17-.295*j),d=z*(.964-.275*j)
      oval(f,(i+j)%3===1?bronze:fold,u,h+.071*j,d,.327,.113+.062*Math.cos(a),.303,6)
    }
  }
  for(const k of [-1,1]){
    const x=k*.865,d=k*.228,h=4.642+.138*k
    oval(f,bronze,x,h,d,.067,.072,.135,6)
    for(const s of [-1,1]){
      const arm=[x+s*.173,h+.196,d-.055]
      line(bronze,[x,h,d],arm,.05,.095,6)
      line(high,arm,[x+s*.329,h+.32,d-.153],.083,.019,6)
    }
  }
}
treeOfLifeSculpture.bronze=true
