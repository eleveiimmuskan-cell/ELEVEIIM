declare module "omggif" {
  export class GifReader {
    constructor(buf: Uint8Array | Buffer);
    width: number;
    height: number;
    numFrames(): number;
    frameInfo(frameNumber: number): {
      delay: number;
      disposal: number;
      transparent_index: number | null;
    };
    decodeAndBlitFrameRGBA(frameNumber: number, pixels: Uint8Array): void;
  }

  export class GifWriter {
    constructor(
      buf: Uint8Array | Buffer,
      width: number,
      height: number,
      gopts?: { loop?: number }
    );
    addFrame(
      x: number,
      y: number,
      width: number,
      height: number,
      indexedPixels: Uint8Array,
      opts: {
        palette: number[];
        delay?: number;
        disposal?: number;
        transparent?: number;
      }
    ): number;
    end(): number;
  }
}
