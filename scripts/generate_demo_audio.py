"""Generate the three royalty-free ambient placeholder tracks used by the demo player.

Run from the project root:
    python scripts/generate_demo_audio.py

The generated WAV files are intentionally quiet, slow pads. Replace them with
your own licensed music at any time; see 维护文档.md for the recommended steps.
"""

from pathlib import Path
import wave

import numpy as np

SAMPLE_RATE = 16_000
OUTPUT_DIR = Path(__file__).resolve().parent.parent / "public" / "audio"


def midi(note: int) -> float:
    return 440.0 * (2.0 ** ((note - 69) / 12.0))


def pad_chord(frequencies: list[float], seconds: float) -> np.ndarray:
    t = np.linspace(0, seconds, int(SAMPLE_RATE * seconds), endpoint=False)
    signal = np.zeros_like(t)
    for i, freq in enumerate(frequencies):
        detune = 1.0 + (i - len(frequencies) / 2) * 0.0015
        signal += np.sin(2 * np.pi * freq * detune * t)
        signal += 0.22 * np.sin(2 * np.pi * freq * 2 * detune * t)
        signal += 0.08 * np.sin(2 * np.pi * freq * 3 * detune * t)
    # Slow amplitude breathing keeps the pad from sounding synthetic.
    lfo = 0.86 + 0.14 * np.sin(2 * np.pi * 0.055 * t + 0.8)
    return signal * lfo / (len(frequencies) * 1.3)


def envelope(length: int, fade_in: float = 2.2, fade_out: float = 2.8) -> np.ndarray:
    env = np.ones(length)
    a = min(int(SAMPLE_RATE * fade_in), length // 2)
    r = min(int(SAMPLE_RATE * fade_out), length // 2)
    if a:
        env[:a] = np.linspace(0, 1, a) ** 1.6
    if r:
        env[-r:] = np.linspace(1, 0, r) ** 1.4
    return env


def bell(freq: float, seconds: float, amplitude: float = 0.1) -> np.ndarray:
    t = np.linspace(0, seconds, int(SAMPLE_RATE * seconds), endpoint=False)
    env = np.exp(-3.1 * t) * (1 - np.exp(-90 * t))
    return (
        np.sin(2 * np.pi * freq * t)
        + 0.35 * np.sin(2 * np.pi * freq * 2.01 * t)
        + 0.12 * np.sin(2 * np.pi * freq * 3.98 * t)
    ) * env * amplitude


def render(progression: list[list[int]], seconds_per_chord: float, bells: list[tuple[float, int]]) -> np.ndarray:
    chunks = []
    for chord in progression:
        frequencies = [midi(note) for note in chord]
        chunks.append(pad_chord(frequencies, seconds_per_chord))
    audio = np.concatenate(chunks)
    audio *= envelope(len(audio))

    for start_seconds, note in bells:
        start = int(start_seconds * SAMPLE_RATE)
        sample = bell(midi(note), 7.5, amplitude=0.075)
        end = min(len(audio), start + len(sample))
        audio[start:end] += sample[: end - start]

    peak = np.max(np.abs(audio)) or 1.0
    audio = audio / peak * 0.26
    # 16-bit PCM
    return (audio * 32767).astype(np.int16)


def write_wav(path: Path, audio: np.ndarray) -> None:
    with wave.open(str(path), "wb") as handle:
        handle.setnchannels(1)
        handle.setsampwidth(2)
        handle.setframerate(SAMPLE_RATE)
        handle.writeframes(audio.tobytes())
    print(f"wrote {path.relative_to(path.parent.parent.parent)} ({path.stat().st_size / 1024:.0f} KiB)")


TRACKS = {
    "winter-glow.wav": (
        [
            [50, 57, 62, 66],  # Dmaj7
            [47, 54, 59, 62],  # Bm7
            [43, 50, 55, 59],  # Gmaj7
            [45, 52, 57, 61],  # A7
        ],
        10.5,
        [(4.0, 78), (17.0, 81), (31.0, 76), (38.0, 74)],
    ),
    "frost-blue.wav": (
        [
            [45, 52, 57, 64],  # Am7
            [41, 48, 53, 60],  # Fmaj7
            [48, 55, 60, 67],  # Cmaj7
            [43, 50, 55, 62],  # G
        ],
        9.8,
        [(3.0, 76), (15.5, 79), (27.0, 72), (34.0, 74)],
    ),
    "quiet-orbit.wav": (
        [
            [42, 49, 54, 61],  # F#m7
            [38, 45, 50, 57],  # Dmaj7
            [40, 47, 52, 59],  # Em7
            [45, 52, 57, 64],  # Am7
        ],
        9.0,
        [(5.0, 73), (19.0, 76), (30.0, 69)],
    ),
}


def main() -> None:
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    for filename, (progression, seconds_per_chord, bells) in TRACKS.items():
        audio = render(progression, seconds_per_chord, bells)
        write_wav(OUTPUT_DIR / filename, audio)


if __name__ == "__main__":
    main()
