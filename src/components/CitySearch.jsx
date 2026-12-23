import { useEffect, useState } from 'react';
import { Search, MapPin, X } from 'lucide-react';
import { searchCities } from '../api.js';

export default function CitySearch({ onSelect }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState('idle');

  useEffect(() => {
    if (!open || query.trim().length < 2) {
      setResults([]);
      setStatus('idle');
      return;
    }
    const controller = new AbortController();
    setStatus('loading');
    setResults([]);
    // Небольшая задержка, чтобы не обращаться к API при каждом нажатии.
    const timer = setTimeout(async () => {
      try {
        const cities = await searchCities(query.trim(), controller.signal);
        if (!controller.signal.aborted) {
          setResults(cities);
          setStatus('ready');
        }
      } catch {
        if (!controller.signal.aborted) setStatus('error');
      }
    }, 350);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, open]);

  function select(city) {
    onSelect(city);
    setQuery('');
    setOpen(false);
  }

  return (
    <div className="search" onBlur={event => {
      if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
    }}>
      <div className="search-input">
        <Search size={19} />
        <input aria-label="Поиск города" placeholder="Найти город..." value={query}
          onFocus={() => setOpen(true)} onChange={event => { setOpen(true); setQuery(event.target.value); }}
          onKeyDown={event => {
            if (event.key === 'Escape') setOpen(false);
            if (event.key === 'Enter' && results.length) select(results[0]);
          }} />
        {query && <button className="icon-button" aria-label="Очистить поиск" onClick={() => setQuery('')}><X size={15} /></button>}
      </div>
      {open && query.trim().length >= 2 && <div className="search-results">
        {status === 'loading' && <p>Поиск...</p>}
        {status === 'error' && <p>Не удалось выполнить поиск.</p>}
        {status === 'ready' && !results.length && <p>Города не найдены.</p>}
        {results.map(city => <button key={city.id} onClick={() => select(city)}>
          <MapPin size={17} />
          <span><strong>{city.name}</strong><small>{[city.admin1, city.country].filter(Boolean).join(', ')}</small></span>
        </button>)}
      </div>}
    </div>
  );
}
