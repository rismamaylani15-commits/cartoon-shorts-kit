# From the Ricks Clips kit by Mr omi (MIT licence, see LICENSE-mr-omi at the repository root): templates/sound_kit/find_sound.py, copied unchanged below this line.
"""Find a sound: search your library, or make it with earshot.
    python templates/sound_kit/find_sound.py glass break            sound effects whose path has every word
    python templates/sound_kit/find_sound.py --music comedy piano   music tracks
Prints the best 25 matches (shortest path first). Put a unique part of the file name into cues.json "clips".

EARSHOT (CB 2026-12-13: "gunakan juga earshot untuk membuat musik latar dan sfx"): earshot (github.com/Leonxlnx/earshot, MIT) renders
every sound from code on the CPU, no library files needed:   pip install "earshot @ git+https://github.com/Leonxlnx/earshot"
    python templates/sound_kit/find_sound.py --earshot sfx   episodes/<name>                 fill cues.json "clips" with earshot sounds
    python templates/sound_kit/find_sound.py --earshot music episodes/<name> [--mood ceria]  compose the music bed, set cues.json "music"
    python templates/sound_kit/find_sound.py --earshot all   episodes/<name> [--mood ceria]  both
Then run mix.py as always (it takes a file path in "file" and "theme").

sfx: every clip whose "file" is still a placeholder ("<...>") or that has an "earshot" key is rendered into <film>/sound/earshot/<key>.wav.
     The words are clip["earshot"] (words such as "a heavy wooden door slams" or an id such as "door/shut"), else the key itself
     ("door_slam" -> "door slam"; "amb_<place>" -> "<place> ambience"). A bed clip (raw: 1) is rendered as a 30 s seamless loop.
     --force renders the earshot clips again (new takes: --seed N).
music: earshot ships no music, so this composes one: a chord progression played by earshot's learned and synthesised instruments
     (piano, kalimba, marimba, pizzicato, harp, guitar, string and warm pads, upright and synth bass, acoustic drums), in three sections that
     match mix.py's default sections (statement from 0 s, a darker low part from 30 s, the return). Moods: """
import os, io, sys, json, math
import numpy as np
import soundfile as sf
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))


SR = 48000
NOTE = {n: i for i, n in enumerate(['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'])}
# mood: tempo, key, scale, progression (scale degrees, 0-based, of the chord roots), instruments, drum pattern (16 steps per bar: k kick, s snare, h hat, t shaker)
MOODS = {
    'ceria':   dict(bpm=112, key='C', minor=False, prog=[0, 4, 5, 3], lead='pluck/kalimba', keys='note/marimba', pad='pad/warm', bass='note/upright_bass',
                    drums=['k.h.s.h.k.k.s.h.', '..t...t...t...t.'], density=.7),
    'lucu':    dict(bpm=126, key='F', minor=False, prog=[0, 3, 4, 0], lead='note/pizzicato', keys='note/xylophone', pad=None, bass='note/pluck_bass',
                    drums=['k...s...k.k.s...', 't.t.t.t.t.t.t.t.'], density=.8),
    'tegang':  dict(bpm=96, key='D', minor=True, prog=[0, 5, 3, 4], lead='note/felt_piano', keys=None, pad='pad/strings', bass='note/sub_bass',
                    drums=['k.......k.......', '....h.......h...'], density=.35),
    'sedih':   dict(bpm=70, key='A', minor=True, prog=[0, 5, 2, 6], lead='note/felt_piano', keys='note/harp', pad='pad/strings', bass='note/upright_bass',
                    drums=None, density=.4),
    'misteri': dict(bpm=84, key='E', minor=True, prog=[0, 3, 0, 5], lead='note/celesta', keys='note/glockenspiel', pad='pad/air', bass='note/round_bass',
                    drums=['k.........k.....', '......t.......t.'], density=.45),
    'epik':    dict(bpm=100, key='C', minor=True, prog=[0, 5, 2, 6], lead='note/grand_piano', keys='note/harp', pad='pad/strings', bass='note/upright_bass',
                    drums=['k.k.s..kk.k.s...', 'h.h.h.h.h.h.h.h.'], density=.6),
}
__doc__ += ', '.join(MOODS) + '.'
DRUM = {'k': ('kick/soft', -2), 's': ('snare/brush', -6), 'h': ('hat/closed', -14), 't': ('shaker/tick', -12)}


def es():
    try:
        from earshot import sounds
        from earshot.make import make
        return sounds, make
    except ImportError:
        raise SystemExit('earshot is not installed: pip install "earshot @ git+https://github.com/Leonxlnx/earshot"')


