import { Droplets, Wind, Thermometer, CloudRain, MapPin, RefreshCw } from 'lucide-react';
import WeatherIcon from './WeatherIcon.jsx';
import { weatherLabel, formatTemperature } from '../weather.js';

export default function WeatherPanel({ city, weather, loading, error, onRetry }) {
  const current = weather?.current;
  const daily = weather?.daily;
  return (
    <section className="card weather-panel">
      <div className="location-label"><MapPin size={15} /> {city.country || 'Выбранная точка'}</div>
      <h2>{city.name}</h2>
      {loading && <div className="message">Загружаем прогноз…</div>}
      {error && <div className="message" role="alert">Прогноз недоступен. <button className="secondary-button" onClick={onRetry}><RefreshCw size={15} /> Повторить</button></div>}
      {current && <>
        <div className="current-weather">
          <div><div className="temperature">{formatTemperature(current.temperature_2m)}</div><p>{weatherLabel(current.weather_code)}</p></div>
          <div className="weather-icon"><WeatherIcon code={current.weather_code} size={76} /></div>
        </div>
        <div className="minmax">Макс. {formatTemperature(daily.temperature_2m_max[0])} <span>Мин. {formatTemperature(daily.temperature_2m_min[0])}</span></div>
        <div className="metrics">
          {[
            [Thermometer, 'Ощущается', formatTemperature(current.apparent_temperature)],
            [Wind, 'Ветер', `${current.wind_speed_10m} км/ч`],
            [Droplets, 'Влажность', `${current.relative_humidity_2m}%`],
            [CloudRain, 'Осадки', `${current.precipitation} мм`],
          ].map(([Icon, label, value]) => <div className="metric" key={label}>
            <Icon size={18} /><div><small>{label}</small><strong>{value}</strong></div>
          </div>)}
        </div>
        <div className="daily">
          <h3>На ближайшие дни</h3>
          {daily.time.slice(1).map((date, index) => {
            const i = index + 1;
            return <div className="day-row" key={date}>
              <span>{new Intl.DateTimeFormat('ru-RU', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' }).format(new Date(date + 'T12:00Z'))}</span>
              <WeatherIcon code={daily.weather_code[i]} size={23} />
              <span title="Минимум">{formatTemperature(daily.temperature_2m_min[i])}</span>
              <strong title="Максимум">{formatTemperature(daily.temperature_2m_max[i])}</strong>
            </div>;
          })}
        </div>
        <div className="weather-time">Данные на {current.time.slice(11)} · время точки</div>
      </>}
    </section>
  );
}
