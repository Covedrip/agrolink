import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { StatCard, SectionHeader, Badge } from '../../components';
import { useAuth } from '../../context/AuthContext';
import api from '../../api';

const STATUS_COLOR = { PENDING: 'yellow', CONFIRMED: 'blue', IN_TRANSIT: 'blue', DELIVERED: 'green', CANCELLED: 'red', DISPUTED: 'red' };

export default function FarmerDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [data, setData]     = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getFarmerDashboard()
      .then(setData)
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <SectionHeader
        title={`Welcome back, ${user?.fullName?.split(' ')[0] || 'Farmer'}!`}
        sub="Here's what's happening with your produce today."
        action="+ New Listing"
        onAction={() => navigate('/dashboard/farmer/listings')}
      />

      {loading ? (
        <div style={{ textAlign: 'center', padding: 64, color: 'var(--text-muted)' }}>Loading dashboard…</div>
      ) : (
        <>
          <div className="grid-3" style={{ marginBottom: 32 }}>
            <StatCard icon="📋" label="Active Listings"   value={data?.activeListings ?? 0} color="var(--blue-mid)"   sub="Your live produce listings" />
            <StatCard icon="📦" label="Pending Orders"    value={data?.pendingOrders  ?? 0} color="var(--amber)"      sub="Awaiting your confirmation" />
            <StatCard icon="💰" label="Total Sales"       value={`$${(data?.totalSales ?? 0).toFixed(2)}`} color="var(--green-mid)" sub="From delivered orders" />
          </div>

          <div className="grid-2" style={{ gap: 24 }}>
            {/* Recent Orders */}
            <div className="card" style={{ padding: 24 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
                <h2 style={{ fontSize: 16, fontWeight: 700 }}>Recent Orders</h2>
                <button className="btn-ghost" style={{ fontSize: 13 }} onClick={() => navigate('/dashboard/farmer/orders')}>View all</button>
              </div>
              {!data?.recentOrders?.length ? (
                <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)', fontSize: 13 }}>
                  <div style={{ fontSize: 36, marginBottom: 8 }}>📭</div>
                  No orders yet — your orders will show up here once buyers purchase your listings.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {data.recentOrders.map(o => (
                    <div key={o.order_id} style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0', borderBottom: '1px solid var(--border)' }}>
                      <div>
                        <div style={{ fontWeight: 600 }}>{o.listing?.crop_name} — {o.listing?.quantity}{o.listing?.unit}</div>
                        <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{new Date(o.created_at).toLocaleDateString()}</div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontWeight: 700, color: 'var(--green-mid)' }}>${parseFloat(o.total_amount || 0).toFixed(2)}</div>
                        <Badge color={STATUS_COLOR[o.status] || 'gray'}>{o.status}</Badge>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Quick actions */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
              <div className="card" style={{ padding: 24 }}>
                <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Quick Actions</h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {[
                    { label: '📋 Manage Listings',     path: '/dashboard/farmer/listings' },
                    { label: '📦 View Orders',          path: '/dashboard/farmer/orders' },
                    { label: '📈 Check Price Trends',   path: '/dashboard/farmer/prices' },
                    { label: '🛡 Verify My Profile',    path: '/dashboard/kyc' },
                  ].map(a => (
                    <button key={a.path} className="btn-outline" style={{ justifyContent: 'flex-start', textAlign: 'left', padding: '12px 16px', fontWeight: 500 }} onClick={() => navigate(a.path)}>
                      {a.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="card" style={{ padding: 24 }}>
                <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 12 }}>Market Prices</h2>
                <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 12 }}>Check live commodity prices and trends in your district.</p>
                <button className="btn-primary" style={{ width: '100%' }} onClick={() => navigate('/dashboard/farmer/prices')}>View Price Trends →</button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
