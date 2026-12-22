"""Decode the complete manifest and optionally flag clips for human listening."""
import argparse
import difflib
import json
import re
import subprocess as sp
from pathlib import Path
import numpy as np
from render import lines, PROJECT


def normalized(text):
    return ' '.join(re.findall('[а-я]+', text.lower().replace('ё', 'е')))


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--asr', type=Path)
    parser.add_argument('--match', default='.')
    args = parser.parse_args()
    if args.asr:
        from vosk import Model, KaldiRecognizer, SetLogLevel
        SetLogLevel(-1)
        model = Model(str(args.asr))
    seconds = []
    for line in lines():
        if not re.search(args.match, line['id']):
            continue
        pcm = sp.check_output(['ffmpeg', '-xerror', '-loglevel', 'error', '-i',
                               PROJECT / 'public' / line['voice'], '-ar', '16000', '-f', 's16le', 'pipe:1'])
        audio = np.frombuffer(pcm, '<i2').astype('f') / 32768
        if len(audio) < 4000 or np.mean(audio ** 2) < 1e-5 or abs(audio).max() >= 1:
            raise ValueError(f'Check level and duration of {line["voice"]}')
        duration = len(audio) / 16000
        seconds.append(duration)
        if args.asr:
            recognizer = KaldiRecognizer(model, 16000)
            recognizer.AcceptWaveform(pcm)
            guess = json.loads(recognizer.FinalResult())['text']
            score = difflib.SequenceMatcher(None, normalized(line['text']), normalized(guess)).ratio()
            print(f'{score:.3f} {line["id"]} {duration:.1f} {line["text"]} | {guess}', flush=True)
    print(f'{len(seconds)} clips, total {sum(seconds):.1f}s, range {min(seconds):.1f}–{max(seconds):.1f}s')
