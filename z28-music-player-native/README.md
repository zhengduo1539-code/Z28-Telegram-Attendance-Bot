# Z28 Music Player — Native App

Cross-platform iOS and Android app source for Z28 Music Player. This project is intentionally isolated from the Telegram Attendance Bot and from the existing PWA.

## Current implementation

- Expo SDK 58 / React Native 0.88.
- Native system document picker for audio files from iOS Files, iCloud Drive, Android Files, and supported document providers.
- iOS Documents folder sharing is enabled so imported audio copies can be accessed from Files → On My iPhone → Z28 Music Player.
- Multi-select import for MP3, M4A, AAC, WAV, FLAC, OGG, OPUS, AIFF/AIF and ALAC (actual decoder support depends on the OS/device codec).
- Selected audio is copied into the app's persistent Documents directory; playback no longer depends on the original file provider or Safari website data.
- Local JSON library index, SHA-256 duplicate detection, favorites, playlists, up-next queue, playback repeat/shuffle/volume preferences.
- MP3 ID3v2.2/v2.3/v2.4 title, artist, album and APIC/PIC artwork extraction.
- Restore/migrate the existing Z28 PWA full-library backup (JSON version 1), including audio, cover art, favorites, playlists and playback state.
- Native audio playback with iOS background audio mode and Android media playback foreground service / lock-screen controls.
- No audio upload or cloud account is configured.

## Development

Requires Node.js 22.13+ and the Expo SDK 58 toolchain.

~~~sh
cd z28-music-player-native
npm install
npx expo install --fix
npm run typecheck
npx expo-doctor
npx expo start
~~~

For native device builds, configure EAS Build with the owner's Expo account and signing credentials:

~~~sh
npm install --global eas-cli
eas login
eas build:configure
eas build --platform all --profile preview
~~~

An iOS device build requires Apple signing credentials / an Apple Developer account for distribution. Android APK/AAB builds require the corresponding Android signing configuration.

## Data and privacy

Imported audio is copied to the app's private persistent document storage. It is not stored in Safari storage and is not uploaded to a server. Uninstalling the app, resetting the device, or deleting its app data can still remove the private local copy. Implement and test an external backup/restore flow before treating this as the only copy.

## QA status

GitHub Actions checks Expo dependency compatibility, TypeScript, Expo Doctor, Android JavaScript bundling and iOS JavaScript bundling. Separate pipelines produce an Android debug APK and an iOS Simulator app bundle when native builds pass.

A Simulator app is not an iPhone-installable IPA. A physical iPhone release requires Apple signing credentials / Apple Developer distribution. Real-device audio codec coverage, interruptions, background playback and lock-screen behavior must still be verified on devices before store release.
