"""Record 'Where is the … colour?' with a short pause around the colour word."""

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
PAUSE = 0.3
COLOURS = [
    "red",
    "orange",
    "yellow",
    "green",
    "blue",
    "purple",
    "pink",
    "brown",
    "grey",
    "black",
    "white",
    "beige",
]


async def render(name: str, text: str) -> None:
    dest = TMP / f"_where_{name}.mp3"
    communicate = edge_tts.Communicate(text, VOICE, rate=RATE, pitch=PITCH)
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
    wav = TMP / f"_where_out_{name}.wav"
    with wave.open(str(wav), "wb") as handle:
        handle.setnchannels(1)
        handle.setsampwidth(2)
        handle.setframerate(SAMPLE_RATE)
        handle.writeframes(pcm.tobytes())
    dest = OUT / f"{name}.mp3"
    subprocess.run(
        [FFMPEG, "-y", "-i", str(wav), "-codec:a", "libmp3lame", "-qscale:a", "4", str(dest)],
        check=True,
        capture_output=True,
    )
    wav.unlink()
    print("saved", name, flush=True)


async def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    TMP.mkdir(parents=True, exist_ok=True)
    # Say the whole question in one breath so the colour word matches the sentence.
    # A comma gives a short pause before the colour name.
    for word in COLOURS:
        await render(word, f"Where is the colour, {word}?")
        spoken = decode(TMP / f"_where_{word}.mp3")
        start, end = edges(spoken)
        pad = int(SAMPLE_RATE * 0.06)
        spoken = spoken[max(0, start - pad) : min(len(spoken), end + pad)]
        write_mp3(f"where-colour-{word}", spoken)
    for path in TMP.glob("_where_*"):
        path.unlink()


if __name__ == "__main__":
    asyncio.run(main())
