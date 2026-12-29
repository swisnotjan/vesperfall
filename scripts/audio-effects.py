"""Montage sheet for the pre-recorded game effects. Requires FFmpeg and the source recordings.

No synthesizers: FFmpeg trims, balances and mixes takes, then the original PCM
segments are packed end-to-end so that even a very short key sound starts on time.
"""
from array import array
from concurrent.futures import ThreadPoolExecutor
from dataclasses import dataclass
import json
from pathlib import Path
import subprocess
import wave

BASE = Path(__file__).resolve().parents[1]
OUT = BASE / 'public/audio'
RAW = BASE / 'art/audio'
WORK = RAW / 'edits/fx'
WORK.mkdir(exist_ok=True, parents=True)
OUT.mkdir(exist_ok=True, parents=True)
RATE = 32000
LIBRARY = {
    p.stem: p for p in (RAW / 'packs').rglob('*')
    if not p.name.startswith('.') and p.suffix.lower() in {'.wav', '.ogg'}
}
LIBRARY.update({name: RAW / (name + '.wav') for name in ('blades', 'spells', 'omens', 'omens2', 'wardens', 'sigils', 'water')})


@dataclass(frozen=True)
class Take:
    name: str
    gain: float = 1.
    delay: int = 0       # ms
    start: float = 0.
    end: float = 0.
    speed: float = 1.


def cut(name, start, end, gain=1., delay=0, speed=1.):
    return Take(name, gain, delay, start, end, speed)


def s(name, gain=1., delay=0, speed=1.):
    return Take(name, gain, delay, speed=speed)


