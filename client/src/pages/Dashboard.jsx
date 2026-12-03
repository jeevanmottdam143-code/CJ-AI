import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { PageHeader, Spinner } from '../components/ui';
import { money } from '../utils/format';

const MODULES = [
  ['/assistant', '🤖', 'AI Assistant', 'Chat, summarize, translate and write'],
  ['/student', '🎓', 'Student', 'Notes, study plans and AI quizzes'],
  ['/career', '💼', 'Career', 'Resume builder, jobs and interview prep'],
  ['/money', '💰', 'Money', 'Track spending and get AI insights'],
  ['/info', '🌍', 'Info Centre', 'Weather, countries, books and news'],
  ['/developer', '💻', 'Developer Hub', 'GitHub stats, projects and code help'],
];

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);

  useEffect(() => {
    Promise.all(['/notes', '/expenses', '/studyplans', '/projects'].map((p) => api(p).catch(() => []))).then(([notes, tx, plans, projects]) => {
      const sum = (t) => tx.filter((x) => x.type === t).reduce((a, x) => a + x.amount, 0);
      setStats({
        notes: notes.length,
        balance: sum('income') - sum('expense'),
        pending: plans.filter((p) => !p.done).length,
        projects: projects.length,
      });
    });
  }, []);

  const cards = stats && [
    ['Notes', stats.notes], ['Balance', money(stats.balance)], ['Study tasks left', stats.pending], ['Projects', stats.projects],
  ];

  return (
    <>
      <PageHeader title={`Hello, ${user.name.split(' ')[0]}`} subtitle="Here is where things stand today." />
      {!stats ? <Spinner className="text-teal-500" /> : (
        <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {cards.map(([label, value]) => (
            <div key={label} className="card">
              <p className="muted">{label}</p>
              <p className="mt-1 text-2xl font-extrabold">{value}</p>
            </div>
          ))}
        </div>
      )}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {MODULES.map(([to, icon, title, text]) => (
          <Link key={to} to={to} className="card transition hover:border-teal-500">
            <div className="text-2xl" aria-hidden>{icon}</div>
            <h2 className="mt-3 font-bold">{title}</h2>
            <p className="muted mt-1">{text}</p>
          </Link>
        ))}
      </div>
    </>
  );
}
