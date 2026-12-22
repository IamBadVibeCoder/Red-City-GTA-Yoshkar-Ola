"""Generate and validate the Russian speech in Кокшага Блюз.

Use the same local TTS environment and models as render.py.
python tools/speech/blues.py /path/to/voices
python tools/speech/blues.py /path/to/voices --verify
"""
import argparse
import json
from pathlib import Path
import re
import subprocess as sp
import tempfile

import numpy as np
from render import phrase, PROJECT, WORDS

# Native voices, tempo, tone offset and formant emphasis vary by character.
# The same actor has a consistent voice in world, radio, cassette and calls.
cast = {
    'max': (4, 1.061, -.43, 1750),
    'brother': (4, 1.006, -1.54, 1400),
    'dymar': (3, 1.118, .72, 2820),
    'bashnya': ('dmitri', .957, -1.74, 1390),
    'radik': ('denis', 1.115, .45, 1930),
    'markel': ('denis', .978, -1.39, 2220),
    'lesnik': ('dmitri', 1.008, -.14, 1470),
    'voron': (3, 1.083, -.87, 1810),
    'nina_pvz': (2, 1.102, .35, 2490),
    'katya_stream': (1, 1.104, .66, 2270),
    'mayor_strizh': ('dmitri', 1.09, -.92, 1750),
    'sanya_chop': (4, 1.119, 1.29, 2640),
    'timur_courier': ('denis', 1.129, 1.76, 2540),
    'pasha_drone': ('denis', 1.053, 1.25, 1730),
    'igor_plem': (3, 1.133, 1.74, 1900),
    'kirill_lawyer': (3, 1.067, -.41, 2760),
    'olga_energy': (0, 1.053, -.46, 2350),
    'rustam_truck': ('dmitri', 1.057, .75, 2350),
    'arthur_chop_guard': (4, 1.093, -1.87, 2500),
    'doc_lebedev': (3, 1.032, -1.16, 2150),
    'zhora_dj': ('denis', 1.06, -.46, 2270),
    'borya_boat': ('dmitri', .984, .59, 2020),
    'uncle_vova': (3, .963, -1.71, 1530),
    'sveta_buh': (2, 1.008, -1.18, 2110),
    'kostya_drift': (4, 1.103, 1.88, 2250),
}
WORDS.update({
    'Руэм': 'Руэ́м', 'Руэма': 'Руэ́ма', 'Руэме': 'Руэ́ме',
    'Семёновку': 'Семёновку', 'Ширяйково': 'Ширя́йково',
    'Кокшагин': 'Кокша́гин', 'Кокшагина': 'Кокша́гина', 'Кокшагиным': 'Кокша́гиным',
    'Кокшайском': 'Кокша́йском', 'Кокшайский': 'Кокша́йский',
    'Волгой': 'Во́лгой', 'Казанском': 'Каза́нском',
    'Стрижов': 'Стрижо́в', 'Стрижова': 'Стрижо́ва', 'Гомзове': 'Го́мзове',
    'Маркел': 'Ма́ркел', 'Маркела': 'Ма́ркела', 'Маркелу': 'Ма́ркелу',
    'Маркелом': 'Ма́ркелом', 'Маркелов': 'Ма́ркелов',
    'Радика': 'Ради́ка', 'Радик': 'Ради́к', 'Радику': 'Ради́ку',
    'Дымарь': 'Дыма́рь', 'Дымаря': 'Дымаря́', 'Рашпиль': 'Ра́шпиль',
    'Чавайна': 'Чава́йна', 'Йошкар-Ола': 'Йошка́р Ола́', 'Йошкар-Олу': 'Йошка́р Олу́',
    'ПВЗ': 'пэ вэ зэ', 'ЧОП': 'чоп', 'СМС': 'эс эм эс',
})


def takes():
    cmd = "import {recordings} from './src/blues/speech.js';console.log(JSON.stringify(recordings()))"
    return json.loads(sp.check_output(['node', '--input-type=module', '-e', cmd], cwd=PROJECT))


