import { useEffect, useState } from 'react';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';
import useCrud from '../hooks/useCrud';
import { Empty, Field, PageHeader, Spinner, Tabs } from '../components/ui';
import AiTool from '../components/AiTool';
import { splitList } from '../utils/format';

function GitHub() {
  const toast = useToast();
  const [username, setUsername] = useState('');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);

  const load = async (name) => {
    if (!name) return;
    setLoading(true); setData(null);
    try { setData(await api(`/info/github/${encodeURIComponent(name)}`)); }
    catch (e) { toast(e.message, 'error'); } finally { setLoading(false); }
  };

  // Pre-fill with the GitHub username saved on the profile page
  useEffect(() => {
    api('/profile').then((p) => { if (p.githubUsername) { setUsername(p.githubUsername); load(p.githubUsername); } }).catch(() => {});
  }, []); // eslint-disable-line

  return (
    <div className="space-y-4">
      <form onSubmit={(e) => { e.preventDefault(); load(username.trim()); }} className="flex gap-2">
        <input className="input" placeholder="GitHub username" value={username} onChange={(e) => setUsername(e.target.value)} />
        <button className="btn" disabled={loading || !username.trim()}>Load</button>
      </form>
      {loading && <Spinner className="text-teal-500" />}
      {data && (
        <>
          <div className="card flex items-center gap-4">
            <img src={data.profile.avatar} alt="" className="h-20 w-20 rounded-full" />
            <div>
              <a href={data.profile.url} target="_blank" rel="noreferrer" className="text-xl font-extrabold hover:underline">{data.profile.name || data.profile.login}</a>
              <p className="muted">{data.profile.bio}</p>
              <p className="mt-1 text-sm"><b>{data.profile.publicRepos}</b> repos - <b>{data.profile.followers}</b> followers - <b>{data.profile.following}</b> following</p>
            </div>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            {data.repos.map((r) => (
              <a key={r.id} href={r.url} target="_blank" rel="noreferrer" className="card transition hover:border-teal-500">
                <p className="font-bold">{r.name}</p>
                <p className="muted mt-1 line-clamp-2">{r.description || 'No description'}</p>
                <p className="muted mt-2 text-xs">{r.language || 'n/a'} - ★ {r.stars}</p>
              </a>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

const STATUS = ['idea', 'in-progress', 'done'];

function Projects() {
  const { items, loading, add, update, remove } = useCrud('/projects');
  const [form, setForm] = useState({ name: '', description: '', repoUrl: '', techStack: '' });
  const set = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));

  return (
    <div className="grid gap-4 lg:grid-cols-[360px_1fr]">
      <form onSubmit={async (e) => { e.preventDefault(); if (await add({ ...form, techStack: splitList(form.techStack) })) setForm({ name: '', description: '', repoUrl: '', techStack: '' }); }} className="card h-fit space-y-3">
        <Field label="Project name"><input className="input" value={form.name} onChange={set('name')} required /></Field>
        <Field label="Description"><textarea className="input" value={form.description} onChange={set('description')} /></Field>
        <Field label="Repository link"><input className="input" value={form.repoUrl} onChange={set('repoUrl')} placeholder="https://github.com/..." /></Field>
        <Field label="Tech stack (comma separated)"><input className="input" value={form.techStack} onChange={set('techStack')} /></Field>
        <button className="btn w-full">Add project</button>
      </form>
      <div className="space-y-3">
        {loading && <Spinner className="text-teal-500" />}
        {!loading && !items.length && <Empty text="No projects yet. Track your first one." />}
        {items.map((p) => (
          <div key={p._id} className="card">
            <div className="flex justify-between gap-3">
              <h3 className="font-bold">{p.repoUrl ? <a className="hover:underline" href={p.repoUrl} target="_blank" rel="noreferrer">{p.name}</a> : p.name}</h3>
              <button className="btn-danger" onClick={() => remove(p._id)}>Delete</button>
            </div>
            <p className="muted mt-1">{p.description}</p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <select className="input w-36" value={p.status} onChange={(e) => update(p._id, { status: e.target.value })}>{STATUS.map((s) => <option key={s}>{s}</option>)}</select>
              {p.techStack.map((t) => <span key={t} className="rounded-full bg-teal-600/10 px-2 py-0.5 text-xs font-semibold text-teal-700 dark:text-teal-300">{t}</span>)}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Developer() {
  const [tab, setTab] = useState('GitHub');
  return (
    <>
      <PageHeader title="Developer Hub" subtitle="Your GitHub, your projects and a coding helper." />
      <Tabs tabs={['GitHub', 'Projects', 'Coding help']} value={tab} onChange={setTab} />
      {tab === 'GitHub' && <GitHub />}
      {tab === 'Projects' && <Projects />}
      {tab === 'Coding help' && (
        <AiTool task="code" button="Ask" fields={[
          { name: 'question', label: 'What do you need help with?', type: 'text', placeholder: 'Why does this useEffect run twice?' },
          { name: 'text', label: 'Code (optional)', type: 'textarea' },
        ]} />
      )}
    </>
  );
}
