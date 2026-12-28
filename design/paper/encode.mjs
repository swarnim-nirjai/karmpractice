/**
 * Encodes rendered frames into the two films the site plays (WebM/VP9 and MP4/H.264) inside
 * headless Chrome, with its own WebCodecs encoders and the two small containers written here, so
 * no encoder needs installing. Every frame is encoded for quality, not in real time: a film that
 * loops first runs the encoder over its last second and throws that away, so the first frame after
 * the join is as finely painted as the last one before it. The frames come in as file:// URLs.
 */
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

/** Encodes `frames` (file URLs) at `fps` into `out` (a .webm or .mp4 path) within `budget` bytes; returns the byte size. */
export async function encode(chrome, frames, { fps = 24, w, h, budget, out, loop = false }) {
  const mp4 = out.endsWith(".mp4"), warm = loop ? fps : 0;
  // The page itself lives beside the frames as a file, so their file:// URLs may load into it.
  const page = join(dirname(fileURLToPath(frames[0])), "_encode.html");
  writeFileSync(page, "<!doctype html><title>encode</title>");
  await chrome.open(pathToFileURL(page).href);
  // VP9 is held at one quantizer and H.264 at a bitrate; either steps down until the film fits its budget.
  for (let step = 0; ; step++) {
    const film = await chrome.eval(`(async () => {
      const urls = ${JSON.stringify(frames)}, warm = ${warm}, fps = ${fps}, mp4 = ${mp4}, q = ${26 + step * 4}, chunks = [];
      let config, failed;
      const encoder = new VideoEncoder({
        output: (chunk, meta) => {
          if (meta?.decoderConfig) config = meta.decoderConfig;
          const data = new Uint8Array(chunk.byteLength); chunk.copyTo(data);
          chunks.push({ at: Math.round((chunk.timestamp * fps) / 1e6), key: chunk.type === "key", data });
        },
        error: (e) => { failed = e; },
      });
      encoder.configure({ width: ${w}, height: ${h}, framerate: fps, latencyMode: "quality",
        ...(mp4 ? { codec: "avc1.640028", avc: { format: "avc" }, bitrateMode: "variable", bitrate: ${Math.round(((budget * 8) / (frames.length / fps)) * 0.9 ** (step + 1))} } : { codec: "vp09.00.40.08", bitrateMode: "quantizer" }) });
      for (let i = -warm; i < urls.length; i++) {
        const im = new Image(); im.src = urls[(i + urls.length) % urls.length]; await im.decode();
        const frame = new VideoFrame(im, { timestamp: Math.round(((i + warm) * 1e6) / fps) });
        encoder.encode(frame, { keyFrame: i === -warm || (i >= 0 && i % (2 * fps) === 0), ...(mp4 ? {} : { vp9: { quantizer: q } }) });
        frame.close();
        while (encoder.encodeQueueSize > 4) await new Promise((r) => setTimeout(r, 5));
        if (failed) throw failed;
      }
      await encoder.flush();
      const b64 = (u8) => { let s = ""; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s); };
      return { config: config.description ? b64(new Uint8Array(config.description)) : "", colour: config.colorSpace && { ...(config.colorSpace.toJSON?.() ?? config.colorSpace) },
        chunks: chunks.filter((c) => c.at >= warm).map((c) => ({ at: c.at - warm, key: c.key, data: b64(c.data) })) };
    })()`);
    const chunks = film.chunks.map((c) => ({ ...c, data: Buffer.from(c.data, "base64") }));
    if (chunks.length !== frames.length || chunks.some((c, i) => c.at !== i) || !chunks[0].key) throw new Error(`${out}: ${chunks.length} of ${frames.length} frames came back, or out of order`);
    const bytes = mp4 ? toMp4(chunks, { fps, w, h, avcC: Buffer.from(film.config, "base64"), colour: film.colour }) : toWebm(chunks, { fps, w, h, colour: film.colour });
    if (bytes.length > budget && step < 8) continue;
    writeFileSync(out, bytes);
    return bytes.length;
  }
}

/* How WebCodecs names a colour space, as the numbers both containers use (ITU-T H.273). */
const PRIMARIES = { bt709: 1, bt470bg: 5, smpte170m: 6 }, TRANSFER = { bt709: 1, smpte170m: 6, "iec61966-2-1": 13 }, MATRIX = { rgb: 0, bt709: 1, bt470bg: 5, smpte170m: 6 };

/* ---------------------------------------------------------------- WebM */

const uint = (n) => { const b = []; do { b.unshift(n % 256); n = Math.floor(n / 256); } while (n); return Buffer.from(b); };
const size = (n) => { const b = Buffer.alloc(8); b.writeBigUInt64BE((1n << 56n) | BigInt(n)); return b; };
const el = (id, body) => { const b = Array.isArray(body) ? Buffer.concat(body) : typeof body === "number" ? uint(body) : typeof body === "string" ? Buffer.from(body) : body; return Buffer.concat([Buffer.from(id, "hex"), size(b.length), b]); };

