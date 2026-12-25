import { GifReader, GifWriter } from "omggif";

const BACKGROUND_MIN = 232;
const BACKGROUND_CHROMA = 18;

function isGif(bytes: Uint8Array): boolean {
  return (
    bytes.length >= 6 &&
    bytes[0] === 0x47 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46
  );
}

function isBackground(r: number, g: number, b: number, a: number): boolean {
  if (a < 16) return true;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  return r >= BACKGROUND_MIN && g >= BACKGROUND_MIN && b >= BACKGROUND_MIN && max - min <= BACKGROUND_CHROMA;
}

function knockOutBackground(
  pixels: Uint8Array,
  width: number,
  height: number
): void {
  const seen = new Uint8Array(width * height);
  const stack: number[] = [];

  const pushIfBg = (x: number, y: number) => {
    if (x < 0 || y < 0 || x >= width || y >= height) return;
    const i = y * width + x;
    if (seen[i]) return;
    const o = i * 4;
    if (!isBackground(pixels[o], pixels[o + 1], pixels[o + 2], pixels[o + 3])) {
      return;
    }
    seen[i] = 1;
    stack.push(i);
  };

  for (let x = 0; x < width; x++) {
    pushIfBg(x, 0);
    pushIfBg(x, height - 1);
  }
  for (let y = 0; y < height; y++) {
    pushIfBg(0, y);
    pushIfBg(width - 1, y);
  }

  while (stack.length) {
    const i = stack.pop() as number;
    const o = i * 4;
    pixels[o] = 0;
    pixels[o + 1] = 0;
    pixels[o + 2] = 0;
    pixels[o + 3] = 0;
    const x = i % width;
    const y = (i / width) | 0;
    pushIfBg(x + 1, y);
    pushIfBg(x - 1, y);
    pushIfBg(x, y + 1);
    pushIfBg(x, y - 1);
  }
}

function quantizeChannel(value: number): number {
  return Math.min(255, Math.round(value / 8) * 8);
}

function buildFrame(pixels: Uint8Array, width: number, height: number) {
  const colorToIndex = new Map<number, number>();
  const palette = [0x000000];
  const indices = new Uint8Array(width * height);

  for (let i = 0; i < width * height; i++) {
    const o = i * 4;
    if (pixels[o + 3] < 16) {
      indices[i] = 0;
      continue;
    }

    const r = quantizeChannel(pixels[o]);
    const g = quantizeChannel(pixels[o + 1]);
    const b = quantizeChannel(pixels[o + 2]);
    const key = (r << 16) | (g << 8) | b;
    let index = colorToIndex.get(key);
    if (index === undefined) {
      if (palette.length < 256) {
        index = palette.length;
        palette.push(key);
        colorToIndex.set(key, index);
      } else {
        index = 1;
      }
    }
    indices[i] = index;
  }

  let paletteSize = 2;
  while (paletteSize < palette.length) paletteSize *= 2;
  while (palette.length < paletteSize) palette.push(0x000000);
  return { palette, indices };
}

function cornersAreTransparent(
  pixels: Uint8Array,
  width: number,
  height: number
): boolean {
  const corners = [
    0,
    width - 1,
    (height - 1) * width,
    height * width - 1,
  ];
  return corners.every((i) => pixels[i * 4 + 3] < 16);
}

/** Makes a light edge-connected GIF background transparent and keeps animation. */
export function makeFestivalGifTransparent(input: Uint8Array): Uint8Array {
  if (!isGif(input)) return input;

  const reader = new GifReader(input);
  const width = reader.width;
  const height = reader.height;
  const frameCount = reader.numFrames();
  const canvas = new Uint8Array(width * height * 4);
  reader.decodeAndBlitFrameRGBA(0, canvas);
  if (cornersAreTransparent(canvas, width, height)) {
    return input;
  }

  const frames: Array<{
    palette: number[];
    indices: Uint8Array;
    delay: number;
  }> = [];
  const work = new Uint8Array(width * height * 4);
  let previous: Uint8Array | null = null;

  for (let f = 0; f < frameCount; f++) {
    const info = reader.frameInfo(f);
    if (f > 0) {
      const prevInfo = reader.frameInfo(f - 1);
      if (prevInfo.disposal === 2) {
        work.fill(0);
      } else if (prevInfo.disposal === 3 && previous) {
        work.set(previous);
      }
    }
    previous = new Uint8Array(work);
    reader.decodeAndBlitFrameRGBA(f, work);
    const pixels = new Uint8Array(work);
    knockOutBackground(pixels, width, height);
    frames.push({
      ...buildFrame(pixels, width, height),
      delay: info.delay || 22,
    });
  }

  const out = Buffer.alloc(width * height * frameCount * 2 + 1024 * 64);
  const writer = new GifWriter(out, width, height, { loop: 0 });
  for (const frame of frames) {
    writer.addFrame(0, 0, width, height, frame.indices, {
      palette: frame.palette,
      delay: frame.delay,
      disposal: 2,
      transparent: 0,
    });
  }

  return out.subarray(0, writer.end());
}
