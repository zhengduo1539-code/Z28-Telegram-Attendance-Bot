import { Directory, File, Paths } from "expo-file-system";
import type { LibraryData, Playlist, Track } from "./types";

const musicDirectory = new Directory(Paths.document, "Z28Music");
const artworkDirectory = new Directory(Paths.document, "Z28Artwork");

export type BackupAsset = {
  uri: string;
  name: string;
  size?: number | null;
};

type PwaBackupTrack = {
  id?: string;
  name: string;
  artist?: string;
  album?: string;
  genre?: string;
  year?: string;
  trackNo?: string;
  duration?: number;
  favorite?: boolean;
  addedAt?: number;
  fingerprint?: string;
  mime?: string;
  blobData: string;
  coverData?: string | null;
};

type PwaBackup = {
  app: "Z28 Music Player";
  backupVersion: 1;
  tracks: PwaBackupTrack[];
  playlists: Array<{
    id?: string;
    name: string;
    description?: string;
    trackIds?: string[];
    createdAt?: number;
  }>;
  player?: {
    queue?: string[];
    currentId?: string | null;
    shuffle?: boolean;
    repeatMode?: "off" | "all" | "one";
    volume?: number;
  } | null;
};

function parseDataUrl(value: string): { mime: string; base64: string; extension: string } {
  const match = /^data:([a-z0-9.+-]+\/[a-z0-9.+-]+);base64,([a-z0-9+/=\r\n]+)$/i.exec(value);
  if (!match) throw new Error("The backup contains invalid or unsupported audio data.");
  const mime = match[1].toLowerCase();
  const extension =
    mime === "image/png" ? ".png" :
    mime === "image/webp" ? ".webp" :
    mime === "image/jpeg" ? ".jpg" :
    mime === "audio/mp4" ? ".m4a" :
    mime === "audio/aac" ? ".aac" :
    mime === "audio/wav" || mime === "audio/x-wav" ? ".wav" :
    mime === "audio/ogg" ? ".ogg" :
    mime === "audio/flac" ? ".flac" :
    mime === "audio/mpeg" ? ".mp3" : "";
  if (!extension) throw new Error("The backup contains an unsupported media type: " + mime);
  return { mime, base64: match[2].replace(/\s/g, ""), extension };
}

function makeId(): string {
  return Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 10);
}

function safeFileName(name: string): string {
  return name.normalize("NFKC").replace(/[^a-zA-Z0-9._-]+/g, "_").replace(/^\.+/, "").slice(-120) || "audio";
}

export async function readPwaBackup(asset: BackupAsset): Promise<PwaBackup> {
  if (asset.size && asset.size > 512 * 1024 * 1024) {
    throw new Error("This backup is larger than 512 MB. Import the original audio files in smaller batches from Files instead.");
  }

  const file = new File(asset.uri);
  if (!file.exists || file.size <= 0) throw new Error("The selected backup file is empty or cannot be read.");
  if (file.size > 512 * 1024 * 1024) {
    throw new Error("This backup is larger than 512 MB. Import the original audio files in smaller batches from Files instead.");
  }

  let data: unknown;
  try {
    data = JSON.parse(await file.text());
  } catch {
    throw new Error("The selected file is not valid JSON or is damaged.");
  }

  if (!data || typeof data !== "object") throw new Error("This is not a Z28 Music Player backup.");
  const backup = data as Partial<PwaBackup>;
  if (
    backup.app !== "Z28 Music Player" ||
    backup.backupVersion !== 1 ||
    !Array.isArray(backup.tracks) ||
    !Array.isArray(backup.playlists)
  ) {
    throw new Error("Only Z28 Music Player full backup version 1 files are supported.");
  }

  if (backup.tracks.length > 10000 || backup.playlists.length > 1000) {
    throw new Error("The backup contains an unusually large library and cannot be restored safely.");
  }

  return backup as PwaBackup;
}

