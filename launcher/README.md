# SixMp Launcher

Electron desktop launcher for SixMp. The React and Vite interface is isolated from
the Electron process; native operations use a context-isolated preload bridge.

See [CHANGELOG.md](CHANGELOG.md) for release notes.

## Development

```bash
npm install
npm run dev
```

## Production build

```bash
npm run dist:win
```

The Windows installer is written to `release/`.

The launcher reads `clientBinaryPath` and `serverBinaryPath` from its settings and
uses Electron IPC for launching clients and dedicated servers, probing server HTTP
endpoints, syncing Discord Rich Presence, and persisting launcher settings.
