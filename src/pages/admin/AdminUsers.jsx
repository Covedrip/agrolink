import { useState, useEffect } from 'react';
import { Badge, SectionHeader, EmptyState } from '../../components';
import api from '../../api';

const ROLE_COLOR = { FARMER: 'green', BUYER: 'blue', HUB_OPERATOR: 'purple', ADMIN: 'gray' };

export default function AdminUsers() {
  const [users, setUsers]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);
  const [working, setWorking] = useState(null);

  const load = async () => {
    setLoading(true); setError(null);
    try { setUsers(await api.getAllUsers()); }
    catch (e) { setError(e.message); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const toggleStatus = async (u) => {
    setWorking(u.user_id);
    try { await api.updateUserStatus(u.user_id, { isActive: u.status !== 'ACTIVE' }); load(); }
    catch (e) { alert(e.message); }
    finally { setWorking(null); }
  };

  if (loading) return <div style={{ textAlign: 'center', padding: 64, color: 'var(--text-muted)' }}>Loading users…</div>;

  return (
    <div>
      <SectionHeader title="User Management" sub={`${users.length} registered accounts`} />
      {error && <div style={{ background: '#fee2e2', color: '#b91c1c', padding: '12px 20px', borderRadius: 8, marginBottom: 24 }}>{error}</div>}

      {users.length === 0 ? <EmptyState icon="👥" title="No users" sub="No users have signed up yet." /> : (
        <div className="card">
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ background: '#0d140d', color: '#4a7a4a', textAlign: 'left', borderBottom: '1px solid #101a10' }}>
                {['Email', 'Role', 'District', 'Joined', 'Status', ''].map(h => <th key={h} style={{ padding: '14px 18px' }}>{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u.user_id} style={{ borderBottom: '1px solid #101a10', color: '#c8e0c8' }}>
                  <td style={{ padding: '14px 18px', fontWeight: 600 }}>{u.email}</td>
                  <td style={{ padding: '14px 18px' }}><Badge color={ROLE_COLOR[u.role] || 'gray'}>{u.role.replace('_', ' ')}</Badge></td>
                  <td style={{ padding: '14px 18px', color: '#6b8f6b' }}>{u.district || '—'}</td>
                  <td style={{ padding: '14px 18px', color: '#6b8f6b' }}>{u.created_at?.slice(0,10)}</td>
                  <td style={{ padding: '14px 18px' }}><Badge color={u.status === 'ACTIVE' ? 'green' : 'gray'}>{u.status}</Badge></td>
                  <td style={{ padding: '14px 18px' }}>
                    <button className="btn-outline" style={{ fontSize: 11, padding: '4px 12px', color: u.status === 'ACTIVE' ? '#ef4444' : '#34d399', borderColor: u.status === 'ACTIVE' ? '#ef444430' : '#34d39930' }} disabled={working === u.user_id} onClick={() => toggleStatus(u)}>
                      {working === u.user_id ? '…' : u.status === 'ACTIVE' ? 'Suspend' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
