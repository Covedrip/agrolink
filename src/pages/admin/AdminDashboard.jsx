import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { StatCard, SectionHeader, Badge } from '../../components';
import { Users, AlertCircle, TrendingUp, ShieldCheck } from 'lucide-react';
import api from '../../api';

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [stats, setStats]     = useState(null);
  const [pending, setPending] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.getStats(), api.getPendingFarmers(), api.getPendingHubs()])
      .then(([s, farmers, hubs]) => {
        setStats(s);
        // Combine pending farmers and hubs into a single queue for the preview
        const farmerRows = (farmers || []).map(f => ({
          id:   f.profile_id,
          name: f.full_name || f.user?.email,
          role: 'Farmer',
          dist: f.user?.district || f.district || '—',
          type: 'farmer',
        }));
        const hubRows = (hubs || []).map(h => ({
          id:   h.hub_id,
          name: h.name,
          role: 'Hub Operator',
          dist: h.district,
          type: 'hub',
        }));
        setPending([...farmerRows, ...hubRows].slice(0, 5));
      })
      .catch(() => setStats(null))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <SectionHeader title="AgroLink System Administration" sub="Platform oversight, user verifications, and market analytics." />

      {loading ? (
        <div style={{ textAlign: 'center', padding: 64, color: 'var(--text-muted)' }}>Loading stats…</div>
      ) : (
        <>
          <div className="grid-4" style={{ marginBottom: 32 }}>
            <StatCard icon={<Users />}       label="Total Users"   value={stats?.totalUsers    ?? 0}  color="var(--blue-mid)"  sub="Registered accounts" />
            <StatCard icon={<TrendingUp />}  label="Total Orders"  value={stats?.totalOrders   ?? 0}  color="var(--green-mid)" sub="All time" />
            <StatCard icon={<AlertCircle />} label="Pending KYC"   value={(stats?.pendingFarmers ?? 0) + (stats?.pendingHubs ?? 0)} color="var(--amber)" sub="Farmers + Hubs" />
            <StatCard icon={<ShieldCheck />} label="Listings"      value={stats?.totalListings ?? 0}  color="var(--purple)"    sub="Active on marketplace" />
          </div>

          <div className="grid-2" style={{ gap: 24 }}>
            {/* Pending KYC queue */}
            <div className="card" style={{ padding: 24 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
                <h2 style={{ fontSize: 16, fontWeight: 700 }}>Pending KYC Verifications</h2>
                <button className="btn-ghost" style={{ padding: '4px 8px', fontSize: 13 }} onClick={() => navigate('/dashboard/admin/verifications')}>View All</button>
              </div>

              {pending.length === 0 ? (
                <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)', fontSize: 13 }}>
                  <div style={{ fontSize: 36, marginBottom: 8 }}>✅</div>
                  No pending verifications.
                </div>
              ) : (
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                  <thead>
                    <tr style={{ color: 'var(--text-muted)', textAlign: 'left', borderBottom: '1px solid var(--border)' }}>
                      <th style={{ padding: '8px 12px' }}>Name</th>
                      <th style={{ padding: '8px 12px' }}>Role</th>
                      <th style={{ padding: '8px 12px' }}>District</th>
                      <th style={{ padding: '8px 12px' }}></th>
                    </tr>
                  </thead>
                  <tbody>
                    {pending.map(v => (
                      <tr key={v.id} style={{ borderBottom: '1px solid var(--border)' }}>
                        <td style={{ padding: '10px 12px', fontWeight: 600 }}>{v.name}</td>
                        <td style={{ padding: '10px 12px' }}><Badge color="blue">{v.role}</Badge></td>
                        <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>{v.dist}</td>
                        <td style={{ padding: '10px 12px' }}>
                          <button className="btn-outline" style={{ padding: '4px 12px', fontSize: 11 }} onClick={() => navigate('/dashboard/admin/verifications')}>Review</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            {/* Quick stats */}
            <div className="card" style={{ padding: 24 }}>
              <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 20 }}>Quick Links</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {[
                  { label: '👥 Manage Users',           path: '/dashboard/admin/users' },
                  { label: '🛡 KYC Review Queue',       path: '/dashboard/admin/verifications' },
                ].map(a => (
                  <button key={a.path} className="btn-outline" style={{ justifyContent: 'flex-start', textAlign: 'left', padding: '14px 18px', fontWeight: 600, fontSize: 14 }} onClick={() => navigate(a.path)}>
                    {a.label}
                  </button>
                ))}
              </div>

              <div style={{ marginTop: 28, paddingTop: 20, borderTop: '1px solid var(--border)' }}>
                <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 14, color: 'var(--text-primary)' }}>Platform Summary</h3>
                {[
                  ['Total Users',    stats?.totalUsers      ?? 0],
                  ['Total Listings', stats?.totalListings    ?? 0],
                  ['Total Orders',   stats?.totalOrders      ?? 0],
                  ['Pending KYC',    (stats?.pendingFarmers ?? 0) + (stats?.pendingHubs ?? 0)],
                ].map(([label, value]) => (
                  <div key={label} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--border)', fontSize: 13 }}>
                    <span style={{ color: 'var(--text-secondary)' }}>{label}</span>
                    <span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
