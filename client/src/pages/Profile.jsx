import { useEffect, useState } from 'react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { Field, PageHeader, Spinner } from '../components/ui';
import { splitList } from '../utils/format';

export default function Profile() {
  const toast = useToast();
  const { user, setUser } = useAuth();
  const { theme, toggle } = useTheme();
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const set = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));

  useEffect(() => {
    api('/profile').then((p) => setForm({ ...p, skills: p.skills.join(', ') })).catch((e) => toast(e.message, 'error'));
  }, []); // eslint-disable-line

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const p = await api('/profile', { method: 'PUT', body: { ...form, skills: splitList(form.skills) } });
      setUser({ ...user, name: p.name });
      toast('Profile saved', 'success');
    } catch (err) { toast(err.message, 'error'); } finally { setSaving(false); }
  };

  if (!form) return <Spinner className="text-teal-500" />;

  return (
    <>
      <PageHeader title="Profile" subtitle={form.email} />
      <form onSubmit={save} className="card max-w-xl space-y-3">
        <Field label="Name"><input className="input" value={form.name} onChange={set('name')} required /></Field>
        <Field label="Bio"><textarea className="input" value={form.bio} onChange={set('bio')} maxLength={500} /></Field>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="City"><input className="input" value={form.city} onChange={set('city')} /></Field>
          <Field label="GitHub username"><input className="input" value={form.githubUsername} onChange={set('githubUsername')} /></Field>
        </div>
        <Field label="Skills (comma separated)"><input className="input" value={form.skills} onChange={set('skills')} /></Field>
        <div className="flex flex-wrap gap-2">
          <button className="btn" disabled={saving}>{saving && <Spinner />} Save profile</button>
          <button type="button" className="btn-ghost" onClick={toggle}>Switch to {theme === 'dark' ? 'light' : 'dark'} theme</button>
        </div>
      </form>
    </>
  );
}
