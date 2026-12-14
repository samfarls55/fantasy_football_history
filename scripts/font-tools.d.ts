declare module 'subset-font' {
  export default function subsetFont(font: Buffer, text: string, options?: { targetFormat?: 'woff2' | 'woff' | 'truetype' | 'sfnt' }): Promise<Buffer>;
}
declare module 'fontkit' {
  export function create(buffer: Buffer): { hasGlyphForCodePoint(point: number): boolean };
}
