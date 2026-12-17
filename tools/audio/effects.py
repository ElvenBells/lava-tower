"""Foley recipes: shaped air/grit, sampled percussion and instrumental cues."""
import numpy as np
from scipy.signal import butter, sosfilt

# (length, gain, cooldown, pitch jitter, instrumental layer, noise layers)
# Notes: (GM voice, time, hold, key, velocity, pan); noise: (low Hz, high Hz, attack, decay, weight).
DRUM = 'drums'
RECIPES = {
    'shoot': (.24, .23, .055, .13, [(DRUM, .009, .06, 37, .58, 0)],
              [(800, 5500, .015, .041, .75), (220, 950, .023, .056, .45)]),
    'jump': (.29, .18, .070, .09, [(88, .026, .078, 53, .38, 0)],
             [(320, 1600, .032, .058, .9), (1900, 4400, .063, .045, .22)]),
    'bounce': (.43, .26, .095, .12, [(DRUM, .004, .14, 45, .62, 0), (DRUM, .062, .07, 48, .31, 0)],
               [(135, 620, .014, .105, .66)]),
    'pickup': (.78, .23, .09, .018, [(46, 0, .14, 69, .66, -.22), (10, .062, .14, 76, .68, .22),
                                     (8, .13, .18, 81, .51, .13)], []),
    'hurt': (.43, .33, .12, .10, [(DRUM, 0, .18, 41, .68, 0), (42, .008, .075, 40, .59, 0)],
             [(185, 1150, .007, .074, .8), (920, 3200, .028, .072, .28)]),
    'sizzle': (.48, .25, .18, .13, [], [(1850, 6600, .016, .12, .7), (170, 530, .039, .12, .42)]),
    'boom': (.92, .39, .098, .1, [(DRUM, 0, .2, 36, .88, 0), (47, .011, .19, 31, .72, 0)],
             [(36, 220, .018, .26, .72), (510, 3500, .011, .113, .43)]),
    'win': (2.2, .39, .45, 0, [(60, 0, .52, 48, .67, -.15), (60, .13, .45, 55, .65, -.15),
                                (60, .31, .79, 60, .67, -.15), (48, .31, .79, 64, .67, .13),
                                (48, .31, .79, 67, .59, .13), (46, .18, .28, 72, .64, .24),
                                (9, .36, .46, 76, .55, .24), (9, .53, .49, 79, .50, .24)], []),
    'roar': (1.42, .40, .22, .065, [(55, .065, .42, 37, .69, 0), (61, .10, .33, 30, .65, 0)],
             [(62, 350, .076, .28, .85), (475, 1500, .09, .26, .72), (1900, 3600, .15, .17, .29)]),
    'pound': (.78, .41, .13, .09, [(47, 0, .28, 35, .83, 0), (DRUM, .006, .19, 41, .88, 0)],
              [(32, 185, .011, .20, .85), (740, 3050, .014, .083, .3)]),
    'shield': (.58, .24, .076, .065, [(DRUM, 0, .13, 53, .54, 0), (14, .022, .24, 72, .64, 0)],
               [(1400, 5500, .007, .061, .53)]),
    'summon': (1.47, .32, .19, .028, [(97, 0, .61, 53, .695, -.24), (52, .13, .66, 59, .63, .23),
                                       (14, .30, .29, 65, .57, .19)], [(230, 960, .20, .23, .53)]),
    'geyser': (.94, .31, .13, .10, [(DRUM, .022, .23, 43, .62, 0)],
               [(144, 550, .05, .245, .72), (810, 5800, .084, .19, .79)]),
    'storm': (1.7, .36, .22, .056, [(DRUM, .21, .29, 49, .64, 0), (55, .42, .44, 35, .60, 0)],
              [(29, 175, .30, .39, .66), (210, 1840, .24, .49, .70)]),
    'ping': (.84, .23, .12, 0, [(11, 0, .19, 81, .61, 0), (9, .132, .27, 88, .43, .18)], []),
    'vote': (.46, .18, .09, 0, [(12, 0, .11, 65, .56, -.12), (12, .08, .12, 72, .57, .12)], []),
    'swing': (.36, .28, .065, .13, [], [(240, 960, .071, .065, .65), (960, 4700, .052, .058, .83)]),
    'hit': (.35, .27, .047, .16, [(DRUM, 0, .11, 45, .64, 0)],
            [(85, 470, .008, .055, .66), (1200, 5500, .01, .047, .73)]),
    'heavyHit': (.59, .35, .065, .11, [(DRUM, 0, .17, 36, .74, 0), (DRUM, .025, .10, 47, .48, 0)],
                 [(55, 290, .009, .14, .89), (790, 4100, .018, .078, .67)]),
    'rune': (1.31, .29, .10, .014, [(14, 0, .45, 59, .66, -.23), (10, .035, .32, 66, .59, .15),
                                  (46, .115, .26, 71, .61, -.29), (10, .23, .36, 78, .42, .15)],
             [(1050, 3800, .021, .075, .31)]),
    'lavaBurst': (1.05, .37, .095, .11, [(DRUM, .038, .17, 35, .67, 0), (47, .057, .27, 31, .54, 0)],
                  [(39, 270, .054, .24, .91), (490, 5200, .042, .215, .84)]),
}


