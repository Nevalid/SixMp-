const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const {
  checksumForFile,
  compareVersions,
  downloadUpdate,
  parseVersion,
  selectUpdate,
} = require('./updater.cjs');

function release(version, { draft = false, assets = true } = {}) {
  return {
    tag_name: `launcher-v${version}`,
    draft,
    assets: assets
      ? [
          { name: `SixMp-Launcher-${version}.exe`, size: 1024 },
          { name: 'SHA256SUMS.txt', size: 80 },
        ]
      : [],
  };
}

test('selects the newest published launcher release above the current version', () => {
  const selected = selectUpdate(
    [
      release('0.5.0'),
      release('0.7.0', { draft: true }),
      release('0.6.1'),
      { ...release('0.9.0'), tag_name: 'v0.9.0' },
    ],
    '0.5.0'
  );

  assert.equal(selected.version, '0.6.1');
});

test('does not fall back to an older release if the newest release is incomplete', () => {
  const selected = selectUpdate(
    [release('0.5.0'), release('0.6.0', { assets: false })],
    '0.4.0'
  );

  assert.equal(selected, null);
});

test('parses and compares numeric version components', () => {
  assert.deepEqual(parseVersion('1.12.3'), [1, 12, 3]);
  assert.equal(parseVersion('1.2'), null);
  assert.ok(compareVersions('1.12.3', '1.9.9') > 0);
});

test('accepts only a well-formed checksum entry for the requested installer', () => {
  const hash = 'a'.repeat(64);
  assert.equal(checksumForFile(`${hash} *SixMp-Launcher-0.5.0.exe`, 'SixMp-Launcher-0.5.0.exe'), hash);
  assert.equal(checksumForFile(`${hash} *other.exe`, 'SixMp-Launcher-0.5.0.exe'), null);
  assert.equal(checksumForFile(`not-a-hash *SixMp-Launcher-0.5.0.exe`, 'SixMp-Launcher-0.5.0.exe'), null);
});

test('downloads only an installer whose bytes match the published checksum', async () => {
  const contents = Buffer.from('verified launcher installer');
  const hash = crypto.createHash('sha256').update(contents).digest('hex');
  const installer = {
    name: 'SixMp-Launcher-0.5.0.exe',
    size: contents.length,
    browser_download_url: 'https://github.com/Nevalid/SixMp-/releases/download/launcher-v0.5.0/installer.exe',
  };
  const update = {
    installer,
    checksums: {
      browser_download_url: 'https://github.com/Nevalid/SixMp-/releases/download/launcher-v0.5.0/SHA256SUMS.txt',
    },
  };
  const fetchImpl = async (url) => new Response(
    url === update.checksums.browser_download_url
      ? `${hash} *${installer.name}`
      : contents
  );
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'sixmp-updater-test-'));

  try {
    const destination = path.join(directory, installer.name);
    await downloadUpdate(update, destination, fetchImpl, () => {});
    assert.deepEqual(fs.readFileSync(destination), contents);

    update.checksums.browser_download_url = 'https://github.com/Nevalid/SixMp-/releases/download/launcher-v0.5.0/bad-checksum.txt';
    await assert.rejects(
      downloadUpdate(update, path.join(directory, 'bad.exe'), async (url) =>
        new Response(url === update.checksums.browser_download_url ? `${'0'.repeat(64)} *${installer.name}` : contents),
      () => {}),
      /целостности/
    );
    assert.equal(fs.existsSync(path.join(directory, 'bad.exe.partial')), false);
  } finally {
    fs.rmSync(directory, { recursive: true, force: true });
  }
});