export async function restorePwaBackup(
  backup: PwaBackup,
  existing: LibraryData
): Promise<{ data: LibraryData; added: number; duplicates: number; playlistsAdded: number; failed: number }> {
  if (!musicDirectory.exists) musicDirectory.create({ idempotent: true, intermediates: true });
  if (!artworkDirectory.exists) artworkDirectory.create({ idempotent: true, intermediates: true });

  const nextTracks = [...existing.tracks];
  const knownChecksums = new Set(existing.tracks.map((track) => track.checksum).filter(Boolean));
  const idMap = new Map<string, string>();
  let added = 0;
  let duplicates = 0;
  let failed = 0;

  for (let index = 0; index < backup.tracks.length; index += 1) {
    const item = backup.tracks[index];
    if (!item || typeof item.name !== "string" || typeof item.blobData !== "string") {
      failed += 1;
      continue;
    }

    let audioFile: File | null = null;
    let artworkFile: File | null = null;

    try {
      const media = parseDataUrl(item.blobData);
      const id = makeId();
      const baseName = safeFileName(item.name.replace(/\.[^.]+$/, ""));
      audioFile = new File(musicDirectory, id + "-" + baseName + media.extension);
      audioFile.create({ intermediates: true });
      await audioFile.write(media.base64, { encoding: "base64" });
      if (!audioFile.exists || audioFile.size <= 0) throw new Error("Audio data could not be saved.");

      const checksum = await audioFile.digest("SHA-256");
      if (knownChecksums.has(checksum)) {
        audioFile.delete();
        audioFile = null;
        if (item.id) {
          const duplicate = nextTracks.find((track) => track.checksum === checksum);
          if (duplicate) idMap.set(item.id, duplicate.id);
        }
        duplicates += 1;
        continue;
      }

      let coverUri: string | undefined;
      if (typeof item.coverData === "string" && item.coverData.length > 0) {
        try {
          const cover = parseDataUrl(item.coverData);
          if (!cover.mime.startsWith("image/")) throw new Error("Invalid cover artwork type.");
          artworkFile = new File(artworkDirectory, id + cover.extension);
          artworkFile.create({ intermediates: true });
          await artworkFile.write(cover.base64, { encoding: "base64" });
          if (artworkFile.exists && artworkFile.size > 0) coverUri = artworkFile.uri;
          else artworkFile = null;
        } catch {
          if (artworkFile?.exists) artworkFile.delete();
          artworkFile = null;
        }
      }

      const track: Track = {
        id,
        title: item.name,
        artist: typeof item.artist === "string" && item.artist ? item.artist : "Unknown Artist",
        album: typeof item.album === "string" && item.album ? item.album : "Local Music",
        genre: typeof item.genre === "string" ? item.genre : undefined,
        year: typeof item.year === "string" ? item.year : undefined,
        trackNo: typeof item.trackNo === "string" ? item.trackNo : undefined,
        duration: Number.isFinite(Number(item.duration)) ? Number(item.duration) : undefined,
        fileName: item.name,
        uri: audioFile.uri,
        coverUri,
        size: audioFile.size,
        checksum,
        fingerprint: item.fingerprint,
        addedAt: Number(item.addedAt) || Date.now(),
        favorite: item.favorite === true
      };

      nextTracks.push(track);
      knownChecksums.add(checksum);
      if (item.id) idMap.set(item.id, id);
      added += 1;
      audioFile = null;
      artworkFile = null;
    } catch {
      if (audioFile?.exists) audioFile.delete();
      if (artworkFile?.exists) artworkFile.delete();
      failed += 1;
    }
  }

  const nextPlaylists = [...existing.playlists];
  let playlistsAdded = 0;
  for (const item of backup.playlists) {
    if (!item || typeof item.name !== "string" || !item.name.trim()) continue;
    const trackIds = (Array.isArray(item.trackIds) ? item.trackIds : [])
      .map((id) => idMap.get(id) || id)
      .filter((id) => nextTracks.some((track) => track.id === id));
    nextPlaylists.push({
      id: makeId(),
      name: item.name.trim().slice(0, 80),
      trackIds: [...new Set(trackIds)],
      createdAt: Number(item.createdAt) || Date.now()
    } satisfies Playlist);
    playlistsAdded += 1;
  }

  const restoredQueue = Array.isArray(backup.player?.queue)
    ? backup.player.queue.map((id) => idMap.get(id) || id).filter((id) => nextTracks.some((track) => track.id === id))
    : [];

  const mappedCurrentId = backup.player?.currentId
    ? idMap.get(backup.player.currentId) || backup.player.currentId
    : null;

  const repeatMode =
    backup.player?.repeatMode === "all" || backup.player?.repeatMode === "one"
      ? backup.player.repeatMode
      : existing.repeatMode;

  const data: LibraryData = {
    ...existing,
    version: 1,
    tracks: nextTracks,
    playlists: nextPlaylists,
    currentTrackId: existing.currentTrackId || (mappedCurrentId && nextTracks.some((track) => track.id === mappedCurrentId) ? mappedCurrentId : null),
    queue: [...new Set([...(existing.queue || []), ...restoredQueue])],
    shuffle: backup.player?.shuffle === true || existing.shuffle,
    repeatMode,
    volume: Number.isFinite(Number(backup.player?.volume))
      ? Math.max(0, Math.min(1, Number(backup.player?.volume)))
      : existing.volume
  };

  return { data, added, duplicates, playlistsAdded, failed };
}
