import { useState, useEffect } from 'react';
import { Badge, EmptyState, SectionHeader, Modal, InfoRow } from '../../components';
import api from '../../api';

const STATUS_COLOR = { PENDING: 'yellow', CONFIRMED: 'blue', IN_TRANSIT: 'purple', DELIVERED: 'green', CANCELLED: 'gray', DISPUTED: 'red' };
const NEXT_STATUS = { PENDING: ['CONFIRMED', 'CANCELLED'], CONFIRMED: ['IN_TRANSIT', 'CANCELLED'], IN_TRANSIT: ['DELIVERED'] };

export default function FarmerOrders() {
  const [orders, setOrders]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);
  const [selected, setSelected] = useState(null);
  const [updating, setUpdating] = useState(false);

  const load = async () => {
    setLoading(true); setError(null);
    try { const d = await api.getOrders(); setOrders(Array.isArray(d) ? d : []); }
    catch (e) { setError(e.message); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const changeStatus = async (order, status) => {
    setUpdating(true);
    try { await api.updateOrderStatus(order.order_id, { status }); load(); setSelected(null); }
    catch (e) { alert(e.message); }
    finally { setUpdating(false); }
  };

  if (loading) return <div style={{ textAlign: 'center', padding: 64, color: 'var(--text-muted)' }}>Loading orders…</div>;

  return (
    <div>
      <SectionHeader title="My Orders" sub="View and manage orders from buyers" />
      {error && <div style={{ background: '#fee2e2', color: '#b91c1c', padding: '12px 20px', borderRadius: 8, marginBottom: 24 }}>{error}</div>}
      
      {orders.length === 0 ? (
        <EmptyState icon="📦" title="No orders yet" sub="Orders from buyers for your listings will appear here." />
      ) : (
        <div className="card">
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ background: '#0d140d', color: '#4a7a4a', textAlign: 'left', borderBottom: '1px solid #101a10' }}>
                {['Order ID', 'Crop', 'Qty', 'Total', 'Date', 'Status', ''].map(h => <th key={h} style={{ padding: '14px 18px' }}>{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {orders.map(o => (
                <tr key={o.order_id} style={{ borderBottom: '1px solid #101a10', color: '#c8e0c8' }}>
                  <td style={{ padding: '14px 18px', fontWeight: 600 }}>{o.order_id.slice(0,8).toUpperCase()}</td>
                  <td style={{ padding: '14px 18px' }}>{o.listing?.crop_name || '—'}</td>
                  <td style={{ padding: '14px 18px' }}>{o.quantity} {o.listing?.unit || ''}</td>
                  <td style={{ padding: '14px 18px', color: '#34d399', fontWeight: 600 }}>${o.total_amount}</td>
                  <td style={{ padding: '14px 18px', color: '#6b8f6b' }}>{o.created_at?.slice(0,10)}</td>
                  <td style={{ padding: '14px 18px' }}><Badge color={STATUS_COLOR[o.status] || 'gray'}>{o.status}</Badge></td>
                  <td style={{ padding: '14px 18px' }}>
                    <button className="btn-outline" style={{ fontSize: 11, padding: '4px 12px' }} onClick={() => setSelected(o)}>Details</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {selected && (
        <Modal title={`Order – ${selected.order_id.slice(0,8).toUpperCase()}`} onClose={() => setSelected(null)}>
          <InfoRow label="Buyer"   value={selected.buyer?.email || '—'} />
          <InfoRow label="Crop"    value={`${selected.listing?.crop_name || '—'} · ${selected.quantity} ${selected.listing?.unit || ''}`} />
          <InfoRow label="Total"   value={`$${selected.total_amount}`} valueStyle={{ color: '#34d399' }} />
          <InfoRow label="Status"  value={<Badge color={STATUS_COLOR[selected.status]}>{selected.status}</Badge>} />
          {NEXT_STATUS[selected.status] && (
            <div style={{ marginTop: 24 }}>
              <div style={{ fontSize: 12, color: '#4a7a4a', marginBottom: 10, fontWeight: 600 }}>ADVANCE ORDER STATUS</div>
              <div style={{ display: 'flex', gap: 10 }}>
                {NEXT_STATUS[selected.status].map(s => (
                  <button key={s} className={s === 'CANCELLED' ? 'btn-outline' : 'btn-primary'} style={s === 'CANCELLED' ? { color: '#ef4444', borderColor: '#ef444430' } : {}} disabled={updating} onClick={() => changeStatus(selected, s)}>
                    {updating ? '…' : `Mark ${s}`}
                  </button>
                ))}
              </div>
            </div>
          )}
        </Modal>
      )}
    </div>
  );
}
