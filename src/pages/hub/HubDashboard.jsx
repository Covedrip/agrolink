import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { StatCard, SectionHeader, ProgressBar, Badge } from '../../components';
import { useAuth } from '../../context/AuthContext';
import api from '../../api';

const STATUS_COLOR = { PENDING: 'yellow', CONFIRMED: 'blue', ACTIVE: 'green', COMPLETED: 'gray', CANCELLED: 'red' };

export default function HubDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [data, setData]       = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getHubDashboard()
      .then(setData)
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, []);

  const hub     = data?.hub;
  const used    = hub ? hub.capacity_metric - hub.available_metric : 0;
  const pct     = hub ? Math.round((used / hub.capacity_metric) * 100) : 0;

  return (
    <div>
      <SectionHeader
        title={`Welcome back, ${user?.fullName?.split(' ')[0] || 'Operator'}!`}
        sub={hub ? `Managing: ${hub.name}` : 'Manage your cold storage facilities and bookings.'}
        action="Capacity Management"
        actionOutline
        onAction={() => navigate('/dashboard/hub/capacity')}
      />

      {loading ? (
        <div style={{ textAlign: 'center', padding: 64, color: 'var(--text-muted)' }}>Loading dashboard…</div>
      ) : !hub ? (
        <div style={{ textAlign: 'center', padding: 80 }}>
          <div style={{ fontSize: 56, marginBottom: 16 }}>🏭</div>
          <h2 style={{ color: 'var(--text-primary)', marginBottom: 8 }}>No Hub Registered</h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: 24 }}>Complete your KYC to register your cold storage facility on the platform.</p>
          <button className="btn-primary" onClick={() => navigate('/dashboard/kyc')}>Complete KYC</button>
        </div>
      ) : (
        <>
          <div className="grid-3" style={{ marginBottom: 32 }}>
            <StatCard icon="🏢" label="Utilization"      value={`${pct}%`}                                    color="var(--amber)"     sub={`${used} / ${hub.capacity_metric} tons used`} />
            <StatCard icon="📦" label="Active Bookings"  value={data?.activeBookings ?? 0}                    color="var(--blue-mid)"  sub="Current bookings" />
            <StatCard icon="💰" label="Total Revenue"    value={`$${(data?.totalRevenue ?? 0).toFixed(2)}`}   color="var(--green-mid)" sub="From completed bookings" />
          </div>

          <div className="grid-2" style={{ gap: 24 }}>
            {/* Facility status */}
            <div className="card" style={{ padding: 24 }}>
              <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 20 }}>Facility: {hub.name}</h2>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 20 }}>
                {[
                  ['Temperature Range', `${hub.temp_range_min}°C – ${hub.temp_range_max}°C`],
                  ['Location', hub.district],
                  ['Rate', `$${hub.price_per_metric}/ton/day`],
                  ['Status', hub.is_active ? '✅ Active' : '⏳ Pending Approval'],
                ].map(([label, value]) => (
                  <div key={label} style={{ padding: 14, background: 'var(--bg-base)', borderRadius: 8, border: '1px solid var(--border)' }}>
                    <div style={{ fontSize: 11, textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: 600, marginBottom: 4 }}>{label}</div>
                    <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{value}</div>
                  </div>
                ))}
              </div>
              <div style={{ marginBottom: 8, display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                <span style={{ fontWeight: 600 }}>Capacity Used</span>
                <span style={{ color: pct > 90 ? 'var(--red)' : pct > 70 ? 'var(--amber)' : 'var(--green-mid)', fontWeight: 700 }}>{pct}%</span>
              </div>
              <ProgressBar value={pct} />
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 6, textAlign: 'right' }}>
                {hub.available_metric} tons available
              </div>
            </div>

            {/* Recent bookings */}
            <div className="card" style={{ padding: 24 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
                <h2 style={{ fontSize: 16, fontWeight: 700 }}>Recent Bookings</h2>
                <button className="btn-ghost" style={{ fontSize: 13 }} onClick={() => navigate('/dashboard/hub/bookings')}>View all</button>
              </div>
              {!data?.recentBookings?.length ? (
                <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)', fontSize: 13 }}>
                  <div style={{ fontSize: 36, marginBottom: 8 }}>📭</div>
                  No bookings yet. Once {hub.is_active ? 'buyers book your hub' : 'your hub is approved'}, bookings will appear here.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {data.recentBookings.map(b => (
                    <div key={b.booking_id} style={{ padding: '12px 0', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <div style={{ fontWeight: 600 }}>{b.quantity}t {b.crop_name}</div>
                        <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                          {b.user?.email} · {new Date(b.start_date).toLocaleDateString()} → {new Date(b.end_date).toLocaleDateString()}
                        </div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontWeight: 700, color: 'var(--green-mid)' }}>${parseFloat(b.total_cost || 0).toFixed(2)}</div>
                        <Badge color={STATUS_COLOR[b.status] || 'gray'}>{b.status}</Badge>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
