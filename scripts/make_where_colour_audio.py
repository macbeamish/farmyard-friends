"""Record the first three rounds in one voice, each question in a single take."""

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
    pad = int(SAMPLE_RATE * 0.06)
    return samples[max(0, start - pad) : min(len(samples), end + pad)]


async def main() -> None:
    import make_where_seek_audio as seek

    OUT.mkdir(parents=True, exist_ok=True)
    TMP.mkdir(parents=True, exist_ok=True)
    # One take per question, all with the same voice, pace, and pitch. A comma is the pause.
    for word in COLOURS:
        if word == "blue":
            continue
        await render(word, f"Where is the colour, {word}?")
        seek.write_mp3(f"where-colour-{word}", trimmed(decode(TMP / f"_where_{word}.mp3")))
    for name, word in seek.ITEMS:
        if name in {"dog", "santa"}:
            continue
        await render(name, f"Where is the, {word}?")
        seek.write_mp3(f"where-seek-{name}", trimmed(decode(TMP / f"_where_{name}.mp3")))
    await record_dog()
    await record_santa()
    await record_blue()
    for path in TMP.glob("_where_*"):
        path.unlink()


async def record_blue() -> None:
    import make_where_seek_audio as seek

    TMP.mkdir(parents=True, exist_ok=True)
    # The calm "Blue." is the reading that sounds right. The question ending bends the word.
    await render("lead", "Where is the colour")
    await render("blue", "Blue.")
    lead = decode(TMP / "_where_lead.mp3")
    name = decode(TMP / "_where_blue.mp3")
    seek.write_mp3("where-colour-blue", seek.named_like_the_animals(lead, name))
    for path in TMP.glob("_where_*"):
        path.unlink()


def without_final_jump(samples: np.ndarray) -> np.ndarray:
    """Cut the little pitch crack at the end of 'Claus'."""
    hop = int(SAMPLE_RATE * 0.03)
    win = int(SAMPLE_RATE * 0.04)
    voiced: list[tuple[int, float]] = []
    for start in range(0, len(samples) - win, hop):
        piece = samples[start : start + win]
        if float(np.sqrt(np.mean(piece**2))) < 0.03:
            continue
        piece = piece - piece.mean()
        corr = np.correlate(piece, piece, mode="full")[len(piece) - 1 :]
        low = int(SAMPLE_RATE / 420)
        high = int(SAMPLE_RATE / 90)
        peak = low + int(np.argmax(corr[low:high]))
        voiced.append((start, SAMPLE_RATE / peak))
    cut = len(samples)
    for index in range(len(voiced) - 1, 0, -1):
        earlier = voiced[index - 1][1]
        if abs(voiced[index][1] - earlier) > 70 and voiced[index][0] > voiced[-1][0] - int(SAMPLE_RATE * 0.22):
            cut = voiced[index][0]
        else:
            break
    spoken = samples[:cut].copy()
    fade = int(SAMPLE_RATE * 0.04)
    if len(spoken) > fade:
        spoken[-fade:] *= np.linspace(1, 0, fade)
    return spoken


async def record_santa() -> None:
    import make_where_seek_audio as seek

    TMP.mkdir(parents=True, exist_ok=True)
    await render("lead", "Where is the")
    await render("santa", "Santa Claus.")
    lead = decode(TMP / "_where_lead.mp3")
    name = without_final_jump(decode(TMP / "_where_santa.mp3"))
    seek.write_mp3("where-seek-santa", seek.named_like_the_animals(lead, name))
    for path in TMP.glob("_where_*"):
        path.unlink()


async def record_dog() -> None:
    import make_where_seek_audio as seek

    TMP.mkdir(parents=True, exist_ok=True)
    await render("dog", "Where is the dog?")
    seek.write_mp3("where-seek-dog", trimmed(decode(TMP / "_where_dog.mp3")))
    for path in TMP.glob("_where_*"):
        path.unlink()


if __name__ == "__main__":
    import sys

    if len(sys.argv) > 1 and sys.argv[1] == "dog":
        asyncio.run(record_dog())
    elif len(sys.argv) > 1 and sys.argv[1] == "blue":
        asyncio.run(record_blue())
    elif len(sys.argv) > 1 and sys.argv[1] == "santa":
        asyncio.run(record_santa())
    else:
        asyncio.run(main())
