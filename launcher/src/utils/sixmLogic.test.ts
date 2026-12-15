import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyAdminBalanceGrant,
  calculateDonationCoins,
  calculateTotalOnline,
  clampAdminServerCapacity,
  executeF8Command,
  filterAndSortNews,
  filterAndSortServers,
  filterMods,
  generateLobbyCode,
  isValidLobbyCode,
  normalizeExternalUrl,
  parseServerAddress,
  resolveRecentServer,
  toggleLikedId,
  validateDonationCheckout,
  validateManifestLua,
} from './sixmLogic';
import type { LuaResourceMod, NewsArticle, SixMServer } from '../types/sixm';

test('parseServerAddress нормализует хост с портом по умолчанию 30120', () => {
  const res = parseServerAddress('play.sixm.win');
  assert.equal(res.valid, true);
  assert.equal(res.normalized, 'play.sixm.win:30120');
  assert.equal(res.port, 30120);
});

test('parseServerAddress поддерживает протокол sixm://connect/ и кастомный порт', () => {
  const res = parseServerAddress('sixm://connect/127.0.0.1:30125');
  assert.equal(res.valid, true);
  assert.equal(res.host, '127.0.0.1');
  assert.equal(res.port, 30125);
  assert.equal(res.normalized, '127.0.0.1:30125');
});

test('parseServerAddress отклоняет некорректный порт и пустой ввод', () => {
  assert.equal(parseServerAddress('').valid, false);
  assert.equal(parseServerAddress('127.0.0.1:99999').valid, false);
  assert.equal(parseServerAddress('127.0.0.1:abc').valid, false);
});

test('generateLobbyCode и isValidLobbyCode работают с 6-символьными кодами', () => {
  const code = generateLobbyCode();
  assert.equal(code.length, 6);
  assert.equal(isValidLobbyCode(code), true);
  assert.equal(isValidLobbyCode('ABC12'), false);
  assert.equal(isValidLobbyCode('AB_123'), false);
});

test('normalizeExternalUrl добавляет https и блокирует опасные схемы', () => {
  const plain = normalizeExternalUrl('discord.gg/sixmp');
  assert.equal(plain.valid, true);
  assert.equal(plain.normalized, 'https://discord.gg/sixmp');

  assert.equal(normalizeExternalUrl('').valid, false);
  assert.equal(normalizeExternalUrl('javascript:alert(1)').valid, false);
  assert.equal(normalizeExternalUrl('localhost').valid, false);
});

test('applyAdminBalanceGrant начисляет баланс и отклоняет некорректную сумму', () => {
  const ok = applyAdminBalanceGrant(4500, 1500);
  assert.equal(ok.valid, true);
  assert.equal(ok.nextBalance, 6000);

  assert.equal(applyAdminBalanceGrant(4500, 0).valid, false);
  assert.equal(applyAdminBalanceGrant(4500, -100).valid, false);
  assert.equal(applyAdminBalanceGrant(4500, 2_000_000).valid, false);
});

test('calculateTotalOnline суммирует только онлайн-серверы', () => {
  const servers: SixMServer[] = [
    {
      id: '1',
      name: 'Alpha',
      address: '127.0.0.1:30120',
      status: 'online',
      players: 420,
      maxPlayers: 1000,
      pingMs: 22,
      category: 'rp',
      runtime: 'native',
      description: '',
      resources: [],
      version: '0.4.0',
      emblemType: 'leonida',
    },
    {
      id: '2',
      name: 'Offline Node',
      address: '127.0.0.1:30121',
      status: 'offline',
      players: 99,
      maxPlayers: 100,
      pingMs: 0,
      category: 'dev',
      runtime: 'larp',
      description: '',
      resources: [],
      version: '0.4.0',
      emblemType: 'larp',
    },
  ];
  assert.equal(calculateTotalOnline(servers), 420);
});

test('filterAndSortServers поднимает избранные серверы вверх и фильтрует по поиску', () => {
  const servers: SixMServer[] = [
    {
      id: 'a',
      name: 'Leonida RP',
      address: '10.0.0.1:30120',
      status: 'online',
      players: 500,
      maxPlayers: 1000,
      pingMs: 25,
      category: 'rp',
      runtime: 'native',
      description: '',
      resources: [],
      version: '0.4.0',
      emblemType: 'leonida',
    },
    {
      id: 'b',
      name: 'LARP Sandbox',
      address: '10.0.0.2:30121',
      status: 'online',
      players: 120,
      maxPlayers: 256,
      pingMs: 30,
      category: 'dev',
      runtime: 'larp',
      description: '',
      resources: [],
      version: '0.4.0',
      emblemType: 'larp',
    },
  ];
  const sorted = filterAndSortServers(servers, 'all', '', ['b']);
  assert.equal(sorted[0].id, 'b');

  const filtered = filterAndSortServers(servers, 'all', 'larp', []);
  assert.equal(filtered.length, 1);
  assert.equal(filtered[0].id, 'b');
});

