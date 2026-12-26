# Z28 Music Player — Native App

Cross-platform iOS and Android app source for Z28 Music Player. This project is intentionally isolated from the Telegram Attendance Bot and from the existing PWA.

## Current implementation

- Expo SDK 58 / React Native 0.88.
- Native system document picker for audio files from iOS Files, iCloud Drive, Android Files, and supported document providers.
- Multi-select import for MP3, M4A, AAC, WAV, FLAC, OGG, OPUS, AIFF/AIF and ALAC (actual decoder support depends on the OS/device codec).
- Selected audio is copied into the app's persistent Documents directory; playback no longer depends on the original file provider or Safari website data.
- Local JSON library index, SHA-256 duplicate detection, favorites and playlists.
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

The source is scaffolded in GitHub. A real iOS/Android build, codec matrix, interruption behavior and lock-screen controls must be validated on physical devices before release.
