import { useEffect, useState } from 'react';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';
import useCrud from '../hooks/useCrud';
import { Empty, Field, PageHeader, Spinner, Tabs } from '../components/ui';
import AiTool from '../components/AiTool';
import { splitList } from '../utils/format';

const BLANK = { fullName: '', email: '', phone: '', title: '', summary: '', skills: '', experience: '', education: '', projects: '' };

function Resume() {
  const toast = useToast();
  const { items, loading, add, update } = useCrud('/resumes');
  const [form, setForm] = useState(BLANK);
  const [tips, setTips] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));
  const saved = items[0];

  useEffect(() => {
    if (saved) setForm({ ...BLANK, ...saved, skills: (saved.skills || []).join(', ') });
  }, [saved?._id]); // eslint-disable-line

  const save = async () => {
    const body = { ...form, skills: splitList(form.skills) };
    const ok = saved ? await update(saved._id, body) : await add(body);
    if (ok) toast('Resume saved', 'success');
  };

  const aiTips = async () => {
    setBusy(true); setTips('');
    const text = Object.entries(form).map(([k, v]) => `${k}: ${v}`).join('\n');
    try { setTips((await api('/ai/resume-tips', { method: 'POST', body: { text, role: form.title } })).result); }
    catch (e) { toast(e.message, 'error'); } finally { setBusy(false); }
  };

  if (loading) return <Spinner className="text-teal-500" />;

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="card space-y-3">
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Full name"><input className="input" value={form.fullName} onChange={set('fullName')} /></Field>
          <Field label="Job title"><input className="input" value={form.title} onChange={set('title')} placeholder="Full-stack developer" /></Field>
          <Field label="Email"><input className="input" value={form.email} onChange={set('email')} /></Field>
          <Field label="Phone"><input className="input" value={form.phone} onChange={set('phone')} /></Field>
        </div>
        <Field label="Summary"><textarea className="input min-h-[80px]" value={form.summary} onChange={set('summary')} /></Field>
        <Field label="Skills (comma separated)"><input className="input" value={form.skills} onChange={set('skills')} /></Field>
        <Field label="Projects"><textarea className="input min-h-[90px]" value={form.projects} onChange={set('projects')} /></Field>
        <Field label="Experience"><textarea className="input min-h-[80px]" value={form.experience} onChange={set('experience')} /></Field>
        <Field label="Education"><textarea className="input min-h-[70px]" value={form.education} onChange={set('education')} /></Field>
        <div className="flex flex-wrap gap-2">
          <button className="btn" onClick={save}>Save resume</button>
          <button className="btn-ghost" onClick={aiTips} disabled={busy}>{busy && <Spinner />} AI feedback</button>
          <button className="btn-ghost" onClick={() => window.print()}>Print / Save as PDF</button>
        </div>
        {tips && <div className="animate-fade whitespace-pre-wrap rounded-xl bg-slate-50 p-4 text-sm dark:bg-ink-950">{tips}</div>}
      </div>

      <div id="resume-preview" className="rounded-2xl border border-slate-200 bg-white p-8 text-sm leading-relaxed text-slate-800">
        <h2 className="text-2xl font-extrabold">{form.fullName || 'Your Name'}</h2>
        <p className="font-semibold text-teal-700">{form.title || 'Job title'}</p>
        <p className="text-xs text-slate-500">{[form.email, form.phone].filter(Boolean).join('  |  ')}</p>
        {form.summary && <Section title="Summary"><p>{form.summary}</p></Section>}
        {form.skills && <Section title="Skills"><p>{splitList(form.skills).join(', ')}</p></Section>}
        {form.projects && <Section title="Projects"><p className="whitespace-pre-wrap">{form.projects}</p></Section>}
        {form.experience && <Section title="Experience"><p className="whitespace-pre-wrap">{form.experience}</p></Section>}
        {form.education && <Section title="Education"><p className="whitespace-pre-wrap">{form.education}</p></Section>}
      </div>
    </div>
  );
}

const Section = ({ title, children }) => (
  <div className="mt-4">
    <h3 className="mb-1 border-b border-slate-300 pb-1 text-sm font-bold">{title}</h3>
    {children}
  </div>
);

const STATUSES = ['saved', 'applied', 'interview', 'offer', 'rejected'];

function Jobs() {
  const toast = useToast();
  const { items, add, update, remove } = useCrud('/jobs');
  const [q, setQ] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  const search = async (e) => {
    e.preventDefault();
    setLoading(true);
    try { setResults(await api(`/info/jobs?q=${encodeURIComponent(q)}`)); }
    catch (err) { toast(err.message, 'error'); } finally { setLoading(false); }
  };

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="space-y-3">
        <form onSubmit={search} className="flex gap-2">
          <input className="input" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search remote jobs, e.g. react" />
          <button className="btn" disabled={loading || !q.trim()}>{loading ? <Spinner /> : 'Search'}</button>
        </form>
        {results.map((j) => (
          <div key={j.id} className="card flex items-center justify-between gap-3 py-3">
            <div className="min-w-0">
              <a href={j.url} target="_blank" rel="noreferrer" className="block truncate font-bold hover:underline">{j.title}</a>
              <p className="muted truncate">{j.company} {j.location && `- ${j.location}`}</p>
            </div>
            <button className="btn-ghost shrink-0" onClick={() => add({ title: j.title, company: j.company, url: j.url, location: j.location })}>Save</button>
          </div>
        ))}
        {!results.length && <Empty text="Search to find remote jobs from the free Remotive API." />}
      </div>
      <div className="space-y-3">
        <h3 className="font-bold">Saved jobs</h3>
        {!items.length && <Empty text="Nothing saved yet." />}
        {items.map((j) => (
          <div key={j._id} className="card py-3">
            <div className="flex justify-between gap-2">
              <a href={j.url} target="_blank" rel="noreferrer" className="font-bold hover:underline">{j.title}</a>
              <button className="btn-danger" onClick={() => remove(j._id)}>Remove</button>
            </div>
            <p className="muted">{j.company}</p>
            <select className="input mt-2 w-40" value={j.status} onChange={(e) => update(j._id, { status: e.target.value })}>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Career() {
  const [tab, setTab] = useState('Resume');
  return (
    <>
      <PageHeader title="Career" subtitle="Build your resume, find jobs and prepare for interviews." />
      <Tabs tabs={['Resume', 'Jobs', 'Interview prep', 'Skill advice']} value={tab} onChange={setTab} />
      {tab === 'Resume' && <Resume />}
      {tab === 'Jobs' && <Jobs />}
      {tab === 'Interview prep' && (
        <AiTool task="interview" button="Prepare questions" fields={[
          { name: 'role', label: 'Role', type: 'text', placeholder: 'React developer' },
          { name: 'level', label: 'Level', type: 'select', options: ['fresher', 'junior', 'mid-level', 'senior'] },
        ]} />
      )}
      {tab === 'Skill advice' && (
        <AiTool task="recommend" button="Recommend skills" fields={[
          { name: 'skills', label: 'Your current skills', type: 'textarea', placeholder: 'HTML, CSS, JavaScript, React' },
          { name: 'goal', label: 'Your goal', type: 'text', placeholder: 'Get a full-stack developer job' },
        ]} />
      )}
    </>
  );
}
