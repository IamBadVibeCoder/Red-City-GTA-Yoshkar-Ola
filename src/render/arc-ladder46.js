// Low semicircular climbing frame with a pair of white rails and
// transverse rungs. Fixed contacts follow the same half-ellipse.
export function arcLadder(w,detail){
  const side=0xe0dcce,steps=0x9e4331,n=detail?12:6
  const point=(k,z)=>[Math.cos(k*Math.PI/n)*1.48,Math.sin(k*Math.PI/n)*1.39,z]
  for(let k=1;k<=n;k++){
    for(const z of [-.478,.478])w.bar(side,point(k-1,z),point(k,z),.043,detail?6:3)
    if(k<n)w.bar(steps,point(k,-.478),point(k,.478),.032,detail?5:3)
  }
}
