"""Ask each search item the same way as Santa Claus.

The lead is the saved "Where is the" recording. The item is then said
on its own, with a calm falling voice, and the two are joined.
"""

import asyncio
import subprocess
import wave
from pathlib import Path

import edge_tts
import imageio_ffmpeg
import numpy as np

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "public" / "audio"
TMP = ROOT / "raw-sounds"
FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
VOICE = "en-GB-LibbyNeural"
RATE = "-8%"
PITCH = "+18Hz"
SAMPLE_RATE = 22050
ITEMS = [
    ("santa", "Santa Claus"),
    ("snowflake", "snowflake"),
    ("reindeer", "reindeer"),
    ("sleigh", "sleigh"),
    ("bell", "bell"),
    ("snowman", "snowman"),
    ("cat", "cat"),
    ("dog", "dog"),
    ("horse", "horse"),
]


async def render(name: str, text: str, rate: str) -> None:
    dest = TMP / f"_seek_{name}.mp3"
    communicate = edge_tts.Communicate(text, VOICE, rate=rate, pitch=PITCH)
    await communicate.save(str(dest))
    print("said", name, flush=True)


def decode(path: Path) -> np.ndarray:
    wav = path.with_suffix(".wav")
    subprocess.run(
        [FFMPEG, "-y", "-i", str(path), "-ac", "1", "-ar", str(SAMPLE_RATE), str(wav)],
        check=True,
        capture_output=True,
    )
    with wave.open(str(wav), "rb") as handle:
        samples = np.frombuffer(handle.readframes(handle.getnframes()), dtype=np.int16).astype(np.float32) / 32768
    wav.unlink()
    return samples


def edges(samples: np.ndarray) -> tuple[int, int]:
    found = np.flatnonzero(np.abs(samples) > 0.008)
    if len(found) == 0:
        return 0, len(samples)
    return int(found[0]), int(found[-1]) + 1


def write_mp3(name: str, samples: np.ndarray) -> None:
    peak = float(np.max(np.abs(samples))) or 1
    shaped = np.clip(samples / peak * 0.9, -1, 1)
    pcm = (shaped * 32767).astype(np.int16)
    wav = TMP / f"_seek_out_{name}.wav"
    with wave.open(str(wav), "wb") as handle:
        handle.setnchannels(1)
        handle.setsampwidth(2)
        handle.setframerate(SAMPLE_RATE)
        handle.writeframes(pcm.tobytes())
    dest = OUT / f"{name}.mp3"
    staged = dest.with_suffix(".tmp.mp3")
    subprocess.run(
        [FFMPEG, "-y", "-i", str(wav), "-codec:a", "libmp3lame", "-qscale:a", "4", str(staged)],
        check=True,
        capture_output=True,
    )
    wav.unlink()
    staged.replace(dest)
    print("saved", name, flush=True)


def trimmed(samples: np.ndarray) -> np.ndarray:
    start, end = edges(samples)
    pad = int(SAMPLE_RATE * 0.04)
    return samples[max(0, start - pad) : min(len(samples), end + pad)]


def speech_end(samples: np.ndarray) -> int:
    found = np.flatnonzero(np.abs(samples) > 0.015)
    return int(found[-1]) if len(found) else len(samples) - 1


def speech_start(samples: np.ndarray) -> int:
    found = np.flatnonzero(np.abs(samples) > 0.015)
    return int(found[0]) if len(found) else 0


def fade(samples: np.ndarray) -> np.ndarray:
    shaped = samples.copy()
    count = min(int(SAMPLE_RATE * 0.012), len(shaped) // 2)
    if count:
        shaped[:count] *= np.linspace(0, 1, count)
        shaped[-count:] *= np.linspace(1, 0, count)
    return shaped


def named_like_the_animals(lead: np.ndarray, name_clip: np.ndarray) -> np.ndarray:
    """'Where is the' plus the item, said the same way as Horse. and Rabbit."""
    left = fade(lead[: speech_end(lead) + 1])
    right = name_clip[speech_start(name_clip) : speech_end(name_clip) + 1]
    pad = np.zeros(int(SAMPLE_RATE * 0.08), dtype=np.float32)
    right = fade(np.concatenate([right, pad]))
    gap = np.zeros(int(SAMPLE_RATE * 0.45), dtype=np.float32)
    return np.concatenate([left, gap, right])


async def record_name(name: str, word: str, lead: np.ndarray) -> None:
    spoken = word[0].upper() + word[1:]
    await render(name, f"{spoken}.", RATE)
    clip = decode(TMP / f"_seek_{name}.mp3")
    write_mp3(f"where-seek-{name}", named_like_the_animals(lead, clip))


async def record_like_santa(skip: set[str] | None = None) -> None:
    """Join every item to the Santa Claus lead. Leave a saved take untouched."""
    OUT.mkdir(parents=True, exist_ok=True)
    TMP.mkdir(parents=True, exist_ok=True)
    lead = decode(OUT / "where-is-the.mp3")
    kept = skip or set()
    for name, word in ITEMS:
        if name in kept:
            print("kept", name, flush=True)
            continue
        await record_name(name, word, lead)
    for path in TMP.glob("_seek_*"):
        path.unlink()


if __name__ == "__main__":
    raise SystemExit("Record the search lines with make_where_colour_audio.py so they share that voice.")
