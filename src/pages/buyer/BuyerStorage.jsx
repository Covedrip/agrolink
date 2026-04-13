import { useState, useEffect } from 'react';
import { SectionHeader, Badge, ProgressBar, EmptyState, Modal, InfoRow } from '../../components';
import api from '../../api';

export default function BuyerStorage() {
  const [hubs, setHubs]           = useState([]);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState(null);
  const [bookings, setBookings]   = useState([]);
  const [tab, setTab]             = useState('browse'); // 'browse' | 'bookings'
  const [selected, setSelected]   = useState(null);
  const [form, setForm]           = useState({ crop: '', quantityKg: 1, startDate: '', endDate: '' });
  const [booking, setBooking]     = useState(false);
  const [bookMsg, setBookMsg]     = useState('');

  const loadHubs = async () => {
    setLoading(true); setError(null);
    try { setHubs(await api.getHubs()); }
    catch (e) { setError(e.message); }
    finally { setLoading(false); }
  };

  const loadBookings = async () => {
    setLoading(true);
    try { setBookings(await api.getBookings()); }
    catch (e) { setError(e.message); }
    finally { setLoading(false); }
  };

  useEffect(() => { if (tab === 'browse') loadHubs(); else loadBookings(); }, [tab]);

  const placeBooking = async () => {
    setBooking(true); setBookMsg('');
    try {
      await api.createBooking({ hubId: selected.hub_id, ...form });
      setBookMsg('✅ Booking confirmed!');
      setTimeout(() => { setSelected(null); setBookMsg(''); }, 2000);
    } catch (e) { setBookMsg(`❌ ${e.message}`); }
    finally { setBooking(false); }
  };

  const cancelBooking = async (id) => {
    if (!window.confirm('Cancel this booking?')) return;
    try { await api.cancelBooking(id); loadBookings(); }
    catch (e) { alert(e.message); }
  };

  const fc = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));
  const days = form.startDate && form.endDate ? Math.max(0, Math.ceil((new Date(form.endDate) - new Date(form.startDate)) / 86400000)) : 0;

  return (
    <div>
      <SectionHeader title="Cold Storage Network" sub="Book space in nearby certified cold storage facilities" />

      <div style={{ display: 'flex', gap: 8, marginBottom: 24 }}>
        {['browse', 'bookings'].map(t => (
          <button key={t} onClick={() => setTab(t)} className={tab === t ? 'btn-primary' : 'btn-outline'} style={{ textTransform: 'capitalize', padding: '8px 20px' }}>{t === 'bookings' ? 'My Bookings' : 'Browse Hubs'}</button>
        ))}
      </div>

      {error && <div style={{ background: '#fee2e2', color: '#b91c1c', padding: '12px 20px', borderRadius: 8, marginBottom: 24 }}>{error}</div>}
      {loading && <div style={{ textAlign: 'center', padding: 64, color: 'var(--text-muted)' }}>Loading…</div>}

      {tab === 'browse' && !loading && (
        <>
          {hubs.length === 0 ? <EmptyState icon="❄️" title="No hubs available" sub="No cold storage facilities found in your area." /> : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: 24 }}>
              {hubs.map(h => {
                const used = h.capacity_metric - h.available_metric;
                const pct  = Math.round((used / h.capacity_metric) * 100);
                return (
                  <div key={h.hub_id} className="card" style={{ padding: 24 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
                      <div>
                        <div style={{ fontSize: 17, fontWeight: 700, color: '#e8f0e8' }}>{h.name}</div>
                        <div style={{ color: '#6b8f6b', fontSize: 13 }}>{h.district}</div>
                      </div>
                      <Badge color="blue">{h.temp_range_min}°C – {h.temp_range_max}°C</Badge>
                    </div>
                    <div style={{ padding: '12px 0', borderTop: '1px solid #101a10', borderBottom: '1px solid #101a10', marginBottom: 16 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: 13 }}>
                        <span style={{ color: '#4a7a4a' }}>Utilization ({used}/{h.capacity_metric} Tons)</span>
                        <span style={{ color: '#c8e0c8', fontWeight: 600 }}>{pct}%</span>
                      </div>
                      <ProgressBar value={pct} />
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 12, fontSize: 13 }}>
                        <span style={{ color: '#4a7a4a' }}>Rate</span>
                        <span style={{ color: '#f59e0b', fontWeight: 600 }}>${h.price_per_metric}/Ton/Day</span>
                      </div>
                    </div>
                    <button className="btn-primary" style={{ width: '100%' }} onClick={() => { setSelected(h); setForm({ crop: '', quantityKg: 1, startDate: '', endDate: '' }); setBookMsg(''); }}>Book Storage</button>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {tab === 'bookings' && !loading && (
        <>
          {bookings.length === 0 ? <EmptyState icon="📦" title="No bookings yet" sub="Browse hubs and make a booking to see them here." /> : (
            <div className="card">
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                <thead>
                  <tr style={{ background: '#0d140d', color: '#4a7a4a', textAlign: 'left', borderBottom: '1px solid #101a10' }}>
                    {['Hub', 'Crop', 'Quantity', 'Dates', 'Cost', 'Status', ''].map(h => <th key={h} style={{ padding: '14px 18px' }}>{h}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {bookings.map(b => (
                    <tr key={b.booking_id} style={{ borderBottom: '1px solid #101a10', color: '#c8e0c8' }}>
                      <td style={{ padding: '14px 18px', fontWeight: 600 }}>{b.hub?.name || '—'}</td>
                      <td style={{ padding: '14px 18px' }}>{b.crop_name}</td>
                      <td style={{ padding: '14px 18px' }}>{b.quantity} Tons</td>
                      <td style={{ padding: '14px 18px', color: '#6b8f6b', fontSize: 12 }}>{b.start_date?.slice(0,10)} → {b.end_date?.slice(0,10)}</td>
                      <td style={{ padding: '14px 18px', color: '#34d399', fontWeight: 600 }}>${b.total_cost}</td>
                      <td style={{ padding: '14px 18px' }}><Badge color={b.status === 'ACTIVE' ? 'green' : 'gray'}>{b.status}</Badge></td>
                      <td style={{ padding: '14px 18px' }}>
                        {b.status !== 'CANCELLED' && <button onClick={() => cancelBooking(b.booking_id)} style={{ background: 'none', border: '1px solid #ef444430', color: '#ef4444', borderRadius: 6, padding: '4px 10px', fontSize: 11, cursor: 'pointer' }}>Cancel</button>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      {selected && (
        <Modal title={`Book – ${selected.name}`} onClose={() => setSelected(null)}>
          <InfoRow label="Location" value={selected.district} />
          <InfoRow label="Temp Range" value={`${selected.temp_range_min}°C – ${selected.temp_range_max}°C`} />
          <InfoRow label="Rate" value={`$${selected.price_per_metric}/Ton/Day`} valueStyle={{ color: '#f59e0b' }} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginTop: 20 }}>
            <div><label style={{ fontSize: 12, color: '#4a7a4a', display: 'block', marginBottom: 6 }}>Crop to Store</label><input className="input" value={form.crop} onChange={fc('crop')} placeholder="e.g. Tomatoes" /></div>
            <div><label style={{ fontSize: 12, color: '#4a7a4a', display: 'block', marginBottom: 6 }}>Quantity (Tons)</label><input className="input" type="number" min={1} value={form.quantityKg} onChange={fc('quantityKg')} /></div>
            <div style={{ display: 'flex', gap: 12 }}>
              <div style={{ flex: 1 }}><label style={{ fontSize: 12, color: '#4a7a4a', display: 'block', marginBottom: 6 }}>Start Date</label><input className="input" type="date" value={form.startDate} onChange={fc('startDate')} /></div>
              <div style={{ flex: 1 }}><label style={{ fontSize: 12, color: '#4a7a4a', display: 'block', marginBottom: 6 }}>End Date</label><input className="input" type="date" value={form.endDate} onChange={fc('endDate')} /></div>
            </div>
            {days > 0 && <div style={{ fontSize: 13, color: '#34d399' }}>Estimated cost: <strong>${(form.quantityKg * selected.price_per_metric * days).toFixed(2)}</strong> ({days} days)</div>}
          </div>
          {bookMsg && <div style={{ marginTop: 12, padding: '10px 16px', background: bookMsg.startsWith('✅') ? '#dcfce7' : '#fee2e2', color: bookMsg.startsWith('✅') ? '#166534' : '#b91c1c', borderRadius: 8, fontSize: 13 }}>{bookMsg}</div>}
          <button className="btn-primary" style={{ width: '100%', marginTop: 20 }} onClick={placeBooking} disabled={booking}>{booking ? 'Booking…' : 'Confirm Booking'}</button>
        </Modal>
      )}
    </div>
  );
}