function toWebm(chunks, { fps, w, h, colour }) {
  const ms = (i) => Math.round((i * 1000) / fps), float = (n) => { const b = Buffer.alloc(8); b.writeDoubleBE(n); return b; };
  const head = el("1a45dfa3", [el("4286", 1), el("42f7", 1), el("42f2", 4), el("42f3", 8), el("4282", "webm"), el("4287", 4), el("4285", 2)]);
  const info = el("1549a966", [el("2ad7b1", 1_000_000), el("4489", float((chunks.length * 1000) / fps)), el("4d80", "karm"), el("5741", "karm")]);
  const shade = colour ? [el("55b0", [el("55b1", MATRIX[colour.matrix] ?? 2), el("55b9", colour.fullRange ? 2 : 1), el("55ba", TRANSFER[colour.transfer] ?? 2), el("55bb", PRIMARIES[colour.primaries] ?? 2)])] : [];
  const tracks = el("1654ae6b", [el("ae", [el("d7", 1), el("73c5", 1), el("9c", 0), el("83", 1), el("86", "V_VP9"), el("23e383", Math.round(1e9 / fps)), el("e0", [el("b0", w), el("ba", h), ...shade])])]);
  const clusters = [];
  for (const [i, c] of chunks.entries()) {
    if (c.key) clusters.push({ time: ms(i), blocks: [el("e7", ms(i))] });
    const at = clusters.at(-1), lead = Buffer.from([0x81, 0, 0, c.key ? 0x80 : 0]);
    lead.writeInt16BE(ms(i) - at.time, 1);
    at.blocks.push(el("a3", [lead, c.data]));
  }
  const bodies = clusters.map((c) => el("1f43b675", c.blocks));
  // The index goes before the pictures; its positions are padded to four bytes so its length is known first.
  const cues = (from) => { let pos = from; return el("1c53bb6b", clusters.map((c, i) => { const at = Buffer.alloc(4); at.writeUInt32BE(pos); pos += bodies[i].length; return el("bb", [el("b3", c.time), el("b7", [el("f7", 1), el("f1", at)])]); })); };
  const before = info.length + tracks.length, index = cues(before + cues(0).length);
  return Buffer.concat([head, el("18538067", [info, tracks, index, ...bodies])]);
}

/* ---------------------------------------------------------------- MP4 */

const u16 = (...n) => { const b = Buffer.alloc(2 * n.length); n.forEach((v, i) => b.writeUInt16BE(v, 2 * i)); return b; };
const u32 = (...n) => { const b = Buffer.alloc(4 * n.length); n.forEach((v, i) => b.writeUInt32BE(v, 4 * i)); return b; };
const box = (type, ...body) => { const b = Buffer.concat(body); return Buffer.concat([u32(b.length + 8), Buffer.from(type, "latin1"), b]); };

function toMp4(chunks, { fps, w, h, avcC, colour }) {
  const scale = fps * 512, length = chunks.length * 512, unity = u32(0x10000, 0, 0, 0, 0x10000, 0, 0, 0, 0x40000000);
  const shade = colour ? [box("colr", Buffer.from("nclx"), u16(PRIMARIES[colour.primaries] ?? 2, TRANSFER[colour.transfer] ?? 2, MATRIX[colour.matrix] ?? 2), Buffer.from([colour.fullRange ? 0x80 : 0]))] : [];
  const avc1 = box("avc1", Buffer.alloc(6), u16(1), Buffer.alloc(16), u16(w, h), u32(0x480000, 0x480000, 0), u16(1), Buffer.alloc(32), u16(24, 0xffff), box("avcC", avcC), ...shade);
  const moov = (offset) => box("moov",
    box("mvhd", u32(0, 0, 0, scale, length, 0x10000), u16(0x100, 0), u32(0, 0), unity, Buffer.alloc(24), u32(2)),
    box("trak",
      box("tkhd", u32(3, 0, 0, 1, 0, length, 0, 0), u16(0, 0, 0, 0), unity, u32(w * 65536, h * 65536)),
      box("mdia",
        box("mdhd", u32(0, 0, 0, scale, length), u16(0x55c4, 0)),
        box("hdlr", u32(0, 0), Buffer.from("vide"), Buffer.alloc(12), Buffer.from("karm\0")),
        box("minf", box("vmhd", u32(1), Buffer.alloc(8)), box("dinf", box("dref", u32(0, 1), box("url ", u32(1)))),
          box("stbl", box("stsd", u32(0, 1), avc1), box("stts", u32(0, 1, chunks.length, 512)),
            box("stss", u32(0, chunks.filter((c) => c.key).length, ...chunks.flatMap((c, i) => (c.key ? [i + 1] : [])))),
            box("stsc", u32(0, 1, 1, chunks.length, 1)), box("stsz", u32(0, 0, chunks.length, ...chunks.map((c) => c.data.length))), box("stco", u32(0, 1, offset)))))));
  const ftyp = box("ftyp", Buffer.from("isom"), u32(0x200), Buffer.from("isomiso2avc1mp41"));
  return Buffer.concat([ftyp, moov(ftyp.length + moov(0).length + 8), box("mdat", ...chunks.map((c) => c.data))]);
}
