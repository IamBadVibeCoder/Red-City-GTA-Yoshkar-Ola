export function wildGrass(){
  const tile=256,image=document.createElement('canvas')
  image.width=4*tile;image.height=2*tile
  const c=image.getContext('2d')
  let seed=71203
  const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  for(let block=0;block<8;block++){
    c.save()
    c.translate(block%4*tile,Math.floor(block/4)*tile)
    c.beginPath();c.rect(4,4,248,248);c.clip()
    if(block<6){
      const dry=block===1||block===3||block===5
      const cols=dry?['#a98a4e','#cdb565','#c08539','#c39b54','#dbc375','#e8bd79']:['#838448','#627038','#bbad68','#bec264','#98a651','#d8be6c']
      for(let j=0;j<(block<3?175:75);j++){
        const x=127+(rng()-.5)*(block<3?159:98)
        const y=243-19*rng(),lean=x-128+(rng()-.5)*122
        const height=(.15+.81*rng())*(block<3?139:202)*(1-Math.abs(x-128)*.003)
        const px=x+lean*.46,py=y-height
        const width=1.4+rng()*4
        const curve=.085+.33*rng()
        const g=c.createLinearGradient(x,y,px,py)
        g.addColorStop(0,dry?'#50341c':'#2e2f17')
        g.addColorStop(.8,cols[Math.floor(rng()*6)])
        g.addColorStop(1,dry?'#d3a062':'#a6ab5e')
        c.fillStyle=g
        c.beginPath();c.moveTo(x-width*.5,y);c.quadraticCurveTo(x+curve*lean-width*.56,py+height*.28,px,py)
        c.quadraticCurveTo(x+curve*lean+width*.62,py+height*.28,x+width*.5,y);c.closePath();c.fill()
        if(block>=3&&j%6===0&&height>87){
          c.fillStyle=dry?'#d5a74a':'#dcc586'
          for(let t=0;t<6;t++){
            c.beginPath()
            c.ellipse(px+lean*t*.003+(t%2?1.67:-1.67),py-2.7*t,1.3,4,(t%2?.41:-.41)+lean*.006,0,Math.PI*2);c.fill()
          }
        }
      }
    }else{
      const stain=c.createRadialGradient(128,128,3,128,128,118)
      stain.addColorStop(0,'#352f1224');stain.addColorStop(1,'#4e351300')
      c.fillStyle=stain;c.fillRect(0,0,tile,tile)
      for(let j=0;j<(block===6?15:38);j++){
        const angle=rng()*Math.PI*2,r=rng()*99
        c.save();c.translate(128+Math.cos(angle)*r,128+Math.sin(angle)*r);c.rotate(8*rng())
        c.fillStyle=['#7b5425','#d2983e','#d27732','#e6af42','#985c30','#f6c966'][Math.floor(rng()*6)]
        const size=5+rng()*13
        c.beginPath()
        for(let l=0;l<=10;l++){
          const a=Math.PI*2*l/10,br=size*(l%2?.52:1)
          c.lineTo(Math.cos(a)*br*.76,Math.sin(a)*br)
        }
        c.fill()
        c.strokeStyle='#5e3325';c.beginPath();c.moveTo(0,-size*.52);c.lineTo(0,size*1.17);c.stroke()
        c.restore()
      }
    }
    c.restore()
  }
  return image.toDataURL('image/webp',.862)
}
