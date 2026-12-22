"""Fit the authored Russian lines to cached acoustic scores. 20 ms frames."""
import argparse
import base64
import json
from pathlib import Path
import re
import numpy as np
from align import ROOT,cache_name
from render import lines
from rides import manifest

# Gesture, not a Russian alphabet. The original script stays the source of
# truth even when a short vowel or an adjacent consonant sounds ambiguous.
groups=['','мбп','оё','ую','ая','еиэы','шщжч','вф','сзц','гдйклнртх']
pose={letter:i for i,letters in enumerate(groups) for letter in letters}

def forced(score,labels):
    # CTC trellis with blank states on either side of each letter.
    # Limit the cost of a phonetic substitution at a real acoustic peak.
    # This avoids moving the surrounding syllables to match a homophone.
    target=np.zeros(2*len(labels)+1,dtype=np.int32)
    target[1::2]=labels
    pred=score.argmax(1)
    cost=score-score.max(1,keepdims=True)
    alphabet=cost[:,target]
    alt=np.maximum(-5.3,cost[:,4:].max(1))-5.5
    alphabet[:,1::2]=np.maximum(alphabet[:,1::2],alt[:,None])
    gap=target[:-2]==target[2:]
    neg=-1e7
    states=len(target)
    prev=np.full((3,states),neg,np.float32)
    best=np.full(states,neg,np.float32)
    best[0]=0
    pointers=np.zeros_like(alphabet,dtype=np.uint8)
    for t,row in enumerate(alphabet):
        prev[0]=best
        prev[1,1:]=best[:-1]
        prev[2,2:]=np.where(gap,neg,best[:-2])
        pointers[t]=prev.argmax(axis=0)
        best=row+prev.max(axis=0)
    state=states-1-int(best[-2]>best[-1])
    if best[state]<neg*.8:return None
    path=[[] for _ in labels]
    for t in range(len(score)-1,-1,-1):
        if state%2:path[state//2].append(t)
        state-=int(pointers[t,state])
    stamps=[max(ts,key=lambda t:cost[t,c]-cost[t,0]) for ts,c in zip(path,labels)]
    return stamps,[float(cost[t,c]) for t,c in zip(stamps,labels)]

def fit(data,text,vocab):
    script='|'.join(re.findall('[а-яё]+',text.lower()))
    labels=[vocab['е' if c=='ё' else c] for c in script]
    score=data['logits'].astype('f')
    result=forced(score,labels)
    if not result:return [],0,[]
    at,likelihood=result
    trace=[]
    peaks=data['rms']
    noise=data['hiss']
    top=max(np.quantile(peaks,.90),.02)
    quality=round(sum(1 for c,s in zip(script,likelihood) if c!='|' and s>-5)/max(1,len(script.replace('|',''))),3)
    records=[]
    for i,(c,t,s) in enumerate(zip(script,at,likelihood)):
        code=pose.get(c)
        if not code:continue
        lo=at[i-1]+1 if i else 0
        hi=at[i+1]-1 if i+1<len(at) else len(score)-1
        # A plosive is most visible just BEFORE the burst. Find the
        # quiet point preceding release, constrained by both neighbours.
        if c in 'пб' and lo<t:
            t=min(range(max(t-2,lo),t+1),key=lambda j:float(peaks[j]+.23*noise[j])+.041*top*abs(t-j))
        if c in 'аояёуеюиэы':
            # Centres of long vowels are usually a little after the spike.
            if t<hi and peaks[t+1]>peaks[t]*.57:t+=1
        near=peaks[max(t-1,0):t+2].max()/top
        known=s>-6.7
        # Isolated low-evidence peaks in silence must not create speech.
        if not known and (near<.058 or quality<.61):continue
        if not known and c in 'мпб' and s< -12 and peaks[t]>top*.65:continue
        if records and t<=records[-1][0]:continue
        records.append([t,code])
        trace.append([c,t,round(s,1),round(float(near),2)])
    return records,quality,trace

def pack(records,seconds):
    # Decoders differ in how they handle encoder priming and end padding.
    # Record the exact length of our trimmed waveform in milliseconds.
    out=bytearray(round(seconds*1000).to_bytes(2,'little'))
    last=0
    for t,code in records:
        delta=t-last
        while delta>=25:
            out.append(250)
            delta-=25
        out.append(delta*10+code)
        last=t
    return base64.b64encode(out).decode('ascii').rstrip('=')

def build(model,cache,report,dest,allow_missing):
    vocab=json.loads((model/'vocab.json').read_text())
    refs=sorted(lines()+manifest(),key=lambda r:r['voice'])
    rows=[]
    table={}
    total=0
    missing=[]
    for item in refs:
        clip=item['voice']
        src=ROOT/'public'/clip
        path=cache_name(src,cache)
        if not path.exists():
            missing.append(clip)
            continue
        with np.load(path) as data:
            moves,q,trace=fit(data,item['text'],vocab)
            row={'file':clip,'score':q,'length':int(data['frames'])/16000,'text':item['text'],'trace':trace}
        rows.append(row)
        if moves and q>.31:
            total+=len(moves)
            table[clip.removeprefix('voices/').removesuffix('.mp3')]=pack(moves,row['length'])
    report.write_text(json.dumps(rows,ensure_ascii=False,indent=1))
    print('read',len(rows),'missing',len(missing),'motions',len(table),'keys',total)
    for r in sorted(rows,key=lambda a:a['score'])[:8]:print(r['score'],r['file'],r['text'][:67])
    if missing and not allow_missing:raise ValueError('Missing '+str(missing[:3]))
    dest.write_text(json.dumps(table,separators=(',',':'))+'\n')

if __name__=='__main__':
    args=argparse.ArgumentParser(description=__doc__)
    args.add_argument('model',type=Path)
    args.add_argument('cache',type=Path)
    args.add_argument('report',type=Path)
    args.add_argument('--dest',type=Path,default=ROOT/'src/diction.json')
    args.add_argument('--allow-missing',action='store_true')
    opt=args.parse_args()
    build(opt.model,opt.cache,opt.report,opt.dest,opt.allow_missing)