# Each line is a separate take, or a stack of recording layers at a chosen delay.
# The list order also sets the audio sprite order, useful for listening to a full pass.
EDIT = {
    'key': [[s('click_002', speed=.87)], [s('click_004', speed=.82)],
            [s('click_002', speed=.78)], [s('click_004', speed=.93)]],
    'miss': [[s('wood-small', speed=.78), s('bookClose', .5, 6, .84)]],
    'slash': [[cut('blades', 0, .5), s('swing', .34, 3, .81)],
              [cut('blades', 1.65, 2.13), s('swing2', .43, 4, .72)],
              [cut('blades', 3.30, 3.80), s('swing3', .38, 6, .8)],
              [cut('blades', 4.95, 5.39), s('swing', .43, 4, .67)]],
    'hit': [[s('impactPunch_heavy_000', .82), s('chop', .52, 4, .8), s('armor-light', .33, 14)],
            [s('impactPunch_heavy_001'), s('chainmail1', .49, 3), s('stones_04', .4, 10, .83)],
            [s('impactPunch_heavy_002'), s('dropLeather', .45, 4), s('chainmail2', .45, 16)],
            [s('impactPlate_heavy_001', .57, 8, .83), s('impactPunch_medium_002'), s('item_stone_01', .28, 16)]],
    'crit': [[cut('blades', 8.25, 9.82), s('impactMining_000', .68, 23), s('impactSoft_heavy_001', .75, 12)],
             [cut('blades', 8.25, 9.82, speed=.93), s('sword_clash.6', .49, 35, .76), s('impactPunch_heavy_001', .85, 8)]],
    'heavy': [[cut('spells', 7.18, 8.99), s('impactPlate_heavy_001', .7, 64, .62), s('stones_03', .5, 103, .84)],
              [cut('blades', 8.25, 9.82, speed=.73), s('impactBell_heavy_000', .47, 21, .71),
               s('impactPunch_heavy_000', .93, 18, .77)]],
    'dash': [[cut('blades', 6.60, 8.12)], [s('spell_fire_07', .9, speed=1.14), s('cloth2', .51)]],
    'block': [[s('sword_clash.1', .72, 0, .8), s('impactPlate_heavy_000', 1, 4)],
              [s('sword_clash.3', .76, 0, .78), s('impactMining_001', 1, 4, .83)]],
    'hurt': [[s('creature_hurt_01', .48, 36), s('impactPunch_heavy_001'), s('chainmail2', .6, 8)],
             [s('creature_hurt_02', .52, 41), s('impactPunch_heavy_002'), s('armor-light', .5, 12)]],
    'kill': [[s('creature_die_01', .47, 10), s('stones_03', .93), s('impactSoft_medium_000', .6)],
             [s('shade6', .42, 4), s('item_stone_01', .82, 16), s('impactPunch_medium_002', .72)],
             [s('mnstr7', .48, 10), s('stones_02', .89), s('impactSoft_heavy_001', .7)],
             [s('shade5', .48, 12), s('chainmail1', .64, 22), s('stones_04', .87)]],
    'fire': [[cut('spells', .005, 1.52)], [s('spell_fire_05', .73), cut('spells', .01, 1.38, .82, 8, .9)]],
    'ice': [[cut('spells', 2.36, 4.52)], [cut('spells', 2.36, 4.52, speed=1.11), s('spell_02', .5, 11)]],
    'lightning': [[cut('spells', 4.74, 5.17), cut('snaploop', 0, .62, .7, 5, 1.22),
                   s('crackleelectricityloop', .85, 36), s('spell_02', .65)],
                  [cut('spells', 4.74, 5.24), cut('snaploop', 2.5, 3.15, .66, 4, .82),
                   s('crackleelectricityloop', .8, 24), s('spell_02', .57, 30)]],
    'magic': [[cut('spells', 7.16, 9.22), s('spell_01', .46, 34)], [s('spell_01'), s('magic1', .49, 47)]],
    'heal': [[cut('spells', 9.63, 11.92), cut('omens', 2.96, 5.85, .62, 24)]],
    'combo': [[cut('omens', 2.98, 4.41, speed=1.08)], [cut('omens', 2.98, 4.42, speed=.95)]],
    'loot': [[cut('omens', 0, 1.91), s('coin', .43, 20)],
             [cut('omens', 0, 1.88, speed=.93), s('coin2', .49, 17)]],
    'equip': [[s('drawKnife2', .83, 6), s('metalClick', .74), s('armor-light', .61, 58)],
              [s('drawKnife3', .93, 8), s('chainmail2', .75, 22)]],
    'salvage': [[s('stones_02'), s('impactMining_001', .74, 3), s('item_coins_02', .47, 137)]],
    'level': [[cut('omens', 5.95, 8.92), cut('spells', 9.73, 11.84, .52, 75)]],
    'boss': [
        [cut('wardens', .02, 2.86), cut('omens', 8.94, 11.94, .57, 91)],
        [cut('wardens', 2.98, 5.70), cut('sigils', 2.17, 4.16, .38, 115)],
        [cut('wardens', 4.72, 7.98, speed=.8), cut('water', 1.45, 4.2, .62, 121),
         cut('sigils', 4.25, 6.24, .69)],
        [cut('wardens', 8.97, 11.94), s('impactMining_002', .47, 300, .68)],
        [cut('wardens', 11.98, 13.16), cut('spells', 2.35, 4.59, .54, 255, .76)],
        [cut('wardens', 13.01, 17.12), cut('sigils', 10.97, 13.20, .58, 31)],
    ],
    'fury': [[cut('omens2', 1.90, 3.91), s('impactBell_heavy_000', .62)]],
    'bell': [[cut('sigils', 10.99, 13.2), cut('omens', 8.97, 11.99, .61, 43),
              cut('spells', 7.16, 8.96, .75)]],
    'warn': [[cut('sigils', .16, 2.10)]],
    'roots': [[cut('sigils', 2.17, 4.19), s('impactPunch_heavy_001', .69, 19)]],
    'tide': [[cut('sigils', 4.30, 6.44), cut('spells', 4.84, 6.21, .64, 31),
              cut('water', 1.48, 3.34, .70, 70)]],
    'spawn': [[cut('sigils', 6.72, 8.41), s('shade5', .31, 310)]],
    'ward': [[cut('sigils', 8.59, 10.64), s('impactMetal_light_000', .37, 8)]],
    'bones': [[s('stones_02'), s('armor-light', .62, 17)], [s('chainmail1'), s('stones_03', .79, 10)]],
    'draw': [[s('sword.10', .74, 34, .83), s('clothBelt2', .92)]],
    'clear': [[cut('omens', 8.95, 11.94), cut('omens', 2.98, 5.84, .6, 206)]],
    'death': [[cut('omens2', 3.97, 7.85)]],
    'victory': [[cut('omens2', 7.91, 11.99)]],
    'select': [[s('metal-small1', .69, 5, .82), s('click_004', .9)]],
    'open': [[s('bookOpen', .69), s('bookFlip3', .75, 41), s('armor-light', .37, 19)]],
    'close': [[s('bookClose', speed=.91), s('bookFlip2', .43, 22, .97)]],
}
for bank, terrain in [('step', 'concrete'), ('stepLeaf', 'grass'), ('stepSnow', 'snow')]:
    EDIT[bank] = [[s(f'footstep_{terrain}_00{i}'), s(f'cloth{i+1}', .22, 8)] for i in range(3)]


