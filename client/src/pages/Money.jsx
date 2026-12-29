import { useState } from 'react';
import { Doughnut } from 'react-chartjs-2';
import { PALETTE } from '../utils/charts';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';
import useCrud from '../hooks/useCrud';
import { Empty, Field, PageHeader, Spinner } from '../components/ui';
import { dateInput, money, monthKey, prettyDate } from '../utils/format';

const CATEGORIES = ['Food', 'Transport', 'Rent', 'Shopping', 'Bills', 'Health', 'Education', 'Salary', 'Other'];

export default function Money() {
  const toast = useToast();
  const tx = useCrud('/expenses');
  const budgets = useCrud('/budgets');
  const [form, setForm] = useState({ title: '', amount: '', type: 'expense', category: 'Food', date: dateInput() });
  const [limit, setLimit] = useState('');
  const [insight, setInsight] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));

  const month = monthKey();
  const inMonth = tx.items.filter((t) => monthKey(new Date(t.date)) === month);
  const total = (list, type) => list.filter((t) => t.type === type).reduce((a, t) => a + t.amount, 0);
  const income = total(inMonth, 'income');
  const spent = total(inMonth, 'expense');

  const byCategory = {};
  inMonth.filter((t) => t.type === 'expense').forEach((t) => { byCategory[t.category] = (byCategory[t.category] || 0) + t.amount; });

  const budget = budgets.items.find((b) => b.month === month && b.category === 'overall');
  const pct = budget && budget.limit ? Math.min(100, Math.round((spent / budget.limit) * 100)) : 0;

  const submit = async (e) => {
    e.preventDefault();
    if (await tx.add({ ...form, amount: Number(form.amount) })) setForm({ ...form, title: '', amount: '' });
  };
  const saveBudget = async () => {
    const body = { month, category: 'overall', limit: Number(limit) };
    if (budget) await budgets.update(budget._id, body); else await budgets.add(body);
    setLimit('');
  };
  const getInsight = async () => {
    setBusy(true); setInsight('');
    try { setInsight((await api('/ai/insights', { method: 'POST', body: { data: { month, income, spent, byCategory, budget: budget?.limit || null } } })).result); }
    catch (e) { toast(e.message, 'error'); } finally { setBusy(false); }
  };

  return (
    <>
      <PageHeader title="Money Manager" subtitle="This month's income, spending and budget (amounts in rupees)." />
      <div className="mb-4 grid grid-cols-3 gap-4">
        {[['Income', income], ['Spent', spent], ['Left', income - spent]].map(([l, v]) => (
          <div key={l} className="card"><p className="muted">{l}</p><p className="mt-1 text-xl font-extrabold sm:text-2xl">{money(v)}</p></div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-[360px_1fr]">
        <div className="space-y-4">
          <form onSubmit={submit} className="card space-y-3">
            <Field label="Description"><input className="input" value={form.title} onChange={set('title')} required /></Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Amount"><input type="number" min="0" step="0.01" className="input" value={form.amount} onChange={set('amount')} required /></Field>
              <Field label="Type"><select className="input" value={form.type} onChange={set('type')}><option>expense</option><option>income</option></select></Field>
              <Field label="Category"><select className="input" value={form.category} onChange={set('category')}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></Field>
              <Field label="Date"><input type="date" className="input" value={form.date} onChange={set('date')} /></Field>
            </div>
            <button className="btn w-full">Add transaction</button>
          </form>

          <div className="card space-y-3">
            <h3 className="font-bold">Monthly budget</h3>
            {budget && (
              <>
                <div className="flex justify-between text-sm"><span>{money(spent)} of {money(budget.limit)}</span><span className="font-semibold">{pct}%</span></div>
                <div className="h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-ink-800"><div className={`h-full transition-all ${pct >= 90 ? 'bg-rose-500' : 'bg-teal-500'}`} style={{ width: `${pct}%` }} /></div>
              </>
            )}
            <div className="flex gap-2">
              <input type="number" min="0" className="input" placeholder={budget ? 'Change limit' : 'Set a limit'} value={limit} onChange={(e) => setLimit(e.target.value)} />
              <button className="btn" onClick={saveBudget} disabled={!limit}>Save</button>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="card">
              <h3 className="mb-3 font-bold">Spending by category</h3>
              {Object.keys(byCategory).length ? (
                <Doughnut data={{ labels: Object.keys(byCategory), datasets: [{ data: Object.values(byCategory), backgroundColor: PALETTE, borderWidth: 0 }] }} options={{ plugins: { legend: { position: 'bottom' } } }} />
              ) : <Empty text="No spending this month yet." />}
            </div>
            <div className="card space-y-3">
              <h3 className="font-bold">AI insights</h3>
              <button className="btn" onClick={getInsight} disabled={busy || !inMonth.length}>{busy && <Spinner />} Analyse my spending</button>
              {insight && <div className="animate-fade whitespace-pre-wrap rounded-xl bg-slate-50 p-3 text-sm dark:bg-ink-950">{insight}</div>}
            </div>
          </div>

          <div className="card">
            <h3 className="mb-2 font-bold">Recent transactions</h3>
            {!tx.items.length && <Empty text="No transactions yet." />}
            <ul className="divide-y divide-slate-200 dark:divide-ink-700">
              {tx.items.slice(0, 15).map((t) => (
                <li key={t._id} className="flex items-center justify-between gap-3 py-2 text-sm">
                  <div className="min-w-0"><p className="truncate font-semibold">{t.title}</p><p className="muted text-xs">{t.category} - {prettyDate(t.date)}</p></div>
                  <div className="flex items-center gap-3">
                    <span className={`font-bold ${t.type === 'income' ? 'text-emerald-600' : ''}`}>{t.type === 'income' ? '+' : '-'}{money(t.amount)}</span>
                    <button className="btn-danger" onClick={() => tx.remove(t._id)} aria-label="Delete">✕</button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </>
  );
}
