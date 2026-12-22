import {readdir,writeFile} from 'node:fs/promises'
import {execFileSync} from 'node:child_process'
import {motionTrack} from '../src/voice-motion.js'
import {cuesFor} from '../src/diction.js'
import assert from 'node:assert/strict'
const dir='public/voices/',sampleRate=24000
const rows=[]
for(const src of (await readdir(dir,{recursive:true})).sort()){
  if(!src.endsWith('.mp3'))continue
  const raw=execFileSync('ffmpeg',['-v','error','-threads','1','-i',dir+src,'-f','f32le','-ac','1','-ar',String(sampleRate),'pipe:1'],{maxBuffer:10e6})
  const signal=new Float32Array(raw.buffer,raw.byteOffset,raw.byteLength/4)
  const start=performance.now()
  const clip='voices/'+src
  const track=motionTrack({getChannelData:()=>signal,sampleRate},clip)
  const ms=performance.now()-start
  const cues=cuesFor(clip)
  assert.ok(cues.length>0&&track.muscles.length>0,clip)
  let last=-1,closures=0
  for(const {time,code} of cues){
    assert.ok(time>last&&time*3<track.length&&code>0&&code<10,clip)
    if(code===1){
      assert.equal(track[time*3],0,clip)
      closures++
    }
    last=time
  }
  let peak=0,loud=0,silent=0,longest=0,streak=0
  for(let i=0;i<track.length;i+=3){
    peak=Math.max(peak,track[i])
    if(track[i]>107){loud++;streak++}
    else streak=0
    longest=Math.max(streak,longest)
    if(track[i]<8)silent++
  }
  rows.push({src,gestures:cues.length,closures,ms:+ms.toFixed(3),length:track.length/300,peak,loud,silent,longest})
}
const issues=rows.filter(r=>r.loud<6||r.peak<137)
const sorted=rows.map(r=>r.ms).sort((a,b)=>a-b)
console.log({files:rows.length,gestures:rows.reduce((n,r)=>n+r.gestures,0),closures:rows.reduce((n,r)=>n+r.closures,0),seconds:Math.round(rows.reduce((n,r)=>n+r.length,0)),issues:issues.length,
  median:sorted[rows.length>>1],p95:sorted[Math.floor(rows.length*.95)],max:sorted.at(-1),
  min:rows.reduce((best,n)=>n.peak<best.peak?n:best),longest:rows.reduce((best,n)=>n.longest>best.longest?n:best)})
if(issues.length)console.log(issues.slice(0,8))
if(process.env.QA_DIR)await writeFile(process.env.QA_DIR+'/levels.json',JSON.stringify(rows))
assert.ok(rows.length>=720)
assert.equal(issues.length,0)
