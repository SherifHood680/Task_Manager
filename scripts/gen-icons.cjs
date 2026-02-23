/**
 * Generates simple PNG icons for the TaskMaster PWA.
 * Uses only Node built-ins: zlib, fs, Buffer.
 * Draws a dark background + rounded square + checkmark.
 */
const zlib = require('zlib');
const fs = require('fs');
const path = require('path');

function writePNG(filePath, size) {
    const w = size, h = size;

    // --- Draw pixels ---
    const pixels = new Uint8Array(w * h * 4); // RGBA

    const cx = w / 2, cy = h / 2;
    const r = size * 0.44; // inner square half-size
    const radius = size * 0.13; // corner radius

    function inRoundedRect(x, y) {
        const left = cx - r, right = cx + r, top = cy - r, bot = cy + r;
        if (x < left || x > right || y < top || y > bot) return false;
        // Check corners
        if (x < left + radius && y < top + radius) {
            return Math.hypot(x - (left + radius), y - (top + radius)) <= radius;
        }
        if (x > right - radius && y < top + radius) {
            return Math.hypot(x - (right - radius), y - (top + radius)) <= radius;
        }
        if (x < left + radius && y > bot - radius) {
            return Math.hypot(x - (left + radius), y - (bot - radius)) <= radius;
        }
        if (x > right - radius && y > bot - radius) {
            return Math.hypot(x - (right - radius), y - (bot - radius)) <= radius;
        }
        return true;
    }

    // Checkmark path points (scaled to size)
    const scale = size / 512;
    const p1 = { x: 155 * scale, y: 256 * scale };
    const p2 = { x: 220 * scale, y: 321 * scale };
    const p3 = { x: 357 * scale, y: 184 * scale };
    const strokeW = 28 * scale;

    function distToSegment(px, py, ax, ay, bx, by) {
        const dx = bx - ax, dy = by - ay;
        const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)));
        return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
    }

    function inCheckmark(x, y) {
        const hw = strokeW / 2;
        return distToSegment(x, y, p1.x, p1.y, p2.x, p2.y) <= hw ||
            distToSegment(x, y, p2.x, p2.y, p3.x, p3.y) <= hw;
    }

    // Outer circle radius for background
    const bgRadius = size * 0.5 * 0.92;

    for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
            const idx = (y * w + x) * 4;
            const dx = x - cx, dy = y - cy;
            const dist = Math.sqrt(dx * dx + dy * dy);

            // Background: dark navy circle
            if (dist <= bgRadius) {
                // Blend dark gradient: top-left lighter
                const t = (x + y) / (w + h);
                const r0 = Math.round(13 + t * 7);   // 0x0d to 0x14
                const g0 = Math.round(15 + t * 7);   // 0x0f to 0x16
                const b0 = Math.round(26 + t * 10);  // 0x1a to 0x24
                pixels[idx] = r0;
                pixels[idx + 1] = g0;
                pixels[idx + 2] = b0;
                pixels[idx + 3] = 255;

                // Inner accent square
                if (inRoundedRect(x, y)) {
                    // Gradient fill: indigo to violet, 20% opacity
                    const t2 = (x - (cx - r)) / (2 * r);
                    pixels[idx] = Math.round(r0 + (99 - r0) * 0.18);
                    pixels[idx + 1] = Math.round(g0 + (102 - g0) * 0.18);
                    pixels[idx + 2] = Math.round(b0 + (241 - b0) * 0.22);
                    pixels[idx + 3] = 255;
                }

                // Checkmark: white
                if (inCheckmark(x, y)) {
                    pixels[idx] = 255;
                    pixels[idx + 1] = 255;
                    pixels[idx + 2] = 255;
                    pixels[idx + 3] = 240;
                }
            } else {
                // Transparent outside
                pixels[idx + 3] = 0;
            }
        }
    }

    // --- Encode PNG ---
    function crc32(buf) {
        let crc = 0xFFFFFFFF;
        const table = crc32.table || (() => {
            const t = new Uint32Array(256);
            for (let i = 0; i < 256; i++) {
                let c = i;
                for (let j = 0; j < 8; j++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
                t[i] = c;
            }
            return (crc32.table = t);
        })();
        for (let i = 0; i < buf.length; i++) crc = table[(crc ^ buf[i]) & 0xFF] ^ (crc >>> 8);
        return (crc ^ 0xFFFFFFFF) >>> 0;
    }

    function chunk(type, data) {
        const typeBytes = Buffer.from(type, 'ascii');
        const len = Buffer.allocUnsafe(4); len.writeUInt32BE(data.length);
        const crcBuf = Buffer.concat([typeBytes, data]);
        const crcVal = Buffer.allocUnsafe(4); crcVal.writeUInt32BE(crc32(crcBuf));
        return Buffer.concat([len, typeBytes, data, crcVal]);
    }

    // IHDR
    const ihdr = Buffer.allocUnsafe(13);
    ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4);
    ihdr[8] = 8; ihdr[9] = 6; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;

    // Raw scanlines with filter byte = 0
    const rawRows = [];
    for (let y = 0; y < h; y++) {
        rawRows.push(Buffer.from([0]));
        rawRows.push(Buffer.from(pixels.buffer, y * w * 4, w * 4));
    }
    const raw = Buffer.concat(rawRows);
    const compressed = zlib.deflateSync(raw, { level: 6 });

    const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
    const png = Buffer.concat([sig, chunk('IHDR', ihdr), chunk('IDAT', compressed), chunk('IEND', Buffer.alloc(0))]);
    fs.writeFileSync(filePath, png);
    console.log(`Written: ${filePath} (${w}x${h}, ${png.length} bytes)`);
}

const publicDir = path.join(__dirname, 'public');
if (!fs.existsSync(publicDir)) fs.mkdirSync(publicDir);

writePNG(path.join(publicDir, 'icon-192.png'), 192);
writePNG(path.join(publicDir, 'icon-512.png'), 512);
console.log('Done!');
