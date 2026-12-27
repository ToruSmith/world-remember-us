"""Import only local DUET media and recompute the 20-band animation envelope."""
import argparse
import json
import shutil
import subprocess
import zipfile
from pathlib import Path
from tempfile import TemporaryDirectory

import numpy as np

ROOT = Path(__file__).resolve().parent
MEDIA = ROOT / 'media'
IMAGES = 'wall-photo coffee-smile 2 3 13 15 16 18 24 26 bench profile reach whale'
FILES = ['song.m4a', 'song.lrc'] + [f'img/{name}.webp' for name in IMAGES.split()]


def analyze(folder):
    raw = subprocess.check_output([
        'ffmpeg', '-v', 'error', '-i', str(folder / 'song.m4a'),
        '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'
    ])
    samples = np.frombuffer(raw, '<f4')
    if abs(len(samples) / 16000 - 4165 / 30) > 0.25:
        raise ValueError('Expected the full 138.8 s DUET soundtrack')
    padded = np.pad(samples, (1024, 8192))
    window = np.hanning(2048)
    spectra = np.array([abs(np.fft.rfft(padded[i:i+2048] * window))
                        for i in np.arange(4165) * 16000 // 30])
    edges = np.geomspace(5, 950, 21).astype(int)
    rms = np.array([np.sqrt((spectra[:, x:y]**2).mean(1))
                    for x, y in zip(edges, edges[1:])]).T
    peak = np.maximum(np.percentile(rms, 98, axis=0), 1e-10)
    env = np.clip((rms / peak)**0.55, 0, 1)
    for i in range(1, len(env)):
        env[i] = np.maximum(env[i], env[i-1] * 0.84)
    data = json.dumps((env * 99).astype(int).tolist(), separators=(',', ':'))
    (folder / 'bands.json').write_text(data, encoding='utf8')


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('archive', nargs='?', type=Path)
    args = parser.parse_args()
    if args.archive:
        if MEDIA.exists():
            parser.error('Move duet/media aside before importing a new archive.')
        with TemporaryDirectory(dir=ROOT) as tmp, zipfile.ZipFile(args.archive) as z:
            staging = Path(tmp) / 'media'
            (staging / 'img').mkdir(parents=True)
            for name in FILES:
                with z.open('duet/' + name) as src, (staging / name).open('wb') as dst:
                    shutil.copyfileobj(src, dst)
            analyze(staging)
            staging.rename(MEDIA)
    else:
        if not MEDIA.is_dir():
            parser.error('Pass the path to World-Remember-Us-Duet-Project.zip')
        analyze(MEDIA)
    print('DUET media ready')
