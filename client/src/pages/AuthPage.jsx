import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Field, Spinner } from '../components/ui';

export default function AuthPage({ mode }) {
  const { login, register } = useAuth();
  const isLogin = mode === 'login';
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const set = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await (isLogin ? login({ email: form.email, password: form.password }) : register(form));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="hidden flex-col justify-between bg-ink-900 p-12 text-white lg:flex">
        <div className="flex items-center gap-2 text-xl font-extrabold">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-teal-600">CJ</span> CJ AI
        </div>
        <div>
          <h2 className="max-w-md text-4xl font-extrabold leading-tight">Study, job-hunt, budget and build. All in one place.</h2>
          <p className="mt-4 max-w-md text-slate-400">An AI assistant, study planner, career tools, money tracker, live information and a developer hub. Built on free, open-source technology.</p>
        </div>
        <p className="text-sm text-slate-500">Runs on local AI. Your data stays yours.</p>
      </div>

      <div className="flex items-center justify-center p-6">
        <form onSubmit={submit} className="card w-full max-w-sm space-y-4">
          <h1 className="text-2xl font-extrabold">{isLogin ? 'Welcome back' : 'Create your account'}</h1>
          {!isLogin && <Field label="Full name"><input className="input" value={form.name} onChange={set('name')} required autoComplete="name" /></Field>}
          <Field label="Email"><input type="email" className="input" value={form.email} onChange={set('email')} required autoComplete="email" /></Field>
          <Field label="Password">
            <input type="password" className="input" value={form.password} onChange={set('password')} required minLength={isLogin ? 1 : 8} autoComplete={isLogin ? 'current-password' : 'new-password'} />
            {!isLogin && <span className="muted mt-1 block text-xs">At least 8 characters</span>}
          </Field>
          {error && <p className="rounded-lg bg-rose-500/10 px-3 py-2 text-sm font-medium text-rose-600 dark:text-rose-400" role="alert">{error}</p>}
          <button className="btn w-full" disabled={loading}>{loading && <Spinner />} {isLogin ? 'Log in' : 'Create account'}</button>
          <p className="muted text-center">
            {isLogin ? 'New to CJ AI? ' : 'Already have an account? '}
            <Link className="font-semibold text-teal-600 hover:underline" to={isLogin ? '/register' : '/login'}>{isLogin ? 'Create an account' : 'Log in'}</Link>
          </p>
        </form>
      </div>
    </div>
  );
}
