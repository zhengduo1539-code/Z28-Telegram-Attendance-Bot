# Z28 Music Player

Black Neon offline-first music player PWA isolated in this folder of the Z28 Telegram Attendance Bot repository.

## Features
- Import local audio files; MP3 ID3 title, artist, album and embedded cover are read where present
- IndexedDB persistence for imported audio blobs, metadata and playlists
- Offline app shell with service worker caching
- Search, sort, albums, favorites, playlist create/edit/delete and track membership
- Track metadata editing, duplicate import detection, remove from library
- Queue management, play next, shuffle, repeat all/one/off, seek and volume
- Media Session metadata and browser-supported media controls
- Installable PWA manifest and Z28 neon icons

## iPhone installation
Open the HTTPS URL in Safari → Share → Add to Home Screen.

## Platform notes
This is an installable PWA, not a signed iOS App Store IPA. Audio is stored in this web app's local browser database, not Apple Music. iOS background playback, lock-screen controls, file picker behavior and storage quotas are governed by Safari/iOS and must be tested on the target device. Embedded MP3 ID3 tags and artwork are supported; other audio formats may not expose all metadata.