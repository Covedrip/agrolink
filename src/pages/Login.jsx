import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Sprout, Eye, EyeOff } from 'lucide-react';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleDemoLogin = (role) => {
    const data = {
      id: Date.now(),
      email: `${role}@demo.com`,
      role: role.toUpperCase(),
      fullName: `Demo ${role}`
    };
    login(data);
    navigate(`/dashboard/${role}`);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    if (!email || !password) return setError('Please enter email and password');
    
    setIsLoading(true);
    try {
      const data = await login(email, password);
      // Route based on role
      const routeRole = data.user.role.toLowerCase().replace('_operator', '');
      navigate(`/dashboard/${routeRole}`);
    } catch (err) {
      setError(err.message || 'Failed to login');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-base)' }}>
      <div className="card" style={{ width: 420, padding: 32 }}>
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <div style={{ width: 48, height: 48, background: 'var(--green-mid)', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', margin: '0 auto 16px' }}>
            <Sprout size={28} />
          </div>
          <h1 className="section-title">Welcome Back</h1>
          <p style={{ color: 'var(--text-muted)' }}>Sign in to AgroLink Zimbabwe</p>
        </div>

        {error && <div style={{ padding: 12, background: '#fee2e2', color: '#b91c1c', borderRadius: 8, marginBottom: 16, fontSize: 13, border: '1px solid #fca5a5' }}>{error}</div>}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <label>Email Address</label>
            <input className="input" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="tariro@example.com" />
          </div>
          <div>
            <label>Password</label>
            <div style={{ position: 'relative' }}>
              <input 
                className="input" 
                type={showPassword ? "text" : "password"} 
                value={password} 
                onChange={e => setPassword(e.target.value)} 
                placeholder="••••••••" 
                style={{ width: '100%', paddingRight: '40px' }}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  position: 'absolute',
                  right: '12px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: 'var(--text-muted)',
                  display: 'flex',
                  alignItems: 'center',
                  padding: 0
                }}
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>
          <button type="submit" disabled={isLoading} className="btn-primary" style={{ width: '100%', padding: '12px', marginTop: 8, opacity: isLoading ? 0.7 : 1 }}>
            {isLoading ? 'Signing In...' : 'Sign In'}
          </button>
        </form>

        <div className="divider" style={{ margin: '24px 0' }} />

        <p style={{ textAlign: 'center', marginTop: 24, fontSize: 14 }}>
          <span style={{ color: 'var(--text-muted)' }}>Don't have an account?</span>{' '}
          <Link to="/register" style={{ color: 'var(--green-mid)', fontWeight: 600, textDecoration: 'none' }}>Register</Link>
        </p>
      </div>
    </div>
  );
}
