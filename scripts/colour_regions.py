"""Colour the matching Christmas line drawing from the finished picture.

The line drawing and the coloured picture are the same scene. Each paint
layer keeps the real pixels from the finished picture, so the page looks
like that illustration once the colours are in.
"""

from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = Path(__file__).resolve().parents[1]
ART = ROOT / "public" / "art"
LINE = ROOT / "scripts" / "colour-sources" / "line.png"
COLOR = ROOT / "scripts" / "colour-sources" / "color.png"
NAMES = (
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
)
FLAT = {
    "red": (226, 61, 61),
    "orange": (243, 146, 45),
    "yellow": (245, 210, 52),
    "green": (90, 170, 69),
    "blue": (74, 144, 217),
    "purple": (138, 95, 211),
    "pink": (244, 140, 180),
    "brown": (139, 90, 52),
    "grey": (154, 160, 166),
    "black": (42, 42, 42),
    "white": (255, 255, 255),
    "beige": (231, 210, 176),
}


def classify(rgb):
    red = rgb[..., 0].astype(np.int16)
    green = rgb[..., 1].astype(np.int16)
    blue = rgb[..., 2].astype(np.int16)
    mx = np.maximum(np.maximum(red, green), blue).astype(np.int16)
    mn = np.minimum(np.minimum(red, green), blue).astype(np.int16)
    spread = mx - mn
    light = (mx + mn) // 2
    rf = red.astype(np.float32)
    gf = green.astype(np.float32)
    bf = blue.astype(np.float32)
    span = np.maximum(spread, 1).astype(np.float32)
    hue = np.zeros(red.shape, dtype=np.float32)
    red_max = (mx == red) & (spread > 0)
    green_max = (mx == green) & (spread > 0)
    blue_max = (mx == blue) & (spread > 0)
    hue[red_max] = (60 * ((gf - bf) / span)[red_max]) % 360
    hue[green_max] = (60 * ((bf - rf) / span)[green_max]) + 120
    hue[blue_max] = (60 * ((rf - gf) / span)[blue_max]) + 240

    name = np.full(red.shape, "grey", dtype=object)
    # Neutrals first. Warm pale skin and wood stay out of grey and white.
    neutral = spread < 26
    name[neutral & (light >= 228)] = "white"
    name[neutral & (light < 228) & (light >= 168) & (red > blue + 8)] = "beige"
    name[neutral & (light < 228) & (light >= 168) & (red <= blue + 8)] = "white"
    name[neutral & (light < 55)] = "black"
    name[neutral & (light >= 55) & (light < 168)] = "grey"
    name[light < 42] = "black"

    colorful = spread >= 26
    # Wood and the reindeer are warm but not as saturated as the carrots.
    name[colorful & (hue >= 12) & (hue < 72)] = "brown"
    name[colorful & (hue >= 12) & (hue < 46) & (spread >= 175)] = "orange"
    name[colorful & (hue >= 46) & (hue < 72) & (light >= 165)] = "yellow"
    name[colorful & ((hue < 14) | (hue >= 348))] = "red"
    name[colorful & ((hue < 14) | (hue >= 348)) & (light >= 175) & (blue > 140)] = "pink"
    # Faces are pale and only gently warm.
    name[colorful & (light >= 180) & (hue < 42) & (spread < 150)] = "beige"
    name[colorful & (hue >= 72) & (hue < 170)] = "green"
    name[colorful & (hue >= 170) & (hue < 255)] = "blue"
    name[colorful & (hue >= 255) & (hue < 320)] = "purple"
    name[colorful & (hue >= 300) & (hue < 350) & (light >= 120) & (blue > green + 30)] = "pink"
    name[colorful & (hue >= 320) & (hue < 348) & (light < 120)] = "red"
    # Pale pink cloth was counted as white, so the white paint uncovered pink dresses.
    name[
        (name == "white")
        & (light >= 165)
        & (light < 254)
        & (red > green + 4)
        & (red >= blue)
        & (blue + 4 > green)
    ] = "pink"
    return name


