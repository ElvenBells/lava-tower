"""Тяжесть звёзд — Башня Пустоты."""


def compose(Score):
    score = Score(126, 7, 36)
    rhodes, vibes, harp = 4, 11, 46
    choir, synth_voice, warm_pad, choir_pad = 52, 54, 89, 91
    bass = 38

    # Root, low choir voicing, and the separate upper-register rune figure.
    harmonies = {
        "i": (30, (54, 57, 61, 68), (61, 68, 69, 73)),
        "VI": (30, (57, 61, 62, 68), (62, 69, 73, 80)),
        "bII": (30, (55, 59, 62, 66), (62, 66, 71, 79)),
        "iv": (35, (54, 59, 62, 68), (62, 68, 71, 78)),
        "V": (37, (56, 59, 65, 74), (61, 65, 71, 74)),
        "Am/C": (36, (57, 60, 64, 66), (60, 66, 69, 76)),
        "EmM": (40, (55, 59, 63, 66), (63, 66, 71, 79)),
    }
    form = (
        # Stars emerging through a fixed F-sharp pedal.
        ("i", .46), ("i", .52), ("VI", .54), ("bII", .59),
        ("i", .64), ("iv", .64), ("bII", .68), ("V", .73),
        # The runes lock into a 3+2+2 pulse.
        ("i", .79), ("VI", .74), ("bII", .81), ("V", .82),
        ("i", .84), ("Am/C", .78), ("iv", .83), ("V", .86),
        # A loss of gravity, then a displaced 2+2+3 ascent.
        ("EmM", .43), ("EmM", .46), ("Am/C", .49), ("Am/C", .55),
        ("bII", .60), ("iv", .69), ("V", .78), ("V", .90),
        # Full weight, then the opening surfaces again.
        ("i", 1.), ("VI", .91), ("bII", .96), ("V", .96),
        ("Am/C", .89), ("iv", .82), ("i", .65), ("VI", .57),
        ("bII", .54), ("iv", .50), ("i", .46), ("V", .41),
    )

    # Harp and keys interleave instead of striking the same ostinato together.
    # Each gesture is (onset, chord tone, duration, accent).
    sparse = ((.75, 0, 1.65, .72), (3.5, 2, 1.3, .58), (5.75, 1, 1., .48))
    runes = ((.5, 0, 1.4, .84), (1.75, 1, .95, .60), (2.5, 2, 1.25, .72),
             (3.5, 3, 1.2, .77), (5.25, 1, 1.05, .65), (6.25, 2, .68, .52))
    ascent = ((.75, 2, 1.15, .71), (2.25, 1, 1.2, .78), (3.25, 0, .78, .59),
              (4.5, 3, 1.3, .90), (5.75, 2, 1.1, .68))
    bright = ((.25, 0, 1.55, .87), (1.25, 2, 1.15, .72), (2.5, 1, 1.2, .73),
              (3.25, 3, 1.4, .89), (4.5, 2, 1.05, .70), (5.5, 0, 1.35, .79))

    for bar, (harmony, weight) in enumerate(form):
        beat = bar * 7
        root, voices, tones = harmonies[harmony]
        suspended = 16 <= bar < 20
        climbing = 20 <= bar < 24
        crest = 24 <= bar < 30
        turning = bar >= 33

        # The voices drift in one at a time; the higher pad blooms behind them.
        score.note(warm_pad if suspended else choir_pad, beat, 6.8,
                   voices[0], .57 * weight, -.15)
        score.note(choir, beat + .55, 5.95 if turning else 6.15,
                   voices[1], .54 * weight, -.28)
        score.note(choir, beat + 1.2, 5.4, voices[2], .49 * weight, .28)
        score.note(choir_pad, beat + 2.9, 3.65, voices[3], .52 * weight, .18)
        if crest:
            score.note(synth_voice, beat + 3, 3.65, voices[3] + 12, .32 * weight, .12)
        elif suspended:
            score.note(warm_pad, beat + 3.75, 2.8, voices[2] + 12, .50 * weight, .42)

        if bar in (16, 18, 35):
            figure = ((2.75, 3, 1.85, .55),)
        elif crest:
            figure = bright
        elif climbing:
            figure = ascent
        elif 6 <= bar < 16:
            figure = runes
        else:
            figure = sparse
        for offset, tone, length, accent in figure:
            score.note(harp, beat + offset, length, tones[tone], .69 * weight * accent, -.38)
        if 4 <= bar < 16 or climbing or crest:
            keys = ((1.5, 2), (3.75, 0), (6.25, 1)) if climbing else ((1., 1), (4.25, 2), (6.5, 3))
            for offset, tone in keys:
                score.note(rhodes, beat + offset, min(1.55, 7 - offset),
                           tones[tone], .37 * weight, .40)
        elif bar in (2, 17, 19, 31, 34):
            score.note(vibes, beat + 4.75, 1.85, tones[3], .42 * weight, .48)

        if suspended or bar in (0, 1, 34, 35):
            score.note(bass, beat, 5.95, root, .45 * weight, 0)
        elif 7 <= bar < 30:
            pulse = ((0, 1.45, 0, 1.), (2, .72, 0, .64), (4, 1.5, 0, .88),
                     (6.5, .33, 12, .51)) if climbing else (
                     (0, 1.7, 0, 1.), (3, .92, 0, .83), (5, 1.0, 0, .68))
            for offset, length, octave, accent in pulse:
                score.note(bass, beat + offset, length, root + octave, .74 * weight * accent, 0)
            if climbing:
                drums = ((0, 36, .59), (4, 36, .67), (6.5, 43, .38))
            elif crest:
                drums = ((0, 36, .79), (3, 36, .60), (5, 43, .52))
            else:
                drums = ((0, 36, .55), (5, 43, .39))
            for offset, drum, accent in drums:
                score.note("drums", beat + offset, .25, drum, weight * accent,
                           -.12 if drum == 43 else 0)
        else:
            score.note(bass, beat, 2.25, root, .58 * weight, 0)
            if bar < 7 or bar == 30:
                score.note(bass, beat + 5, 1.25, root, .37 * weight, 0)

    # The signature falls C-sharp–C–G–F-sharp. Each reappearance changes
    # where the semitone fall lands against the pulse, not just its register.
    melody = {
        0: ((.5, 67, .70, .50), (1.25, 66, 2.10, .62)),
        1: ((3, 73, .76, .68), (4, 72, .66, .55), (5.5, 67, 1.05, .56)),
        2: ((0, 66, 2.25, .64), (3.75, 68, 1.2, .47)),
        3: ((1, 71, 1.5, .63), (3, 70, .73, .57), (5, 67, 1.6, .57)),
        5: ((.75, 66, 1.2, .62), (2.25, 74, .70, .70), (3, 73, 2.3, .65)),
        7: ((3.25, 74, .95, .71), (4.5, 73, 1.65, .64)),
        8: ((0, 73, .97, .83), (1.25, 72, .69, .72),
            (2.25, 67, .70, .75), (3, 66, 2.6, .82)),
        9: ((1.5, 68, .80, .62), (2.5, 69, 1.35, .76), (5, 73, 1.6, .72)),
        10: ((.5, 74, 1.8, .75), (3, 71, 1.25, .69), (5, 70, 1.1, .71)),
        11: ((.75, 68, 1.15, .70), (3, 65, .75, .72), (4, 67, .70, .65), (5, 68, 1.7, .77)),
        12: ((0, 73, 1.1, .86), (1.5, 72, .48, .73), (2.25, 76, .73, .82),
             (3, 75, .77, .77), (4, 67, .82, .78), (5, 66, 1.8, .82)),
        13: ((1, 69, 1.4, .71), (3.5, 72, 1.35, .75), (5.5, 71, 1.05, .68)),
        14: ((.5, 68, 1.45, .75), (2.5, 66, 1.9, .70), (5.25, 74, 1.30, .77)),
        15: ((0, 73, 2.7, .83), (3.25, 71, .95, .69), (5, 68, 1.65, .66)),
        16: ((1.75, 63, 3.25, .61),),
        17: ((.75, 66, 1.75, .60), (4, 67, 2.25, .60)),
        18: ((2, 72, 1.5, .59), (4.75, 71, 1.6, .54)),
        19: ((.5, 69, 2.1, .64), (4.25, 66, 2.25, .63)),
        20: ((0, 67, 1.35, .68), (2, 70, 1.2, .71), (4, 71, 2.35, .75)),
        21: ((0, 66, 1.4, .68), (2, 68, 1.3, .74), (4, 74, 2.45, .80)),
        22: ((0, 73, 1.4, .76), (2, 74, 1.4, .76), (4, 77, 2.25, .81)),
        23: ((0, 80, 1.7, .83), (2, 79, 1.55, .81), (4, 77, 1.75, .85), (6.25, 80, .63, .72)),
        24: ((0, 85, .95, .91), (1.25, 84, .68, .81),
             (2.25, 79, .70, .85), (3, 78, 3.1, .92)),
        25: ((1, 80, 1.35, .79), (3, 81, 1.5, .86), (5, 85, 1.55, .87)),
        26: ((0, 86, 2.5, .91), (3, 83, 1.35, .84), (5, 82, 1.45, .83)),
        27: ((0, 80, 1.65, .88), (2.25, 77, .7, .83), (3, 79, .87, .86), (5, 80, 1.85, .89)),
        28: ((.5, 84, 1.05, .87), (2, 83, .72, .82), (3, 81, 1.22, .81), (5, 78, 1.65, .83)),
        29: ((0, 74, 1.7, .82), (2.25, 73, 1.12, .78), (4.5, 68, 2.15, .73)),
        30: ((.5, 67, .7, .60), (1.25, 66, 2.65, .71)),
        31: ((3, 73, .76, .62), (4, 72, .66, .56), (5.5, 67, 1.05, .52)),
        32: ((0, 66, 2.9, .62), (4.25, 71, 1.75, .53)),
        33: ((1.25, 68, 1.1, .54), (3.25, 66, 2.4, .58)),
        34: ((2, 61, 2.5, .48),),
        # Pickup resolves only after the loop wraps, to the two opening notes.
        35: ((4.75, 73, .72, .56), (5.75, 72, 1.10, .50)),
    }
    for bar, phrase in melody.items():
        for offset, pitch, length, accent in phrase:
            beat = bar * 7 + offset
            score.note(rhodes, beat, length, pitch, accent, .05)
        # A quiet, offset return gives the keys a tape-like stereo smear.
        if bar in (1, 3, 8, 12, 16, 18, 24, 26, 30, 31):
            offset, pitch, length, accent = phrase[0]
            score.note(rhodes, bar * 7 + offset + .375, length, pitch, accent * .34, -.51)
        if bar in (24, 26, 27, 28):
            offset, pitch, length, accent = phrase[0]
            score.note(synth_voice, bar * 7 + offset + .12, length, pitch - 12, accent * .52, .23)

    return score
