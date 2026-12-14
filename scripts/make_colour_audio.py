"""Record the colouring-round lines, with a short pause around each colour word."""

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

FRUITS = {
    "apple": "red",
    "banana": "yellow",
    "orange": "orange",
    "grapes": "purple",
    "strawberry": "red",
    "pear": "green",
    "kiwi": "green",
    "watermelon": "red",
    "pineapple": "yellow",
    "lemon": "yellow",
    "mango": "orange",
    "cherries": "red",
    "coconut": "brown",
    "apricot": "orange",
    "peach": "pink",
    "grapefruit": "pink",
    "pomegranate": "red",
    "plum": "purple",
    "melon": "green",
}


async def render(name: str, text: str) -> Path:
    dest = TMP / f"_colour_{name}.mp3"
    communicate = edge_tts.Communicate(text, VOICE, rate=RATE, pitch=PITCH)
    await communicate.save(str(dest))
    print("said", name, flush=True)
    return dest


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
    found = np.flatnonzero(np.abs(samples) > 0.015)
    if len(found) == 0:
        return 0, len(samples)
    return int(found[0]), int(found[-1]) + 1


def write_mp3(name: str, samples: np.ndarray) -> None:
    peak = float(np.max(np.abs(samples))) or 1
    shaped = np.clip(samples / peak * 0.9, -1, 1)
    pcm = (shaped * 32767).astype(np.int16)
    wav = TMP / f"_colour_out_{name}.wav"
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
    words = sorted(set(FRUITS.values()))
    jobs = [("ask-boy-girl", "Are you a boy or are you a girl?")]
    jobs += [(f"lead-{fruit}", f"Colour the {fruit}") for fruit in FRUITS]
    jobs += [(f"word-{word}", word) for word in words]
    for start in range(0, len(jobs), 4):
        await asyncio.gather(*(render(name, text) for name, text in jobs[start : start + 4]))

    gap = np.zeros(int(SAMPLE_RATE * PAUSE), dtype=np.float32)
    leads = {fruit: decode(TMP / f"_colour_lead-{fruit}.mp3") for fruit in FRUITS}
    colours = {word: decode(TMP / f"_colour_word-{word}.mp3") for word in words}
    question = decode(TMP / "_colour_ask-boy-girl.mp3")
    write_mp3("ask-boy-girl", question[edges(question)[0] : edges(question)[1]])
    for fruit, colour in FRUITS.items():
        lead = leads[fruit]
        word = colours[colour]
        lead = lead[: edges(lead)[1]]
        word = word[edges(word)[0] : edges(word)[1]]
        write_mp3(f"colour-{fruit}", np.concatenate([lead, gap, word, gap]))
    for path in TMP.glob("_colour_*"):
        path.unlink()


if __name__ == "__main__":
    asyncio.run(main())