def synth(line, directory, dest):
    role = line['who'].removeprefix('char_')
    voice, speed, tone, eq = cast[role]
    mood = line['emotion']
    cue = line['scene_slot']
    if cue == 'combat_callout' or mood in ('furious','fierce','urgent','angry','panicked','excited','livid','desperate','alarmed'):
        tone += .76
        speed += .054
    elif mood in ('solemn','quiet','tired','grave','weary','broken','nostalgic','touched','hollow','whisper','moved','whispering'):
        speed -= .056
        tone -= .35
    elif mood in ('cheerful','warm','pleased','amused','relieved','hopeful','ecstatic'):
        tone += .51
    spoken = line['text'].replace('«В»','«вэ»').replace('«Б»','«бэ»')
    audio = phrase(directory, voice, spoken, speed)
    wave = np.frombuffer(audio, '<i2').astype('f')
    if len(wave) < 4000 or np.abs(wave).max() < 500:
        raise ValueError(f"No audio {line['id']}")
    factor = 2 ** (tone / 12)
    edge = 'silenceremove=start_periods=1:start_duration=0.012:start_threshold=-48dB:start_silence=0.068'
    filters = [edge, 'areverse', edge, 'areverse',
               f'asetrate={round(22050*factor)}', 'aresample=22050', f'atempo={1/factor:.5f}']
    if cue == 'news' or role == 'zhora_dj':
        filters += ['highpass=f=105', 'lowpass=f=9000', 'equalizer=f=1260:g=2.2',
                    'acompressor=threshold=0.11:ratio=2.35:attack=6:release=126']
    elif line.get('remote'):
        filters += ['highpass=f=222', 'lowpass=f=5060', 'equalizer=f=1610:g=2.45']
    else:
        filters += ['highpass=f=83', 'equalizer=f=2710:g=1.28']
    filters += [f'equalizer=f={eq}:g=1.6', 'acompressor=threshold=0.16:ratio=2:attack=10:release=90',
                'loudnorm=I=-17:TP=-2.6:LRA=6']
    with tempfile.TemporaryDirectory() as work:
        clip = Path(work)/'voice.mp3'
        sp.run(['ffmpeg', '-loglevel', 'error', '-threads', '1', '-filter_threads', '1',
                '-f', 's16le', '-ar', '22050', '-ac', '1', '-i', 'pipe:0', '-af', ','.join(filters),
                '-ar', '24000', '-b:a', '40k', '-write_xing', '1', str(clip)], input=audio, check=True)
        dest.write_bytes(clip.read_bytes())


def verify(line, dest, asr):
    pcm = sp.check_output(['ffmpeg', '-xerror', '-loglevel', 'error', '-i', dest, '-ar', '16000', '-ac', '1', '-f', 's16le', 'pipe:1'])
    wave = np.frombuffer(pcm,'<i2').astype('f') / 32768
    if len(wave) < 4000 or np.mean(wave**2)<1e-5 or abs(wave).max()>=1:
        raise ValueError(f"Check level or duration {dest}")
    if asr:
        from vosk import KaldiRecognizer
        import difflib
        rec = KaldiRecognizer(asr, 16000)
        rec.AcceptWaveform(pcm)
        words = json.loads(rec.FinalResult())['text']
        norm = lambda t: ' '.join(re.findall('[а-я]+',t.lower().replace('ё','е')))
        match = difflib.SequenceMatcher(None,norm(line['text']),norm(words)).ratio()
        print(f"{match:.3f} {line['id']} {line['text']} | {words}",flush=True)
    return len(wave)/16000


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('models',type=Path)
    parser.add_argument('--verify',action='store_true')
    parser.add_argument('--match',default='.')
    parser.add_argument('--force',action='store_true')
    parser.add_argument('--asr',action='store_true')
    args=parser.parse_args()
    asr=None
    if args.asr:
        from vosk import Model, SetLogLevel
        SetLogLevel(-1)
        asr=Model(str(args.models/'vosk-model-small-ru-0.22'))
    total=0
    size=0
    count=0
    for line in takes():
        if not re.search(args.match,line['id']):continue
        dest=PROJECT/'public'/line['voice']
        if not args.verify and not args.asr and (args.force or not dest.exists()):
            dest.parent.mkdir(parents=True,exist_ok=True)
            print(line['id'],line['speaker'],flush=True)
            synth(line,args.models,dest)
        if args.verify or asr:
            total+=verify(line,dest,asr)
        count+=1
        size+=dest.stat().st_size
    print(count,'clips',size,'bytes',round(total,1),'seconds')
