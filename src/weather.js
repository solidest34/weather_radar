export const DEFAULT_CITY = { name: 'Москва', country: 'Россия', latitude: 55.7558, longitude: 37.6173 };

export function weatherLabel(code) {
  if (code === 0) return 'Ясно';
  if ([1, 2].includes(code)) return 'Переменная облачность';
  if (code === 3) return 'Пасмурно';
  if ([45, 48].includes(code)) return 'Туман';
  if (code >= 51 && code <= 57) return 'Морось';
  if (code >= 61 && code <= 67) return 'Дождь';
  if (code >= 71 && code <= 77) return 'Снег';
  if (code >= 80 && code <= 82) return 'Ливень';
  if ([85, 86].includes(code)) return 'Снегопад';
  if (code >= 95) return 'Гроза';
  return 'Нет данных';
}

export function nextHours(weather, count = 24) {
  const { current, hourly } = weather;
  // API возвращает местное время выбранной точки, строки ISO сравнимы по порядку.
  const currentHour = current.time.slice(0, 13) + ':00';
  const start = hourly.time.findIndex(time => time >= currentHour);
  if (start === -1) return [];
  return hourly.time.slice(start, start + count).map((time, index) => {
    const i = start + index;
    return {
      time,
      precipitation: hourly.precipitation[i],
      probability: hourly.precipitation_probability[i],
      temperature: hourly.temperature_2m[i],
    };
  });
}

export function formatRadarTime(seconds, timezone) {
  return new Intl.DateTimeFormat('ru-RU', {
    hour: '2-digit', minute: '2-digit', timeZone: timezone || 'UTC',
  }).format(new Date(seconds * 1000));
}

export function formatTemperature(value) {
  return Number.isFinite(value) ? `${Math.round(value)}°` : '—';
}
