import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MESSAGES,
  pickText,
  resolveLocale,
  translateModCategory,
  translateNewsTag,
  translateRegionLabel,
} from './translations';
import { localizeNewsArticle, localizeServer } from './seedTranslations';
import { INITIAL_NEWS, INITIAL_SERVERS } from '../data/sixmSeedData';

test('resolveLocale корректно определяет язык интерфейса из настроек', () => {
  assert.equal(resolveLocale('Русский'), 'ru');
  assert.equal(resolveLocale('English'), 'en');
  assert.equal(resolveLocale('english'), 'en');
  assert.equal(resolveLocale('Deutsch'), 'de');
  assert.equal(resolveLocale('unknown'), 'ru');
});

test('словари en и de содержат все ключи и непустые переводы из ru', () => {
  const ruSections = Object.keys(MESSAGES.ru) as (keyof typeof MESSAGES.ru)[];
  for (const section of ruSections) {
    const ruEntries = MESSAGES.ru[section] as Record<string, string>;
    const enEntries = MESSAGES.en[section] as Record<string, string>;
    const deEntries = MESSAGES.de[section] as Record<string, string>;
    for (const key of Object.keys(ruEntries)) {
      assert.equal(typeof enEntries[key], 'string', `Missing en.${section}.${key}`);
      assert.ok(enEntries[key].trim().length > 0, `Empty en.${section}.${key}`);
      assert.equal(typeof deEntries[key], 'string', `Missing de.${section}.${key}`);
      assert.ok(deEntries[key].trim().length > 0, `Empty de.${section}.${key}`);
    }
  }
});

test('хелперы перевода категорий, тегов, регионов и seed-данных работают для en', () => {
  assert.equal(translateRegionLabel('en', 'СНГ'), 'CIS');
  assert.equal(translateNewsTag('en', 'Обновления'), 'Updates');
  assert.equal(translateModCategory('en', 'Графика'), 'Graphics');
  assert.equal(pickText('en', 'Привет', 'Hello'), 'Hello');

  const enServer = localizeServer(INITIAL_SERVERS[0], 'en');
  assert.ok(enServer.description.includes('Flagship Roleplay'));

  const enNews = localizeNewsArticle(INITIAL_NEWS[0], 'en');
  assert.ok(enNews.title.includes('UPDATE 0.4.0'));
});
