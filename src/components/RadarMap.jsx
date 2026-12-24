import { useEffect, useMemo, useRef, useState } from 'react';
import { DomEvent } from 'leaflet';
import { MapContainer, TileLayer, CircleMarker, Tooltip, useMap, useMapEvents } from 'react-leaflet';
import { Play, Pause, LocateFixed, Layers, RefreshCw, CloudRain, Crosshair } from 'lucide-react';
import { radarTileUrl } from '../api.js';
import { formatRadarTime } from '../weather.js';

function MapActions({ city, onMapPick }) {
  const map = useMap();
  useEffect(() => {
    map.attributionControl.setPrefix(false);
  }, [map]);
  const buttonRef = useRef(null);
  useEffect(() => { DomEvent.disableClickPropagation(buttonRef.current); }, []);
  useEffect(() => {
    map.setView([city.latitude, city.longitude], Math.max(map.getZoom(), 6));
  }, [map, city.latitude, city.longitude]);
  useMapEvents({
    click(event) {
      onMapPick(event.latlng.lat, event.latlng.lng);
    },
  });
  return (
    <button ref={buttonRef} className="map-center icon-button" title="К выбранной точке" aria-label="К выбранной точке"
      onClick={() => map.setView([city.latitude, city.longitude], 6)}>
      <LocateFixed size={21} />
    </button>
  );
}

export default function RadarMap({ city, radar, loading, error, timezone, onRetry, onMapPick }) {
  const [index, setIndex] = useState(null);
  const [playing, setPlaying] = useState(false);
  const [opacity, setOpacity] = useState(0.75);
  const [visible, setVisible] = useState(true);
  const [tileError, setTileError] = useState(false);
  const frames = radar?.frames ?? [];
  const last = frames.length - 1;
  const active = Math.min(index ?? last, last);
  const frame = frames[active];
  const url = frame ? radarTileUrl(radar.host, frame) : null;

  useEffect(() => {
    if (!playing || !visible || last < 1) return;
    const timer = setInterval(() => {
      setIndex(previous => ((previous ?? last) + 1) % (last + 1));
    }, 5000); // Ограничиваем частоту запросов к бесплатному API.
    return () => clearInterval(timer);
  }, [playing, last, visible]);
  useEffect(() => { setTileError(false); }, [url, visible]);

  const tileEvents = useMemo(() => ({
    tileerror: () => setTileError(true),
  }), []);

  function togglePlay() {
    if (!playing) setIndex(active === last ? 0 : active);
    setPlaying(!playing);
  }

  return (
    <section className="card radar-card">
      <div className="card-heading">
        <div><h2><CloudRain size={21} /> Радар осадков</h2><p>Радиолокационные наблюдения · последние 2 часа</p></div>
        <button className="secondary-button refresh-button" onClick={() => { setIndex(null); setPlaying(false); onRetry(); }} disabled={loading} title="Обновить радар"><RefreshCw size={17} className={loading ? 'spinning' : ''} /><span>Обновить</span></button>
      </div>
      <div className="map-wrapper">
        <MapContainer center={[city.latitude, city.longitude]} zoom={6} minZoom={3} maxZoom={7}
          scrollWheelZoom={false} worldCopyJump className="leaflet-map">
          <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" />
          {visible && url && <TileLayer url={url} tileSize={512} zoomOffset={-1}
            opacity={opacity} zIndex={400} updateWhenIdle keepBuffer={1} eventHandlers={tileEvents}
            attribution='Radar: <a href="https://www.rainviewer.com/">RainViewer</a>' />}
          <CircleMarker center={[city.latitude, city.longitude]} radius={8}
            pathOptions={{ color: '#ffffff', weight: 3, fillColor: '#146cf5', fillOpacity: 1 }}>
            <Tooltip direction="top">{city.name}</Tooltip>
          </CircleMarker>
          <MapActions city={city} onMapPick={onMapPick} />
        </MapContainer>
        <div className="map-badge"><span className={error ? 'status-dot error-dot' : 'status-dot'} /> {loading ? 'Загрузка радара' : error ? 'Радар недоступен' : frame ? 'Радар · ' + formatRadarTime(frame.time, timezone) : 'Нет снимков'}</div>
        {(error || tileError) && <div className="map-notice" role="status">{error ? 'Не удалось получить снимки. Базовая карта доступна.' : 'Часть радарных снимков не загрузилась; отсутствие цвета не всегда означает отсутствие осадков.'}</div>}
        <div className="map-legend">
          <span>Интенсивность дождя</span>
          <div className="legend-gradient" />
          <div className="legend-labels"><span>Слабый</span><span>Сильный</span></div>
          <small>Снег — голубые и синие оттенки</small>
        </div>
      </div>
      <div className="radar-controls">
        <div className="timeline">
          <button className="play-button" disabled={!visible || last < 1} onClick={togglePlay} aria-label={playing ? 'Пауза' : 'Воспроизвести'}>{playing ? <Pause size={19} fill="currentColor"/> : <Play size={19} fill="currentColor" />}</button>
          <div className="timeline-slider">
            <div className="timeline-label"><span>История радара</span><strong>{frame ? formatRadarTime(frame.time, timezone) : '—'}</strong></div>
            <input type="range" min="0" max={Math.max(0, last)} value={Math.max(0, active)}
              aria-label="Время снимка радара" disabled={!visible || last < 1}
              onChange={event => { setPlaying(false); setIndex(Number(event.target.value)); }} />
            <div className="timeline-label muted"><span>{frames[0] ? formatRadarTime(frames[0].time, timezone) : '—'}</span><button className="text-button" disabled={last < 0} onClick={() => { setPlaying(false); setIndex(null); }}>Последний снимок</button></div>
          </div>
        </div>
        <div className="layer-controls">
          <label className="toggle-label"><Layers size={17} /><input type="checkbox" checked={visible} onChange={event => { setVisible(event.target.checked); setPlaying(false); }} /> Осадки</label>
          <label className="opacity-label">Прозрачность <input aria-label="Прозрачность слоя" type="range" min="0.1" max="1" step="0.05" value={opacity} disabled={!visible} onChange={event => setOpacity(Number(event.target.value))} /><strong>{Math.round(opacity * 100)}%</strong></label>
        </div>
      </div>
      <div className="map-hint"><Crosshair size={15} /> Нажмите на карту, чтобы узнать прогноз в выбранной точке. Время снимков: {timezone || 'UTC'}.</div>
    </section>
  );
}
