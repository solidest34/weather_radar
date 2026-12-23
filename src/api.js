// Все запросы выполняются непосредственно из браузера, без backend и API-ключей.
export async function fetchJson(url, signal) {
  const response = await fetch(url, { signal });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const data = await response.json();
  if (data.error) throw new Error(data.reason || 'Ошибка API');
  return data;
}

export async function getRadar(signal) {
  const data = await fetchJson('https://api.rainviewer.com/public/weather-maps.json', signal);
  const frames = [...(data.radar?.past ?? [])].sort((a, b) => a.time - b.time);
  if (!data.host || !frames.length) throw new Error('Нет радарных снимков');
  return { host: data.host, frames };
}

// 512 px: меньше запросов тайлов. При таком размере Leaflet использует zoomOffset=-1.
export function radarTileUrl(host, frame) {
  return `${host}${frame.path}/512/{z}/{x}/{y}/2/1_1.png`;
}

export async function getWeather(latitude, longitude, signal) {
  const params = new URLSearchParams({
    latitude: latitude.toFixed(4),
    longitude: longitude.toFixed(4),
    current: 'temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m,precipitation',
    hourly: 'temperature_2m,precipitation,precipitation_probability',
    daily: 'temperature_2m_max,temperature_2m_min,weather_code',
    timezone: 'auto',
    forecast_days: '4',
  });
  return fetchJson(`https://api.open-meteo.com/v1/forecast?${params}`, signal);
}

export async function searchCities(query, signal) {
  const params = new URLSearchParams({ name: query, count: '6', language: 'ru', format: 'json' });
  const result = await fetchJson(`https://geocoding-api.open-meteo.com/v1/search?${params}`, signal);
  return result.results ?? [];
}
