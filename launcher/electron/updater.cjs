const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { Transform, Readable } = require('node:stream');
const { pipeline } = require('node:stream/promises');
const { spawn } = require('node:child_process');

const REPOSITORY = 'Nevalid/SixMp-';
const MAX_UPDATE_BYTES = 500 * 1024 * 1024;

function parseVersion(version) {
  const match = /^(\d+)\.(\d+)\.(\d+)$/.exec(version);
  return match ? match.slice(1).map(Number) : null;
}

function compareVersions(left, right) {
  const a = parseVersion(left);
  const b = parseVersion(right);
  if (!a || !b) return 0;
  for (let index = 0; index < a.length; index += 1) {
    if (a[index] !== b[index]) return a[index] - b[index];
  }
  return 0;
}

function selectUpdate(releases, currentVersion) {
  const latest = releases
    .filter((release) => !release.draft && /^launcher-v\d+\.\d+\.\d+$/.test(release.tag_name))
    .map((release) => ({ release, version: release.tag_name.slice('launcher-v'.length) }))
    .filter(({ version }) => compareVersions(version, currentVersion) > 0)
    .sort((a, b) => compareVersions(b.version, a.version))
    .at(0);
  if (!latest) return null;

  const installerName = `SixMp-Launcher-${latest.version}.exe`;
  const installer = latest.release.assets?.find((asset) => asset.name === installerName);
  const checksums = latest.release.assets?.find((asset) => asset.name === 'SHA256SUMS.txt');
  if (!installer || !checksums || installer.size <= 0 || installer.size > MAX_UPDATE_BYTES) return null;
  return { ...latest, installer, checksums };
}

function checksumForFile(checksumText, filename) {
  for (const line of checksumText.split(/\r?\n/)) {
    const match = /^([a-fA-F0-9]{64})\s+\*?(.+)$/.exec(line.trim());
    if (match && match[2] === filename) return match[1].toLowerCase();
  }
  return null;
}

async function fetchText(url, fetchImpl) {
  const parsed = new URL(url);
  if (parsed.protocol !== 'https:' || parsed.hostname !== 'github.com') {
    throw new Error('Недоверенный адрес ресурса обновления');
  }
  const response = await fetchImpl(url, { headers: { Accept: 'application/octet-stream' } });
  if (!response.ok) throw new Error(`Не удалось загрузить контрольную сумму (HTTP ${response.status})`);
  return response.text();
}

async function downloadUpdate(update, destination, fetchImpl, onProgress) {
  const expectedHash = checksumForFile(
    await fetchText(update.checksums.browser_download_url, fetchImpl),
    update.installer.name
  );
  if (!expectedHash) throw new Error('В релизе отсутствует SHA-256 установщика');

  const parsed = new URL(update.installer.browser_download_url);
  if (parsed.protocol !== 'https:' || parsed.hostname !== 'github.com') {
    throw new Error('Недоверенный адрес установщика');
  }
  const response = await fetchImpl(update.installer.browser_download_url);
  if (!response.ok || !response.body) {
    throw new Error(`Не удалось скачать обновление (HTTP ${response.status})`);
  }
  const contentLength = Number(response.headers.get('content-length'));
  if (Number.isFinite(contentLength) && contentLength > MAX_UPDATE_BYTES) {
    throw new Error('Размер обновления превышает допустимый предел');
  }

  fs.mkdirSync(path.dirname(destination), { recursive: true });
  const temporaryPath = `${destination}.partial`;
  const hash = crypto.createHash('sha256');
  let downloadedBytes = 0;
  const progress = new Transform({
    transform(chunk, _encoding, callback) {
      downloadedBytes += chunk.length;
      if (downloadedBytes > MAX_UPDATE_BYTES) {
        callback(new Error('Размер обновления превышает допустимый предел'));
        return;
      }
      hash.update(chunk);
      onProgress(downloadedBytes, update.installer.size);
      callback(null, chunk);
    },
  });

  try {
    await pipeline(Readable.fromWeb(response.body), progress, fs.createWriteStream(temporaryPath));
    if (downloadedBytes !== update.installer.size || hash.digest('hex') !== expectedHash) {
      throw new Error('Проверка целостности обновления не пройдена');
    }
    fs.renameSync(temporaryPath, destination);
    return destination;
  } catch (error) {
    fs.rmSync(temporaryPath, { force: true });
    throw error;
  }
}

function startInstaller(installerPath, installDirectory, executablePath, tempDirectory) {
  const quotePowerShell = (value) => `'${value.replaceAll("'", "''")}'`;
  const scriptPath = path.join(tempDirectory, `sixmp-update-${process.pid}.ps1`);
  const script = [
    "$ErrorActionPreference = 'Stop'",
    'Start-Sleep -Seconds 2',
    `$installer = ${quotePowerShell(installerPath)}`,
    `$installDir = ${quotePowerShell(installDirectory)}`,
    `$appExe = ${quotePowerShell(executablePath)}`,
    '$process = Start-Process -FilePath $installer -ArgumentList "/S /D=`"$installDir`"" -Wait -PassThru',
    'if ($process.ExitCode -ne 0) { exit $process.ExitCode }',
    'Start-Process -FilePath $appExe',
    'Remove-Item -LiteralPath $installer -Force -ErrorAction SilentlyContinue',
    'Remove-Item -LiteralPath $MyInvocation.MyCommand.Path -Force -ErrorAction SilentlyContinue',
  ].join('\r\n');
  fs.writeFileSync(scriptPath, script, 'utf8');
  const child = spawn('powershell.exe', [
    '-NoProfile',
    '-NonInteractive',
    '-ExecutionPolicy',
    'Bypass',
    '-File',
    scriptPath,
  ], {
    detached: true,
    stdio: 'ignore',
    windowsHide: true,
  });
  child.unref();
  return child;
}

module.exports = {
  REPOSITORY,
  compareVersions,
  checksumForFile,
  downloadUpdate,
  parseVersion,
  selectUpdate,
  startInstaller,
};
