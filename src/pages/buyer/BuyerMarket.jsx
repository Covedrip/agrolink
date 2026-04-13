import { useState, useEffect } from 'react';
import { SectionHeader, Badge, EmptyState, Modal, InfoRow } from '../../components';
import api from '../../api';

const GRADE_COLOR = { A: 'green', B: 'yellow', C: 'gray' };

export default function BuyerMarket() {
  const [listings, setListings]   = useState([]);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState(null);
  const [filters, setFilters]     = useState({ crop: '', district: '', grade: '' });
  const [selected, setSelected]   = useState(null);
  const [ordering, setOrdering]   = useState(false);
  const [qty, setQty]             = useState(1);
  const [orderMsg, setOrderMsg]   = useState('');

  const load = async () => {
    setLoading(true); setError(null);
    try {
      const params = Object.fromEntries(Object.entries(filters).filter(([,v]) => v));
      const data = await api.getListings({ ...params, limit: 50 });
      setListings(data.listings || data || []);
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const placeOrder = async () => {
    setOrdering(true); setOrderMsg('');
    try {
      await api.createOrder({ listingId: selected.listing_id, quantityOrdered: Number(qty), deliveryAddress: 'TBD' });
      setOrderMsg('✅ Order placed successfully!');
      setTimeout(() => { setSelected(null); setOrderMsg(''); }, 2000);
    } catch (e) { setOrderMsg(`❌ ${e.message}`); }
    finally { setOrdering(false); }
  };

  return (
    <div>
      <SectionHeader title="Marketplace" sub="Browse verified-farmer produce listings" />

      {/* Filters */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 24 }}>
        <input className="input" placeholder="Search crop…" value={filters.crop} onChange={e => setFilters(f => ({ ...f, crop: e.target.value }))} style={{ flex: 1 }} />
        <input className="input" placeholder="District…" value={filters.district} onChange={e => setFilters(f => ({ ...f, district: e.target.value }))} style={{ width: 180 }} />
        <select className="input" value={filters.grade} onChange={e => setFilters(f => ({ ...f, grade: e.target.value }))} style={{ width: 120 }}>
          <option value="">All Grades</option>
          <option>A</option><option>B</option><option>C</option>
        </select>
        <button className="btn-primary" onClick={load}>Search</button>
      </div>

      {error && <div style={{ background: '#fee2e2', color: '#b91c1c', padding: '12px 20px', borderRadius: 8, marginBottom: 24 }}>{error}</div>}
      {loading && <div style={{ textAlign: 'center', padding: 64, color: 'var(--text-muted)' }}>Loading marketplace…</div>}

      {!loading && listings.length === 0 && (
        <EmptyState icon="🏪" title="No listings found" sub="Try adjusting your search filters." />
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 24 }}>
        {listings.map(l => (
          <div key={l.listing_id} className="card" style={{ padding: 24 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
              <div>
                <div style={{ fontSize: 18, fontWeight: 700, color: '#e8f0e8' }}>{l.crop_name}</div>
                <div style={{ color: '#6b8f6b', fontSize: 13 }}>{l.variety}</div>
              </div>
              <Badge color={GRADE_COLOR[l.grade] || 'gray'}>Grade {l.grade}</Badge>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, padding: '12px 0', borderTop: '1px solid #101a10', borderBottom: '1px solid #101a10', marginBottom: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                <span style={{ color: '#4a7a4a' }}>Available</span>
                <span style={{ color: '#c8e0c8', fontWeight: 600 }}>{l.quantity} {l.unit}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                <span style={{ color: '#4a7a4a' }}>Price</span>
                <span style={{ color: '#34d399', fontWeight: 700 }}>${l.price}/{l.unit}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                <span style={{ color: '#4a7a4a' }}>District</span>
                <span style={{ color: '#c8e0c8' }}>{l.district}</span>
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ width: 28, height: 28, borderRadius: '50%', background: '#16a34a30', color: '#34d399', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700 }}>
                  {l.farmer?.full_name?.[0] || 'F'}
                </div>
                <div>
                  <div style={{ fontSize: 12, color: '#c8e0c8', fontWeight: 600 }}>{l.farmer?.full_name || 'Farmer'}</div>
                  {l.farmer?.verified_at && <div style={{ fontSize: 10, color: '#34d399' }}>✓ Verified</div>}
                </div>
              </div>
              <button className="btn-primary" style={{ padding: '6px 16px', fontSize: 12 }} onClick={() => { setSelected(l); setQty(1); setOrderMsg(''); }}>Buy Now</button>
            </div>
          </div>
        ))}
      </div>

      {selected && (
        <Modal title={`Order – ${selected.crop_name}`} onClose={() => setSelected(null)}>
          <InfoRow label="Crop" value={`${selected.crop_name} · Grade ${selected.grade}`} />
          <InfoRow label="Available" value={`${selected.quantity} ${selected.unit}`} />
          <InfoRow label="Price" value={`$${selected.price}/${selected.unit}`} valueStyle={{ color: '#34d399' }} />
          <div style={{ marginTop: 20 }}>
            <label style={{ fontSize: 12, color: '#4a7a4a', display: 'block', marginBottom: 6 }}>Quantity to Order ({selected.unit})</label>
            <input className="input" type="number" min={1} max={selected.quantity} value={qty} onChange={e => setQty(e.target.value)} />
            <div style={{ marginTop: 8, fontSize: 13, color: '#34d399' }}>Total: <strong>${(qty * selected.price).toFixed(2)}</strong></div>
          </div>
          {orderMsg && <div style={{ marginTop: 12, padding: '10px 16px', background: orderMsg.startsWith('✅') ? '#dcfce7' : '#fee2e2', color: orderMsg.startsWith('✅') ? '#166534' : '#b91c1c', borderRadius: 8, fontSize: 13 }}>{orderMsg}</div>}
          <button className="btn-primary" style={{ width: '100%', marginTop: 20 }} onClick={placeOrder} disabled={ordering}>{ordering ? 'Placing order…' : 'Confirm Order'}</button>
        </Modal>
      )}
    </div>
  );
}
