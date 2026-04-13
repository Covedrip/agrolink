import { useState, useEffect } from 'react';
import { SectionHeader, Badge, EmptyState } from '../../components';
import api from '../../api';

export default function Settings() {
  const [notifications, setNotifications] = useState({ email: true, sms: false, orderUpdates: true });
  const [unread, setUnread]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [clearing, setClearing] = useState(false);
  const [clearMsg, setClearMsg] = useState('');

  const loadNotifs = async () => {
    setLoading(true);
    try { const d = await api.getNotifications(); setUnread((d.notifications || d || []).filter(n => !n.is_read)); }
    catch { /* notifications optional */ }
    finally { setLoading(false); }
  };
  useEffect(() => { loadNotifs(); }, []);

  const markAll = async () => {
    setClearing(true); setClearMsg('');
    try { await api.markAllRead(); setClearMsg('✅ All notifications marked as read.'); loadNotifs(); }
    catch (e) { setClearMsg(`❌ ${e.message}`); }
    finally { setClearing(false); }
  };

  const toggle = (k) => setNotifications(prev => ({ ...prev, [k]: !prev[k] }));

  return (
    <div style={{ maxWidth: 800, margin: '0 auto' }}>
      <SectionHeader title="Settings" sub="Preferences, notifications, and account controls" />

      {/* Notifications panel */}
      <div className="card" style={{ padding: 32, marginBottom: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <h3 style={{ fontSize: 17, fontWeight: 600, color: 'var(--text-primary)' }}>Notification Preferences</h3>
          {unread.length > 0 && (
            <button className="btn-outline" onClick={markAll} disabled={clearing} style={{ fontSize: 12 }}>
              {clearing ? '…' : `Mark ${unread.length} as Read`}
            </button>
          )}
        </div>

        {clearMsg && <div style={{ marginBottom: 16, padding: '10px 16px', background: clearMsg.startsWith('✅') ? '#dcfce7' : '#fee2e2', color: clearMsg.startsWith('✅') ? '#166534' : '#b91c1c', borderRadius: 8, fontSize: 13 }}>{clearMsg}</div>}

        <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
          {[
            ['email', 'Email Notifications', 'Receive daily summaries and critical alerts via email.'],
            ['sms', 'SMS Alerts', 'Get instant text messages for high-priority updates. (Premium)'],
            ['orderUpdates', 'Order & Payment Updates', 'Notify me immediately when an order status changes or a payment clears.'],
          ].map(([k, title, desc]) => (
            <div key={k} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '18px 0', borderBottom: '1px solid var(--border)' }}>
              <div>
                <div style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: 14 }}>{title}</div>
                <div style={{ color: 'var(--text-muted)', fontSize: 12, marginTop: 4 }}>{desc}</div>
              </div>
              <div
                onClick={() => toggle(k)}
                style={{ width: 44, height: 24, borderRadius: 12, background: notifications[k] ? 'var(--green-mid)' : 'var(--border)', cursor: 'pointer', position: 'relative', transition: 'background 0.3s', flexShrink: 0 }}
              >
                <div style={{ width: 18, height: 18, borderRadius: '50%', background: 'white', position: 'absolute', top: 3, left: notifications[k] ? 23 : 3, transition: 'left 0.3s', boxShadow: '0 1px 3px rgba(0,0,0,0.3)' }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Unread notifications inbox */}
      {!loading && unread.length > 0 && (
        <div className="card" style={{ padding: 32, marginBottom: 24 }}>
          <h3 style={{ fontSize: 17, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 20 }}>Unread Notifications ({unread.length})</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {unread.slice(0, 8).map(n => (
              <div key={n.notification_id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', background: 'var(--bg-card)', borderRadius: 8, border: '1px solid var(--border)' }}>
                <div>
                  <div style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: 14 }}>{n.title || n.type}</div>
                  <div style={{ color: 'var(--text-muted)', fontSize: 12 }}>{n.message}</div>
                </div>
                <button onClick={() => api.markOneRead(n.notification_id).then(loadNotifs)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: 12 }}>Dismiss</button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Danger Zone */}
      <div className="card" style={{ padding: 32, borderColor: '#ef444420', border: '1px solid #ef444425' }}>
        <h3 style={{ fontSize: 17, fontWeight: 600, color: '#ef4444', marginBottom: 12 }}>Danger Zone</h3>
        <p style={{ color: 'var(--text-secondary)', fontSize: 13, marginBottom: 20 }}>
          Deleting your account is permanent and cannot be undone. All listings, orders, bookings, and profile data will be permanently removed.
        </p>
        <button className="btn-outline" style={{ borderColor: '#fca5a5', color: '#ef4444' }} onClick={() => window.confirm('Are you sure? This action cannot be undone.') && alert('Please contact admin to process account deletion.')}>
          Delete Account
        </button>
      </div>
    </div>
  );
}
