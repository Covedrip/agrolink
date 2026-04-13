import { useState, useEffect } from 'react';
import { SectionHeader } from '../../components';
import { useAuth } from '../../context/AuthContext';
import api from '../../api';

export default function Profile() {
  const { user, login } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [form, setForm] = useState({});
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [pwMsg, setPwMsg] = useState('');
  const [pwSaving, setPwSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const data = await api.getMe();
      setProfile(data);
      setForm({ phone: data.phone || '', district: data.district || '' });
    } catch (e) { /* silently use context user */ }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const save = async () => {
    setSaving(true); setMsg('');
    try {
      await api.updateMe(form);
      setIsEditing(false); setMsg('✅ Profile updated!');
      load();
    } catch (e) { setMsg(`❌ ${e.message}`); }
    finally { setSaving(false); }
  };

  const changePassword = async () => {
    if (pwForm.newPassword !== pwForm.confirmPassword) { setPwMsg('❌ Passwords do not match.'); return; }
    setPwSaving(true); setPwMsg('');
    try {
      await api.changePassword({ currentPassword: pwForm.currentPassword, newPassword: pwForm.newPassword });
      setPwMsg('✅ Password changed!'); setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (e) { setPwMsg(`❌ ${e.message}`); }
    finally { setPwSaving(false); }
  };

  const displayUser = profile || user;
  const fc = (setter, k) => (e) => setter(f => ({ ...f, [k]: e.target.value }));

  if (loading) return <div style={{ textAlign: 'center', padding: 64, color: 'var(--text-muted)' }}>Loading profile…</div>;

  return (
    <div style={{ maxWidth: 800, margin: '0 auto' }}>
      <SectionHeader 
        title="My Profile" 
        sub="View and update your account information" 
        action={isEditing ? 'Cancel' : 'Edit Profile'} 
        onAction={() => { setIsEditing(!isEditing); setMsg(''); }}
        actionOutline
      />

      <div className="card" style={{ padding: 32, marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 24, marginBottom: 32 }}>
          <div style={{ width: 88, height: 88, borderRadius: '50%', background: 'var(--green-mid)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 36, fontWeight: 700, flexShrink: 0 }}>
            {displayUser?.fullName?.[0]?.toUpperCase() || displayUser?.email?.[0]?.toUpperCase() || 'U'}
          </div>
          <div>
            <h2 style={{ fontSize: 22, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 4 }}>{displayUser?.fullName || displayUser?.email}</h2>
            <div style={{ color: 'var(--text-secondary)', fontSize: 14 }}>{displayUser?.role?.replace(/_/g, ' ')} · {displayUser?.district || 'No district set'}</div>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px 28px' }}>
          <div>
            <label style={{ display: 'block', marginBottom: 6, fontSize: 13, color: 'var(--text-secondary)', fontWeight: 600 }}>Email</label>
            <input className="input" value={displayUser?.email || ''} disabled style={{ opacity: 0.6 }} />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: 6, fontSize: 13, color: 'var(--text-secondary)', fontWeight: 600 }}>Role</label>
            <input className="input" value={displayUser?.role?.replace(/_/g, ' ') || ''} disabled style={{ opacity: 0.6 }} />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: 6, fontSize: 13, color: 'var(--text-secondary)', fontWeight: 600 }}>Phone</label>
            <input className="input" value={form.phone} onChange={fc(setForm, 'phone')} disabled={!isEditing} placeholder="+263…" />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: 6, fontSize: 13, color: 'var(--text-secondary)', fontWeight: 600 }}>District</label>
            <input className="input" value={form.district} onChange={fc(setForm, 'district')} disabled={!isEditing} placeholder="e.g. Harare" />
          </div>
        </div>
        {msg && <div style={{ marginTop: 16, padding: '10px 16px', background: msg.startsWith('✅') ? '#dcfce7' : '#fee2e2', color: msg.startsWith('✅') ? '#166534' : '#b91c1c', borderRadius: 8, fontSize: 13 }}>{msg}</div>}
        {isEditing && <button className="btn-primary" style={{ marginTop: 20 }} onClick={save} disabled={saving}>{saving ? 'Saving…' : 'Save Changes'}</button>}
      </div>

      <div className="card" style={{ padding: 32 }}>
        <h3 style={{ fontSize: 16, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 20 }}>Change Password</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {[['currentPassword', 'Current Password'], ['newPassword', 'New Password'], ['confirmPassword', 'Confirm New Password']].map(([k, label]) => (
            <div key={k}>
              <label style={{ display: 'block', marginBottom: 6, fontSize: 13, color: 'var(--text-secondary)', fontWeight: 600 }}>{label}</label>
              <input className="input" type="password" value={pwForm[k]} onChange={fc(setPwForm, k)} placeholder="••••••••" />
            </div>
          ))}
        </div>
        {pwMsg && <div style={{ marginTop: 12, padding: '10px 16px', background: pwMsg.startsWith('✅') ? '#dcfce7' : '#fee2e2', color: pwMsg.startsWith('✅') ? '#166534' : '#b91c1c', borderRadius: 8, fontSize: 13 }}>{pwMsg}</div>}
        <button className="btn-primary" style={{ marginTop: 20 }} onClick={changePassword} disabled={pwSaving}>{pwSaving ? 'Updating…' : 'Update Password'}</button>
      </div>
    </div>
  );
}
