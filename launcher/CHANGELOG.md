# Changelog

## 0.4.1 — 2026-12-15

### Added

- Automatic launcher update checks against GitHub Releases.
- SHA-256 verification before downloading and installing an update.
- Windows release publishing for `launcher-v*` tags.

### Notes

- Updates are available after a matching `launcher-v0.4.1` release is published.
- New releases must include the version-matched Windows installer and `SHA256SUMS.txt`.

## 0.4.0 — 2026-12-15

### Added

- Electron desktop shell for the React/Vite launcher interface.
- Context-isolated preload bridge for launcher operations.
- Windows NSIS installer packaging via `npm run dist:win`.
- Local persistence for launcher settings and custom servers.
- IPC handlers for client launch, server probing, local server start/stop, and Discord Rich Presence.

### Notes

- Configure the client and server executable paths in launcher settings before using those actions.
- This is the first Electron integration build; compatibility with the actual SixMp client and server binaries still needs verification.
- Hosting starts a server process on the same computer; remote VPS deployment is not included.
