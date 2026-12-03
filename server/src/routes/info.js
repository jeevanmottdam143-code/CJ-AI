const router = require('express').Router();
const { protect } = require('../middleware/auth');
const { getJson, cached } = require('../services/external');
const httpError = require('../utils/httpError');
const env = require('../config/env');

router.use(protect);

const q = (req, name) => String(req.query[name] || '').trim().slice(0, 100);
const need = (v, what) => { if (!v) throw httpError(400, `Enter ${what} first`); return v; };
const wrap = (fn) => async (req, res, next) => {
  try { res.json({ success: true, data: await fn(req) }); } catch (e) { next(e); }
};

// Weather: Open-Meteo (free, no key) - geocode the city then fetch the forecast
router.get('/weather', wrap((req) => {
  const city = need(q(req, 'city'), 'a city');
  return cached(`weather:${city.toLowerCase()}`, async () => {
    const geo = await getJson(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`);
    const p = geo.results && geo.results[0];
    if (!p) throw httpError(404, 'City not found');
    const w = await getJson(
      `https://api.open-meteo.com/v1/forecast?latitude=${p.latitude}&longitude=${p.longitude}` +
      '&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code' +
      '&daily=temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=5');
    return { place: { name: p.name, country: p.country, latitude: p.latitude, longitude: p.longitude }, current: w.current, daily: w.daily };
  }, 5 * 60 * 1000);
}));

// Countries: REST Countries (free, no key)
router.get('/country', wrap((req) => {
  const name = need(q(req, 'name'), 'a country');
  return cached(`country:${name.toLowerCase()}`, async () => {
    const list = await getJson(`https://restcountries.com/v3.1/name/${encodeURIComponent(name)}?fields=name,capital,region,subregion,population,area,flags,languages,currencies,latlng`);
    return list.slice(0, 5);
  });
}));

// Books: Open Library (free, no key)
router.get('/books', wrap((req) => {
  const term = need(q(req, 'q'), 'a book title or author');
  return cached(`books:${term.toLowerCase()}`, async () => {
    const d = await getJson(`https://openlibrary.org/search.json?q=${encodeURIComponent(term)}&limit=10&fields=key,title,author_name,first_publish_year,cover_i`);
    return (d.docs || []).map((b) => ({
      key: b.key, title: b.title, authors: b.author_name || [], year: b.first_publish_year || null,
      cover: b.cover_i ? `https://covers.openlibrary.org/b/id/${b.cover_i}-M.jpg` : null,
    }));
  });
}));

// Wikipedia summary (free, no key)
router.get('/wiki', wrap((req) => {
  const title = need(q(req, 'title'), 'a topic');
  return cached(`wiki:${title.toLowerCase()}`, async () => {
    const d = await getJson(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title.replace(/ /g, '_'))}`);
    return { title: d.title, extract: d.extract, image: d.thumbnail ? d.thumbnail.source : null, url: d.content_urls ? d.content_urls.desktop.page : null };
  });
}));

// Tech news: Hacker News API (free, no key)
router.get('/news', wrap(() => cached('news', async () => {
  const ids = (await getJson('https://hacker-news.firebaseio.com/v0/topstories.json')).slice(0, 10);
  const items = await Promise.all(ids.map((id) => getJson(`https://hacker-news.firebaseio.com/v0/item/${id}.json`).catch(() => null)));
  return items.filter(Boolean).map((i) => ({
    id: i.id, title: i.title, score: i.score, by: i.by, url: i.url || `https://news.ycombinator.com/item?id=${i.id}`,
  }));
}, 5 * 60 * 1000)));

// Remote jobs: Remotive (free, no key)
router.get('/jobs', wrap((req) => {
  const term = need(q(req, 'q'), 'a job title or skill');
  return cached(`jobs:${term.toLowerCase()}`, async () => {
    const d = await getJson(`https://remotive.com/api/remote-jobs?search=${encodeURIComponent(term)}&limit=10`);
    return (d.jobs || []).map((j) => ({
      id: j.id, title: j.title, company: j.company_name, url: j.url, location: j.candidate_required_location,
    }));
  });
}));

// GitHub: public profile + latest repositories
router.get('/github/:username', wrap((req) => {
  const u = req.params.username;
  if (!/^[a-zA-Z0-9-]{1,39}$/.test(u)) throw httpError(400, 'Invalid GitHub username');
  return cached(`gh:${u.toLowerCase()}`, async () => {
    const headers = { Accept: 'application/vnd.github+json' };
    if (env.githubToken) headers.Authorization = `Bearer ${env.githubToken}`;
    const [user, repos] = await Promise.all([
      getJson(`https://api.github.com/users/${u}`, headers),
      getJson(`https://api.github.com/users/${u}/repos?sort=updated&per_page=6`, headers),
    ]);
    return {
      profile: { login: user.login, name: user.name, avatar: user.avatar_url, bio: user.bio, followers: user.followers, following: user.following, publicRepos: user.public_repos, url: user.html_url },
      repos: repos.map((r) => ({ id: r.id, name: r.name, description: r.description, stars: r.stargazers_count, language: r.language, url: r.html_url })),
    };
  });
}));

module.exports = router;
