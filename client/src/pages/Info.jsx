import { useEffect, useState } from 'react';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';
import { Empty, PageHeader, Spinner, Tabs } from '../components/ui';

const TABS = { Weather: ['city', '/info/weather?city=', 'Enter a city, e.g. Hyderabad'], Countries: ['name', '/info/country?name=', 'Enter a country, e.g. India'], Books: ['q', '/info/books?q=', 'Search a title or author'], Wikipedia: ['title', '/info/wiki?title=', 'Enter a topic, e.g. Alan Turing'], News: [null, '/info/news', ''] };

const weatherText = (code) => {
  if (code === 0) return 'Clear sky';
  if (code <= 3) return 'Partly cloudy';
  if (code <= 48) return 'Fog';
  if (code <= 57) return 'Drizzle';
  if (code <= 67) return 'Rain';
  if (code <= 77) return 'Snow';
  if (code <= 82) return 'Rain showers';
  return 'Thunderstorm';
};

const MapView = ({ lat, lon }) => (
  <iframe
    title="Map"
    className="h-64 w-full rounded-xl border border-slate-200 dark:border-ink-700"
    src={`https://www.openstreetmap.org/export/embed.html?bbox=${lon - 0.1},${lat - 0.07},${lon + 0.1},${lat + 0.07}&layer=mapnik&marker=${lat},${lon}`}
  />
);

export default function Info() {
  const toast = useToast();
  const [tab, setTab] = useState('Weather');
  const [text, setText] = useState('');
  const [data, setData] = useState(null);
  const [dataTab, setDataTab] = useState('');
  const [loading, setLoading] = useState(false);
  const [param, base, placeholder] = TABS[tab];
  const shown = dataTab === tab ? data : null;

  const load = async (e) => {
    e?.preventDefault();
    setLoading(true); setData(null);
    try { const d = await api(param ? base + encodeURIComponent(text) : base); setData(d); setDataTab(tab); }
    catch (err) { toast(err.message, 'error'); } finally { setLoading(false); }
  };

  useEffect(() => { setText(''); setData(null); if (tab === 'News') load(); }, [tab]); // eslint-disable-line

  return (
    <>
      <PageHeader title="Information Centre" subtitle="Live data from free public APIs. No keys needed." />
      <Tabs tabs={Object.keys(TABS)} value={tab} onChange={setTab} />
      {param && (
        <form onSubmit={load} className="mb-4 flex gap-2">
          <input className="input" value={text} onChange={(e) => setText(e.target.value)} placeholder={placeholder} />
          <button className="btn" disabled={loading || !text.trim()}>Search</button>
        </form>
      )}
      {loading && <Spinner className="text-teal-500" />}

      {shown && tab === 'Weather' && (
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="card">
            <h2 className="text-xl font-extrabold">{shown.place.name}, {shown.place.country}</h2>
            <p className="mt-3 text-5xl font-extrabold">{Math.round(shown.current.temperature_2m)}°C</p>
            <p className="muted mt-1">{weatherText(shown.current.weather_code)} - humidity {shown.current.relative_humidity_2m}% - wind {shown.current.wind_speed_10m} km/h</p>
            <div className="mt-4 grid grid-cols-5 gap-2 text-center text-xs">
              {shown.daily.time.map((d, i) => (
                <div key={d} className="rounded-lg bg-slate-100 p-2 dark:bg-ink-800">
                  <p className="font-semibold">{new Date(d).toLocaleDateString('en-IN', { weekday: 'short' })}</p>
                  <p>{Math.round(shown.daily.temperature_2m_max[i])}° / {Math.round(shown.daily.temperature_2m_min[i])}°</p>
                </div>
              ))}
            </div>
          </div>
          <MapView lat={shown.place.latitude} lon={shown.place.longitude} />
        </div>
      )}

      {shown && tab === 'Countries' && (
        <div className="grid gap-4 md:grid-cols-2">
          {shown.map((c) => (
            <div key={c.name.common} className="card space-y-2">
              <div className="flex items-center gap-3"><img src={c.flags.png} alt="" className="h-8 rounded" /><h2 className="text-lg font-extrabold">{c.name.common}</h2></div>
              <p className="text-sm">Capital: <b>{(c.capital || []).join(', ') || 'n/a'}</b></p>
              <p className="text-sm">Region: <b>{c.region}{c.subregion && `, ${c.subregion}`}</b></p>
              <p className="text-sm">Population: <b>{c.population.toLocaleString('en-IN')}</b></p>
              <p className="text-sm">Languages: <b>{Object.values(c.languages || {}).join(', ') || 'n/a'}</b></p>
              <p className="text-sm">Currency: <b>{Object.values(c.currencies || {}).map((x) => x.name).join(', ') || 'n/a'}</b></p>
              {c.latlng?.length === 2 && <MapView lat={c.latlng[0]} lon={c.latlng[1]} />}
            </div>
          ))}
        </div>
      )}

      {shown && tab === 'Books' && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {!shown.length && <Empty text="No books found." />}
          {shown.map((b) => (
            <div key={b.key} className="card flex gap-3">
              {b.cover ? <img src={b.cover} alt="" className="h-28 w-20 rounded object-cover" /> : <div className="h-28 w-20 rounded bg-slate-200 dark:bg-ink-800" />}
              <div><p className="font-bold">{b.title}</p><p className="muted">{b.authors.slice(0, 2).join(', ')}</p><p className="muted text-xs">{b.year}</p></div>
            </div>
          ))}
        </div>
      )}

      {shown && tab === 'Wikipedia' && (
        <div className="card flex flex-col gap-4 sm:flex-row">
          {shown.image && <img src={shown.image} alt="" className="h-40 w-40 rounded-xl object-cover" />}
          <div><h2 className="text-xl font-extrabold">{shown.title}</h2><p className="mt-2 text-sm leading-relaxed">{shown.extract}</p>{shown.url && <a className="mt-3 inline-block text-sm font-semibold text-teal-600 hover:underline" href={shown.url} target="_blank" rel="noreferrer">Read on Wikipedia</a>}</div>
        </div>
      )}

      {shown && tab === 'News' && (
        <div className="space-y-2">
          {shown.map((n) => (
            <a key={n.id} href={n.url} target="_blank" rel="noreferrer" className="card block py-3 transition hover:border-teal-500">
              <p className="font-bold">{n.title}</p><p className="muted text-xs">{n.score} points by {n.by}</p>
            </a>
          ))}
        </div>
      )}
    </>
  );
}