def load(ep):
    p = os.path.join(ep, 'sound', 'cues.json')
    if not os.path.exists(p):
        raise SystemExit('no %s yet: run  python templates/sound_kit/start_cues.py %s' % (p, ep))
    return p, json.load(io.open(p, encoding='utf-8'))


def save(p, J):
    io.open(p, 'w', encoding='utf-8').write(json.dumps(J, indent=1, ensure_ascii=False))


def words_for(key, c):
    if c.get('earshot'): return c['earshot']
    if key.startswith('amb_'): return key[4:].replace('_', ' ') + ' ambience'
    return key.replace('_', ' ')


def sfx(ep, force=False, seed=0):
    _, make = es()
    p, J = load(ep); out = os.path.join(os.path.abspath(ep), 'sound', 'earshot'); os.makedirs(out, exist_ok=True); n = 0
    for key, c in J.get('clips', {}).items():
        if '<' not in str(c.get('file', '<')) and 'earshot' not in c: continue
        f = os.path.join(out, key + '.wav')
        if os.path.exists(f) and not force:
            c['file'] = f; continue
        bed = bool(c.get('raw'))
        w = words_for(key, c); want, sound = (None, w) if '/' in w and ' ' not in w else (w, None)
        r = make(want, f, sound=sound, seed=seed, dur=30 if bed else None, loop=True if bed else None)
        c['file'] = f; c['earshot'] = w; n += 1
        print('%-22s %-34s -> %s' % (key, w, r.get('sound', '') if isinstance(r, dict) else ''))   # earshot's pick; name an id in "earshot" to change it
    save(p, J); print('%d clips rendered by earshot into %s' % (n, out))


# ---------------------------------------------------------------- music
_cache = {}
def sample(sounds, sid, seed=0, base='C4'):
    """One take of an instrument at the base note (tonal) or as it is (drums), stereo float, cached. Notes are moved from it by at most an octave."""
    k = (sid, seed, base)
    if k not in _cache:
        try: y, m = sounds.render(sid, seed=seed, pitch=base)
        except Exception: y, m = sounds.render(sid, seed=seed)
        y = np.asarray(y, float); y = np.stack([y, y], 1) if y.ndim == 1 else y
        _cache[k] = y / (np.abs(y).max() + 1e-9)
    return _cache[k]


def shift(y, semis):   # varispeed to the note (also shortens / lengthens it, as a sampler does)
    if not semis: return y
    r = 2 ** (semis / 12.); n = int(len(y) / r); t = np.arange(n) * r
    return np.stack([np.interp(t, np.arange(len(y)), y[:, c]) for c in (0, 1)], 1)


