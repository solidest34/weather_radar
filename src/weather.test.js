import { test } from 'node:test';
import assert from 'node:assert/strict';
import { nextHours, weatherLabel, formatTemperature, formatRadarTime } from './weather.js';
import { radarTileUrl } from './api.js';

test('выбор почасового прогноза начиная с текущего часа', () => {
  const weather = {
    current: { time: '2026-12-23T12:15' },
    hourly: {
      time: ['2026-12-23T11:00', '2026-12-23T12:00', '2026-12-23T13:00'],
      precipitation: [0, 0.4, 1],
      precipitation_probability: [0, 30, 80],
      temperature_2m: [1, 2, 3],
    },
  };
  assert.deepEqual(nextHours(weather, 1), [{ time: '2026-12-23T12:00', precipitation: 0.4, probability: 30, temperature: 2 }]);
});

test('понятное описание WMO кода', () => {
  assert.equal(weatherLabel(0), 'Ясно');
  assert.equal(weatherLabel(63), 'Дождь');
  assert.equal(weatherLabel(73), 'Снег');
});

test('форматирование температуры и времени', () => {
  assert.equal(formatTemperature(-2.2), '-2°');
  assert.equal(formatTemperature(null), '—');
  assert.equal(formatRadarTime(0, 'Europe/Moscow'), '03:00');
});

test('адрес радарного тайла использует динамический host и path', () => {
  assert.equal(radarTileUrl('https://tilecache.rainviewer.com', { path: '/v2/radar/example' }), 'https://tilecache.rainviewer.com/v2/radar/example/512/{z}/{x}/{y}/2/1_1.png');
});
