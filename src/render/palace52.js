import {club} from '../geo/victory-park.js'

const iron=0x454745,brass=0xb38952,dark=0x343b3c,cream=0xe6e1d3,
  gray=0x777677,stone=0xb2a490,red=0x744338
// Grid pairs are measured from the baseline. A trailing d on a pair
// marks a descender. The narrow outline remains legible from the square.
const strokes={
  Д:[10,'00 02 12 23 37 39 79 72','02 92 90'],
  в:[7,'10 16 46 55 54 43 13','43 52 51 40 10'],
  о:[7,'11 15 26 46 55 51 40 20 11'],
  р:[7,'1d 16','15 26 46 55 51 40 20 11'],
  е:[7,'13 53 55 46 26 15 11 20 40 51'],
  ц:[7,'16 11 20 50 56','50 60 6d'],
  к:[7,'16 10','13 23 56','23 50'],
  у:[7,'16 11 20 40 51','56 50 4d 1d'],
  л:[7,'00 11 25 26 56 50'],
  ь:[7,'16 10 40 51 52 43 13'],
  т:[7,'06 66','36 30'],
  ы:[9,'16 10 40 51 52 43 13','76 70'],
  и:[7,'16 10 56 50'],
  м:[9,'10 16 42 76 70'],
  В:[9,'10 19 69 78 76 65 15','65 74 71 60 10'],
  И:[9,'19 10 79 70'],
  Л:[9,'00 11 27 29 79 70'],
  н:[7,'16 10','13 53','56 50'],
  а:[7,'55 46 26 15 11 20 40 51','56 50 61'],
  '.':[2,'11 10'],
  ' ':[3]
}

// Roof lettering is open metalwork. Each stroke uses a narrow strip
// in façade space so distant cameras see the sky between the letters.
function word(w,name,u,y,size){
  const spacing=.55,total=[...name].reduce((n,c)=>n+strokes[c][0]+spacing,0)
  const scale=size/total
  const at=(x,t)=>w.point(u+scale*(x+.16*t),y+t*.22,-.462)
  for(const c of name){
    const [advance,...lines]=strokes[c]
    for(const line of lines){
      let prev
      for(const pair of line.split(' ')){
        const b=at(+pair[0],pair[1]==='d'?-2.2:+pair[1])
        if(prev){
          const dx=(b[0]-prev[0])*club.nz-(b[2]-prev[2])*club.nx
          const dy=b[1]-prev[1],l=Math.hypot(dx,dy)
          if(l>.001){
            const q=(p,side,end)=>{
              const a=(-dy*side+dx*end)*.061/l
              return [p[0]+a*club.nz,p[1]+(dx*side+dy*end)*.061/l,p[2]-a*club.nx]
            }
            w.batch.quad(iron,q(prev,-1,-.616),q(b,-1,.616),q(b,1,.616),q(prev,1,-.616))
          }
        }
        prev=b
      }
    }
    u+=scale*(advance+spacing)
  }
}

export function palaceScript(w){
  for(let i=-5;i<=5;i++){
    const u=-13.35+i*3.94
    w.box(iron,u,12.531,-.559,.042,.918,.053)
    w.bar(gray,[u,12.922,-.601],[u,12.038,-1.892],.033,4)
  }
  w.box(gray,-13.35,12.843,-.534,39.514,.044,.052)
  word(w,'Дворец культуры им. В. И. Ленина',-33.013,12.882,39.375)
}

