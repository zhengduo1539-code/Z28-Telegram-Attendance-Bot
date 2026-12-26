export type RepeatMode = "off" | "all" | "one";

export type Track = {
  id: string;
  title: string;
  artist: string;
  album: string;
  fileName: string;
  uri: string;
  coverUri?: string;
  genre?: string;
  year?: string;
  trackNo?: string;
  duration?: number;
  fingerprint?: string;
  size: number;
  checksum: string;
  addedAt: number;
  favorite: boolean;
};

export type Playlist = {
  id: string;
  name: string;
  trackIds: string[];
  createdAt: number;
};

export type LibraryData = {
  version: 1;
  tracks: Track[];
  playlists: Playlist[];
  currentTrackId: string | null;
  repeatMode: RepeatMode;
  shuffle: boolean;
  queue?: string[];
  volume?: number;
};

export const EMPTY_LIBRARY: LibraryData = {
  version: 1,
  tracks: [],
  playlists: [],
  currentTrackId: null,
  repeatMode: "off",
  shuffle: false,
  queue: [],
  volume: 0.85
};