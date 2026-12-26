import { Directory, File, Paths } from "expo-file-system";
import type { LibraryData, Track } from "./types";
import { EMPTY_LIBRARY } from "./types";
import { readMp3Tags, deleteArtwork } from "./metadata";

const musicDirectory = new Directory(Paths.document, "Z28Music");
const libraryFile = new File(Paths.document, "z28-native-library-v1.json");
let saveQueue: Promise<void> = Promise.resolve();

export type PickedAudio = {
  uri: string;
  name: string;
  mimeType?: string | null;
  size?: number | null;
};

const allowedExtensions = new Set([
  "mp3", "m4a", "aac", "wav", "flac", "ogg", "opus", "aiff", "aif", "alac"
]);

function safeFileName(name: string): string {
  const cleaned = name
    .normalize("NFKC")
    .replace(/[^a-zA-Z0-9._-]+/g, "_")
    .replace(/^\.+/, "")
    .slice(-120);
  return cleaned || "audio-file";
}

function titleFromFileName(name: string): string {
  return name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ").trim() || "Unknown Track";
}

export async function loadLibrary(): Promise<LibraryData> {
  if (!libraryFile.exists) return EMPTY_LIBRARY;
  const raw = await libraryFile.text();
  if (!raw.trim()) return EMPTY_LIBRARY;

  const parsed = JSON.parse(raw) as Partial<LibraryData>;
  if (parsed.version !== 1 || !Array.isArray(parsed.tracks) || !Array.isArray(parsed.playlists)) {
    throw new Error("The saved music library format is not supported. Your audio files were not changed.");
  }

  const tracks = parsed.tracks.filter(
    (track): track is Track =>
      !!track &&
      typeof track.id === "string" &&
      typeof track.uri === "string" &&
      typeof track.fileName === "string"
  );

  return {
    version: 1,
    tracks,
    playlists: parsed.playlists,
    currentTrackId:
      typeof parsed.currentTrackId === "string" &&
      tracks.some((track) => track.id === parsed.currentTrackId)
        ? parsed.currentTrackId
        : null,
    repeatMode:
      parsed.repeatMode === "all" || parsed.repeatMode === "one" ? parsed.repeatMode : "off",
    shuffle: parsed.shuffle === true,
    queue: Array.isArray(parsed.queue) ? parsed.queue.filter((id): id is string => typeof id === "string") : [],
    volume: Number.isFinite(Number(parsed.volume)) ? Math.max(0, Math.min(1, Number(parsed.volume))) : 0.85
  };
}

export function saveLibrary(data: LibraryData): Promise<void> {
  const snapshot = JSON.stringify(data);
  saveQueue = saveQueue.catch(() => undefined).then(async () => {
    if (!musicDirectory.exists) {
      musicDirectory.create({ idempotent: true, intermediates: true });
    }
    if (!libraryFile.exists) {
      libraryFile.create({ intermediates: true });
    }
    await libraryFile.write(snapshot);
  });
  return saveQueue;
}

export async function importAudioFiles(
  assets: PickedAudio[],
  existing: Track[]
): Promise<{ tracks: Track[]; added: Track[]; duplicates: number; rejected: number }> {
  if (!musicDirectory.exists) {
    musicDirectory.create({ idempotent: true, intermediates: true });
  }

  const knownChecksums = new Set(existing.map((track) => track.checksum).filter(Boolean));
  const added: Track[] = [];
  let duplicates = 0;
  let rejected = 0;

  for (const asset of assets) {
    let destination: File | null = null;
    try {
      const extension = asset.name.split(".").pop()?.toLowerCase() ?? "";
      if (!allowedExtensions.has(extension)) {
        rejected += 1;
        continue;
      }

      const source = new File(asset.uri);
      if (!source.exists || source.size <= 0) {
        rejected += 1;
        continue;
      }

      const checksum = await source.digest("SHA-256");
      if (knownChecksums.has(checksum)) {
        duplicates += 1;
        continue;
      }

      const id = Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 10);
      destination = new File(musicDirectory, id + "-" + safeFileName(asset.name));
      await source.copy(destination);
      const tags = extension === "mp3" ? await readMp3Tags(destination.uri, id) : {};

      const track: Track = {
        id,
        title: tags.title || titleFromFileName(asset.name),
        artist: tags.artist || "Unknown Artist",
        album: tags.album || "Local Music",
        coverUri: tags.coverUri,
        fileName: asset.name,
        uri: destination.uri,
        size: destination.size,
        checksum,
        addedAt: Date.now(),
        favorite: false
      };

      added.push(track);
      knownChecksums.add(checksum);
    } catch {
      if (destination?.exists) destination.delete();
      rejected += 1;
    }
  }

  return {
    tracks: [...existing, ...added],
    added,
    duplicates,
    rejected
  };
}

export async function deleteStoredAudio(uri: string, coverUri?: string): Promise<void> {
  const file = new File(uri);
  if (file.exists) file.delete();
  await deleteArtwork(coverUri);
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const index = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  return (bytes / 1024 ** index).toFixed(index === 0 ? 0 : 1) + " " + units[index];
}