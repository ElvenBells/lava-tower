"""Сердце горна — Пепельная башня."""


def compose(Score):
    score = Score(106, 4, 56)
    bass, cello, strings, horn = 43, 42, 48, 60
    bassoon, harp, bells, agogo = 70, 46, 14, 113

    def line(voice, bar, pan, notes):
        start = bar * 4
        for beat, duration, pitch, velocity in notes:
            score.note(voice, start + beat, duration, pitch, velocity, pan)

    def hit(bar, beat, pitch, velocity, pan=0):
        score.note('drums', bar * 4 + beat, .18, pitch, velocity, pan)

    def anvil(bar, beat, velocity):
        time = bar * 4 + beat
        score.note(bells, time, .25, 48, velocity * .72, .24)
        score.note(agogo, time, .13, 65, velocity, -.26)
        score.note('drums', time, .17, 53, velocity * .68, .14)

    # Root, lower companion, and two inner voices. The Db over a C
    # pedal is the sound of the furnace even when the bass stays still.
    c = (36, 43, 51, 55)
    db_c = (36, 43, 53, 61)
    db = (37, 44, 53, 56)
    ab = (32, 39, 51, 60)
    bbm = (34, 41, 53, 61)
    fm = (41, 48, 56, 60)
    gdim = (31, 37, 53, 58)

    def bed(bar, chord, velocity, length):
        root, fifth, low, high = chord
        time = bar * 4
        score.note(bass, time, length, root, velocity, -.09)
        score.note(strings, time, length, fifth, velocity * .77, -.25)
        score.note(strings, time, length, low, velocity * .75, -.13)
        score.note(strings, time, length, high, velocity * .66, .25)

    # Bellows: two strokes, then the semitone of the main phrase emerges.
    for bar, chord in enumerate((c, c, db_c, c, ab, db, db_c, gdim)):
        bed(bar, chord, .26 if bar < 4 else .32, 3.3)
    for bar in (0, 2, 4, 6):
        hit(bar, 0, 36, .68 if bar == 0 else .56)
        hit(bar, 2.75, 41, .39, -.19)
    for bar in (1, 3, 5, 7):
        hit(bar, 2, 45, .41, .21)
    anvil(0, 0, .47)
    anvil(3, 3, .36)
    anvil(5, 0, .49)
    line(cello, 1, -.27, ((2.5, .85, 48, .41), (3.5, .39, 49, .34)))
    line(cello, 3, -.27, ((.5, .51, 48, .43), (1.25, .42, 49, .45),
                          (2, 1.47, 55, .45)))
    line(horn, 6, .21, ((.5, .63, 60, .46), (1.25, .43, 61, .49),
                        (2, 1.58, 67, .43)))
    line(horn, 7, .21, ((0, 1.36, 63, .44), (2, .77, 61, .39)))
    hit(7, 3.5, 41, .55, -.18)

    # First statement and its more syncopated answer. Open space after the
    # fourth and eighth bars lets the percussion answer the horn.
    theme = (
        ((0, .7, 60, .66), (.75, .46, 61, .63), (1.5, 1.17, 67, .70), (3, .86, 63, .60)),
        ((0, .92, 61, .62), (1.25, .72, 60, .58), (2.5, .37, 58, .49), (3, .72, 60, .55)),
        ((0, .94, 61, .66), (1.25, .56, 65, .60), (2, 1.35, 68, .68), (3.5, .43, 67, .56)),
        ((0, 1.35, 63, .62), (1.5, .38, 61, .55), (2, 1.37, 60, .57)),
        ((.5, .66, 63, .60), (1.5, 1.26, 68, .68), (3, .8, 67, .61)),
        ((0, 1.42, 65, .62), (1.75, .59, 61, .56), (2.75, 1.03, 58, .54)),
        ((0, .6, 61, .64), (.75, .62, 63, .62), (1.5, 1.11, 65, .68), (3, .83, 61, .59)),
        ((0, 2.33, 60, .64),),
    )
    drive = (
        ((.5, .35, 60, .53), (1.25, .35, 61, .55), (2, 1.18, 67, .60), (3.5, .38, 65, .50)),
        ((0, .9, 63, .57), (1.5, .64, 61, .54), (2.75, .85, 60, .54)),
        ((0, 1.66, 68, .64), (2, .48, 65, .56), (2.75, 1.02, 63, .54)),
        ((0, 1.22, 61, .58), (1.5, .7, 60, .55)),
        ((.5, .65, 65, .56), (1.5, .85, 68, .65), (2.75, 1.05, 70, .67)),
        ((0, 1.35, 68, .64), (1.5, .68, 67, .58), (2.75, 1.11, 65, .57)),
        ((0, .67, 63, .62), (.75, .66, 65, .62), (1.5, 1.22, 70, .71), (3, .8, 67, .60)),
        ((0, 1.23, 61, .57), (1.5, 1.26, 60, .48)),
    )
    bass_cells = (
        ((0, .80, 0, 1), (1.5, .43, 1, .73), (2.5, .65, 0, .87)),
        ((0, 1.15, 0, 1), (2, .54, 0, .83), (3.25, .47, 1, .71)),
        ((0, .92, 0, 1), (1.75, .47, 1, .76), (2.75, .72, 0, .85)),
        ((0, 1.45, 0, 1), (2.75, .74, 0, .81)),
    )

    def march(start, harmony, melody, weight):
        for index, chord in enumerate(harmony):
            bar = start + index
            line(horn, bar, .17, melody[index])
            for beat, duration, tone, accent in bass_cells[index % 4]:
                score.note(bass, bar * 4 + beat, duration, chord[tone], weight * accent, -.12)
            line(cello, bar, -.29, ((.04, .63, chord[0] + 12, weight * .78),
                                    (2.5, .46, chord[1] + 12, weight * .67)))
            if index in (0, 2, 4, 6, 7):
                line(strings, bar, .24, ((0, 2.72, chord[2], weight * .55),
                                         (0, 2.72, chord[3], weight * .48)))
            hit(bar, 0, 36, weight + .17)
            if index % 4 == 0:
                hit(bar, 2.5, 36, weight * .84)
            elif index % 4 == 2:
                hit(bar, 2.75, 41, weight * .94, -.2)
            else:
                hit(bar, 2, 45, weight * .83, .21)
            if index % 2:
                hit(bar, 3.5, 37, weight * .62, .12)
            if index in (0, 3, 6):
                anvil(bar, 0 if index == 0 else 3, weight * .88)

    march(8, (c, c, db, c, ab, bbm, db, c), theme, .59)
    march(16, (db_c, c, db, c, fm, db, gdim, c), drive, .62)
    hit(19, 3.75, 41, .43, -.2)
    hit(22, 1.5, 45, .45, .21)

    # The chamber behind the forge: a half-time chorale, no drum grid.
    middle = (
        ((0, 2.4, 63, .47), (2.75, 1.12, 60, .43)),
        ((0, 1.51, 61, .47), (2, 1.65, 56, .43)),
        ((.5, 2.2, 60, .49), (3, .76, 61, .43)),
        ((0, 1.45, 65, .52), (1.75, 2.06, 63, .47)),
        ((0, 1.6, 61, .47), (2, 1.6, 58, .43)),
        ((0, 2.35, 56, .44), (2.75, 1.08, 60, .45)),
        ((0, 1.71, 61, .48), (2, 1.56, 65, .51)),
        ((0, 2.54, 67, .52),),
    )
    for index, chord in enumerate((ab, db, fm, ab, bbm, ab, db, db_c)):
        bar = 24 + index
        bed(bar, chord, .33, 3.72)
        line(horn, bar, .19, middle[index])
        if index % 2 == 0:
            line(harp, bar, -.39, ((1.75, .71, chord[2] + 12, .32),
                                   (3.25, .66, chord[3] + 12, .27)))
        else:
            line(bassoon, bar, -.24, ((1.5, 1.08, chord[2], .36),
                                      (2.75, .99, chord[1] + 12, .33)))
    anvil(24, 0, .32)
    hit(31, 3, 41, .37, -.15)

    # Rekindling: the bass takes over the semitone, then the horn climbs
    # against it. Hold the brass back for the downbeat of the reprise.
    climb = (
        ((2, 1.52, 60, .43),),
        ((0, 1.4, 61, .46), (2.25, 1.38, 63, .49)),
        ((1.5, 1.95, 65, .51),),
        ((0, 1.42, 63, .49), (1.75, 1.44, 61, .47)),
        ((.5, 1.48, 65, .56), (2.5, 1.28, 68, .56)),
        ((0, 1.67, 70, .61), (2.25, 1.3, 68, .55)),
        ((0, 1.45, 65, .58), (1.5, 1.55, 67, .64)),
        ((0, 1.07, 61, .56),),
    )
    for index, chord in enumerate((c, db_c, c, db, fm, bbm, gdim, db_c)):
        bar = 32 + index
        level = .33 + .032 * index
        bed(bar, chord, level, 2.71 if index < 7 else 1.5)
        line(horn, bar, .17, climb[index])
        line(cello, bar, -.27, ((.5, .58, 48, level), (1.25, .46, 49, level),
                                (2, .67, 55, level), (3.25, .38, 49, level * .89)))
        if index % 2 == 0 or index >= 5:
            hit(bar, 0, 36, level + .10)
        if index != 7:
            hit(bar, 2.75, 41, level, -.18)
        if index in (3, 6):
            anvil(bar, 0, level)
    hit(39, 2.5, 45, .43, .22)
    hit(39, 3.25, 43, .49, .04)
    hit(39, 3.75, 41, .63, -.2)

    march(40, (c, db_c, db, c, ab, fm, db, c), theme, .68)
    for index in (0, 2, 4, 6):
        line(strings, 40 + index, .31,
             tuple((beat, duration, pitch + 12, velocity * .56)
                   for beat, duration, pitch, velocity in theme[index]))
    anvil(47, 0, .55)

    # Return to the bellows, with the opening C pedal clear of the seam.
    for index, chord in enumerate((ab, db, c, db_c, c, c, db_c, c)):
        bar = 48 + index
        bed(bar, chord, .41 - .02 * index, 3.3 if index < 7 else 2.85)
    line(horn, 48, .2, ((.5, .65, 60, .50), (1.25, .45, 61, .49),
                         (2, 1.7, 68, .49)))
    line(horn, 49, .2, ((0, 1.27, 65, .48), (1.5, 1.7, 61, .43)))
    line(cello, 50, -.26, ((.5, .57, 48, .48), (1.25, .46, 49, .45),
                           (2, 1.27, 55, .46)))
    line(cello, 51, -.26, ((0, 1.37, 51, .43), (1.75, 1.64, 49, .42)))
    line(cello, 53, -.26, ((2.5, .85, 48, .38), (3.5, .39, 49, .34)))
    anvil(49, 0, .38)
    for bar, velocity in ((48, .59), (50, .51), (52, .48), (54, .40)):
        hit(bar, 0, 36, velocity)
        hit(bar, 2.75, 41, velocity * .68, -.19)
    hit(53, 2, 45, .34, .21)
    hit(55, 2, 45, .31, .21)
    return score
