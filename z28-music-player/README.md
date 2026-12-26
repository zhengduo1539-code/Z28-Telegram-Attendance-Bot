# Z28 Music Player

Black Neon offline-first music player PWA in an isolated folder of the Z28 Telegram Attendance Bot repository.

## iPhone
Serve this folder over HTTPS, open it in Safari, then choose Share → Add to Home Screen.

## Features
- Import local audio files
- IndexedDB storage for offline listening
- Offline app shell through service worker
- Play, pause, previous, next, seek, shuffle and repeat
- Search, favorites, album grouping and Media Session metadata

## Notes
This is a PWA, not a signed App Store IPA. Background playback/lock-screen support depends on iOS Safari. Music is stored in this web app's browser storage, not Apple Music.