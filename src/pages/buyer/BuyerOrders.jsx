import { useState, useEffect } from 'react';
import { Badge, EmptyState, SectionHeader, Modal, InfoRow } from '../../components';
import api from '../../api';

const STATUS_COLOR = { PENDING: 'yellow', CONFIRMED: 'blue', IN_TRANSIT: 'purple', DELIVERED: 'green', CANCELLED: 'gray', DISPUTED: 'red' };

export default function BuyerOrders() {
  const [orders, setOrders]     = useState([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState(null);
  const [selected, setSelected] = useState(null);
  const [working, setWorking]   = useState(false);

  const load = async () => {
    setLoading(true); setError(null);
    try { const d = await api.getOrders(); setOrders(Array.isArray(d) ? d : []); }
    catch (e) { setError(e.message); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const dispute = async (order) => {
    const reason = window.prompt('Briefly describe the dispute:');
    if (!reason) return;
    setWorking(true);
    try { await api.raiseDispute(order.order_id, { reason }); load(); setSelected(null); }
    catch (e) { alert(e.message); }
    finally { setWorking(false); }
  };

  const cancel = async (order) => {
    if (!window.confirm('Cancel this order?')) return;
    setWorking(true);
    try { await api.updateOrderStatus(order.order_id, { status: 'CANCELLED' }); load(); setSelected(null); }
    catch (e) { alert(e.message); }
    finally { setWorking(false); }
  };

  if (loading) return <div style={{ textAlign: 'center', padding: 64, color: 'var(--text-muted)' }}>Loading orders…</div>;

  return (
    <div>
      <SectionHeader title="My Purchases" sub="Track active orders and history" />
      {error && <div style={{ background: '#fee2e2', color: '#b91c1c', padding: '12px 20px', borderRadius: 8, marginBottom: 24 }}>{error}</div>}

      {orders.length === 0 ? <EmptyState icon="🛒" title="No purchases yet" sub="Browse the marketplace to place your first order." /> : (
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
                  <td style={{ padding: '14px 18px' }}>{o.quantity}</td>
                  <td style={{ padding: '14px 18px', color: '#34d399', fontWeight: 600 }}>${o.total_amount}</td>
                  <td style={{ padding: '14px 18px', color: '#6b8f6b' }}>{o.created_at?.slice(0,10)}</td>
                  <td style={{ padding: '14px 18px' }}><Badge color={STATUS_COLOR[o.status] || 'gray'}>{o.status}</Badge></td>
                  <td style={{ padding: '14px 18px' }}><button className="btn-outline" style={{ fontSize: 11, padding: '4px 12px' }} onClick={() => setSelected(o)}>View</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {selected && (
        <Modal title={`Order – ${selected.order_id.slice(0,8).toUpperCase()}`} onClose={() => setSelected(null)}>
          <InfoRow label="Crop"   value={`${selected.listing?.crop_name || '—'} · ${selected.quantity} ${selected.listing?.unit || ''}`} />
          <InfoRow label="Total"  value={`$${selected.total_amount}`} valueStyle={{ color: '#34d399' }} />
          <InfoRow label="Status" value={<Badge color={STATUS_COLOR[selected.status]}>{selected.status}</Badge>} />
          <InfoRow label="Placed" value={selected.created_at?.slice(0,10)} />
          <div style={{ display: 'flex', gap: 12, marginTop: 24 }}>
            {['PENDING', 'CONFIRMED'].includes(selected.status) && (
              <button className="btn-outline" style={{ color: '#ef4444', borderColor: '#ef444430' }} disabled={working} onClick={() => cancel(selected)}>Cancel Order</button>
            )}
            {['CONFIRMED', 'IN_TRANSIT'].includes(selected.status) && (
              <button className="btn-outline" style={{ color: '#f59e0b', borderColor: '#f59e0b30' }} disabled={working} onClick={() => dispute(selected)}>Raise Dispute</button>
            )}
          </div>
        </Modal>
      )}
    </div>
  );
}
