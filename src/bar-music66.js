// Original short room scores. Mix a mono loop once on entry, then let
// Web Audio schedule the buffer. No oscillators, timers or per-frame notes.
export function barLoop66(ctx,key){
  const latin=key==='sangrita66',rate=16000,beats=latin?6:8,measure=latin?28000:32000
  const frames=measure*8,audio=ctx.createBuffer(1,frames,rate),out=audio.getChannelData(0)
  const sine=Float32Array.from({length:2048},(_,i)=>Math.sin(Math.PI*i/1024))
  const tick=measure/beats
  // One clock tick is an eighth note. Wrap decays into the first bar.
  function note(t,midi,length,gain,tone){
    const shift=440*2**((midi-69)/12)*2048/rate,first=Math.round(t*tick)
    const n=Math.round(length*tick),release=Math.min(1031,n*.44)
    const decay=tone===2?.99987:tone===1?.99958:.99969
    let energy=gain
    for(let i=0;i<n;i++){
      const a=i*shift,lead=sine[a&2047]
      const v=tone===0?lead+.19*sine[(2*a)&2047]:tone===1?
        lead+.381*sine[(2*a)&2047]+.182*sine[(3*a)&2047]:
        lead+.314*sine[(1.004*a)&2047]+.203*sine[(3*a)&2047]
      out[(first+i)%frames]+=v*energy*Math.min(1,i/76,(n-1-i)/release)
      energy*=decay
    }
  }
  let seed=66
  function tap(t,low,volume){
    const start=Math.round(t*tick),n=low?2024:1032
    let energy=volume,phase=0
    for(let i=0;i<n;i++){
      seed=(Math.imul(seed,1664525)+1013904223)|0
      phase+=7+10*(1-i/n)**4
      const value=low?sine[phase&2047]:seed/2147483648
      out[(start+i)%frames]+=value*energy*Math.min(1,i/25,(n-1-i)/68)
      energy*=low?.9988:.9964
    }
  }
  // 6/8 plucked bass and alternating strums in the taqueria. For Smena,
  // a four-on-the-floor kick and a syncopated keyboard over a synth bass.
  const progression=latin?[[50,54,57],[55,59,62],[54,57,62],[57,61,64],[59,62,66],[55,59,62],[52,55,59],[57,61,64]]:
    [[45,48,52],[41,45,48],[48,52,55],[43,47,50],[45,48,52],[41,45,48],[50,53,57],[40,44,47]]
  const lead=latin?[[74,78,81],[83,81,79],[78,76,74],[73,76,81],[83,81,78],[79,83,86],[83,79,76],[73,76,69]]:
    [[72,76,79],[77,76,72],[67,72,76],[74,71,67],[69,72,76],[77,72,69],[74,72,69],[68,71,76]]
  for(let i=0;i<8;i++){
    const t=i*beats,chord=progression[i]
    if(latin){
      for(const j of [0,3]){
        note(t+j,chord[0]-(j?5:12),2.58,.184,0)
        tap(t+j,true,.091)
      }
      for(const j of [1,2,4,5]){
        tap(t+j+.045,false,j===4?.046:.029)
        chord.forEach((v,n)=>note(t+j+n*.037,v+12,j%3===1?.85:.565,.046,1))
      }
      lead[i].forEach((v,n)=>note(t+[0,1.52,3.54][n],v,[1.39,1.93,2.13][n],.09,1))
    }else{
      for(let j=0;j<8;j+=2){
        tap(t+j,true,.192)
        tap(t+j+1,false,.041)
        if(j%4===2)tap(t+j,false,.113)
        note(t+j+.87,chord[0]+(j===6?7:0),1.013,.152,0)
      }
      for(const j of [0,3.5,6])chord.forEach(v=>note(t+j,v+12,j===0?2.16:1.381,.046,2))
      lead[i].forEach((v,n)=>note(t+[.5,3,5.5][n],v,n===2?2.35:1.419,.066,2))
    }
  }
  return audio
}
