import { useCallback, useEffect, useState } from 'react';
import { CloudRain, MapPin, Radar } from 'lucide-react';
import CitySearch from './components/CitySearch.jsx';
import RadarMap from './components/RadarMap.jsx';
import WeatherPanel from './components/WeatherPanel.jsx';
import PrecipitationChart from './components/PrecipitationChart.jsx';
import { getRadar, getWeather } from './api.js';
import { DEFAULT_CITY } from './weather.js';

export default function App() {
  const [city, setCity] = useState(DEFAULT_CITY);
  const [radar, setRadar] = useState(null);
  const [radarLoading, setRadarLoading] = useState(true);
  const [radarError, setRadarError] = useState(false);
  const [radarRevision, setRadarRevision] = useState(0);
  const [weather, setWeather] = useState(null);
  const [weatherLoading, setWeatherLoading] = useState(true);
  const [weatherError, setWeatherError] = useState(false);
  const [weatherRevision, setWeatherRevision] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    async function loadRadar() {
      setRadarLoading(true);
      setRadarError(false);
      try {
        const data = await getRadar(controller.signal);
        if (!controller.signal.aborted) setRadar(data);
      } catch {
        if (!controller.signal.aborted) setRadarError(true);
      } finally {
        if (!controller.signal.aborted) setRadarLoading(false);
      }
    }
    loadRadar();
    const timer = setInterval(loadRadar, 5 * 60 * 1000);
    return () => { controller.abort(); clearInterval(timer); };
  }, [radarRevision]);

  useEffect(() => {
    const controller = new AbortController();
    setWeatherLoading(true);
    setWeatherError(false);
    setWeather(null);
    getWeather(city.latitude, city.longitude, controller.signal)
      .then(data => { if (!controller.signal.aborted) setWeather(data); })
      .catch(() => { if (!controller.signal.aborted) setWeatherError(true); })
      .finally(() => { if (!controller.signal.aborted) setWeatherLoading(false); });
    return () => controller.abort();
  }, [city, weatherRevision]);

  const onMapPick = useCallback((lat, lng) => {
    const longitude = ((lng + 180) % 360 + 360) % 360 - 180;
    setCity({
      latitude: Math.max(-90, Math.min(90, lat)),
      longitude,
      name: `${lat.toFixed(2)}°, ${longitude.toFixed(2)}°`,
      country: '',
    });
  }, []);

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-inner">
          <div className="brand"><div className="brand-icon"><Radar size={29} /></div><div>Метеорадар<small>Погода в движении</small></div></div>
          <CitySearch onSelect={setCity} />
          <button className="header-city" title="Вернуться к Москве" onClick={() => setCity(DEFAULT_CITY)}><MapPin size={18}/><span>{city.name}</span></button>
        </div>
      </header>
      <main className="container">
        <div className="intro">
          <div><h1>Погода и осадки</h1><p>Наблюдайте за движением осадков и изучайте локальный прогноз.</p></div>
          <div className="data-tag"><CloudRain size={18}/> Радар + прогноз</div>
        </div>
        <div className="dashboard">
          <RadarMap city={city} radar={radar} loading={radarLoading} error={radarError}
            timezone={weather?.timezone} onRetry={() => setRadarRevision(value => value + 1)} onMapPick={onMapPick} />
          <WeatherPanel city={city} weather={weather} loading={weatherLoading} error={weatherError}
            onRetry={() => setWeatherRevision(value => value + 1)} />
          <PrecipitationChart weather={weather} city={city} />
        </div>
        <footer>Источники: <a href="https://www.rainviewer.com/" target="_blank" rel="noreferrer">RainViewer</a> · <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">Open-Meteo</a> · <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> <span>Радар отображает наблюдения, а график — прогноз модели.</span></footer>
      </main>
    </div>
  );
}
