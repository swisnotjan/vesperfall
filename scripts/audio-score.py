"""Edit existing recordings into loopable game assets. Requires FFmpeg and the source WAVs."""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import json
import re
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / 'art/audio'
DEST = ROOT / 'public/audio'
WORK = SOURCE / 'edits'
DEST.mkdir(parents=True, exist_ok=True)
WORK.mkdir(parents=True, exist_ok=True)

# End overlap, overlap at the break between phrases, gain of the second phrase.
# Preserve the downbeat on percussion-led pieces. Phase joins follow whole bars.
MUSIC = {
    'abbey': (1.5, 0, 0),
    'forest': (3, 0, 0),
    'crypt': (2.5, 2.5, 1),
    'forge': (2.5, 2.5, 3.5),
    'frost': (10/3, 10/3, 0),
    'moon': (3, 0, 0),
    'boss': (0, 0, 0),
}
AMBIENCE = ('rain', 'grove', 'water', 'lava', 'wind', 'nave')


def ff(*args):
    return subprocess.run(['ffmpeg', '-hide_banner', '-nostdin', '-y', *args],
                          capture_output=True, check=True, encoding='utf-8', errors='replace').stderr


def edit(name):
    music = name in MUSIC
    overlap, join, db = MUSIC.get(name, (2, 0, 0))
    src = SOURCE / f'{name}.wav'
    dst = DEST / f'{name}.mp3'
    rendered = WORK / f'{name}.wav'
    assembled = WORK / f'{name}-cut.wav'
    filters = []
    feed = '[0:a]'
    if join:
        filters += [
            f'{feed}asplit=2[a][b]',
            '[a]atrim=end=60,asetpts=PTS-STARTPTS[first]',
            f'[b]atrim=start=60,asetpts=PTS-STARTPTS,volume={db}dB[next]',
            f'[first][next]acrossfade=d={join:.7f}:c1=qsin:c2=qsin[cut]',
        ]
        feed = '[cut]'
    if overlap:
        filters += [
            f'{feed}asplit=2[c][d]',
            f'[c]atrim=start={overlap:.7f},asetpts=PTS-STARTPTS[body]',
            f'[d]atrim=end={overlap:.7f},asetpts=PTS-STARTPTS[head]',
            f'[body][head]acrossfade=d={overlap:.7f}:c1=qsin:c2=qsin[loop]',
        ]
        feed = '[loop]'
    else:
        filters += [
            f'{feed}afade=t=in:d=0.002,areverse,afade=t=in:d=0.022,areverse[loop]',
        ]
        feed = '[loop]'
    # Keep isolated close-miked drops from masking the quiet ambiance around them.
    trim = 'alimiter=limit=0.065:attack=2:release=40:level=false:latency=true,' if name == 'rain' else ''
    filters += [f'{feed}highpass=f={32 if name == "lava" else 24},{trim}aresample=32000[mix]']
    ff('-i', src, '-filter_complex', ';'.join(filters), '-map', '[mix]', '-c:a', 'pcm_f32le', assembled)
    meter = ff('-i', assembled, '-af', 'loudnorm=print_format=json', '-f', 'null', '-')
    measured = json.loads(re.search(r'\{\s*"input_i".*?\}', meter, flags=re.DOTALL).group(0))
    loudness, peak = float(measured['input_i']), float(measured['input_tp'])
    target = (-17.5 if name == 'boss' else -18.5) if music else -22.0
    gain = min(-1.7 - peak, target - loudness)
    ff('-i', assembled, '-af', f'volume={gain:.2f}dB', '-c:a', 'pcm_s16le', rendered)
    ff('-i', rendered, '-map_metadata', '-1', '-codec:a', 'libmp3lame',
       '-q:a', '3' if music else '5', '-write_xing', '1', dst)
    assembled.unlink()
    print(f'{name:>8} {loudness:5.1f} -> {loudness+gain:5.1f} LUFS  peak {peak+gain:5.1f} dBTP  '
          f'{dst.stat().st_size/1024:7.1f} KiB', flush=True)


if __name__ == '__main__':
    with ThreadPoolExecutor(3) as pool:
        list(pool.map(edit, sys.argv[1:] or [*MUSIC, *AMBIENCE]))