def render(rate, score_type, synth, font, room):
    rng = np.random.default_rng(74018)
    for index, (name, (length, level, interval, spread, notes, layers)) in enumerate(RECIPES.items()):
        frames = round(length * rate)
        time = np.arange(frames) / rate
        out = np.zeros((frames, 2), dtype=np.float32)
        if notes:
            score = score_type(60, length, 1)
            for voice, start, hold, key, velocity, pan in notes:
                score.note(voice, start, hold, key, velocity, pan)
            _, out = score.render(synth, font, tail=0)
            out *= .65 / max(np.max(np.abs(out)), .015)
        for low, high, attack, decay, weight in layers:
            noise = rng.standard_normal((frames, 2), dtype=np.float32)
            noise[:, 1] = .68 * noise[:, 0] + .32 * noise[:, 1]
            wave = sosfilt(butter(2, (low, high), btype='bandpass', fs=rate, output='sos'), noise, axis=0)
            env = np.minimum(1, time / attack) ** 1.25 * np.exp(-np.maximum(0, time - attack) / decay)
            out += weight * .38 / np.max(np.abs(wave)) * wave * env[:, None]
        out = room(out, min(length, 1.25), .25 if notes else .13, index)
        out *= .72 / np.max(np.abs(out))
        out *= np.minimum(1, time / .003)[:, None]
        out *= np.minimum(1, (length - time) / min(.095, length / 3))[:, None]
        yield name, out, level, interval, spread

    # Periodic filtered textures: keep the pressure bed seamless inside its sprite region.
    frames = 6 * rate
    phase = np.arange(frames) * (2 * np.pi / frames)
    spectrum = np.fft.rfft(rng.standard_normal((frames, 2)), axis=0)
    hz = np.fft.rfftfreq(frames, 1 / rate)
    beds = {
        'ash': [(58, 1.1, 2, .85), (165, 1.48, 7, .55), (780, 1.7, 19, .26)],
        'ice': [(115, 1.1, 2, .45), (455, 1.07, 3, .82), (1700, 1.8, 8, .31)],
        'void': [(41, .38, 3, .70), (111, .24, 5, .53), (1190, .55, 7, .38)],
    }
    for name, bands in beds.items():
        bed = np.zeros((frames, 2), dtype=np.float32)
        for center, width, pulses, weight in bands:
            band = np.exp(-.5 * (np.log(np.maximum(hz, .1) / center) / width) ** 2)
            wave = np.fft.irfft(spectrum * band[:, None], n=frames, axis=0)
            envelope = (.65 + .35 * np.cos(pulses * phase + center)) ** 2
            bed += weight * wave * envelope[:, None] / np.std(wave)
        bed *= .29 / np.max(np.abs(bed))
        yield name, bed, 1, 0, 0
