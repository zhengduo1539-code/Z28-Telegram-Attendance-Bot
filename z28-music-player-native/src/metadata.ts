import { Directory, File, FileMode, Paths } from "expo-file-system";

export type AudioTags = {
  title?: string;
  artist?: string;
  album?: string;
  coverUri?: string;
};

const artworkDirectory = new Directory(Paths.document, "Z28Artwork");

function decodeTagText(bytes: Uint8Array): string {
  if (bytes.length <= 1) return "";
  const encoding = bytes[0];
  const payload = bytes.subarray(1);
  try {
    const label =
      encoding === 0 ? "windows-1252" :
      encoding === 1 ? "utf-16" :
      encoding === 2 ? "utf-16be" : "utf-8";
    return new TextDecoder(label).decode(payload).replace(/\0+$/g, "").trim();
  } catch {
    return "";
  }
}

function readSyncSafe(bytes: Uint8Array, offset: number): number {
  return (
    ((bytes[offset] & 0x7f) << 21) |
    ((bytes[offset + 1] & 0x7f) << 14) |
    ((bytes[offset + 2] & 0x7f) << 7) |
    (bytes[offset + 3] & 0x7f)
  );
}

function readBigEndian32(bytes: Uint8Array, offset: number): number {
  return (
    bytes[offset] * 0x1000000 +
    (bytes[offset + 1] << 16) +
    (bytes[offset + 2] << 8) +
    bytes[offset + 3]
  );
}

function extractPicture(
  bytes: Uint8Array,
  frameId: string,
  trackId: string
): string | undefined {
  try {
    const encoding = bytes[0] ?? 0;
    let offset = 1;
    let mime = "image/jpeg";

    if (frameId === "PIC") {
      const format = String.fromCharCode(bytes[1], bytes[2], bytes[3]).toLowerCase();
      mime = format === "png" ? "image/png" : "image/jpeg";
      offset = 4;
    } else {
      const mimeEnd = bytes.indexOf(0, offset);
      if (mimeEnd < 0) return undefined;
      const declaredMime = String.fromCharCode(...bytes.subarray(offset, mimeEnd)).toLowerCase();
      if (declaredMime === "image/png" || declaredMime === "image/jpeg" || declaredMime === "image/jpg") {
        mime = declaredMime === "image/jpg" ? "image/jpeg" : declaredMime;
      }
      offset = mimeEnd + 2; // MIME terminator and picture type.
    }

    const step = encoding === 1 || encoding === 2 ? 2 : 1;
    while (offset < bytes.length) {
      if (bytes[offset] === 0 && (step === 1 || bytes[offset + 1] === 0)) {
        offset += step;
        break;
      }
      offset += step;
    }

    const imageBytes = bytes.subarray(offset);
    if (imageBytes.length < 128 || imageBytes.length > 5 * 1024 * 1024) return undefined;
    const extension = mime === "image/png" ? ".png" : ".jpg";
    const destination = new File(artworkDirectory, trackId + extension);
    destination.create({ intermediates: true, overwrite: true });
    destination.write(imageBytes);
    return destination.uri;
  } catch {
    return undefined;
  }
}

export async function readMp3Tags(uri: string, trackId: string): Promise<AudioTags> {
  const file = new File(uri);
  if (!file.exists || file.size < 10) return {};

  let handle: ReturnType<File["open"]> | null = null;
  try {
    handle = file.open(FileMode.ReadOnly);
    const header = handle.readBytesSync(10);
    if (
      header.length < 10 ||
      String.fromCharCode(header[0], header[1], header[2]) !== "ID3"
    ) {
      return {};
    }

    const version = header[3];
    if (version < 2 || version > 4) return {};
    const tagSize = readSyncSafe(header, 6);
    const readableSize = Math.min(tagSize, Math.max(0, file.size - 10), 5 * 1024 * 1024);
    if (readableSize <= 0) return {};
    const tag = handle.readBytesSync(readableSize);

    const tags: AudioTags = {};
    let offset = 0;
    let coverFile: File | null = null;
    const headerSize = version === 2 ? 6 : 10;

    while (offset + headerSize <= tag.length) {
      const frameLength = version === 2 ? 3 : 4;
      const frameId = String.fromCharCode(...tag.subarray(offset, offset + frameLength));
      if (!/^[A-Z0-9]{3,4}$/.test(frameId)) break;

      let frameSize = 0;
      if (version === 2) {
        frameSize =
          (tag[offset + 3] << 16) |
          (tag[offset + 4] << 8) |
          tag[offset + 5];
      } else if (version === 4) {
        frameSize = readSyncSafe(tag, offset + 4);
      } else {
        frameSize = readBigEndian32(tag, offset + 4);
      }

      if (frameSize <= 0 || offset + headerSize + frameSize > tag.length) break;
      const frame = tag.subarray(offset + headerSize, offset + headerSize + frameSize);

      const titleKey = frameId === "TIT2" || frameId === "TT2";
      const artistKey = frameId === "TPE1" || frameId === "TP1";
      const albumKey = frameId === "TALB" || frameId === "TAL";
      if (titleKey) tags.title = decodeTagText(frame);
      if (artistKey) tags.artist = decodeTagText(frame);
      if (albumKey) tags.album = decodeTagText(frame);

      if ((frameId === "APIC" || frameId === "PIC") && !coverFile) {
        const coverUri = extractPicture(frame, frameId, trackId);
        if (coverUri) coverFile = new File(coverUri);
      }

      offset += headerSize + frameSize;
    }

    if (coverFile) tags.coverUri = coverFile.uri;
    return tags;
  } catch {
    return {};
  } finally {
    handle?.close();
  }
}

export async function deleteArtwork(uri?: string): Promise<void> {
  if (!uri) return;
  try {
    const file = new File(uri);
    if (file.exists) file.delete();
  } catch {
    // Artwork cleanup should never prevent track removal.
  }
}
