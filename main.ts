// Cutest Kitten — make.fun entry for
// u-rainaaprilia-cutest-kitten-picture-showdown-f4a97115
// ("Cutest Kitten Picture Showdown").
//
// The entry is one AI-generated picture of a kitten: a tiny ginger kitten
// with huge warm amber eyes, snuggled in a cream knitted blanket, one paw
// resting on a small ball of yarn, in soft golden morning light. The photo
// ships in this repository as kitten.png (1024x683 PNG, 904486 bytes).
//
// This program copies it byte-for-byte to /output/entry.png, after checking
// the gate the competition seals: a whole PNG, at most 1 MiB (1048576 bytes)
// and at most 1024x1024 pixels. No network, no environment secrets, no
// randomness — the same bytes come out on every run, in well under a second.
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const MAX_BYTES = 1_048_576;
const MAX_DIMENSION = 1024;
const PNG_MAGIC = Buffer.from([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
]);

const here = dirname(fileURLToPath(import.meta.url));
const sourcePath = join(here, "kitten.png");
const outputDir = "/output";
const outputPath = join(outputDir, "entry.png");

const bytes = readFileSync(sourcePath);

if (!bytes.subarray(0, 8).equals(PNG_MAGIC)) {
  throw new Error("kitten.png is not a PNG file");
}
if (bytes.length > MAX_BYTES) {
  throw new Error(
    `kitten.png is ${bytes.length} bytes, over the 1 MiB cap`,
  );
}

// IHDR chunk: width is the big-endian uint32 at bytes 16..20, height at 20..24.
const width = bytes.readUInt32BE(16);
const height = bytes.readUInt32BE(20);
if (width > MAX_DIMENSION || height > MAX_DIMENSION) {
  throw new Error(
    `image is ${width}x${height}, over the 1024x1024 cap`,
  );
}

mkdirSync(outputDir, { recursive: true });
writeFileSync(outputPath, bytes);

// Verify the output round-trips byte-for-byte before reporting success.
const written = readFileSync(outputPath);
if (!written.equals(bytes)) {
  throw new Error("output does not match kitten.png byte-for-byte");
}
const sha256 = createHash("sha256").update(written).digest("hex");
console.log(`wrote ${outputPath} (${width}x${height}, ${bytes.length} bytes)`);
console.log(`sha256 ${sha256}`);
