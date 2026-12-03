import { useState } from 'react';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';
import { Field, Spinner } from './ui';

// Generic form for one-shot AI tools: shows inputs, calls /ai/<task>, prints the answer.
export default function AiTool({ task, fields, button = 'Generate', initial = {} }) {
  const toast = useToast();
  const defaults = Object.fromEntries(fields.filter((f) => f.type === 'select').map((f) => [f.name, f.options[0]]));
  const [values, setValues] = useState({ ...defaults, ...initial });
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);
  const set = (k, v) => setValues((p) => ({ ...p, [k]: v }));

  const run = async () => {
    setLoading(true);
    setResult('');
    try {
      const data = await api(`/ai/${task}`, { method: 'POST', body: values });
      setResult(data.result);
    } catch (e) {
      toast(e.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card space-y-4">
      {fields.map((f) => (
        <Field key={f.name} label={f.label}>
          {f.type === 'textarea' ? (
            <textarea className="input min-h-[120px]" value={values[f.name] || ''} placeholder={f.placeholder} onChange={(e) => set(f.name, e.target.value)} />
          ) : f.type === 'select' ? (
            <select className="input" value={values[f.name] || f.options[0]} onChange={(e) => set(f.name, e.target.value)}>
              {f.options.map((o) => <option key={o}>{o}</option>)}
            </select>
          ) : (
            <input className="input" value={values[f.name] || ''} placeholder={f.placeholder} onChange={(e) => set(f.name, e.target.value)} />
          )}
        </Field>
      ))}
      <button className="btn" onClick={run} disabled={loading}>
        {loading && <Spinner />} {loading ? 'Thinking...' : button}
      </button>
      {result && (
        <div className="animate-fade whitespace-pre-wrap rounded-xl bg-slate-50 p-4 text-sm leading-relaxed dark:bg-ink-950">{result}</div>
      )}
    </div>
  );
}