def put(buf, y, t, gain_db, length=None, pan=0.):
    i = int(t * SR)
    if i >= len(buf): return
    if length: y = y[:int(length * SR)].copy(); k = min(len(y) // 3, int(.08 * SR)); y[-k:] *= np.linspace(1, 0, k)[:, None] if k else 1
    y = y[:len(buf) - i] * 10 ** (gain_db / 20.)
    a = (pan + 1) * math.pi / 4; buf[i:i + len(y), 0] += y[:, 0] * math.cos(a) * 1.414; buf[i:i + len(y), 1] += y[:, 1] * math.sin(a) * 1.414


def compose(mood, seconds, seed=1):
    sounds, _ = es(); M = MOODS[mood]; rnd = np.random.default_rng(seed)
    beat = 60. / M['bpm']; bar = 4 * beat; nbars = int(math.ceil(seconds / bar)) + 1
    scale = [0, 2, 3, 5, 7, 8, 10] if M['minor'] else [0, 2, 4, 5, 7, 9, 11]; root = NOTE[M['key']] - 12 * (NOTE[M['key']] > 6)   # semitones from C4
    deg = lambda d: root + scale[d % 7] + 12 * (d // 7)
    buf = np.zeros((int((nbars * bar + 4) * SR), 2))
    motif = [int(x) for x in rnd.integers(0, 5, 8)]; rhythm = [0, 1, 1.5, 2, 3, 3.5] if M['density'] > .5 else [0, 1.5, 2, 3]
    for b in range(nbars):
        t0 = b * bar; sec = 'low' if 30 <= t0 < 30 + 8 * bar else 'main'; chord = M['prog'][b % len(M['prog'])]; tones = [chord, chord + 2, chord + 4]
        if M['pad']: put(buf, shift(sample(sounds, M['pad'], base='C3'), deg(chord)), t0, -10 if sec == 'main' else -8, length=bar + .3)
        if M['bass']:
            for q in ([0, 2] if M['density'] > .5 else [0]): put(buf, shift(sample(sounds, M['bass'], base='C2'), deg(chord)), t0 + q * beat, -6, length=beat * 1.8)
        if M['keys'] and sec == 'main':
            for q in range(4): put(buf, shift(sample(sounds, M['keys'], seed=q % 2), deg(tones[q % 3]) + (12 if q % 2 else 0)), t0 + q * beat + beat / 2, -16, length=beat, pan=-.35)
        if b % 4 != 3 or sec == 'low':   # the lead rests every fourth bar: room for the voice
            for j, q in enumerate(rhythm):
                if rnd.random() > M['density'] + .25: continue
                d = tones[motif[(b * len(rhythm) + j) % 8] % 3] + (7 if motif[j % 8] > 3 else 0) - (7 if sec == 'low' else 0)
                put(buf, shift(sample(sounds, M['lead'], seed=j % 3), deg(d)), t0 + q * beat, -9 if sec == 'main' else -13, length=beat * 1.6, pan=.25)
        if M['drums'] and sec == 'main' and b > 0:
            for row in M['drums']:
                for st, ch in enumerate(row):
                    if ch in DRUM: sid, g = DRUM[ch]; put(buf, sample(sounds, sid, seed=st % 3), t0 + st * beat / 4 + rnd.normal(0, .004), g - 6 + rnd.normal(0, 1), pan=.15 if ch in 'ht' else 0)
    buf = buf[:int(seconds * SR)]; k = int(2 * SR); buf[-k:] *= np.linspace(1, 0, k)[:, None]   # the end fades; mix.py places and ducks it
    rms = np.sqrt(np.mean(buf ** 2)) + 1e-12; buf *= 10 ** (-18 / 20.) / rms; pk = np.abs(buf).max()
    if pk > .89: buf *= .89 / pk
    return buf


def music(ep, mood='ceria', seed=1):
    if mood not in MOODS: raise SystemExit('unknown mood %r: %s' % (mood, ', '.join(MOODS)))
    p, J = load(ep); dur = J['frames'] / float(J['fps']); length = max(dur + 35, 75)   # the "low" section starts 30 s into the track
    out = os.path.join(os.path.abspath(ep), 'sound', 'earshot'); os.makedirs(out, exist_ok=True); f = os.path.join(out, 'music_%s.wav' % mood)
    sf.write(f, compose(mood, length, seed), SR, subtype='PCM_24')
    m = J.setdefault('music', {}); m['theme'] = f; m['earshot_mood'] = mood
    if not m.get('sections'):
        m['sections'] = [dict(name='statement', film_s=0.0, src_s=0.0), dict(name='low', film_s=round(dur * .55, 2), src_s=30.0), dict(name='return', film_s=round(dur * .82, 2), src_s=0.0)]
    save(p, J); print('music %s (%.0f s, %s) -> %s' % (mood, length, ', '.join(x for x in (MOODS[mood]['lead'], MOODS[mood]['pad'], MOODS[mood]['bass']) if x), f))



def earshot_main():
    a = [x for x in sys.argv[1:] if not x.startswith('--')]
    if len(a) < 2 or a[0] not in ('sfx', 'music', 'all'): raise SystemExit(__doc__)
    opt = lambda k, d: sys.argv[sys.argv.index(k) + 1] if k in sys.argv else d
    if a[0] in ('sfx', 'all'): sfx(a[1], force='--force' in sys.argv, seed=int(opt('--seed', 0)))
    if a[0] in ('music', 'all'): music(a[1], mood=opt('--mood', 'ceria'), seed=int(opt('--seed', 1)))


def library_main():
    import soundlib as L
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    kind = 'music' if '--music' in sys.argv else 'sfx'
    if not args:
        raise SystemExit(__doc__)
    words = [w.lower() for w in args]
    hits = [r for r in L.rows(kind) if all(w in r['words'] for w in words)]
    hits.sort(key=lambda r: (len(r['rel']), r['rel']))
    for r in hits[:25]:
        print('%6s  %s' % (r['seconds'] or '', r['rel']))
    print('%d match(es) of %d %s files' % (len(hits), len(L.rows(kind)), kind))
    if not hits:
        print('Nothing found. Try one word, a synonym, make it with earshot (--earshot sfx), or in code (templates/audio/sfx_gen.py) and name it "synthesized" in the cue sheet.')


if __name__ == '__main__':
    earshot_main() if '--earshot' in sys.argv else library_main()
