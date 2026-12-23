import { useState } from 'react';
import { ChartColumn, Droplets } from 'lucide-react';
import { nextHours, formatTemperature } from '../weather.js';

export default function PrecipitationChart({ weather, city }) {
  const [selected, setSelected] = useState(0);
  const hours = weather ? nextHours(weather) : [];
  const activeIndex = Math.min(selected, hours.length - 1);
  const active = hours[activeIndex];
  const max = Math.max(1, Math.ceil(Math.max(0, ...hours.map(hour => hour.precipitation ?? 0))));
  const sum = hours.reduce((total, hour) => total + (hour.precipitation ?? 0), 0);
  return (
    <section className="card chart-card">
      <div className="card-heading">
        <div><h2><ChartColumn size={21} /> Почасовой прогноз</h2><p>Ожидаемые осадки · ближайшие 24 часа · {city.name}</p></div>
        {hours.length > 0 && <div className="chart-total"><Droplets size={18}/><strong>{sum.toFixed(1)} мм</strong><small>за 24 часа</small></div>}
      </div>
      {!hours.length ? <div className="message chart-empty">Здесь появится график после загрузки прогноза.</div> : <>
        <div className="hour-detail" aria-live="polite">
          <strong>{active.time.slice(11)}</strong>
          <span>{active.precipitation ?? '—'} мм</span>
          <span>Вероятность: {active.probability ?? '—'}%</span>
          <span>Температура: {formatTemperature(active.temperature)}</span>
        </div>
        <div className="chart-layout">
          <div className="chart-axis"><span>{max} мм</span><span>{max / 2}</span><span>0</span></div>
          <div className="chart-plot">
            <div className="chart-grid"><i/><i/><i/></div>
            <div className="bars">
              {hours.map((hour, i) => <button key={hour.time} className={'bar-column' + (i === activeIndex ? ' selected' : '')}
                onMouseEnter={() => setSelected(i)} onFocus={() => setSelected(i)} onClick={() => setSelected(i)}
                aria-label={`${hour.time.slice(11)}: ${hour.precipitation ?? 'нет данных'} мм`}
                aria-pressed={i === activeIndex}>
                <span className="bar" style={{ height: Math.max(1.5, (hour.precipitation ?? 0) / max * 100) + '%' }} />
              </button>)}
            </div>
          </div>
        </div>
        <div className="chart-times">{hours.filter((_, i) => i % 4 === 0).map(hour => <span key={hour.time}>{hour.time.slice(11)}</span>)}</div>
        <div className="chart-footer"><span className="legend-dot"/> Осадки, мм/час <span>Нажмите на столбец для деталей</span></div>
      </>}
    </section>
  );
}