// The side of the main hall follows the July panorama. Its glass
// entrance level sits under a white projecting fascia.
export function palaceSide(w,e,h,glass,detail){
  const L=e.length
  w.box(cream,L/2,h-.011,.17,L+.335,.353,.473)
  for(let i=0;i<8;i++){
    const x=(i+.5)*L/8
    for(const y of [5.801,9.614]){
      w.box(0xb9aaa1,x,y,.031,2.067,2.206,.113)
      glass(w,x,y,.101,1.92,2.088,dark)
      w.box(cream,x,y-1.082,.139,2.132,.109,.166)
    }
    if(i>0)w.box(0xcfbfab,i*L/8,7.838,.138,.237,7.452,.319)
  }
  for(let i=0;i<19;i++){
    const x=(i+.5)*L/19
    w.rect(0x446161,x,1.956,.056,L/19,3.019)
    w.rect(iron,x,2.895,.079,L/19,.045)
    w.box(gray,i*L/19,1.967,.085,.044,3.11,.044)
  }
  w.box(gray,L*.5,.221,.112,L,.441,.191)
  w.box(0xb3ada4,L*.5,3.896,.533,L+.132,.763,1.062)
  w.box(cream,L*.5,4.259,.559,L+.165,.122,1.181)
  if(detail)for(let i=0;i<72;i++)
    w.box(cream,(i+.5)*L/72,3.925,1.079,.12,.646,.077)
}
export function palaceLowSide(w,e,glass){
  const L=e.length,n=L>16?3:2
  for(let i=0;i<n;i++){
    const u=(i+.5)*L/n,d=L/n-.726
    if(n===3){
      glass(w,u,2.971,.078,d,3.799,cream)
      for(let j=-2;j<=2;j++)w.rect(cream,u+j*d/6,2.967,.135,.091,3.821)
      w.rect(cream,u,2.936,.133,d,.088)
    }
    w.rect(0x6a95ad,u,n===3?5.728:3.766,.142,L/n,n===3?1.389:5.38)
    w.rect(0xeda553,u,n===3?5.194:1.482,.162,L/n,.295)
  }
  w.rect(0x704638,L/2,.488,.151,L,.911)
  w.box(cream,L/2,6.875,.103,L+.169,.271,.302)
}
export function palaceRamp(g,w,p){
  const {edge:b,depth:d,height:h,start:a}=p.ramp,x=-p.half
  const A=w.point(x,h,a),B=w.point(b,h,a),C=w.point(b,0,d),D=w.point(x,0,d)
  w.batch.quad(stone,A,B,C,D)
  w.batch.quad(gray,A,D,w.point(x,0,a),w.point(x,0,a))
  w.batch.quad(gray,B,C,w.point(b,0,a),w.point(b,0,a))
  w.box(stone,(x+b)*.5,h*.5,a*.5,b-x,h,a)
  for(let i=0;i<19;i++){
    const t=(i+.5)/19
    w.box(0x9f9587,(x+b)*.5,h*(1-t),a+(d-a)*t,b-x,.017,.024)
  }
  for(const u of [x,b]){
    for(const y of [.53,.927])
      w.bar(red,[u,h+y,a],[u,y,d],.037)
    for(let i=0;i<=6;i++){
      const v=a+(d-a)*i/6,z=h*(1-i/6)
      w.bar(red,[u,z,v],[u,z+.933,v],.027,5)
      if(!i)continue
      const q=v-(d-a)/12,j=z+h/12
      for(const s of [-1,1]){
        w.bar(red,[u,j+.331,q],[u,j+.536,q+s*.174],.014)
        w.bar(red,[u,j+.331,q],[u,j+.113,q+s*.174],.014)
      }
    }
  }
  w.box(brass,x,.823,d-.089,.391,.321,.059)
  const [m,,n]=w.point(x,0,d-.046)
  g.sign('ВЫЗОВ',m,.824,n,club.nx,club.nz,.375,.275,'#eec841','#332c25')
}

export function palaceDoors(w,detail){
  for(const i of [-1,0,1]){
    const x=i*1.35
    w.box(iron,x,1.932,.237,1.343,2.658,.119)
    w.rect(0x40302e,x,1.899,.303,1.254,2.568)
    w.rect(0x5a676c,x,2.131,.315,1.126,1.753)
    w.rect(0x44332f,x,2.823,.322,1.204,.078)
    if(!detail)continue
    w.box(brass,x+.463,1.647,.39,.042,.431,.065)
    w.rect(0xe4ddca,x+.167,2.035,.336,.298,.36)
    for(let j=0;j<4;j++)w.rect(gray,x+.167,2.153-j*.059,.343,.193,.015)
  }
}
