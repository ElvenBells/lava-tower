"""Render the game's music and effects; see the repository README for usage."""
import argparse
import base64
import json
from pathlib import Path
import subprocess

import imageio_ffmpeg
import numpy as np
from scipy.signal import butter, fftconvolve, sosfilt
from tinysoundfont import Synth

import ash
import ice
import void
import effects

RATE = 44100
ASSETS = Path(__file__).resolve().parents[2] / 'src/audio/assets'


class Score:
    def __init__(self, bpm, beats_per_bar, bars):
        self.seconds_per_beat = 60 / bpm
        self.beats = beats_per_bar * bars
        self.notes = []

    def note(self, voice, beat, duration, midi, velocity=.7, pan=0):
        if beat < 0 or beat >= self.beats or duration <= 0 or beat + duration > self.beats + 1e-6:
            raise ValueError(f'Note outside score: {(voice, beat, duration, midi)} / {self.beats} beats')
        self.notes.append((voice, beat, duration, midi, velocity, pan))

    def render(self, synth, font, tail=3):
        # One synth channel per instrument and stereo position. Labels do not reserve channels.
        instruments = sorted({(voice, pan) for voice, _, _, _, _, pan in self.notes}, key=str)
        channels = {pair: channel for channel, pair in enumerate(instruments)}
        synth.sounds_off()
        for (voice, pan), channel in channels.items():
            synth.program_select(channel, font, 0, 0 if voice == 'drums' else voice, voice == 'drums')
            synth.control_change(channel, 10, round(63.5 * (1 + pan)))
        frames = round(self.beats * self.seconds_per_beat * RATE)
        events = []
        for voice, beat, duration, midi, velocity, pan in self.notes:
            channel = channels[voice, pan]
            start = round(beat * self.seconds_per_beat * RATE)
            stop = min(frames, round((beat + duration) * self.seconds_per_beat * RATE))
            events.extend(((start, channel, midi, round(velocity * 127)), (stop, channel, midi, 0)))
        out = np.zeros((frames + round(tail * RATE), 2), dtype=np.float32)
        previous = 0
        for frame, channel, midi, velocity in sorted(events):
            if frame > previous:
                synth.generate_simple(frame - previous, memoryview(out[previous:frame]).cast('B'))
                previous = frame
            if velocity:
                synth.noteon(channel, midi, velocity)
            else:
                synth.noteoff(channel, midi)
        synth.generate_simple(len(out) - previous, memoryview(out[previous:]).cast('B'))
        return frames, out


def room(samples, seconds, wet, seed):
    rng = np.random.default_rng(seed)
    impulse_time = np.arange(round(RATE * seconds), dtype=np.float32) / RATE
    impulse = rng.normal(size=(len(impulse_time), 2)).astype(np.float32)
    impulse = sosfilt(butter(2, 2600, fs=RATE, output='sos'), impulse, axis=0).astype(np.float32)
    impulse *= (np.minimum(1, impulse_time / .055) * np.exp(-6.9 * impulse_time / seconds))[:, None]
    impulse /= np.sqrt((impulse ** 2).sum(axis=0))
    for tap, level in ((.025, .28), (.048, -.23), (.075, .17)):
        impulse[round(tap * RATE), 0] += level
        impulse[round((tap + .011) * RATE), 1] += level
    return samples + wet * fftconvolve(samples[:, ::-1], impulse, axes=0)[:len(samples)]


def mp3(audio, quality):
    # LAME's Xing tag carries encoder delay/padding; write to a seekable file.
    import tempfile
    with tempfile.TemporaryDirectory() as temp:
        output = Path(temp) / 'render.mp3'
        subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(), '-hide_banner', '-loglevel', 'error',
                        '-f', 'f32le', '-ar', str(RATE), '-ac', '2', '-i', 'pipe:0',
                        '-c:a', 'libmp3lame', '-q:a', str(quality), str(output)],
                       input=audio.astype('<f4', copy=False).tobytes(), check=True)
        return output.read_bytes()


def render_music(synth, font):
    for index, (module, title, decay, wet) in enumerate([
        (ash, 'Сердце горна', 1.15, .28),
        (ice, 'Память льда', 1.7, .34),
        (void, 'Тяжесть звёзд', 2.25, .42),
    ]):
        frames, samples = module.compose(Score).render(synth, font)
        samples = room(samples, decay, wet, 45 + index)
        # Fold the last chord's release and room into the intro for a continuous loop.
        samples[:len(samples) - frames] += samples[frames:]
        samples = samples[:frames]
        rms = np.sqrt(np.mean(samples ** 2))
        samples *= min(.082 / rms, .79 / np.max(np.abs(samples)))
        name = module.__name__
        (ASSETS / f'{name}.mp3').write_bytes(mp3(samples, 3))
        print(f'{name}: {title} — {frames / RATE:.2f}s, peak {np.max(np.abs(samples)):.3f}')


def render_effects(synth, font):
    cues = {}
    clips = []
    cursor = 0
    gap = np.zeros((round(.15 * RATE), 2), dtype=np.float32)
    for name, samples, level, interval, spread in effects.render(RATE, Score, synth, font, room):
        cues[name] = [cursor / RATE, len(samples) / RATE, level, interval, spread]
        clips.extend((samples, gap))
        cursor += len(samples) + len(gap)
    data = base64.b64encode(mp3(np.concatenate(clips), 3)).decode('ascii')
    (ASSETS / 'effects-bank.js').write_text(
        '// Generated by tools/audio/render.py; offsets and lengths are in seconds.\n'
        f'const SFX_CUES = {json.dumps(cues, indent=2)};\n'
        'const SFX_SPRITE =\n' + '\n + '.join(f"'{data[i:i+120]}'" for i in range(0, len(data), 120)) + ';\n',
        encoding='utf-8',
    )
    print(f'effects: {len(cues)} cues, {cursor / RATE:.2f}s')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('soundfont', type=Path)
    parser.add_argument('--only', choices=('music', 'effects'))
    args = parser.parse_args()
    synth = Synth(gain=-7, samplerate=RATE)
    font = synth.sfload(str(args.soundfont))
    ASSETS.mkdir(parents=True, exist_ok=True)
    if args.only != 'effects':
        render_music(synth, font)
    if args.only != 'music':
        render_effects(synth, font)


if __name__ == '__main__':
    main()