def ff(*args):
    return subprocess.run(['ffmpeg', '-v', 'error', '-nostdin', '-y', *args], check=True,
                          capture_output=True).stdout


def piece(take):
    trim = [f'atrim=start={take.start}' + (f':end={take.end}' if take.end else ''), 'asetpts=PTS-STARTPTS',
            f'aresample={RATE}']
    if take.speed != 1.:
        trim += [f'asetrate={round(take.speed*RATE)}', f'aresample={RATE}']
    pcm = array('h', ff('-i', LIBRARY[take.name], '-af', ','.join(trim),
                        '-ac', '1', '-f', 's16le', 'pipe:1'))
    peak = max(abs(min(pcm)), max(pcm))
    start = next(i for i, n in enumerate(pcm) if abs(n) > peak * .015)
    end = next(i for i, n in enumerate(reversed(pcm)) if abs(n) > peak * .004)
    a, b = max(0, start - 100), min(len(pcm), len(pcm) - end + 340)
    assert b > a
    return pcm[a:b], peak


def store(p, samples):
    with wave.open(str(p), 'wb') as out:
        out.setparams((1, 2, RATE, 0, 'NONE', ''))
        out.writeframes(samples)


def prepare(key):
    k, i = key
    args, mix, parts = [], [], []
    for j, t in enumerate(EDIT[k][i]):
        stem = WORK / f'part-{k}-{i}-{j}.wav'
        pcm, peak = piece(t)
        store(stem, pcm.tobytes())
        parts.append(stem)
        args += ['-i', stem]
        duration = len(pcm) / RATE
        fade = min(.085 if duration > .8 else .025, duration * .12)
        mix.append(f'[{j}:a]volume={t.gain*15000/peak:.7f},'
                   f'afade=t=in:d=0.0007,afade=t=out:st={duration-fade:.6f}:d={fade:.6f},'
                   f'adelay={t.delay}[x{j}]')
    mix.append(''.join(f'[x{j}]' for j in range(len(parts))) + f'amix=inputs={len(parts)}:normalize=0')
    source = array('h', ff(*args, '-filter_complex', ';'.join(mix), '-f', 's16le', 'pipe:1'))
    for stem in parts:
        stem.unlink()
    peak = max(abs(min(source)), max(source))
    assert 0 < peak < 32767, (key, peak)
    # Match the most prominent 40 ms of each recording while leaving headroom.
    square = [x*x for x in source]
    span = min(len(source), RATE//25)
    rms = max((sum(square[j:j+span])/span)**.5 for j in range(0, len(source)-span+1, 120))
    gain = min(27900 / peak, 5900 / rms)
    rendered = WORK / f'{k}-{i}.wav'
    store(rendered, source.tobytes())
    encoded = ff('-i', rendered, '-af', f'volume={gain:.6f}', '-f', 's16le', 'pipe:1')
    store(rendered, encoded)
    return key, encoded


if __name__ == '__main__':
    entries = {}
    atlas = bytearray()
    tasks = [(cue, i) for cue, variants in EDIT.items() for i in range(len(variants))]
    with ThreadPoolExecutor(4) as pool:
        for (cue, variation), pcm in pool.map(prepare, tasks):
            samples = len(pcm)//2
            entries.setdefault(cue, []).append([len(atlas)//2, samples])
            atlas.extend(pcm)
    # Keep the long tails of the three Sound recordings intact. The same
    # cuts play in the Web Audio sprite and in the individual fallback MP3s.
    for cue, db in [('penny', 6), ('curtain', 6), ('debt', 2)]:
        pcm = ff('-i', RAW / f'{cue}.wav', '-af', f'volume={db}dB',
                 '-ac', '1', '-ar', str(RATE), '-f', 's16le', 'pipe:1')
        entries[cue] = [[len(atlas)//2, len(pcm)//2]]
        atlas.extend(pcm)
    store(WORK.parent / 'cues.wav', atlas)
    ff('-i', WORK.parent / 'cues.wav', '-compression_level', '8', OUT / 'cues.flac')
    (OUT / 'cues.json').write_text(json.dumps({'rate': RATE, 'takes': entries}, separators=(',', ':'))+'\n', 'utf8')
    print(f'{len(entries)} events, {sum(map(len, entries.values()))} takes, {len(atlas)/RATE/2:.2f} s')
