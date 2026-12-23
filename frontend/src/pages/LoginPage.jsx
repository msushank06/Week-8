import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';
import Notice from '../components/Notice.jsx';

export default function LoginPage() {
  const { login, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isSignup, setIsSignup] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to="/" replace />;

  async function submit(event) {
    event.preventDefault();
    setError('');
    setBusy(true);
    const data = new FormData(event.currentTarget);
    try {
      await login(data.get('email'), data.get('password'), isSignup);
      navigate(location.state?.from || '/', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-shell">
      <section className="auth-card">
        <div className="brand-mark">✓</div>
        <p className="eyebrow">PLAN WITH CLARITY</p>
        <h1>{isSignup ? 'Create your account' : 'Welcome back'}</h1>
        <p className="subtle">{isSignup ? 'Start organizing your work today.' : 'Sign in to see what needs to get done.'}</p>
        <Notice message={error} onClose={() => setError('')} />
        <form onSubmit={submit}>
          <label htmlFor="email">Email address</label>
          <input id="email" name="email" type="email" autoComplete="email" placeholder="you@example.com" required />
          <label htmlFor="password">Password</label>
          <input id="password" name="password" type="password" minLength={8}
            autoComplete={isSignup ? 'new-password' : 'current-password'} placeholder="At least 8 characters" required />
          <button className="primary full" type="submit" disabled={busy}>{busy ? 'Please wait…' : isSignup ? 'Create account' : 'Sign in'}</button>
        </form>
        <p className="auth-switch">
          {isSignup ? 'Already have an account?' : 'New to Taskflow?'}
          <button className="text-button" type="button" onClick={() => { setIsSignup(!isSignup); setError(''); }}>
            {isSignup ? 'Sign in' : 'Create an account'}
          </button>
        </p>
      </section>
    </main>
  );
}
