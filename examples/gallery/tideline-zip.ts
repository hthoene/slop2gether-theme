const table = Uint32Array.from({ length: 256 }, (_, index) => {
  let value = index;
  for (let bit = 0; bit < 8; bit += 1) value = value & 1 ? 0xedb88320 ^ (value >>> 1) : value >>> 1;
  return value;
});

function checksum(bytes: Uint8Array) {
  let value = -1;
  for (const byte of bytes) value = table[(value ^ byte) & 255] ^ (value >>> 8);
  return ~value >>> 0;
}

/** Bundle already compressed images without compressing them again. */
export async function zipFiles(files: { name: string; blob: Blob }[], date = new Date()) {
  const encoder = new TextEncoder();
  const parts: BlobPart[] = [];
  const directory: BlobPart[] = [];
  const time = (date.getHours() << 11) | (date.getMinutes() << 5) | (date.getSeconds() >> 1);
  const day = ((date.getFullYear() - 1980) << 9) | ((date.getMonth() + 1) << 5) | date.getDate();
  let offset = 0;
  let directorySize = 0;

  for (const { name, blob } of files) {
    const path = encoder.encode(name);
    // Version, UTF-8 names, no compression, time, date, checksum, both sizes, name length.
    const shared = new DataView(new ArrayBuffer(26));
    shared.setUint16(0, 20, true);
    shared.setUint16(2, 0x0800, true);
    shared.setUint16(6, time, true);
    shared.setUint16(8, day, true);
    shared.setUint32(10, checksum(new Uint8Array(await blob.arrayBuffer())), true);
    shared.setUint32(14, blob.size, true);
    shared.setUint32(18, blob.size, true);
    shared.setUint16(22, path.length, true);

    const entry = new DataView(new ArrayBuffer(14));
    entry.setUint32(10, offset, true);
    parts.push(new Uint8Array([0x50, 0x4b, 3, 4]), shared, path, blob);
    directory.push(new Uint8Array([0x50, 0x4b, 1, 2, 20, 0]), shared, entry, path);
    offset += 30 + path.length + blob.size;
    directorySize += 46 + path.length;
  }

  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true);
  end.setUint16(8, files.length, true);
  end.setUint16(10, files.length, true);
  end.setUint32(12, directorySize, true);
  end.setUint32(16, offset, true);
  return new Blob([...parts, ...directory, end], { type: 'application/zip' });
}
