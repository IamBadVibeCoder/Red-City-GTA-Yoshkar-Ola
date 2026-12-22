"""Offline acoustic alignment for the Russian voice tracks. Write to a private cache."""
from pathlib import Path
import argparse
import hashlib
import json
import subprocess as sp
import time
import numpy as np
import onnxruntime as rt

ROOT=Path(__file__).resolve().parents[2]

def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()[:20]

def cache_name(src,cache):
    return cache/(src.stem+'-'+digest(src)+'.npz')

def logits(model,cache,match):
    params=rt.SessionOptions()
    params.intra_op_num_threads=2
    params.inter_op_num_threads=1
    core=rt.InferenceSession(str(model/'model_quantized.onnx'),sess_options=params,providers=['CPUExecutionProvider'])
    files=list((ROOT/'public/voices').rglob(match))
    files.sort(key=lambda f:(not f.name.startswith('d03-'),f.name))
    cache.mkdir(parents=True,exist_ok=True)
    t=time.monotonic()
    read=0
    for i,src in enumerate(files):
        target=cache_name(src,cache)
        if target.is_file():continue
        wav=sp.check_output(['ffmpeg','-v','error','-threads','1','-i',str(src),'-ac','1','-ar','16000','-f','f32le','pipe:1'])
        audio=np.frombuffer(wav,np.float32)
        speech=(audio-audio.mean())/np.sqrt(1e-7+audio.var())
        result=core.run(['logits'],{'input_values':speech[None,:]})[0][0]
        if not np.isfinite(result).all() or result.shape[1]!=39:raise ValueError(src)
        n=len(result)
        # 20 ms frames, true centre at 12.5 ms. Retain the local envelope
        # and a noise cue for constraining lip closures to the recording.
        win=audio[:n*320].reshape(-1,320)
        rms=np.sqrt((win**2).mean(axis=-1))
        hiss=np.sqrt(np.mean(np.diff(win,axis=1)**2,axis=-1))
        with target.with_suffix('.partial').open('wb') as f:
            np.savez_compressed(f,logits=result.astype(np.float16),rms=rms,hiss=hiss,frames=len(audio))
        target.with_suffix('.partial').replace(target)
        read+=1
        if not i%20:print(i,src.name,round(time.monotonic()-t,1),flush=True)
    print('Complete',len(files),'new',read,'seconds',round(time.monotonic()-t,1))

if __name__=='__main__':
    args=argparse.ArgumentParser(description=__doc__)
    args.add_argument('model',type=Path)
    args.add_argument('cache',type=Path)
    args.add_argument('--match',default='*.mp3')
    opt=args.parse_args()
    logits(opt.model,opt.cache,opt.match)