def build(line, color, prefix, crisp=False, cover=False):
    grey = line.mean(axis=2)
    paper = grey > 210
    paper = ndimage.binary_dilation(paper, iterations=1)
    names = classify(color)
    if crisp:
        # White sparkles inside pink cloth belong to the pink paint.
        pink = (names == "pink").astype(np.float32)
        local = ndimage.uniform_filter(pink, size=11)
        names = names.copy()
        names[(names == "white") & (local > 0.22)] = "pink"
    height, width = grey.shape
    if cover:
        # Soft edges of the ink belong with the black paint, so the outlines
        # stay hidden until black is chosen.
        red = color[..., 0].astype(np.int16)
        green = color[..., 1].astype(np.int16)
        blue = color[..., 2].astype(np.int16)
        mx = np.maximum(np.maximum(red, green), blue)
        mn = np.minimum(np.minimum(red, green), blue)
        spread = mx - mn
        light = (mx + mn) // 2
        core = (names == "black") | ((light < 48) & (spread < 36))
        near = ndimage.distance_transform_edt(~core) <= 2
        names = names.copy()
        names[near & (spread < 42) & (light < 150)] = "black"
    if cover:
        # Every pixel of the finished picture stays in its own paint,
        # including the black outlines.
        source = color
        preview = source.copy()
        for name in NAMES:
            mask = names == name
            layer = np.zeros((height, width, 4), dtype=np.uint8)
            layer[mask, :3] = source[mask]
            layer[mask, 3] = 255
            out = ART / f"{prefix}-{name}.png"
            tmp = ART / f".{prefix}-{name}.tmp.png"
            Image.fromarray(layer).save(tmp)
            tmp.replace(out)
            print(f"{prefix} {name:7} {int(mask.sum())}")
    else:
        # The coloured page has its own black outlines, a few pixels off the
        # line drawing. Leave that echo out so each stroke is drawn once.
        alpha_f = np.clip((150 - grey) * 10, 0, 255) if crisp else np.clip((236 - grey) * 3.2, 0, 255)
        visible = alpha_f > 40
        near_line = ndimage.distance_transform_edt(~visible) <= (5 if crisp else 8)
        echo = (color.mean(axis=2) < (165 if crisp else 85)) & near_line
        # Fill the gap the removed outline left with the neighbouring colour,
        # stopping at the line drawing so the stroke stays single.
        valid = paper & ~echo
        _, (iy, ix) = ndimage.distance_transform_edt(~valid, return_indices=True)
        gap = paper & ~visible & echo
        names = names.copy()
        names[gap] = names[iy[gap], ix[gap]]
        source = color.copy()
        source[gap] = color[iy[gap], ix[gap]]

        preview = np.full((height, width, 3), 255, dtype=np.uint8)
        for name in NAMES:
            mask = paper & ~visible & (names == name)
            layer = np.zeros((height, width, 4), dtype=np.uint8)
            layer[mask, :3] = source[mask]
            layer[mask, 3] = 255
            out = ART / f"{prefix}-{name}.png"
            tmp = ART / f".{prefix}-{name}.tmp.png"
            Image.fromarray(layer).save(tmp)
            tmp.replace(out)
            preview[mask] = source[mask]
            print(f"{prefix} {name:7} {int(mask.sum())}")

    if not cover:
        alpha = alpha_f.astype(np.uint8)
        lines = np.zeros((height, width, 4), dtype=np.uint8)
        lines[..., :3] = 28
        lines[..., 3] = alpha
        Image.fromarray(lines).save(ART / f"{prefix}-lines.png")
        preview[alpha > 50] = line[alpha > 50]
        sheet = Image.fromarray(preview)
        sheet.thumbnail((1100, 825), Image.Resampling.LANCZOS)
        sheet.save(ART / f"_{prefix}-preview.png")


def main():
    line = np.array(Image.open(LINE).convert("RGB"))
    color = np.array(Image.open(COLOR).convert("RGB"))
    build(line, color, "santa")


def friends_page():
    color = np.array(Image.open(ROOT / "scripts" / "colour-sources" / "friends-print.png").convert("RGB"))
    # One finished picture. The page stays white, and each paint uncovers
    # its own pixels. There is no line drawing on top.
    build(color, color, "friends", crisp=True, cover=True)


if __name__ == "__main__":
    friends_page()
