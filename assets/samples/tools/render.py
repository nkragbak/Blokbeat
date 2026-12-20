#!/usr/bin/env python3
# Renders sampled instruments for Blokbeat from FluidR3_GM.sf2 (MIT) with fluidsynth.
import os, struct, subprocess, sys, numpy as np

SF2 = '/usr/share/sounds/sf2/FluidR3_GM.sf2'
OUT = sys.argv[1]
TMP = sys.argv[2]
ONLY = sys.argv[3:]   # optional: render only these instruments ('drums' for the kit)
SR = 44100

# name: (program, lo, hi, step, hold, tail, stereo, velocity)
INST = {
  'flygel':  (0,  45, 93, 3, 4.5, 1.5, True, 100),
  'strings': (48, 45, 81, 3, 7.0, 1.2, True, 100),
  'aguitar': (25, 39, 81, 3, 4.0, 1.0, False, 100),
  'nylon':   (24, 39, 93, 3, 3.5, 1.0, False, 100),
  'bguitar': (33, 30, 60, 3, 3.0, .6, False, 105),
  'marimba': (12, 57, 93, 3, 2.0, .6, False, 100),
}
DRUMS = [36, 45, 37, 38, 39, 42, 46]   # kick, tom, rim (side stick), snare, clap, closed hh, open hh

def vlq(n):
  b = [n & 0x7f]; n >>= 7
  while n: b.insert(0, (n & 0x7f) | 0x80); n >>= 7
  return bytes(b)

def midi(path, ch, prog, note, vel, hold, tail):
  tps = 960  # ticks per quarter at 120 bpm -> 1920 ticks/s
  ev = b''
  if prog is not None: ev += vlq(0) + bytes([0xC0 | ch, prog])
  ev += vlq(0) + bytes([0x90 | ch, note, vel])
  ev += vlq(int(hold * 1920)) + bytes([0x80 | ch, note, 0])
  ev += vlq(int(tail * 1920)) + bytes([0xB0 | ch, 7, 100])   # dummy event so the release tail is rendered
  ev += vlq(0) + b'\xff\x2f\x00'
  with open(path, 'wb') as f:
    f.write(b'MThd' + struct.pack('>IHHH', 6, 0, 1, tps))
    f.write(b'MTrk' + struct.pack('>I', len(ev)) + ev)

def render(mid):
  raw = mid[:-4] + '.raw'
  subprocess.run(['fluidsynth', '-ni', '-q', '-R', '0', '-C', '0', '-g', '1.0', '-r', str(SR),
                  '-O', 'float', '-T', 'raw', '-F', raw, SF2, mid], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
  return np.fromfile(raw, dtype='<f4').reshape(-1, 2)

def encode(x, path, stereo):
  if not stereo: x = x.mean(axis=1, keepdims=True)
  raw = os.path.join(TMP, 'enc.raw'); x.astype('<f4').tofile(raw)
  subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', str(x.shape[1]), '-i', raw,
                  '-c:a', 'libmp3lame', '-b:a', '128k' if stereo else '96k', path], check=True)

def trim(x, start_thr=1e-4, end_db=-60):
  a = np.abs(x).max(axis=1)
  on = np.argmax(a > start_thr); on = max(0, on - 32)
  pk = a.max(); live = np.nonzero(a > pk * 10 ** (end_db / 20))[0]
  end = min(len(x), live[-1] + 1 + int(.05 * SR))
  x = x[on:end].copy()
  f = min(len(x), int(.08 * SR)); x[-f:] *= np.linspace(1, 0, f)[:, None]
  return x

def job(name, items, stereo):
  d = os.path.join(OUT, name); os.makedirs(d, exist_ok=True)
  clips = {k: trim(v) for k, v in items.items()}
  if name == 'drums':   # each drum at full scale; the app sets the balance between them
    clips = {k: v * (.89 / np.abs(v).max()) for k, v in clips.items()}
  else:                 # every note equally loud over its first 0.4 s, then one shared gain to .89 peak
    clips = {k: v / np.sqrt((v[:int(.4 * SR)] ** 2).mean()) for k, v in clips.items()}
    g = .89 / max(np.abs(v).max() for v in clips.values()); clips = {k: v * g for k, v in clips.items()}
  for k, v in clips.items(): encode(v, os.path.join(d, f'{k}.mp3'), stereo)
  print(name, len(clips), 'files, longest', round(max(len(v) for v in clips.values()) / SR, 2), 's')

os.makedirs(TMP, exist_ok=True)
for name, (prog, lo, hi, step, hold, tail, stereo, vel) in INST.items():
  if ONLY and name not in ONLY: continue
  items = {}
  for p in range(lo, hi + 1, step):
    m = os.path.join(TMP, f'{name}_{p}.mid'); midi(m, 0, prog, p, vel, hold, tail); items[p] = render(m)
  job(name, items, stereo)
if ONLY and 'drums' not in ONLY: sys.exit()
items = {}
for k, p in enumerate(DRUMS):
  m = os.path.join(TMP, f'drum_{k}.mid'); midi(m, 9, None, p, 110, .1, 2.5); items[k] = render(m)
job('drums', items, False)
