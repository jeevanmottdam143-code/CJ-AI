import { useEffect, useState } from 'react';
import { Line } from 'react-chartjs-2';
import '../utils/charts';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';
import useCrud from '../hooks/useCrud';
import { Empty, Field, PageHeader, Spinner, Tabs } from '../components/ui';
import { dateInput, prettyDate, splitList } from '../utils/format';

function Notes() {
  const { items, loading, add, remove } = useCrud('/notes');
  const [form, setForm] = useState({ title: '', content: '', tags: '' });
  const [search, setSearch] = useState('');
  const set = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    if (await add({ title: form.title, content: form.content, tags: splitList(form.tags) })) setForm({ title: '', content: '', tags: '' });
  };
  const shown = items.filter((n) => (n.title + n.content + n.tags.join(' ')).toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="grid gap-4 lg:grid-cols-[360px_1fr]">
      <form onSubmit={submit} className="card h-fit space-y-3">
        <Field label="Title"><input className="input" value={form.title} onChange={set('title')} required /></Field>
        <Field label="Note"><textarea className="input min-h-[140px]" value={form.content} onChange={set('content')} /></Field>
        <Field label="Tags (comma separated)"><input className="input" value={form.tags} onChange={set('tags')} placeholder="react, exam" /></Field>
        <button className="btn w-full">Save note</button>
      </form>
      <div className="space-y-3">
        <input className="input" placeholder="Search notes" value={search} onChange={(e) => setSearch(e.target.value)} />
        {loading && <Spinner className="text-teal-500" />}
        {!loading && !shown.length && <Empty text="No notes yet. Write your first one on the left." />}
        {shown.map((n) => (
          <div key={n._id} className="card">
            <div className="flex items-start justify-between gap-3">
              <h3 className="font-bold">{n.title}</h3>
              <button className="btn-danger" onClick={() => remove(n._id)}>Delete</button>
            </div>
            <p className="mt-2 whitespace-pre-wrap text-sm">{n.content}</p>
            <div className="mt-3 flex flex-wrap gap-1">{n.tags.map((t) => <span key={t} className="rounded-full bg-teal-600/10 px-2 py-0.5 text-xs font-semibold text-teal-700 dark:text-teal-300">{t}</span>)}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Planner() {
  const { items, loading, add, update, remove } = useCrud('/studyplans');
  const [form, setForm] = useState({ subject: '', topic: '', dueDate: dateInput() });
  const set = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));
  const done = items.filter((i) => i.done).length;
  const pct = items.length ? Math.round((done / items.length) * 100) : 0;

  return (
    <div className="grid gap-4 lg:grid-cols-[360px_1fr]">
      <form onSubmit={async (e) => { e.preventDefault(); if (await add(form)) setForm({ ...form, subject: '', topic: '' }); }} className="card h-fit space-y-3">
        <Field label="Subject"><input className="input" value={form.subject} onChange={set('subject')} required /></Field>
        <Field label="Topic to study"><input className="input" value={form.topic} onChange={set('topic')} /></Field>
        <Field label="Due date"><input type="date" className="input" value={form.dueDate} onChange={set('dueDate')} /></Field>
        <button className="btn w-full">Add to plan</button>
      </form>
      <div className="space-y-3">
        <div className="card">
          <div className="mb-2 flex justify-between text-sm font-semibold"><span>Progress</span><span>{done} of {items.length} done ({pct}%)</span></div>
          <div className="h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-ink-800"><div className="h-full bg-teal-500 transition-all" style={{ width: `${pct}%` }} /></div>
        </div>
        {loading && <Spinner className="text-teal-500" />}
        {!loading && !items.length && <Empty text="Your plan is empty. Add what you need to study." />}
        {items.map((p) => (
          <div key={p._id} className="card flex items-center gap-3 py-3">
            <input type="checkbox" className="h-5 w-5 accent-teal-600" checked={p.done} onChange={() => update(p._id, { done: !p.done })} aria-label="Mark done" />
            <div className="flex-1">
              <p className={`font-semibold ${p.done ? 'text-slate-400 line-through' : ''}`}>{p.subject}{p.topic && ` - ${p.topic}`}</p>
              {p.dueDate && <p className="muted text-xs">Due {prettyDate(p.dueDate)}</p>}
            </div>
            <button className="btn-danger" onClick={() => remove(p._id)}>Delete</button>
          </div>
        ))}
      </div>
    </div>
  );
}

function Quiz({ onSaved }) {
  const toast = useToast();
  const { items: notes } = useCrud('/notes');
  const [topic, setTopic] = useState('');
  const [count, setCount] = useState(5);
  const [questions, setQuestions] = useState(null);
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const generate = async (source) => {
    setLoading(true); setQuestions(null); setAnswers({}); setSubmitted(false);
    try {
      const data = await api('/ai/quiz', { method: 'POST', body: { topic: source || topic, count } });
      setQuestions(data.questions);
    } catch (e) { toast(e.message, 'error'); } finally { setLoading(false); }
  };

  const score = questions ? questions.filter((q, i) => answers[i] === q.answer).length : 0;
  const submit = async () => {
    setSubmitted(true);
    try {
      await api('/quizzes', { method: 'POST', body: { topic: topic || 'Quiz from note', questions, score, total: questions.length } });
      onSaved();
    } catch (e) { toast(e.message, 'error'); }
  };

  return (
    <div className="space-y-4">
      <div className="card space-y-3">
        <div className="grid gap-3 sm:grid-cols-[1fr_120px]">
          <Field label="Topic"><input className="input" value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="e.g. JavaScript closures" /></Field>
          <Field label="Questions"><select className="input" value={count} onChange={(e) => setCount(+e.target.value)}>{[3, 5, 8, 10].map((n) => <option key={n}>{n}</option>)}</select></Field>
        </div>
        <div className="flex flex-wrap gap-2">
          <button className="btn" disabled={loading || !topic.trim()} onClick={() => generate()}>{loading && <Spinner />} Generate quiz</button>
          {notes.slice(0, 3).map((n) => (
            <button key={n._id} className="btn-ghost" disabled={loading} onClick={() => { setTopic(n.title); generate(`${n.title}\n${n.content}`); }}>Quiz from "{n.title.slice(0, 18)}"</button>
          ))}
        </div>
      </div>

      {questions && (
        <div className="space-y-3">
          {questions.map((q, i) => (
            <div key={i} className="card">
              <p className="font-bold">{i + 1}. {q.question}</p>
              <div className="mt-3 space-y-2">
                {q.options.map((o, j) => {
                  const correct = submitted && j === q.answer;
                  const wrong = submitted && answers[i] === j && j !== q.answer;
                  return (
                    <label key={j} className={`flex cursor-pointer items-center gap-3 rounded-xl border px-3 py-2 text-sm ${correct ? 'border-emerald-500 bg-emerald-500/10' : wrong ? 'border-rose-500 bg-rose-500/10' : 'border-slate-200 dark:border-ink-700'}`}>
                      <input type="radio" name={`q${i}`} disabled={submitted} checked={answers[i] === j} onChange={() => setAnswers((p) => ({ ...p, [i]: j }))} className="accent-teal-600" /> {o}
                    </label>
                  );
                })}
              </div>
              {submitted && q.explanation && <p className="muted mt-3">{q.explanation}</p>}
            </div>
          ))}
          {!submitted
            ? <button className="btn" onClick={submit} disabled={Object.keys(answers).length < questions.length}>Submit answers</button>
            : <p className="card text-lg font-extrabold">You scored {score} out of {questions.length}</p>}
        </div>
      )}
    </div>
  );
}

function Progress({ refreshKey }) {
  const [quizzes, setQuizzes] = useState([]);
  const plans = useCrud('/studyplans');
  useEffect(() => { api('/quizzes').then((q) => setQuizzes(q.reverse())).catch(() => {}); }, [refreshKey]);
  const done = plans.items.filter((p) => p.done).length;

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="card">
        <h3 className="mb-3 font-bold">Quiz scores (%)</h3>
        {quizzes.length < 1 ? <Empty text="Take a quiz to see your progress here." /> : (
          <Line
            data={{ labels: quizzes.map((q) => prettyDate(q.createdAt)), datasets: [{ label: 'Score %', data: quizzes.map((q) => (q.total ? Math.round((q.score / q.total) * 100) : 0)), borderColor: '#14b8a6', backgroundColor: 'rgba(20,184,166,.15)', fill: true, tension: 0.3 }] }}
            options={{ scales: { y: { min: 0, max: 100 } }, plugins: { legend: { display: false } } }}
          />
        )}
      </div>
      <div className="card space-y-3">
        <h3 className="font-bold">Summary</h3>
        <p className="text-sm">Quizzes taken: <b>{quizzes.length}</b></p>
        <p className="text-sm">Average score: <b>{quizzes.length ? Math.round(quizzes.reduce((a, q) => a + (q.total ? q.score / q.total : 0), 0) / quizzes.length * 100) : 0}%</b></p>
        <p className="text-sm">Study tasks completed: <b>{done} of {plans.items.length}</b></p>
      </div>
    </div>
  );
}

export default function Student() {
  const [tab, setTab] = useState('Notes');
  const [refresh, setRefresh] = useState(0);
  return (
    <>
      <PageHeader title="Student" subtitle="Keep notes, plan your study time and test yourself." />
      <Tabs tabs={['Notes', 'Planner', 'Quiz', 'Progress']} value={tab} onChange={setTab} />
      {tab === 'Notes' && <Notes />}
      {tab === 'Planner' && <Planner />}
      {tab === 'Quiz' && <Quiz onSaved={() => setRefresh((r) => r + 1)} />}
      {tab === 'Progress' && <Progress refreshKey={refresh} />}
    </>
  );
}
