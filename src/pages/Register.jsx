import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Sprout, Eye, EyeOff } from 'lucide-react';

const ROLES = [
  { id: 'FARMER', icon: '👨‍🌾', title: 'Farmer', desc: 'Sell produce & track prices' },
  { id: 'BUYER', icon: '🛒', title: 'Buyer', desc: 'Buy produce in bulk' },
  { id: 'HUB_OPERATOR', icon: '🏭', title: 'Cold Hub', desc: 'Manage storage facilities' }
];

export default function Register() {
  const [step, setStep] = useState(1);
  const [role, setRole] = useState(null);
  const [formData, setFormData] = useState({ fullName: '', email: '', phone: '', password: '', confirmPassword: '', companyName: '', nationalId: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      setIsLoading(false);
      return;
    }
    
    try {
      const payload = {
        email: formData.email,
        password: formData.password,
        role,
        phone: formData.phone,
        district: 'Harare', // Defaulting for now
        profileData: {
          fullName: formData.fullName,
          companyName: formData.companyName,
          nationalId: formData.nationalId,
          crops: []
        }
      };
      
      await registerUser(payload);
      // After successful registration, redirect to login
      navigate('/login');
    } catch (err) {
      setError(err.message || 'Registration failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-base)' }}>
      <div className="card" style={{ width: 460, padding: 32 }}>
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <div style={{ width: 48, height: 48, background: 'var(--green-mid)', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', margin: '0 auto 16px' }}>
            <Sprout size={28} />
          </div>
          <h1 className="section-title">Create Account</h1>
          <p style={{ color: 'var(--text-muted)' }}>{step === 1 ? 'Choose your account type' : 'Enter your details'}</p>
        </div>

        {error && <div style={{ padding: 12, background: '#fee2e2', color: '#b91c1c', borderRadius: 8, marginBottom: 16, fontSize: 13, border: '1px solid #fca5a5' }}>{error}</div>}

        {step === 1 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {ROLES.map(r => (
              <div key={r.id} onClick={() => setRole(r.id)} 
                style={{ 
                  border: `2px solid ${role === r.id ? 'var(--green-mid)' : 'var(--border)'}`, 
                  borderRadius: 12, padding: 16, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 16,
                  background: role === r.id ? '#f0fdf4' : 'transparent', transition: 'all 0.2s'
                }}>
                <div style={{ fontSize: 24 }}>{r.icon}</div>
                <div>
                  <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{r.title}</div>
                  <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>{r.desc}</div>
                </div>
              </div>
            ))}
            <button className="btn-primary" style={{ marginTop: 16, padding: 14 }} disabled={!role} onClick={() => setStep(2)}>
              Continue
            </button>
          </div>
        )}

        {step === 2 && (
          <form onSubmit={handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div>
              <label>Full Name</label>
              <input className="input" required value={formData.fullName} onChange={e => setFormData(d => ({...d, fullName: e.target.value}))} />
            </div>
            <div>
              <label>Email</label>
              <input className="input" type="email" required value={formData.email} onChange={e => setFormData(d => ({...d, email: e.target.value}))} />
            </div>
            <div>
              <label>Phone Number</label>
              <input className="input" required value={formData.phone} onChange={e => setFormData(d => ({...d, phone: e.target.value}))} />
            </div>
            {role === 'FARMER' && (
              <div>
                <label>National ID</label>
                <input className="input" required value={formData.nationalId} onChange={e => setFormData(d => ({...d, nationalId: e.target.value}))} placeholder="e.g. 63-1234567-T-12" />
              </div>
            )}
            {(role === 'BUYER' || role === 'HUB_OPERATOR') && (
              <div>
                <label>Company/Hub Name</label>
                <input className="input" required value={formData.companyName} onChange={e => setFormData(d => ({...d, companyName: e.target.value}))} placeholder="Your Business Name" />
              </div>
            )}
            <div>
              <label>Password</label>
              <div style={{ position: 'relative' }}>
                <input 
                  className="input" 
                  type={showPassword ? "text" : "password"} 
                  required 
                  value={formData.password} 
                  onChange={e => setFormData(d => ({...d, password: e.target.value}))} 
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
            <div>
              <label>Confirm Password</label>
              <div style={{ position: 'relative' }}>
                <input 
                  className="input" 
                  type={showConfirmPassword ? "text" : "password"} 
                  required 
                  value={formData.confirmPassword} 
                  onChange={e => setFormData(d => ({...d, confirmPassword: e.target.value}))} 
                  style={{ width: '100%', paddingRight: '40px' }}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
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
                  {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
              <button type="button" disabled={isLoading} className="btn-outline" style={{ flex: 1 }} onClick={() => setStep(1)}>Back</button>
              <button type="submit" disabled={isLoading} className="btn-primary" style={{ flex: 2, opacity: isLoading ? 0.7 : 1 }}>
                {isLoading ? 'Processing...' : 'Create Account'}
              </button>
            </div>
          </form>
        )}

        <p style={{ textAlign: 'center', marginTop: 24, fontSize: 14 }}>
          <span style={{ color: 'var(--text-muted)' }}>Already have an account?</span>{' '}
          <Link to="/login" style={{ color: 'var(--green-mid)', fontWeight: 600, textDecoration: 'none' }}>Sign In</Link>
        </p>
      </div>
    </div>
  );
}
