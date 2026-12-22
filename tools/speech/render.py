"""Generate Red City voice clips offline. See README.md for environment setup."""
from pathlib import Path
import argparse
import json
import re
import subprocess as sp
from functools import cache
import tempfile

import numpy as np
from piper_tts import PiperVoice, SynthesisConfig
from vosk_tts import Model, Synth

PROJECT = Path(__file__).resolve().parents[2]

# Voice ID, speech tempo, tone offset in semitones.
CAST = {
    'Проводница': (2, 1.058, .59),
    'Машинист': ('dmitri', 1.077, .52),
    'Турист': (3, 1.056, .14),
    'Туристка': (1, 1.056, -.17),
    'Катя': (1, 1.074, .79),
    'Инструктор': ('dmitri',1.06,-.83),
    'Палыч': ('dmitri', .99, -.98),
    'Смотритель': (3, .995, -.86),
    'Громкая связь': (0, 1.061, .12),
    'Дежурный': ('denis', 1.072, .37),
    'Диспетчер': (2, 1.05, -.13),
    'Лента': (0, 1.071, 1.04),
    'Соперник': (3, 1.097, -.79),
    'Заправщик': (3, 1.048, -.51),
    'Сотрудница АЗС': (1, 1.058, .29),
    'Навигатор': (0, 1.084, .14),
    'Артист': ('denis', 1.016, 1.96),
    'Артистка': (2, 1.054, -.78),
    'Даня': (4, 1.07, 0.8),
    'Лида': (2, 1.055, 0.1),
    'Грач': ('dmitri', 1.044, -1.6),
    'Тоня': (0, 1.06, -1.1),
    'Соня': (1, 1.085, 0.8),
    'Ротор': ('denis', 0.975, -1.95),
    'Витя Плюс': (3, 1.10, 0.42),
    'Незнакомец': (3, 1.10, 0.42),
    'Семён': ('dmitri', 1.01, 1.14),
    'Полина': (1, 1.04, -0.5),
    'Марат': (3, 1.05, 0.3),
    'Тётя Зоя': (0, 1.04, -1.6),
    'Кассир': ('denis', 0.98, -1.25),
    'Зубр': ('dmitri', 1.06, -2.35),
    'Прохожая': (2, 1.09, 0.35),
    'Прохожий': ('dmitri', 1.04, 0.5),
    'Патруль': (4, 1.0, -2.35),
    'Бригада': ('denis', 1.057, -.36),
    'Вера': (2, 1.067, -.47),
    'Макс': (4, 1.065, -.9),
    'Мужчина': (3, 1.055, -.72),
    'Женщина': (1, 1.055, .15),
}

# The speech input may have phonetic accents and expanded written forms.
WORDS = {
    'Палыч': 'Па́лыч', 'Палыча': 'Па́лыча', 'Яранска': 'Яра́нска',
    'Звенигово': 'Звени́гово', 'Чебоксар': 'Чебокса́р',
    'Кокшага': 'Кокша́га', 'Сомбатхея': 'Сомбатхе́я', 'Чавайна': 'Чава́йна',
    'Эф Эм': 'эф эм', 'Йошкар-Оле': 'Йошка́р Оле́', 'Миша': 'Ми́ша',
    'Ремзика': 'Ре́мзика', 'Ремзавода': 'Ремзаво́да', 'Ремзаводе': 'Ремзаво́де',
    'Лида': 'Ли́да', 'Тоня': 'То́ня', 'Соня': 'Со́ня', 'Витя': 'Ви́тя',
    'Ураева': 'Ура́ева', 'водила': 'води́ла', 'Даня': 'Да́ня', 'Ротор': 'Ро́тор',
    'Вараксинский': 'Вара́ксинский', 'Кырли': 'Кырли́', 'Йывана': 'Йыва́на',
    'Кокшаги': 'Кокша́ги', 'Медведево': 'Медве́дево', 'Медведеве': 'Медве́деве',
    'подкоголями': 'подко́гольями', 'Брюгге': 'Брю́гге', 'Тише': 'Ти́ше',
    'к обочине': 'к обо́чине', 'Глаза': 'Глаза́', 'Кассир': 'Касси́р', 'Зою': 'Зо́ю', 'Салют': 'Салю́т',
    'Царьградском': 'Царьгра́дском', 'Кассира': 'Касси́ра', 'Марат': 'Мара́т',
    'Йошка': 'Йо́шка', 'Йошки': 'Йо́шки', 'Йошке': 'Йо́шке',
}


