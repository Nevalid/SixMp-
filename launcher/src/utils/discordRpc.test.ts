import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildDiscordIpcPayload,
  createIdlePresence,
  createInGamePresence,
  createLaunchingPresence,
  formatSessionElapsed,
} from './discordRpc';

test('createIdlePresence возвращает корректный статус при включенном и выключенном RPC', () => {
  const active = createIdlePresence(true, 'LeonidaRunner', 'native', '12:00:00');
  assert.equal(active.status, 'idle');
  assert.equal(active.details, 'В лаунчере SixMp');
  assert.equal(active.sessionStartedAt, null);

  const disabled = createIdlePresence(false, 'LeonidaRunner', 'native');
  assert.equal(disabled.status, 'disabled');
});

test('createInGamePresence хранит название сервера, IP и время начала сессии', () => {
  const startedAt = 1700000000000;
  const presence = createInGamePresence(
    true,
    'LeonidaRunner',
    'Leonida',
    'play.sixm.win:30120',
    'larp',
    startedAt
  );
  assert.equal(presence.status, 'in-game');
  assert.equal(presence.serverName, 'Leonida');
  assert.equal(presence.serverIp, 'play.sixm.win:30120');
  assert.equal(presence.details, 'Сервер: Leonida');
  assert.ok(presence.state.includes('play.sixm.win:30120'));
  assert.equal(presence.sessionStartedAt, startedAt);

  const payload = buildDiscordIpcPayload(presence);
  assert.equal(payload.cmd, 'SET_ACTIVITY');
  assert.equal(payload.args.activity?.timestamps?.start, 1700000000);
});

test('createLaunchingPresence корректно отображает фазу подключения', () => {
  const launching = createLaunchingPresence(
    true,
    'LeonidaRunner',
    'LARP Testbed',
    '127.0.0.1:30120',
    'larp'
  );
  assert.equal(launching.status, 'launching');
  assert.equal(launching.details, 'Подключение к LARP Testbed');
  assert.ok(launching.state.includes('127.0.0.1:30120'));
});

test('formatSessionElapsed форматирует MM:SS и HH:MM:SS', () => {
  const start = 1000000;
  assert.equal(formatSessionElapsed(null, start), '00:00');
  assert.equal(formatSessionElapsed(start, start + 65_000), '01:05');
  assert.equal(formatSessionElapsed(start, start + 3_665_000), '01:01:05');
});
