import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Alert,
  type AlertButton,
  Image,
  Keyboard,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View
} from "react-native";
import * as DocumentPicker from "expo-document-picker";
import {
  setAudioModeAsync,
  useAudioPlayer,
  useAudioPlayerStatus
} from "expo-audio";
import { deleteStoredAudio, formatBytes, importAudioFiles, loadLibrary, saveLibrary } from "./src/storage";
import { EMPTY_LIBRARY, type LibraryData, type Playlist, type RepeatMode, type Track } from "./src/types";
import { readPwaBackup, restorePwaBackup } from "./src/migration";

type Tab = "Songs" | "Albums" | "Playlists" | "Favorites" | "Settings";

const C = {
  bg: "#070B16",
  panel: "#10182A",
  panel2: "#151F34",
  line: "#25334B",
  text: "#F3F7FF",
  muted: "#8594AD",
  cyan: "#41DDF7",
  blue: "#647DFF",
  purple: "#A68BFF",
  green: "#65E5B1",
  red: "#FF718A"
};

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const min = Math.floor(seconds / 60);
  const sec = Math.floor(seconds % 60).toString().padStart(2, "0");
  return min + ":" + sec;
}

function makeId(): string {
  return Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 8);
}

function Button({
  label,
  onPress,
  secondary = false,
  small = false,
  disabled = false
}: {
  label: string;
  onPress: () => void;
  secondary?: boolean;
  small?: boolean;
  disabled?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.button,
        secondary && styles.buttonSecondary,
        small && styles.buttonSmall,
        disabled && styles.buttonDisabled,
        pressed && !disabled && styles.pressed
      ]}
    >
      <Text style={[styles.buttonText, secondary && styles.buttonTextSecondary, small && styles.buttonTextSmall]}>
        {label}
      </Text>
    </Pressable>
  );
}

function TrackRow({
  track,
  active,
  playing,
  onPress,
  onMore
}: {
  track: Track;
  active: boolean;
  playing: boolean;
  onPress: () => void;
  onMore: () => void;
}) {
  return (
    <View style={[styles.trackRow, active && styles.trackRowActive]}>
      <Pressable onPress={onPress} style={styles.trackMain}>
        <View style={[styles.trackArt, active && styles.trackArtActive]}>
          {track.coverUri ? (
            <Image source={{ uri: track.coverUri }} style={styles.trackCover} />
          ) : (
            <Text style={styles.trackArtGlyph}>{active && playing ? "Ⅱ" : "♫"}</Text>
          )}
        </View>
        <View style={styles.trackText}>
          <Text numberOfLines={1} style={[styles.trackTitle, active && styles.activeText]}>{track.title}</Text>
          <Text numberOfLines={1} style={styles.trackSubtitle}>{track.artist}  ·  {track.album}</Text>
        </View>
      </Pressable>
      <Pressable onPress={onMore} hitSlop={10} style={styles.moreButton}>
        <Text style={styles.moreGlyph}>···</Text>
      </Pressable>
    </View>
  );
}

