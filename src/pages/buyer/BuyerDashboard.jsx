import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { StatCard, SectionHeader, Badge } from '../../components';
import { useAuth } from '../../context/AuthContext';
import api from '../../api';

const STATUS_COLOR = { PENDING: 'yellow', CONFIRMED: 'blue', IN_TRANSIT: 'blue', DELIVERED: 'green', CANCELLED: 'red', DISPUTED: 'red' };

export default function BuyerDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [data, setData]       = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getBuyerDashboard()
      .then(setData)
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <SectionHeader
        title={`Welcome back, ${user?.fullName?.split(' ')[0] || 'Buyer'}!`}
        sub="Monitor your active orders and find new produce."
        action="Browse Market"
        onAction={() => navigate('/dashboard/buyer/market')}
      />

      {loading ? (
        <div style={{ textAlign: 'center', padding: 64, color: 'var(--text-muted)' }}>Loading dashboard…</div>
      ) : (
        <>
          <div className="grid-3" style={{ marginBottom: 32 }}>
            <StatCard icon="🛒" label="Active Orders"   value={data?.activeOrders  ?? 0}                             color="var(--blue-mid)"  sub="Pending / in transit" />
            <StatCard icon="📦" label="Storage Booked"  value={`${(data?.storageBooked ?? 0).toFixed(1)} t`}         color="var(--purple)"    sub="Active bookings" />
            <StatCard icon="💰" label="Total Spent"     value={`$${(data?.totalSpent ?? 0).toFixed(2)}`}             color="var(--green-mid)" sub="From delivered orders" />
          </div>

          <div className="grid-2" style={{ gap: 24 }}>
            {/* Recent orders */}
            <div className="card" style={{ padding: 24 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
                <h2 style={{ fontSize: 16, fontWeight: 700 }}>Recent Orders</h2>
                <button className="btn-ghost" style={{ fontSize: 13 }} onClick={() => navigate('/dashboard/buyer/orders')}>View all</button>
              </div>
              {!data?.recentOrders?.length ? (
                <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)', fontSize: 13 }}>
                  <div style={{ fontSize: 36, marginBottom: 8 }}>🛒</div>
                  No orders yet. Head to the marketplace to place your first order.
                  <br />
                  <button className="btn-primary" style={{ marginTop: 16 }} onClick={() => navigate('/dashboard/buyer/market')}>Browse Marketplace</button>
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

            {/* Active Storage Bookings */}
            <div className="card" style={{ padding: 24 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
                <h2 style={{ fontSize: 16, fontWeight: 700 }}>Active Storage</h2>
                <button className="btn-ghost" style={{ fontSize: 13 }} onClick={() => navigate('/dashboard/buyer/storage')}>View all</button>
              </div>
              {!data?.activeBookings?.length ? (
                <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)', fontSize: 13 }}>
                  <div style={{ fontSize: 36, marginBottom: 8 }}>❄️</div>
                  No active storage bookings.
                  <br />
                  <button className="btn-outline" style={{ marginTop: 16 }} onClick={() => navigate('/dashboard/buyer/storage')}>Book Cold Storage</button>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {data.activeBookings.map(b => (
                    <div key={b.booking_id} style={{ padding: '12px 0', borderBottom: '1px solid var(--border)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                        <div style={{ fontWeight: 600 }}>{b.hub?.name || 'Hub'} — {b.crop_name}</div>
                        <Badge color="blue">{b.status}</Badge>
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                        {b.quantity} t · {new Date(b.start_date).toLocaleDateString()} → {new Date(b.end_date).toLocaleDateString()}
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
