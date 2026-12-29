import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { FullSpinner } from './components/ui';
import Layout from './components/Layout';
import AuthPage from './pages/AuthPage';
import Dashboard from './pages/Dashboard';
import Assistant from './pages/Assistant';
import Student from './pages/Student';
import Career from './pages/Career';
import Money from './pages/Money';
import Info from './pages/Info';
import Developer from './pages/Developer';
import Profile from './pages/Profile';

// Only logged-in users can see the app layout and its pages
function Protected() {
  const { user, loading } = useAuth();
  if (loading) return <FullSpinner />;
  return user ? <Layout /> : <Navigate to="/login" replace />;
}

// Logged-in users skip the login/register pages
function Guest({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <FullSpinner />;
  return user ? <Navigate to="/" replace /> : children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Guest><AuthPage mode="login" /></Guest>} />
      <Route path="/register" element={<Guest><AuthPage mode="register" /></Guest>} />
      <Route element={<Protected />}>
        <Route index element={<Dashboard />} />
        <Route path="assistant" element={<Assistant />} />
        <Route path="student" element={<Student />} />
        <Route path="career" element={<Career />} />
        <Route path="money" element={<Money />} />
        <Route path="info" element={<Info />} />
        <Route path="developer" element={<Developer />} />
        <Route path="profile" element={<Profile />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