export default function App() {
  const player = useAudioPlayer(null, { updateInterval: 500 });
  const status = useAudioPlayerStatus(player);
  const [data, setData] = useState<LibraryData>(EMPTY_LIBRARY);
  const [ready, setReady] = useState(false);
  const [tab, setTab] = useState<Tab>("Songs");
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("Your music stays on this device.");
  const [seekWidth, setSeekWidth] = useState(1);
  const [playlistName, setPlaylistName] = useState("");
  const [showPlaylistModal, setShowPlaylistModal] = useState(false);
  const [selectedPlaylistId, setSelectedPlaylistId] = useState<string | null>(null);
  const [showNowPlaying, setShowNowPlaying] = useState(false);
  const [showQueueModal, setShowQueueModal] = useState(false);
  const finishedTrackRef = useRef<string | null>(null);

  const currentTrack = useMemo(
    () => data.tracks.find((track) => track.id === data.currentTrackId) ?? null,
    [data.tracks, data.currentTrackId]
  );

  const totalBytes = useMemo(
    () => data.tracks.reduce((total, track) => total + (track.size || 0), 0),
    [data.tracks]
  );

  const commit = useCallback((next: LibraryData) => {
    setData(next);
    void saveLibrary(next).catch((error: unknown) => {
      const detail = error instanceof Error ? error.message : "Unknown storage error";
      Alert.alert("Could not save library", detail);
    });
  }, []);

  useEffect(() => {
    let mounted = true;
    void setAudioModeAsync({
      playsInSilentMode: true,
      shouldPlayInBackground: true,
      interruptionMode: "doNotMix"
    }).catch((error: unknown) => {
      const detail = error instanceof Error ? error.message : "Audio session setup failed";
      if (mounted) setMessage(detail);
    });
    void loadLibrary()
      .then((saved) => {
        if (mounted) {
          setData(saved);
          setReady(true);
          if (saved.currentTrackId) {
            const savedTrack = saved.tracks.find((track) => track.id === saved.currentTrackId);
            if (savedTrack) player.replace({ uri: savedTrack.uri });
          }
        }
      })
      .catch((error: unknown) => {
        if (mounted) {
          const detail = error instanceof Error ? error.message : "Library could not be opened";
          setMessage(detail);
          setReady(true);
          Alert.alert("Music library needs attention", detail);
        }
      });
    return () => {
      mounted = false;
      player.setActiveForLockScreen(false);
    };
  }, [player]);

  useEffect(() => {
    player.loop = data.repeatMode === "one";
    player.volume = data.volume ?? 0.85;
  }, [data.repeatMode, data.volume, player]);

  const playTrack = useCallback((track: Track) => {
    if (data.currentTrackId === track.id) {
      if (status.playing) player.pause();
      else {
        player.setActiveForLockScreen(true, {
          title: track.title,
          artist: track.artist,
          albumTitle: track.album
        }, { showNextTrack: true, showPreviousTrack: true });
        player.play();
      }
      return;
    }

    player.replace({ uri: track.uri });
    player.setActiveForLockScreen(true, {
      title: track.title,
      artist: track.artist,
      albumTitle: track.album
    }, { showNextTrack: true, showPreviousTrack: true });
    player.play();
    finishedTrackRef.current = null;
    const next = {
      ...data,
      currentTrackId: track.id,
      queue: (data.queue || []).filter((id) => id !== track.id)
    };
    commit(next);
  }, [commit, data, player, status.playing]);

  const stopCurrent = useCallback(() => {
    player.pause();
    player.setActiveForLockScreen(false);
    commit({ ...data, currentTrackId: null });
  }, [commit, data, player]);

  const goNext = useCallback(() => {
    if (data.tracks.length === 0) return;
    const queuedId = (data.queue || []).find((id) => data.tracks.some((track) => track.id === id));
    if (queuedId) {
      const queuedTrack = data.tracks.find((track) => track.id === queuedId);
      if (queuedTrack) {
        const nextQueue = (data.queue || []).filter((id) => id !== queuedId);
        player.replace({ uri: queuedTrack.uri });
        player.setActiveForLockScreen(true, {
          title: queuedTrack.title,
          artist: queuedTrack.artist,
          albumTitle: queuedTrack.album
        }, { showNextTrack: true, showPreviousTrack: true });
        player.play();
        finishedTrackRef.current = null;
        commit({ ...data, currentTrackId: queuedTrack.id, queue: nextQueue });
        return;
      }
    }
    const index = data.tracks.findIndex((track) => track.id === data.currentTrackId);
    let nextIndex = index + 1;
    if (data.shuffle && data.tracks.length > 1) {
      const choices = data.tracks.filter((track) => track.id !== data.currentTrackId);
      const chosen = choices[Math.floor(Math.random() * choices.length)];
      if (chosen) {
        playTrack(chosen);
        return;
      }
    }
    if (nextIndex >= data.tracks.length) {
      if (data.repeatMode === "all") nextIndex = 0;
      else {
        stopCurrent();
        return;
      }
    }
    const next = data.tracks[nextIndex];
    if (next) playTrack(next);
  }, [commit, data, player, playTrack, stopCurrent]);

  const goPrevious = useCallback(() => {
    if (!currentTrack) return;
    if (status.currentTime > 3) {
      void player.seekTo(0);
      return;
    }
    const index = data.tracks.findIndex((track) => track.id === currentTrack.id);
    const previousIndex = index > 0 ? index - 1 : data.repeatMode === "all" ? data.tracks.length - 1 : 0;
    const previous = data.tracks[previousIndex];
    if (previous) playTrack(previous);
  }, [currentTrack, data, playTrack, player, status.currentTime]);

  useEffect(() => {
    if (status.didJustFinish && currentTrack && finishedTrackRef.current !== currentTrack.id) {
      finishedTrackRef.current = currentTrack.id;
      if (data.repeatMode !== "one") goNext();
    }
  }, [status.didJustFinish, currentTrack, data.repeatMode, goNext]);

  const importSongs = useCallback(async () => {
    if (busy) return;
    setBusy(true);
    setMessage("Opening device Files…");
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: "audio/*",
        multiple: true,
        copyToCacheDirectory: true
      });
      if (result.canceled) {
        setMessage("Import cancelled.");
        return;
      }
      setMessage("Copying selected music into Z28 storage…");
      const imported = await importAudioFiles(result.assets, data.tracks);
      const next = { ...data, tracks: imported.tracks };
      commit(next);
      setMessage(
        imported.added.length + " added · " +
        imported.duplicates + " duplicates skipped · " +
        imported.rejected + " unsupported or unreadable"
      );
      Alert.alert(
        "Import complete",
        imported.added.length + " song(s) added to Z28 Music Player." +
        (imported.duplicates ? "\n" + imported.duplicates + " duplicate(s) skipped." : "") +
        (imported.rejected ? "\n" + imported.rejected + " file(s) not supported." : "")
      );
    } catch (error) {
      const detail = error instanceof Error ? error.message : "The selected files could not be imported.";
      setMessage(detail);
      Alert.alert("Import failed", detail);
    } finally {
      setBusy(false);
    }
  }, [busy, commit, data]);

  const importPwaBackup = useCallback(async () => {
    if (busy) return;
    setBusy(true);
    setMessage("Choose a Z28 full-library backup from Files…");
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: "application/json",
        multiple: false,
        copyToCacheDirectory: true
      });
      if (result.canceled) {
        setMessage("Backup restore cancelled.");
        return;
      }

      const selected = result.assets[0];
      if (!selected) {
        setMessage("No backup file was selected.");
        return;
      }

      setMessage("Checking your Z28 backup…");
      const backup = await readPwaBackup(selected);
      setBusy(false);

      Alert.alert(
        "Restore your old Z28 library?",
        backup.tracks.length + " tracks and " + backup.playlists.length +
          " playlists were found. Existing native music will be kept and duplicate audio will be skipped.",
        [
          { text: "Cancel", style: "cancel" },
          {
            text: "Restore",
            onPress: () => {
              setBusy(true);
              setMessage("Restoring music from your old Z28 backup…");
              void restorePwaBackup(backup, data)
                .then(({ data: next, added, duplicates, playlistsAdded, failed }) => {
                  commit(next);
                  if (!data.currentTrackId && next.currentTrackId) {
                    const restoredCurrent = next.tracks.find((track) => track.id === next.currentTrackId);
                    if (restoredCurrent) player.replace({ uri: restoredCurrent.uri });
                  }
                  setMessage(
                    added + " restored · " + duplicates + " duplicates skipped · " +
                    failed + " failed"
                  );
                  Alert.alert(
                    "Restore complete",
                    added + " songs added, " + playlistsAdded + " playlists restored, " +
                    duplicates + " duplicates skipped." +
                    (failed ? "\n" + failed + " files could not be restored." : "")
                  );
                })
                .catch((error: unknown) => {
                  const detail = error instanceof Error ? error.message : "The backup could not be restored.";
                  setMessage(detail);
                  Alert.alert("Restore failed", detail);
                })
                .finally(() => setBusy(false));
            }
          }
        ]
      );
    } catch (error) {
      const detail = error instanceof Error ? error.message : "The backup file could not be read.";
      setMessage(detail);
      Alert.alert("Backup could not be opened", detail);
    } finally {
      setBusy(false);
    }
  }, [busy, commit, data, player]);

  const queueTrack = useCallback((track: Track, playNext: boolean) => {
    if (track.id === data.currentTrackId) {
      setMessage("This song is already playing.");
      return;
    }
    const existingQueue = (data.queue || []).filter((id) => id !== track.id);
    const queue = playNext ? [track.id, ...existingQueue] : [...existingQueue, track.id];
    commit({ ...data, queue });
    setMessage(playNext ? "Added to the front of the queue." : "Added to the queue.");
  }, [commit, data]);

  const removeQueuedTrack = useCallback((trackId: string) => {
    commit({ ...data, queue: (data.queue || []).filter((id) => id !== trackId) });
  }, [commit, data]);

  const toggleFavorite = useCallback((track: Track) => {
    const tracks = data.tracks.map((item) =>
      item.id === track.id ? { ...item, favorite: !item.favorite } : item
    );
    commit({ ...data, tracks });
  }, [commit, data]);

  const removeTrack = useCallback((track: Track) => {
    Alert.alert(
      "Remove from Z28?",
      "This removes the imported copy from this app. The original file in Files will not be deleted.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Remove",
          style: "destructive",
          onPress: () => {
            const tracks = data.tracks.filter((item) => item.id !== track.id);
            const playlists = data.playlists.map((playlist) => ({
              ...playlist,
              trackIds: playlist.trackIds.filter((id) => id !== track.id)
            }));
            if (data.currentTrackId === track.id) {
              player.pause();
              player.setActiveForLockScreen(false);
            }
            commit({
              ...data,
              tracks,
              playlists,
              currentTrackId: data.currentTrackId === track.id ? null : data.currentTrackId
            });
            void deleteStoredAudio(track.uri, track.coverUri).catch(() => {
              setMessage("The song was removed from the library, but its stored file could not be deleted.");
            });
          }
        }
      ]
    );
  }, [commit, data, player]);

  const showTrackActions = useCallback((track: Track) => {
    const playlistActions = data.playlists.map((playlist) => ({
      text: playlist.name,
      onPress: () => {
        if (playlist.trackIds.includes(track.id)) {
          setMessage("Already in " + playlist.name);
          return;
        }
        const playlists = data.playlists.map((item) =>
          item.id === playlist.id ? { ...item, trackIds: [...item.trackIds, track.id] } : item
        );
        commit({ ...data, playlists });
        setMessage("Added to " + playlist.name);
      }
    }));
    const actions: AlertButton[] = [
      { text: "Play Next", onPress: () => queueTrack(track, true) },
      { text: "Add to Queue", onPress: () => queueTrack(track, false) },
      { text: track.favorite ? "Remove from Favorites" : "Add to Favorites", onPress: () => toggleFavorite(track) }
    ];
    if (playlistActions.length > 0) {
      actions.push({
        text: "Add to Playlist",
        onPress: () => Alert.alert("Choose playlist", undefined, playlistActions)
      });
    }
    actions.push(
      { text: "Remove Song", style: "destructive", onPress: () => removeTrack(track) },
      { text: "Cancel", style: "cancel" }
    );
    Alert.alert(track.title, "Choose an action", actions);
  }, [commit, data, queueTrack, removeTrack, toggleFavorite]);

  const createPlaylist = useCallback(() => {
    const name = playlistName.trim();
    if (!name) {
      Alert.alert("Name required", "Enter a playlist name.");
      return;
    }
    const playlist: Playlist = {
      id: makeId(),
      name,
      trackIds: [],
      createdAt: Date.now()
    };
    commit({ ...data, playlists: [...data.playlists, playlist] });
    setPlaylistName("");
    setShowPlaylistModal(false);
    setSelectedPlaylistId(playlist.id);
    setTab("Playlists");
    setMessage("Playlist created.");
  }, [commit, data, playlistName]);

  const openPlaylist = useCallback((playlist: Playlist) => {
    setSelectedPlaylistId(playlist.id);
  }, []);

  const filteredTracks = useMemo(() => {
    let tracks = data.tracks;
    if (tab === "Favorites") tracks = tracks.filter((track) => track.favorite);
    if (tab === "Playlists" && selectedPlaylistId) {
      const selected = data.playlists.find((item) => item.id === selectedPlaylistId);
      tracks = selected ? selected.trackIds.map((id) => data.tracks.find((track) => track.id === id)).filter((track): track is Track => !!track) : [];
    }
    const value = query.trim().toLowerCase();
    if (value) {
      tracks = tracks.filter((track) =>
        (track.title + " " + track.artist + " " + track.album + " " + track.fileName).toLowerCase().includes(value)
      );
    }
    return tracks;
  }, [data.playlists, data.tracks, query, selectedPlaylistId, tab]);

  const albums = useMemo(() => {
    const counts = new Map<string, { name: string; count: number; artist: string }>();
    for (const track of data.tracks) {
      const existing = counts.get(track.album);
      if (existing) existing.count += 1;
      else counts.set(track.album, { name: track.album, count: 1, artist: track.artist });
    }
    return [...counts.values()].sort((a, b) => a.name.localeCompare(b.name));
  }, [data.tracks]);

  const tabs: Tab[] = ["Songs", "Albums", "Playlists", "Favorites", "Settings"];

  const currentPlaylist = data.playlists.find((playlist) => playlist.id === selectedPlaylistId);
  const progress = status.duration > 0 ? Math.min(1, status.currentTime / status.duration) : 0;

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" />
      <View style={styles.header}>
        <View style={styles.brandRow}>
          <View style={styles.brandMark}><Text style={styles.brandMarkText}>Z</Text></View>
          <View>
            <Text style={styles.brandName}>Z28</Text>
            <Text style={styles.brandSub}>MUSIC PLAYER</Text>
          </View>
        </View>
        <View style={styles.localBadge}>
          <View style={styles.localDot} />
          <Text style={styles.localText}>LOCAL LIBRARY</Text>
        </View>
      </View>

      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.contentInner}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.hero}>
          <Text style={styles.eyebrow}>YOUR SOUND. YOUR SPACE.</Text>
          <Text style={styles.headline}>Music, without{"\n"}boundaries.</Text>
          <Text style={styles.heroCopy}>A private music library, stored on this device.</Text>
          <View style={styles.heroActions}>
            <Button label={busy ? "IMPORTING…" : "＋  IMPORT MUSIC"} onPress={() => void importSongs()} disabled={busy || !ready} />
            <View style={styles.countPill}><Text style={styles.countNumber}>{data.tracks.length}</Text><Text style={styles.countLabel}>TRACKS</Text></View>
          </View>
        </View>

        <View style={styles.tabScroll}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabRow}>
            {tabs.map((item) => (
              <Pressable key={item} onPress={() => { setTab(item); if (item !== "Playlists") setSelectedPlaylistId(null); }} style={[styles.tabChip, tab === item && styles.tabChipActive]}>
                <Text style={[styles.tabChipText, tab === item && styles.tabChipTextActive]}>{item}</Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>

        {tab !== "Settings" && (
          <View style={styles.sectionTop}>
            <View>
              <Text style={styles.sectionTitle}>
                {tab === "Playlists" && currentPlaylist ? currentPlaylist.name : tab === "Songs" ? "Your Library" : tab}
              </Text>
              <Text style={styles.sectionSub}>
                {tab === "Playlists" && currentPlaylist
                  ? currentPlaylist.trackIds.length + " songs in playlist"
                  : tab === "Albums"
                    ? albums.length + " albums"
                    : filteredTracks.length + " songs available"}
              </Text>
            </View>
            {tab === "Playlists" && currentPlaylist ? (
              <Button small secondary label="BACK" onPress={() => setSelectedPlaylistId(null)} />
            ) : tab === "Playlists" ? (
              <Button small secondary label="＋ NEW" onPress={() => setShowPlaylistModal(true)} />
            ) : tab === "Songs" ? (
              <Button small secondary label={"QUEUE " + ((data.queue || []).length)} onPress={() => setShowQueueModal(true)} />
            ) : null}
          </View>
        )}

        {tab !== "Settings" && tab !== "Albums" && (
          <View style={styles.searchBox}>
            <Text style={styles.searchGlyph}>⌕</Text>
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Search songs, artists, albums"
              placeholderTextColor={C.muted}
              style={styles.searchInput}
              returnKeyType="search"
              onSubmitEditing={() => Keyboard.dismiss()}
            />
            {query.length > 0 && <Pressable onPress={() => setQuery("")}><Text style={styles.clearSearch}>×</Text></Pressable>}
          </View>
        )}

        {tab === "Albums" ? (
          <View style={styles.albumGrid}>
            {albums.map((album) => (
              <Pressable key={album.name} style={styles.albumCard} onPress={() => { setTab("Songs"); setQuery(album.name); }}>
                <View style={styles.albumArt}><Text style={styles.albumArtGlyph}>♫</Text></View>
                <Text style={styles.albumName} numberOfLines={1}>{album.name}</Text>
                <Text style={styles.albumMeta} numberOfLines={1}>{album.artist} · {album.count} tracks</Text>
              </Pressable>
            ))}
            {albums.length === 0 && <EmptyState title="No albums yet" detail="Import music from your device to build your album collection." />}
          </View>
        ) : tab === "Playlists" && !currentPlaylist ? (
          <View style={styles.playlistList}>
            {data.playlists.map((playlist) => (
              <Pressable key={playlist.id} onPress={() => openPlaylist(playlist)} style={styles.playlistCard}>
                <View style={styles.playlistIcon}><Text style={styles.playlistIconGlyph}>≋</Text></View>
                <View style={styles.playlistText}>
                  <Text style={styles.playlistTitle}>{playlist.name}</Text>
                  <Text style={styles.trackSubtitle}>{playlist.trackIds.length} songs</Text>
                </View>
                <Text style={styles.chevron}>›</Text>
              </Pressable>
            ))}
            {data.playlists.length === 0 && <EmptyState title="Create your first playlist" detail="Organize your favorite tracks into collections." />}
          </View>
        ) : tab !== "Settings" ? (
          <View style={styles.trackList}>
            {filteredTracks.length > 0
              ? filteredTracks.map((track) => (
                  <TrackRow
                    key={track.id}
                    track={track}
                    active={track.id === data.currentTrackId}
                    playing={status.playing}
                    onPress={() => playTrack(track)}
                    onMore={() => showTrackActions(track)}
                  />
                ))
              : <EmptyState title={ready ? "Your library is empty" : "Loading your library…"} detail="Choose Import Music and select audio files from your phone's Files app." />}
          </View>
        ) : (
          <View style={styles.settingsStack}>
            <View style={styles.storageCard}>
              <Text style={styles.settingsEyebrow}>ON-DEVICE STORAGE</Text>
              <Text style={styles.storageBig}>{formatBytes(totalBytes)}</Text>
              <Text style={styles.settingsCopy}>{data.tracks.length} imported audio files stored in Z28's private app folder.</Text>
              <View style={styles.storageRule}><View style={[styles.storageFill, { width: data.tracks.length ? "100%" : "0%" }]} /></View>
            </View>
            <View style={styles.settingsCard}>
              <Text style={styles.settingsTitle}>Privacy by design</Text>
              <Text style={styles.settingsCopy}>Your songs stay on this device. Z28 does not upload music to a cloud server. The native app stores imported files separately from Safari website data.</Text>
            </View>
            <View style={styles.settingsCard}>
              <Text style={styles.settingsTitle}>Supported audio formats</Text>
              <Text style={styles.settingsCopy}>MP3 · M4A · AAC · WAV · FLAC · OGG · OPUS · AIFF · ALAC{"\n"}Playback support depends on the device's native audio decoder.</Text>
            </View>
            <View style={styles.settingsCard}>
              <Text style={styles.settingsTitle}>Protect your music</Text>
              <Text style={styles.settingsCopy}>Local app storage can still be removed when the app is uninstalled or app data is cleared. Keep an external backup of important audio files.</Text>
            </View>
            <Button label="＋  IMPORT MUSIC" onPress={() => void importSongs()} disabled={busy || !ready} />
            <Button secondary label="RESTORE OLD Z28 BACKUP" onPress={() => void importPwaBackup()} disabled={busy || !ready} />
            <Text style={styles.settingsCopy}>Choose the JSON backup made by the previous Z28 web player. Audio, favorites, playlists and playback preferences will be copied into this app.</Text>
          </View>
        )}

        <Text style={styles.statusMessage}>{message}</Text>
      </ScrollView>

      {currentTrack && (
        <Pressable style={styles.miniPlayer} onPress={() => setShowNowPlaying(true)}>
          <View style={styles.miniArt}>
            {currentTrack.coverUri ? (
              <Image source={{ uri: currentTrack.coverUri }} style={styles.miniCover} />
            ) : <Text style={styles.miniArtGlyph}>♫</Text>}
          </View>
          <View style={styles.miniInfo}>
            <Text numberOfLines={1} style={styles.miniTitle}>{currentTrack.title}</Text>
            <Text numberOfLines={1} style={styles.miniArtist}>{currentTrack.artist}</Text>
          </View>
          <Pressable style={styles.miniControl} onPress={() => status.playing ? player.pause() : player.play()}>
            <Text style={styles.miniControlText}>{status.playing ? "Ⅱ" : "▶"}</Text>
          </Pressable>
          <Pressable style={styles.miniControl} onPress={goNext}>
            <Text style={styles.miniControlText}>»</Text>
          </Pressable>
          <View style={styles.miniProgress}><View style={[styles.miniProgressFill, { width: (progress * 100) + "%" }]} /></View>
        </Pressable>
      )}

      <View style={styles.bottomNav}>
        {tabs.map((item) => (
          <Pressable key={item} onPress={() => { setTab(item); setSelectedPlaylistId(null); }} style={styles.bottomItem}>
            <Text style={[styles.bottomGlyph, tab === item && styles.bottomGlyphActive]}>
              {item === "Songs" ? "♫" : item === "Albums" ? "▦" : item === "Playlists" ? "≋" : item === "Favorites" ? "♡" : "⚙"}
            </Text>
            <Text style={[styles.bottomLabel, tab === item && styles.bottomLabelActive]}>{item}</Text>
          </Pressable>
        ))}
      </View>

      <Modal visible={showQueueModal} transparent animationType="fade" onRequestClose={() => setShowQueueModal(false)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.queueModalHeader}>
              <View>
                <Text style={styles.modalTitle}>Up Next</Text>
                <Text style={styles.modalCopy}>{(data.queue || []).length} queued song(s)</Text>
              </View>
              <Pressable onPress={() => setShowQueueModal(false)} hitSlop={10}>
                <Text style={styles.queueClose}>×</Text>
              </Pressable>
            </View>
            <ScrollView style={styles.queueScroll}>
              {(data.queue || [])
                .map((id) => data.tracks.find((track) => track.id === id))
                .filter((track): track is Track => !!track)
                .map((track, index) => (
                  <View key={track.id} style={styles.queueRow}>
                    <Text style={styles.queueIndex}>{index + 1}</Text>
                    <Pressable
                      style={styles.queueTrackInfo}
                      onPress={() => {
                        playTrack(track);
                        setShowQueueModal(false);
                      }}
                    >
                      <Text style={styles.queueTrackTitle} numberOfLines={1}>{track.title}</Text>
                      <Text style={styles.queueTrackArtist} numberOfLines={1}>{track.artist}</Text>
                    </Pressable>
                    <Pressable onPress={() => removeQueuedTrack(track.id)} hitSlop={10}>
                      <Text style={styles.queueRemove}>×</Text>
                    </Pressable>
                  </View>
                ))}
              {(data.queue || []).length === 0 && (
                <Text style={styles.queueEmpty}>Your queue is empty. Use a song's menu to add it.</Text>
              )}
            </ScrollView>
            <View style={styles.modalActions}>
              {(data.queue || []).length > 0 && (
                <Button secondary label="CLEAR QUEUE" onPress={() => commit({ ...data, queue: [] })} />
              )}
              <Button label="DONE" onPress={() => setShowQueueModal(false)} />
            </View>
          </View>
        </View>
      </Modal>

      <Modal visible={showPlaylistModal} transparent animationType="fade" onRequestClose={() => setShowPlaylistModal(false)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>New Playlist</Text>
            <Text style={styles.modalCopy}>Give your collection a name.</Text>
            <TextInput
              value={playlistName}
              onChangeText={setPlaylistName}
              placeholder="Playlist name"
              placeholderTextColor={C.muted}
              style={styles.modalInput}
              autoFocus
              maxLength={50}
              returnKeyType="done"
              onSubmitEditing={createPlaylist}
            />
            <View style={styles.modalActions}>
              <Button secondary label="CANCEL" onPress={() => { setShowPlaylistModal(false); setPlaylistName(""); }} />
              <Button label="CREATE" onPress={createPlaylist} />
            </View>
          </View>
        </View>
      </Modal>

      <Modal visible={showNowPlaying} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setShowNowPlaying(false)}>
        <View style={styles.nowPlayingScreen}>
          <View style={styles.nowPlayingTop}>
            <Pressable onPress={() => setShowNowPlaying(false)}><Text style={styles.nowPlayingClose}>⌄</Text></Pressable>
            <Text style={styles.nowPlayingEyebrow}>NOW PLAYING</Text>
            <Text style={styles.nowPlayingClose}> </Text>
          </View>
          <View style={styles.nowPlayingArt}>
            {currentTrack?.coverUri ? (
              <Image source={{ uri: currentTrack.coverUri }} style={styles.nowPlayingCover} />
            ) : (
              <><Text style={styles.nowPlayingArtText}>Z28</Text><Text style={styles.nowPlayingArtSub}>MUSIC PLAYER</Text></>
            )}
          </View>
          <Text style={styles.nowPlayingTitle}>{currentTrack?.title ?? "No track selected"}</Text>
          <Text style={styles.nowPlayingArtist}>{currentTrack?.artist ?? "Choose a song from your library"}</Text>
          <View
            style={styles.seekTouch}
            onLayout={(event) => setSeekWidth(Math.max(1, event.nativeEvent.layout.width))}
            onTouchEnd={(event) => {
              if (status.duration > 0) {
                const ratio = Math.max(0, Math.min(1, event.nativeEvent.locationX / seekWidth));
                void player.seekTo(ratio * status.duration);
              }
            }}
          >
            <View style={styles.seekTrack}><View style={[styles.seekFill, { width: (progress * 100) + "%" }]} /></View>
          </View>
          <View style={styles.timeRow}><Text style={styles.timeText}>{formatTime(status.currentTime)}</Text><Text style={styles.timeText}>{formatTime(status.duration)}</Text></View>
          <View style={styles.playerControls}>
            <Pressable onPress={() => commit({ ...data, shuffle: !data.shuffle })}><Text style={[styles.secondaryControl, data.shuffle && styles.controlActive]}>⤨</Text></Pressable>
            <Pressable onPress={goPrevious}><Text style={styles.secondaryControl}>|‹</Text></Pressable>
            <Pressable onPress={() => currentTrack && playTrack(currentTrack)} style={styles.playCircle}><Text style={styles.playCircleText}>{status.playing ? "Ⅱ" : "▶"}</Text></Pressable>
            <Pressable onPress={goNext}><Text style={styles.secondaryControl}>›|</Text></Pressable>
            <Pressable onPress={() => {
              const modes: RepeatMode[] = ["off", "all", "one"];
              const index = modes.indexOf(data.repeatMode);
              commit({ ...data, repeatMode: modes[(index + 1) % modes.length] });
            }}><Text style={[styles.secondaryControl, data.repeatMode !== "off" && styles.controlActive]}>{data.repeatMode === "one" ? "↻¹" : "↻"}</Text></Pressable>
          </View>
          <Text style={styles.modeHint}>SHUFFLE {data.shuffle ? "ON" : "OFF"}  ·  REPEAT {data.repeatMode.toUpperCase()}</Text>
          <Button secondary label="DONE" onPress={() => setShowNowPlaying(false)} />
        </View>
      </Modal>
    </View>
  );
}

function EmptyState({ title, detail }: { title: string; detail: string }) {
  return (
    <View style={styles.emptyState}>
      <View style={styles.emptyIcon}><Text style={styles.emptyIconText}>♫</Text></View>
      <Text style={styles.emptyTitle}>{title}</Text>
      <Text style={styles.emptyDetail}>{detail}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  header: {
    paddingHorizontal: 22, paddingTop: Platform.OS === "android" ? 18 : 12, paddingBottom: 17,
    borderBottomWidth: 1, borderBottomColor: C.line, flexDirection: "row",
    alignItems: "center", justifyContent: "space-between"
  },
  brandRow: { flexDirection: "row", alignItems: "center", gap: 11 },
  brandMark: {
    width: 39, height: 39, borderRadius: 13, backgroundColor: "#132A40",
    borderWidth: 1, borderColor: "#28617A", alignItems: "center", justifyContent: "center"
  },
  brandMarkText: { color: C.cyan, fontSize: 24, fontWeight: "900", fontStyle: "italic" },
  brandName: { color: C.text, fontSize: 19, fontWeight: "900", letterSpacing: 2 },
  brandSub: { color: C.muted, fontSize: 8, fontWeight: "800", letterSpacing: 2.8, marginTop: 1 },
  localBadge: { flexDirection: "row", alignItems: "center", gap: 7, paddingVertical: 7, paddingHorizontal: 10, borderRadius: 20, borderWidth: 1, borderColor: "#23493F", backgroundColor: "#10251F" },
  localDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: C.green },
  localText: { color: C.green, fontSize: 8, fontWeight: "800", letterSpacing: 1 },
  content: { flex: 1 },
  contentInner: { paddingHorizontal: 20, paddingTop: 25, paddingBottom: 190 },
  hero: { paddingBottom: 25 },
  eyebrow: { fontSize: 9, color: C.cyan, letterSpacing: 2.5, fontWeight: "800" },
  headline: { color: C.text, fontSize: 31, fontWeight: "900", letterSpacing: -1.2, lineHeight: 37, marginTop: 10 },
  heroCopy: { color: C.muted, fontSize: 12, marginTop: 9 },
  heroActions: { flexDirection: "row", alignItems: "center", gap: 12, marginTop: 19 },
  button: { backgroundColor: C.cyan, borderRadius: 12, paddingHorizontal: 17, paddingVertical: 13, alignItems: "center", justifyContent: "center" },
  buttonSecondary: { backgroundColor: C.panel2, borderWidth: 1, borderColor: C.line },
  buttonSmall: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10 },
  buttonDisabled: { opacity: 0.55 },
  buttonText: { color: "#07121F", fontSize: 10, fontWeight: "900", letterSpacing: 1 },
  buttonTextSecondary: { color: C.text },
  buttonTextSmall: { fontSize: 9 },
  pressed: { opacity: 0.78, transform: [{ scale: 0.985 }] },
  countPill: { flexDirection: "row", alignItems: "baseline", gap: 6, backgroundColor: C.panel, borderRadius: 11, borderWidth: 1, borderColor: C.line, paddingHorizontal: 12, paddingVertical: 10 },
  countNumber: { color: C.text, fontSize: 16, fontWeight: "900" },
  countLabel: { color: C.muted, fontSize: 8, letterSpacing: 1.3, fontWeight: "800" },
  tabScroll: { marginHorizontal: -20, marginBottom: 23 },
  tabRow: { paddingHorizontal: 20, gap: 8 },
  tabChip: { paddingHorizontal: 14, paddingVertical: 9, borderRadius: 20, backgroundColor: C.panel, borderWidth: 1, borderColor: C.line },
  tabChipActive: { backgroundColor: "#123147", borderColor: "#28718C" },
  tabChipText: { color: C.muted, fontSize: 10, fontWeight: "700" },
  tabChipTextActive: { color: C.cyan },
  sectionTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 15 },
  sectionTitle: { color: C.text, fontSize: 19, fontWeight: "800", letterSpacing: -0.4 },
  sectionSub: { color: C.muted, fontSize: 10, marginTop: 4 },
  searchBox: { height: 43, borderRadius: 12, borderWidth: 1, borderColor: C.line, backgroundColor: C.panel, flexDirection: "row", alignItems: "center", paddingHorizontal: 13, marginBottom: 12 },
  searchGlyph: { color: C.muted, fontSize: 22, marginRight: 9 },
  searchInput: { flex: 1, color: C.text, fontSize: 11, paddingVertical: 0 },
  clearSearch: { color: C.muted, fontSize: 22, paddingLeft: 8 },
  trackList: { gap: 5 },
  trackRow: { minHeight: 65, backgroundColor: C.panel, borderRadius: 13, borderWidth: 1, borderColor: "transparent", paddingHorizontal: 10, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  trackRowActive: { borderColor: "#285A71", backgroundColor: "#102335" },
  trackMain: { flex: 1, flexDirection: "row", alignItems: "center", gap: 11, paddingVertical: 9 },
  trackArt: { width: 42, height: 42, borderRadius: 11, backgroundColor: "#1A2940", alignItems: "center", justifyContent: "center" },
  trackArtActive: { backgroundColor: "#16445A" },
  trackCover: { width: "100%", height: "100%", borderRadius: 11 },
  trackArtGlyph: { color: C.cyan, fontSize: 19, fontWeight: "800" },
  trackText: { flex: 1, gap: 4 },
  trackTitle: { color: C.text, fontSize: 12, fontWeight: "700" },
  activeText: { color: C.cyan },
  trackSubtitle: { color: C.muted, fontSize: 9 },
  moreButton: { width: 32, height: 38, alignItems: "center", justifyContent: "center" },
  moreGlyph: { color: C.muted, fontSize: 22, fontWeight: "700", letterSpacing: 1 },
  emptyState: { alignItems: "center", paddingVertical: 48, paddingHorizontal: 22 },
  emptyIcon: { width: 62, height: 62, borderRadius: 22, backgroundColor: "#13263A", borderWidth: 1, borderColor: "#254B67", alignItems: "center", justifyContent: "center" },
  emptyIconText: { color: C.cyan, fontSize: 29 },
  emptyTitle: { color: C.text, fontSize: 15, fontWeight: "800", marginTop: 17 },
  emptyDetail: { color: C.muted, fontSize: 11, lineHeight: 17, textAlign: "center", marginTop: 7, maxWidth: 280 },
  albumGrid: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  albumCard: { width: "47%", padding: 11, backgroundColor: C.panel, borderRadius: 14, borderWidth: 1, borderColor: C.line },
  albumArt: { height: 112, borderRadius: 10, backgroundColor: "#152C45", alignItems: "center", justifyContent: "center", marginBottom: 11 },
  albumArtGlyph: { color: C.cyan, fontSize: 45 },
  albumName: { color: C.text, fontSize: 11, fontWeight: "800" },
  albumMeta: { color: C.muted, fontSize: 9, marginTop: 5 },
  playlistList: { gap: 9 },
  playlistCard: { flexDirection: "row", alignItems: "center", borderRadius: 14, backgroundColor: C.panel, borderWidth: 1, borderColor: C.line, padding: 12, gap: 12 },
  playlistIcon: { width: 46, height: 46, borderRadius: 13, backgroundColor: "#1A2940", alignItems: "center", justifyContent: "center" },
  playlistIconGlyph: { fontSize: 25, color: C.purple },
  playlistText: { flex: 1, gap: 4 },
  playlistTitle: { color: C.text, fontSize: 12, fontWeight: "800" },
  chevron: { color: C.muted, fontSize: 25 },
  settingsStack: { gap: 12 },
  storageCard: { padding: 18, borderRadius: 16, backgroundColor: "#102A3A", borderWidth: 1, borderColor: "#24536A" },
  settingsEyebrow: { color: C.cyan, fontSize: 8, letterSpacing: 2, fontWeight: "900" },
  storageBig: { color: C.text, fontSize: 29, fontWeight: "900", marginTop: 9 },
  settingsCopy: { color: C.muted, fontSize: 10, lineHeight: 16, marginTop: 7 },
  storageRule: { height: 5, borderRadius: 3, backgroundColor: "#24374A", marginTop: 16, overflow: "hidden" },
  storageFill: { height: 5, borderRadius: 3, backgroundColor: C.cyan },
  settingsCard: { padding: 16, borderRadius: 14, backgroundColor: C.panel, borderWidth: 1, borderColor: C.line },
  settingsTitle: { color: C.text, fontSize: 12, fontWeight: "800" },
  statusMessage: { color: C.muted, fontSize: 9, lineHeight: 14, textAlign: "center", marginTop: 22 },
  miniPlayer: { position: "absolute", left: 12, right: 12, bottom: 84, height: 65, borderRadius: 15, borderWidth: 1, borderColor: "#315C74", backgroundColor: "#132539", flexDirection: "row", alignItems: "center", paddingHorizontal: 10, gap: 9, overflow: "hidden" },
  miniArt: { width: 42, height: 42, borderRadius: 11, backgroundColor: "#1D4059", alignItems: "center", justifyContent: "center" },
  miniArtGlyph: { color: C.cyan, fontSize: 22 },
  miniCover: { width: "100%", height: "100%", borderRadius: 11 },
  miniInfo: { flex: 1, gap: 4 },
  miniTitle: { color: C.text, fontSize: 10, fontWeight: "800" },
  miniArtist: { color: C.muted, fontSize: 9 },
  miniControl: { width: 28, height: 34, alignItems: "center", justifyContent: "center" },
  miniControlText: { color: C.text, fontSize: 16, fontWeight: "800" },
  miniProgress: { position: "absolute", left: 0, right: 0, bottom: 0, height: 2, backgroundColor: "#28445A" },
  miniProgressFill: { height: 2, backgroundColor: C.cyan },
  bottomNav: { position: "absolute", bottom: 0, left: 0, right: 0, height: 76, backgroundColor: "#0A1020", borderTopWidth: 1, borderTopColor: C.line, flexDirection: "row", justifyContent: "space-around", alignItems: "center", paddingBottom: Platform.OS === "ios" ? 8 : 3 },
  bottomItem: { alignItems: "center", justifyContent: "center", minWidth: 54, gap: 4 },
  bottomGlyph: { color: C.muted, fontSize: 19 },
  bottomGlyphActive: { color: C.cyan },
  bottomLabel: { color: C.muted, fontSize: 8, fontWeight: "700" },
  bottomLabelActive: { color: C.cyan },
  modalBackdrop: { flex: 1, backgroundColor: "#000B", justifyContent: "center", padding: 22 },
  modalCard: { backgroundColor: C.panel2, borderRadius: 20, borderWidth: 1, borderColor: C.line, padding: 20 },
  queueModalHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  queueClose: { color: C.muted, fontSize: 26, paddingHorizontal: 6 },
  queueScroll: { maxHeight: 360, marginTop: 13 },
  queueRow: { flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 11, borderBottomWidth: 1, borderBottomColor: C.line },
  queueIndex: { width: 18, color: C.muted, fontSize: 10, textAlign: "center" },
  queueTrackInfo: { flex: 1, gap: 4 },
  queueTrackTitle: { color: C.text, fontSize: 11, fontWeight: "800" },
  queueTrackArtist: { color: C.muted, fontSize: 9 },
  queueRemove: { color: C.red, fontSize: 22, paddingHorizontal: 5 },
  queueEmpty: { color: C.muted, fontSize: 11, lineHeight: 17, textAlign: "center", paddingVertical: 30 },
  modalTitle: { color: C.text, fontSize: 20, fontWeight: "900" },
  modalCopy: { color: C.muted, fontSize: 11, marginTop: 6 },
  modalInput: { color: C.text, backgroundColor: C.bg, borderWidth: 1, borderColor: C.line, borderRadius: 12, paddingHorizontal: 13, paddingVertical: 12, marginTop: 18, fontSize: 13 },
  modalActions: { flexDirection: "row", justifyContent: "flex-end", gap: 10, marginTop: 18 },
  nowPlayingScreen: { flex: 1, backgroundColor: C.bg, paddingHorizontal: 25, paddingTop: Platform.OS === "ios" ? 18 : 28, alignItems: "center" },
  nowPlayingTop: { width: "100%", flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  nowPlayingClose: { color: C.muted, fontSize: 25, width: 30, textAlign: "center" },
  nowPlayingEyebrow: { color: C.muted, fontSize: 9, fontWeight: "900", letterSpacing: 2.4 },
  nowPlayingArt: { width: 270, height: 270, maxWidth: "100%", borderRadius: 36, backgroundColor: "#11263A", borderWidth: 1, borderColor: "#28546C", marginTop: 45, marginBottom: 36, alignItems: "center", justifyContent: "center" },
  nowPlayingArtText: { color: C.cyan, fontSize: 62, fontWeight: "900", fontStyle: "italic", letterSpacing: -4 },
  nowPlayingCover: { width: "100%", height: "100%", borderRadius: 35 },
  nowPlayingArtSub: { color: "#9CB5CA", fontSize: 9, fontWeight: "800", letterSpacing: 4, marginTop: 2 },
  nowPlayingTitle: { color: C.text, fontSize: 19, fontWeight: "900", textAlign: "center" },
  nowPlayingArtist: { color: C.muted, fontSize: 12, marginTop: 7 },
  seekTouch: { width: "100%", paddingVertical: 18, marginTop: 19 },
  seekTrack: { height: 5, borderRadius: 3, backgroundColor: "#29364B", overflow: "hidden" },
  seekFill: { height: 5, borderRadius: 3, backgroundColor: C.cyan },
  timeRow: { width: "100%", flexDirection: "row", justifyContent: "space-between", marginTop: -9 },
  timeText: { color: C.muted, fontSize: 9, fontVariant: ["tabular-nums"] },
  playerControls: { flexDirection: "row", width: "100%", alignItems: "center", justifyContent: "space-between", marginTop: 27 },
  secondaryControl: { color: C.text, fontSize: 22, fontWeight: "700", padding: 5 },
  controlActive: { color: C.cyan },
  playCircle: { width: 66, height: 66, borderRadius: 33, backgroundColor: C.cyan, alignItems: "center", justifyContent: "center" },
  playCircleText: { color: "#06111D", fontSize: 24, fontWeight: "900" },
  modeHint: { color: C.muted, fontSize: 8, letterSpacing: 1.5, marginTop: 26, marginBottom: 22 }
});

