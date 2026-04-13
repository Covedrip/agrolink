import { useState, useEffect } from 'react';
import { Badge, EmptyState, SectionHeader, Modal, InfoRow } from '../../components';
import api from '../../api';

const STATUS_COLOR = { PENDING: 'yellow', ACTIVE: 'green', CANCELLED: 'gray', COMPLETED: 'blue' };

export default function HubBookings() {
  const [bookings, setBookings]   = useState([]);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState(null);

  const load = async () => {
    setLoading(true); setError(null);
    try { setBookings(await api.getBookings()); }
    catch (e) { setError(e.message); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const cancel = async (id) => {
    if (!window.confirm('Cancel this booking?')) return;
    try { await api.cancelBooking(id); load(); }
    catch (e) { alert(e.message); }
  };

  const updateStatus = async (id, status) => {
    if (!window.confirm(`Mark this booking as ${status}?`)) return;
    try { await api.updateBookingStatus(id, { status }); load(); }
    catch (e) { alert(e.message); }
  };

  if (loading) return <div style={{ textAlign: 'center', padding: 64, color: 'var(--text-muted)' }}>Loading bookings…</div>;

  return (
    <div>
      <SectionHeader title="Storage Bookings" sub="Manage reservations at your cold storage facility" />
      {error && <div style={{ background: '#fee2e2', color: '#b91c1c', padding: '12px 20px', borderRadius: 8, marginBottom: 24 }}>{error}</div>}

      {bookings.length === 0 ? <EmptyState icon="📦" title="No bookings" sub="No storage bookings have been made for your facility yet." /> : (
        <div className="card">
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ background: '#0d140d', color: '#4a7a4a', textAlign: 'left', borderBottom: '1px solid #101a10' }}>
                {['Client', 'Crop', 'Volume', 'Duration', 'Total Cost', 'Status', ''].map(h => <th key={h} style={{ padding: '14px 18px' }}>{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {bookings.map(b => (
                <tr key={b.booking_id} style={{ borderBottom: '1px solid #101a10', color: '#c8e0c8' }}>
                  <td style={{ padding: '14px 18px', fontWeight: 600 }}>{b.user?.email || 'Client'}</td>
                  <td style={{ padding: '14px 18px' }}>{b.crop_name}</td>
                  <td style={{ padding: '14px 18px' }}>{b.quantity} Tons</td>
                  <td style={{ padding: '14px 18px', color: '#6b8f6b', fontSize: 12 }}>{b.start_date?.slice(0,10)} → {b.end_date?.slice(0,10)}</td>
                  <td style={{ padding: '14px 18px', color: '#34d399', fontWeight: 600 }}>${b.total_cost}</td>
                  <td style={{ padding: '14px 18px' }}><Badge color={STATUS_COLOR[b.status] || 'gray'}>{b.status}</Badge></td>
                  <td style={{ padding: '14px 18px', display: 'flex', gap: 8 }}>
                    {b.status === 'PENDING' && (
                      <>
                        <button onClick={() => updateStatus(b.booking_id, 'ACTIVE')} style={{ background: 'var(--green-mid)', border: 'none', color: 'white', borderRadius: 6, padding: '4px 10px', fontSize: 11, cursor: 'pointer' }}>Accept</button>
                        <button onClick={() => updateStatus(b.booking_id, 'CANCELLED')} style={{ background: 'none', border: '1px solid #ef444430', color: '#ef4444', borderRadius: 6, padding: '4px 10px', fontSize: 11, cursor: 'pointer' }}>Reject</button>
                      </>
                    )}
                    {b.status === 'ACTIVE' && (
                      <button onClick={() => updateStatus(b.booking_id, 'COMPLETED')} style={{ background: '#3b82f6', border: 'none', color: 'white', borderRadius: 6, padding: '4px 10px', fontSize: 11, cursor: 'pointer' }}>Mark Completed</button>
                    )}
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
