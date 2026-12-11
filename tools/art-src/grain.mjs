// Writes art/ui/grain.png: a small tiling paper-grain texture (pre-baked, so no SVG filters at runtime).
import zlib from 'node:zlib';
import { write, rng } from './common.mjs';
const N = 128, r = rng(77);
const raw = Buffer.alloc(N * (N * 2 + 1));
for (let y = 0; y < N; y++) {
  raw[y * (N * 2 + 1)] = 0;
  for (let x = 0; x < N; x++) {
    const v = r(), o = y * (N * 2 + 1) + 1 + x * 2;
    raw[o] = 90 + Math.floor(v * 120); raw[o + 1] = Math.floor(Math.pow(r(), 2) * 255);
  }
}
const crcT = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc = (b) => { let c = 0xFFFFFFFF; for (const x of b) c = crcT[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
const chunk = (t, d) => { const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t), d]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([l, td, c]); };
const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(N, 0); ihdr.writeUInt32BE(N, 4); ihdr[8] = 8; ihdr[9] = 4;
const png = Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
write('art/ui/grain.png', png);
console.log('grain.png', png.length, 'bytes');