def pronunciation(text, vosk):
    text = text.replace('«', '').replace('»', '').replace('…', '...').replace(' — ', ', ')
    for token, reading in WORDS.items():
        text = re.sub(r'\b' + re.escape(token) + r'\b', reading, text)
    if vosk:
        text = re.sub(r'([аеёиоуыэюя])́', r'+\1', text, flags=re.I)
    return text


@cache
def engine(directory, name):
    if name == 'multi':
        return Synth(Model(model_path=str(directory / 'vosk-model-tts-ru-0.7-multi')))
    return PiperVoice.load(directory / (name + '.onnx'))


def phrase(samples, name, text, speed):
    if isinstance(name, int):
        return engine(samples, 'multi').synth_audio(
            pronunciation(text, True), name, speech_rate=speed, noise_level=.69, duration_noise_level=.45,
        ).tobytes()
    voice = engine(samples, name)
    style = SynthesisConfig(length_scale=1 / speed, sentence_silence=.095, noise_scale=.54, noise_w_scale=.34)
    return b''.join(chunk.audio_int16_bytes for chunk in voice.synthesize(pronunciation(text, False), style))


def generate(entry, samples, destination):
    speaker, words = entry['speaker'], entry['text']
    if entry['id'].startswith(('rail-', 'ticket-')):
        words = words.replace('Куяр','Куя́р').replace('Аксаматово','Аксама́тово')
        words = words.replace('Йошкар-Ола','Йошка́р Ола́').replace('Йошкар-Олу','Йошка́р Олу́')
        words = words.replace('Нолька','Но́лька').replace('до Лесной','до Лесно́й')
    if entry['id'].startswith('street-') and speaker in ('Пассажир', 'Пассажирка'):
        speaker = 'Прохожая' if entry['speaker']=='Пассажирка' else 'Прохожий'
    if entry.get('event') and entry['id'].startswith('alarm-'):
        if speaker == 'Охранник':
            name, tempo, tone = (4, 1.104, -2.13) if entry['id'][-1] == '0' else ('dmitri', 1.059, -.85)
        else:
            name, tempo, tone = CAST['Мужчина' if entry['gender'] == 'm' else 'Женщина']
            if entry['event'] == 'witness':
                name = 'dmitri' if entry['gender'] == 'm' else 2
                tone += 1.1
            tempo += -.103 if entry['event'] == 'freeze' else .06
    else:
        name, tempo, tone = CAST[speaker]
    if entry['id']=='street-refuel-m1':
        name,tempo,tone='dmitri',1.033,.53
    if entry['id'].startswith('street-river-ride') and entry['id'].endswith('1'):
        tempo += .089
        tone += .83
    if speaker in ('Прохожая', 'Прохожий'):
        # Alternate voices by conversation so nearby pairs need not sound alike.
        i = int(entry['id'][-1])
        if i % 2:
            name = 3 if speaker == 'Прохожий' else 1
            tone += 1.3
        if entry['id'].startswith(('street-danger', 'street-crash', 'street-get-out', 'street-ride-threat')):
            tempo += .06
    if entry['id'].startswith(('indoor-guest','indoor-receipt','indoor-queue','indoor-waiting','indoor-table','indoor-trail')):
        name = 2 if speaker == 'Женщина' else 'dmitri'
        tone += .86
    if entry['id'].startswith(('indoor-alarm', 'indoor-all')):
        tempo += .089
        tone += .7
    if entry['id'].startswith(('street-question', 'street-inspect', 'street-surrender', 'street-blockade', 'street-pursuit')):
        # Two patrol voices, with more urgency in moving radio calls.
        if int(entry['id'][-1]) % 2 and entry['id'] not in ('street-surrender-m1','street-blockade-m1'):
            name, tone = 'dmitri', -.98
        tempo += .116 if entry['id'].startswith(('street-pursuit', 'street-surrender')) else .076
    if speaker == 'Соперник':
        name, tone = [(3, -.83), ('denis', -1.41), ('dmitri', .73)][int(entry['id'][-1]) % 3]
        if entry['id'].startswith(('street-scuffle','street-new-group')):
            tempo -= .057
        if entry['id'].endswith('m1') or entry['id'] in ('street-scuffle-m4','street-refill-m0'):
            name,tone,tempo = 4, -.31, 1.034
        if entry['id'] in ('street-scuffle-m1','street-hold-fire-m2'):
            name,tone,tempo = 3, -.55, 1.013
            words = words.replace(', ', '! ')
    if entry['id'] == 'street-greetings-m2':
        name = 3
    # Leave space for the last consonants in short street lines.
    if entry['id']=='street-surrender-m0':
        name,tone,tempo='dmitri',-1.08,.947
        words='Руки на виду!'
    if entry['id'] in ('street-traffic-m2','street-witness-m0'):
        name,tone,tempo=3,.36,.982
    if entry['id']=='street-responder-m2':
        name,tone,tempo='dmitri',.43,.968
    if entry['id']=='street-greetings-m4':
        name,tone,tempo=3,-.56,.906
        words='До ры́нка пешко́м?'
    if words.endswith('!'):
        tone += .7
    if words.endswith('…'):
        tempo -= .08
    if entry['id'].startswith('nav-stop-') and entry.get('clear'):
        tempo = 1.017
    sound = phrase(samples, name, words, tempo)
    if len(sound) < 8000 or np.abs(np.frombuffer(sound, '<i2').astype('f')).max() < 500:
        raise ValueError(f'No speech in {entry["id"]}')
    # Keep consonants intact on small speakers, with a narrower band for phone calls.
    scale = 2 ** (tone / 12)
    chain = [f'asetrate={round(22050 * scale)}', 'aresample=22050', f'atempo={1/scale:.5f}']
    if entry['id'].startswith('radio-'):
        chain += ['highpass=f=114', 'lowpass=f=11800', 'equalizer=f=1260:g=2.2',
                  'equalizer=f=3150:g=1.6', 'acompressor=threshold=0.11:ratio=2.35:attack=6:release=126']
    elif speaker == 'Патруль' or (entry.get('remote') and speaker != 'Даня'):
        chain += ['highpass=f=210', 'lowpass=f=4950', 'equalizer=f=1650:g=2.6']
    else:
        chain += ['highpass=f=88', 'equalizer=f=2700:g=1.5']
    chain += ['acompressor=threshold=0.16:ratio=2:attack=10:release=90', 'loudnorm=I=-17:TP=-2.5:LRA=6']
    if entry['id'].startswith(('nav-', 'station-', 'rail-', 'ticket-')):
        # Match the spoken turn to the marker. Vosk leaves about 0.6 s
        # of idle time at each end. Trim only the outer edges of the clip.
        edge = 'silenceremove=start_periods=1:start_duration=0.012:start_threshold=-48dB:start_silence=0.064'
        chain += [edge, 'areverse', edge, 'areverse']
    with tempfile.TemporaryDirectory() as work:
        clip = Path(work) / 'speech.mp3'
        bitrate = '40k' if entry['id'].startswith(('nav-stop-', 'station-', 'rail-', 'ticket-')) else '56k'
        sp.run(['ffmpeg', '-loglevel', 'error', '-threads', '1', '-filter_threads', '1',
                '-f', 's16le', '-ar', '22050', '-ac', '1', '-i', 'pipe:0', '-af', ','.join(chain),
                '-ar', '24000', '-b:a', bitrate, '-write_xing', '1', str(clip)], input=sound, check=True)
        destination.write_bytes(clip.read_bytes())


def lines():
    # The in-game data is the single source of truth for both dialogue and audio.
    return json.loads(sp.check_output(['node', 'tools/speech/manifest.mjs'], cwd=PROJECT))


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('models', type=Path)
    parser.add_argument('--match', default='.')
    parser.add_argument('--force', action='store_true')
    args = parser.parse_args()
    clips = [c for c in lines() if re.search(args.match, c['id'])]
    if not clips:
        parser.error('No matching lines')
    for count, item in enumerate(clips, 1):
        output = PROJECT / 'public' / item['voice']
        if not output.is_file() or args.force:
            output.parent.mkdir(exist_ok=True, parents=True)
            print(f"{count}/{len(clips)} {item['id']} • {item['text']}", flush=True)
            generate(item, args.models, output)
