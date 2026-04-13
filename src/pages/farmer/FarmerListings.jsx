import { useState, useEffect } from 'react';
import { Badge, EmptyState, SectionHeader, Modal } from '../../components';
import api from '../../api';
import { useAuth } from '../../context/AuthContext';

const INITIAL_FORM = { crop_name: '', variety: '', grade: 'A', quantity: '', unit: 'kg', price: '', description: '', district: '', harvest_date: '', expires_at: '' };
const GRADES = ['A', 'B', 'C'];
const STATUS_COLOR = { ACTIVE: 'green', PENDING: 'yellow', SOLD: 'gray', CANCELLED: 'red' };

export default function FarmerListings() {
  const { user } = useAuth();
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(null);

  const load = async () => {
    setLoading(true); setError(null);
    try {
      // Fetch listings for the logged-in farmer
      const data = await api.getMyListings();
      setListings(data.listings || data || []);
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => { setForm(INITIAL_FORM); setEditTarget(null); setModalOpen(true); setSaveError(null); };
  const openEdit   = (l) => { setForm({ crop_name: l.crop_name, variety: l.variety || '', grade: l.grade || 'A', quantity: l.quantity, unit: l.unit || 'kg', price: l.price, description: l.description || '', district: l.district || '', harvest_date: l.harvest_date?.slice(0,10) || '', expires_at: l.expires_at?.slice(0,10) || '' }); setEditTarget(l); setModalOpen(true); setSaveError(null); };

  const handleSave = async () => {
    setSaving(true); setSaveError(null);
    try {
      if (editTarget) {
        await api.updateListing(editTarget.listing_id, form);
      } else {
        await api.createListing(form);
      }
      setModalOpen(false);
      load();
    } catch (e) { setSaveError(e.message); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Cancel this listing?')) return;
    try { await api.deleteListing(id); load(); } catch (e) { alert(e.message); }
  };

  const fc = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  if (loading) return <div style={{ textAlign: 'center', padding: 64, color: 'var(--text-muted)' }}>Loading listings…</div>;

  return (
    <div>
      <SectionHeader title="My Listings" sub="Manage and track your active produce listings" action="+ New Listing" onAction={openCreate} />

      {error && <div style={{ background: '#fee2e2', color: '#b91c1c', padding: '12px 20px', borderRadius: 8, marginBottom: 24 }}>{error}</div>}

      {listings.length === 0 && !error ? (
        <EmptyState icon="🌾" title="No listings yet" sub="Create your first listing to start selling on the marketplace" action="Create Listing" onAction={openCreate} />
      ) : (
        <div className="card">
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ background: '#0d140d', color: '#4a7a4a', textAlign: 'left', borderBottom: '1px solid #101a10' }}>
                {['Crop & Variety', 'Quantity', 'Price / Unit', 'District', 'Harvest Date', 'Status', ''].map(h => (
                  <th key={h} style={{ padding: '16px 20px' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {listings.map(l => (
                <tr key={l.listing_id} style={{ borderBottom: '1px solid #101a10', color: '#c8e0c8' }}>
                  <td style={{ padding: '16px 20px' }}>
                    <div style={{ fontWeight: 600 }}>{l.crop_name}</div>
                    <div style={{ color: '#6b8f6b', fontSize: 11 }}>{l.variety}</div>
                  </td>
                  <td style={{ padding: '16px 20px' }}>{l.quantity} {l.unit}</td>
                  <td style={{ padding: '16px 20px', color: '#34d399', fontWeight: 600 }}>${l.price}</td>
                  <td style={{ padding: '16px 20px' }}>{l.district}</td>
                  <td style={{ padding: '16px 20px', color: '#6b8f6b' }}>{l.harvest_date?.slice(0, 10)}</td>
                  <td style={{ padding: '16px 20px' }}>
                    <Badge color={STATUS_COLOR[l.status] || 'gray'}>{l.status}</Badge>
                  </td>
                  <td style={{ padding: '16px 20px', display: 'flex', gap: 8 }}>
                    <button className="btn-outline" style={{ fontSize: 11, padding: '4px 12px' }} onClick={() => openEdit(l)}>Edit</button>
                    {l.status === 'ACTIVE' && <button onClick={() => handleDelete(l.listing_id)} style={{ background: 'none', border: '1px solid #ef444430', color: '#ef4444', borderRadius: 6, padding: '4px 10px', fontSize: 11, cursor: 'pointer' }}>Cancel</button>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {modalOpen && (
        <Modal title={editTarget ? 'Edit Listing' : 'Create New Listing'} onClose={() => setModalOpen(false)}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {saveError && <div style={{ background: '#fee2e2', color: '#b91c1c', padding: '10px 16px', borderRadius: 8, fontSize: 13 }}>{saveError}</div>}
            <div style={{ display: 'flex', gap: 16 }}>
              <div style={{ flex: 1 }}><label style={{ fontSize: 12, color: '#4a7a4a', display: 'block', marginBottom: 6 }}>Crop Name *</label><input className="input" value={form.crop_name} onChange={fc('crop_name')} placeholder="e.g. Maize" /></div>
              <div style={{ flex: 1 }}><label style={{ fontSize: 12, color: '#4a7a4a', display: 'block', marginBottom: 6 }}>Variety</label><input className="input" value={form.variety} onChange={fc('variety')} placeholder="e.g. SC727" /></div>
            </div>
            <div style={{ display: 'flex', gap: 16 }}>
              <div style={{ flex: 1 }}><label style={{ fontSize: 12, color: '#4a7a4a', display: 'block', marginBottom: 6 }}>Quantity *</label><input className="input" type="number" value={form.quantity} onChange={fc('quantity')} placeholder="0" /></div>
              <div style={{ flex: 1 }}><label style={{ fontSize: 12, color: '#4a7a4a', display: 'block', marginBottom: 6 }}>Unit</label><select className="input" value={form.unit} onChange={fc('unit')}><option value="kg">kg</option><option value="ton">ton</option><option value="bag">bag</option></select></div>
              <div style={{ flex: 1 }}><label style={{ fontSize: 12, color: '#4a7a4a', display: 'block', marginBottom: 6 }}>Price per Unit ($) *</label><input className="input" type="number" value={form.price} onChange={fc('price')} placeholder="0.00" /></div>
            </div>
            <div style={{ display: 'flex', gap: 16 }}>
              <div style={{ flex: 1 }}><label style={{ fontSize: 12, color: '#4a7a4a', display: 'block', marginBottom: 6 }}>Grade</label><select className="input" value={form.grade} onChange={fc('grade')}>{GRADES.map(g => <option key={g}>{g}</option>)}</select></div>
              <div style={{ flex: 1 }}><label style={{ fontSize: 12, color: '#4a7a4a', display: 'block', marginBottom: 6 }}>District *</label><input className="input" value={form.district} onChange={fc('district')} placeholder="e.g. Harare" /></div>
            </div>
            <div style={{ display: 'flex', gap: 16 }}>
              <div style={{ flex: 1 }}><label style={{ fontSize: 12, color: '#4a7a4a', display: 'block', marginBottom: 6 }}>Harvest Date</label><input className="input" type="date" value={form.harvest_date} onChange={fc('harvest_date')} /></div>
              <div style={{ flex: 1 }}><label style={{ fontSize: 12, color: '#4a7a4a', display: 'block', marginBottom: 6 }}>Listing Expires</label><input className="input" type="date" value={form.expires_at} onChange={fc('expires_at')} /></div>
            </div>
            <div><label style={{ fontSize: 12, color: '#4a7a4a', display: 'block', marginBottom: 6 }}>Description</label><textarea className="input" style={{ minHeight: 70, resize: 'vertical' }} value={form.description} onChange={fc('description')} placeholder="Grade, packaging, conditions…" /></div>
            <button className="btn-primary" onClick={handleSave} disabled={saving} style={{ marginTop: 4 }}>{saving ? 'Saving…' : editTarget ? 'Update Listing' : 'Publish Listing'}</button>
          </div>
        </Modal>
      )}
    </div>
  );
}
