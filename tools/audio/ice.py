"""Память льда — a tower remembered through its reflection."""


def compose(Score):
    # Two dotted-quarter pulses to a bar, written in quarter-note beats.
    score = Score(72, 3, 48)
    celesta, harp, cello, strings, clarinet = 8, 46, 42, 48, 71

    def play(voice, bar, notes, pan):
        for beat, length, pitch, velocity in notes:
            score.note(voice, bar * 3 + beat, length, pitch, velocity, pan)

    # Each chord is voiced from the floor (cello) up to its reflection (harp).
    voicings = {
        "Dm": (38, 50, 57, 64, 65),
        "Bb": (46, 53, 57, 62, 65),
        "F/A": (45, 53, 60, 65, 67),
        "Csus": (48, 55, 60, 62, 65),
        "C": (48, 55, 60, 62, 64),
        "Gm": (43, 50, 58, 62, 69),
        "Dm/F": (41, 50, 57, 62, 64),
        "Dm/C": (48, 53, 57, 62, 64),
        "Eø": (40, 50, 55, 58, 62),
        "Asus": (45, 52, 57, 62, 67),
        "A7": (45, 52, 55, 61, 65),
    }
    harmony = (
        # Frosted silhouette, then the first clear statement.
        "Dm", "Bb", "F/A", "Csus", "Gm", "Dm/F", "Eø", "Asus",
        "Dm", "Bb", "F/A", "C", "Gm", "Dm/F", "Eø", "A7",
        # The floor reflects the tune in a lower register.
        "Bb", "F/A", "Dm", "Dm/C", "Gm", "Bb", "Csus", "A7",
        # Blizzard: falling bass, a held dominant, and a sudden clearing.
        "Dm", "Dm/C", "Bb", "A7", "Gm", "Dm/F", "Eø", "A7",
        "Dm", "Bb", "Asus", "A7",
        # Reprise and a last, incomplete reflection.
        "Dm", "Bb", "F/A", "Csus", "Gm", "Dm/F", "Eø", "A7",
        "Dm", "Bb", "Gm", "Asus",
    )

    open_harp = ((0, 0, .72, .34), (1.52, 2, .77, .30), (2.48, 3, .38, .23))
    flow_harp = ((0, 0, .76, .40), (.49, 1, .51, .28), (1.01, 3, .44, .32),
                 (1.51, 2, .69, .36), (2.02, 4, .45, .27), (2.52, 3, .38, .25))
    mirror_harp = ((.52, 3, .57, .28), (1.01, 2, .46, .26), (1.53, 1, .74, .31),
                   (2.50, 0, .43, .33))
    gust_harp = ((0, 0, .57, .52), (.25, 1, .30, .33), (.52, 2, .37, .39),
                 (.75, 3, .30, .33), (1.01, 4, .42, .42), (1.26, 2, .21, .30),
                 (1.50, 1, .62, .47), (1.78, 3, .31, .34), (2.01, 4, .45, .40),
                 (2.27, 3, .29, .32), (2.51, 2, .41, .35), (2.77, 1, .18, .26))
    storm = (.08, .18, .32, .54, .75, .88, 1, 1, .77, .51, .25, .06)

    for bar, chord in enumerate(harmony):
        bass, *glass = voicings[chord]
        glass.append(glass[2] + 12)
        if 24 <= bar < 36:
            force = storm[bar - 24]
            pattern = gust_harp if 26 <= bar <= 33 else flow_harp
            play(harp, bar, ((beat, length, glass[tone], vel * (.70 + .55 * force))
                             for beat, tone, length, vel in pattern), -.31)
            if 26 <= bar <= 33:
                fifth = bass + (6 if chord == "Eø" else 7)
                walk = ((0, .78, bass, .40 + .22 * force),
                        (1, .43, fifth, .33 + .19 * force),
                        (1.50, .78, bass + 12, .35 + .22 * force),
                        (2.52, .43, fifth, .27 + .15 * force))
            else:
                walk = ((.06, 2.65, bass, .39 + .27 * force),)
            play(cello, bar, walk, -.17)
            play(strings, bar, ((.16, 2.64, glass[1], .26 + .26 * force),
                                (.59, 2.31, glass[3], .20 + .23 * force)), .28)
            continue

        if bar in (3, 7, 23, 47):
            pattern = open_harp[:2]
        elif bar < 8 or bar >= 44:
            pattern = open_harp
        elif 16 <= bar < 24:
            pattern = mirror_harp
        else:
            pattern = flow_harp
        play(harp, bar, ((beat, length, glass[tone], vel)
                         for beat, tone, length, vel in pattern), -.31)

        if 8 <= bar < 24 or 36 <= bar < 46 or bar in (0, 2, 4, 6):
            play(cello, bar, ((.08, 2.72, bass, .40 if 8 <= bar < 44 else .29),), -.17)
        if bar in (9, 11, 12, 13, 14, 15, 18, 19, 22, 23, 37, 39, 40, 41, 42, 43):
            play(strings, bar, ((.46, 2.30, glass[1], .27),
                                (1.50, 1.26, glass[3], .23)), .28)

    # A pickup up a fourth, a sigh back down, and a delayed landing on D.
    theme = (
        ((0, 1.27, 74, .65), (1.50, .42, 76, .51), (2, .85, 77, .61)),
        ((0, .90, 76, .56), (1.04, .38, 74, .48), (1.53, 1.26, 69, .46)),
        ((.49, .84, 72, .54), (1.50, .87, 69, .48), (2.51, .42, 67, .45)),
        ((.04, 1.34, 67, .48), (1.52, .93, 65, .42)),
        ((.02, .91, 70, .56), (1.02, .43, 74, .52), (1.53, 1.29, 77, .65)),
        ((0, 1.36, 76, .60), (1.52, .88, 74, .52), (2.51, .42, 69, .43)),
        ((.50, .44, 67, .48), (1, .43, 70, .54), (1.52, 1.25, 74, .62)),
        ((.02, .89, 73, .57), (1.02, .42, 71, .43), (1.50, .85, 69, .44)),
    )
    play(celesta, 0, ((0, .48, 69, .43), (.50, 1.05, 74, .51),
                     (2, .39, 76, .36), (2.50, .44, 77, .45)), .34)
    play(celesta, 1, theme[1], .34)
    play(celesta, 3, ((.51, .75, 72, .30), (2.02, .55, 67, .28)), .34)
    play(celesta, 4, ((.49, .64, 70, .36), (1.51, 1.28, 74, .41)), .34)
    play(celesta, 5, ((.01, .69, 76, .38), (1.50, 1.09, 69, .30)), .34)
    play(clarinet, 7, ((2.50, .45, 69, .46),), .11)
    for index, phrase in enumerate(theme):
        play(clarinet, 8 + index, phrase, .11)

    # In the middle, the same intervals first appear in the cello's tenor.
    reflection = (
        ((.02, 1.22, 62, .48), (1.52, .42, 64, .38), (2.01, .86, 65, .49)),
        ((0, .91, 64, .42), (1.03, .39, 62, .36), (1.56, 1.19, 57, .37)),
        ((.53, .88, 60, .43), (1.55, 1.25, 65, .49)),
        ((.04, 1.36, 64, .46), (1.54, .84, 62, .39), (2.50, .41, 57, .35)),
    )
    for index, phrase in enumerate(reflection):
        play(cello, 16 + index, phrase, -.17)
    for bar, phrase in (
        (17, ((1.53, 1.28, 69, .39),)),
        (18, ((.49, .85, 65, .43), (1.5, .94, 69, .46))),
        (19, ((.02, 1.37, 72, .49), (1.54, 1.24, 69, .40))),
        (20, ((.03, 1.34, 67, .53), (1.54, .83, 70, .57), (2.50, .43, 74, .53))),
        (21, ((0, 1.36, 77, .62), (1.52, 1.32, 74, .49))),
        (22, ((.49, .88, 72, .51), (1.51, .86, 67, .45))),
        (23, ((.01, 1.27, 73, .56), (1.51, 1.28, 76, .59))),
    ):
        play(clarinet, bar, phrase, .11)

    # Longer notes push against the rushing harp; there is no high ostinato.
    squall = (
        ((.02, 2.65, 77, .56),),
        ((.06, 1.37, 76, .55), (1.53, 1.33, 74, .58)),
        ((.02, 1.33, 77, .64), (1.54, .86, 74, .57)),
        ((.01, 1.39, 73, .64), (1.51, 1.34, 76, .65)),
        ((.03, 1.35, 79, .70), (1.51, .42, 77, .60), (2.02, .87, 74, .63)),
        ((0, 2.70, 81, .74),),
        ((.03, 1.34, 79, .73), (1.50, .89, 77, .65), (2.50, .44, 74, .61)),
        ((.04, 1.42, 76, .72), (1.55, 1.34, 73, .65)),
        ((.01, 2.75, 74, .66),),
        ((.02, 1.36, 77, .62), (1.51, 1.31, 74, .55)),
        ((.51, .95, 72, .48), (1.54, 1.28, 69, .43)),
        ((.03, .94, 73, .45),),
    )
    for index, phrase in enumerate(squall):
        play(clarinet, 24 + index, phrase, .11)

    play(celesta, 35, ((2.50, .44, 69, .36),), .34)
    for index, phrase in enumerate(theme):
        if index == 3:
            phrase = ((.04, 1.37, 67, .48), (1.51, .92, 72, .54), (2.51, .41, 74, .48))
        if index == 7:
            phrase = ((.02, .93, 73, .52), (1.51, 1.19, 69, .41))
        play(clarinet, 36 + index, phrase, .11)
    play(celesta, 36, ((0, .94, 74, .34), (2, .50, 77, .27)), .34)
    play(celesta, 39, ((1.51, 1.05, 67, .31),), .34)
    play(celesta, 42, ((1.52, 1.03, 70, .31),), .34)
    play(clarinet, 44, ((0, 2.54, 74, .46),), .11)
    play(celesta, 45, ((.49, .66, 65, .32), (1.50, 1.23, 69, .30)), .34)
    play(celesta, 46, ((.51, .82, 70, .32), (1.52, 1.07, 67, .26)), .34)
    play(celesta, 47, ((.48, 1.28, 64, .28),), .34)
    return score