test('filterAndSortNews корректно фильтрует и сортирует новости', () => {
  const articles: NewsArticle[] = [
    {
      id: '1',
      tag: 'Обновления',
      date: '01.08.2026',
      sortTs: 100,
      title: 'Lua Update',
      summary: 'Summary',
      content: [],
      imageUrl: '',
      likes: 10,
      views: 100,
    },
    {
      id: '2',
      tag: 'Важное',
      date: '10.08.2026',
      sortTs: 200,
      title: 'Important Alert',
      summary: 'Summary',
      content: [],
      imageUrl: '',
      likes: 50,
      views: 500,
    },
  ];
  assert.equal(filterAndSortNews(articles, '', 'Все', 'newest')[0].id, '2');
  assert.equal(filterAndSortNews(articles, '', 'Все', 'oldest')[0].id, '1');
  assert.equal(filterAndSortNews(articles, '', 'Важное', 'popular').length, 1);
});

test('filterMods фильтрует по категории и поисковому запросу', () => {
  const mods: LuaResourceMod[] = [
    {
      id: 'm1',
      name: 'ReShade',
      version: '5.9',
      author: 'Crosire',
      description: 'Post-processing',
      enabled: true,
      category: 'Графика',
      runtimeTarget: 'all',
      manifestSource: '',
    },
    {
      id: 'm2',
      name: 'Realistic Sounds',
      version: '1.1',
      author: 'SixM',
      description: 'Audio pack',
      enabled: false,
      category: 'Звуки',
      runtimeTarget: 'all',
      manifestSource: '',
    },
  ];
  assert.equal(filterMods(mods, '', 'Графика').length, 1);
  assert.equal(filterMods(mods, 'sound', 'Все')[0].id, 'm2');
});

test('executeF8Command корректно разбирает connect, runtime и status', () => {
  const ctx = {
    activeServerAddress: null,
    activeRuntime: 'native' as const,
    defaultPort: 30120,
    enabledResourcesCount: 4,
  };

  const connectRes = executeF8Command('connect 127.0.0.1', ctx);
  assert.deepEqual(connectRes.action, { type: 'connect', address: '127.0.0.1:30120' });

  const runtimeRes = executeF8Command('runtime larp', ctx);
  assert.deepEqual(runtimeRes.action, { type: 'set-runtime', runtime: 'larp' });

  const invalidConnect = executeF8Command('connect bad host', ctx);
  assert.equal(invalidConnect.action, undefined);
  assert.equal(invalidConnect.logs[0].level, 'error');
});

test('validateManifestLua проверяет sixm_version, lua54 и наличие скриптов', () => {
  const valid = validateManifestLua(`
    sixm_version '0.4.0'
    lua54 'yes'
    client_scripts { 'client/main.lua' }
  `);
  assert.equal(valid.valid, true);
  assert.equal(valid.lua54Enabled, true);
  assert.equal(valid.scriptsCount, 1);

  const invalid = validateManifestLua(`author 'Test'`);
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.length >= 2);
});

test('resolveRecentServer находит последний сервер по id или адресу и toggleLikedId переключает лайк', () => {
  const servers: SixMServer[] = [
    {
      id: 's1',
      name: 'Leonida',
      address: 'play.sixm.win:30120',
      status: 'online',
      players: 100,
      maxPlayers: 1000,
      pingMs: 20,
      category: 'rp',
      runtime: 'native',
      description: '',
      resources: [],
      version: '0.4.0',
      emblemType: 'leonida',
    },
  ];
  assert.equal(resolveRecentServer(servers, 's1', [])?.name, 'Leonida');
  assert.equal(resolveRecentServer(servers, null, ['PLAY.SIXM.WIN:30120'])?.id, 's1');
  assert.equal(resolveRecentServer(servers, null, ['10.0.0.5:30120']), null);

  assert.deepEqual(toggleLikedId(['a'], 'b'), ['a', 'b']);
  assert.deepEqual(toggleLikedId(['a', 'b'], 'a'), ['b']);
});

test('calculateDonationCoins и validateDonationCheckout проверяют форму доната', () => {
  assert.equal(calculateDonationCoins(100), 16000);
  assert.equal(calculateDonationCoins(0), 0);

  const ok = validateDonationCheckout({
    amountRaw: '100',
    email: 'player@sixmp.dev',
    methodId: 'bank',
    acceptedOffer: true,
    acceptedActivation: true,
  });
  assert.equal(ok.valid, true);
  assert.equal(ok.coins, 16000);

  const missingMethod = validateDonationCheckout({
    amountRaw: '100',
    email: 'player@sixmp.dev',
    methodId: null,
    acceptedOffer: true,
    acceptedActivation: true,
  });
  assert.equal(missingMethod.valid, false);
});

test('clampAdminServerCapacity ограничивает онлайн и слоты до 32', () => {
  assert.deepEqual(clampAdminServerCapacity(120, 512), { players: 32, maxPlayers: 32 });
  assert.deepEqual(clampAdminServerCapacity(28, 20), { players: 20, maxPlayers: 20 });
  assert.deepEqual(clampAdminServerCapacity(-5, 0), { players: 0, maxPlayers: 1 });
});
