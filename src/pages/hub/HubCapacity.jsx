import { useState, useEffect } from 'react';
import { SectionHeader, StatCard, ProgressBar, Modal } from '../../components';
import api from '../../api';

export default function HubCapacity() {
  const [hub, setHub]         = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);
  const [editOpen, setEditOpen] = useState(false);
  const [form, setForm]       = useState({});
  const [saving, setSaving]   = useState(false);

  const load = async () => {
    setLoading(true); setError(null);
    try {
      const hubs = await api.getHubs();
      if (hubs.length > 0) setHub(hubs[0]);
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const openEdit = () => { setForm({ name: hub.name, district: hub.district, address: hub.address, capacity_metric: hub.capacity_metric, price_per_metric: hub.price_per_metric, temp_range_min: hub.temp_range_min, temp_range_max: hub.temp_range_max }); setEditOpen(true); };

  const saveHub = async () => {
    setSaving(true);
    try { await api.updateHub(hub.hub_id, form); load(); setEditOpen(false); }
    catch (e) { alert(e.message); }
    finally { setSaving(false); }
  };

  const fc = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  if (loading) return <div style={{ textAlign: 'center', padding: 64, color: 'var(--text-muted)' }}>Loading hub…</div>;
  if (error)   return <div style={{ background: '#fee2e2', color: '#b91c1c', padding: '12px 20px', borderRadius: 8 }}>{error}</div>;
  if (!hub)    return <div style={{ textAlign: 'center', padding: 64, color: 'var(--text-muted)' }}>No hub registered yet. Please contact admin.</div>;

  const used = hub.capacity_metric - hub.available_metric;
  const pct  = Math.round((used / hub.capacity_metric) * 100);

  return (
    <div>
      <SectionHeader title="Capacity Management" sub={hub.name} action="Edit Hub Details" onAction={openEdit} actionOutline />

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 24, marginBottom: 32 }}>
        <StatCard icon="🏢" value={`${hub.capacity_metric}t`} label="Total Capacity" color="#34d399" />
        <StatCard icon="📦" value={`${used}t`} label="Occupied" color="#60a5fa" />
        <StatCard icon="✅" value={`${hub.available_metric}t`} label="Available" color="#f59e0b" />
        <StatCard icon="💰" value={`$${hub.price_per_metric}`} label="Rate / Ton / Day" color="#a78bfa" />
      </div>

      <div className="card" style={{ padding: 28 }}>
        <h3 style={{ fontSize: 16, color: '#e8f0e8', marginBottom: 20, fontWeight: 600 }}>Storage Utilization</h3>
        <ProgressBar value={pct} />
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 10, fontSize: 12, color: '#4a7a4a' }}>
          <span>0%</span><span style={{ color: pct > 90 ? '#ef4444' : pct > 70 ? '#f59e0b' : '#34d399', fontWeight: 700 }}>{pct}% Full</span><span>100%</span>
        </div>
        <div style={{ marginTop: 28, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, fontSize: 13 }}>
          <div style={{ padding: 16, background: '#0d140d', borderRadius: 8, border: '1px solid #101a10' }}>
            <div style={{ color: '#4a7a4a', marginBottom: 4, fontSize: 11, fontWeight: 700, textTransform: 'uppercase' }}>Temperature Range</div>
            <div style={{ color: '#e8f0e8', fontWeight: 700 }}>{hub.temp_range_min}°C – {hub.temp_range_max}°C</div>
          </div>
          <div style={{ padding: 16, background: '#0d140d', borderRadius: 8, border: '1px solid #101a10' }}>
            <div style={{ color: '#4a7a4a', marginBottom: 4, fontSize: 11, fontWeight: 700, textTransform: 'uppercase' }}>Location</div>
            <div style={{ color: '#e8f0e8', fontWeight: 700 }}>{hub.district}</div>
          </div>
        </div>
      </div>

      {editOpen && (
        <Modal title="Edit Hub Details" onClose={() => setEditOpen(false)}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {[['name', 'Hub Name'], ['district', 'District'], ['address', 'Address']].map(([k, label]) => (
              <div key={k}><label style={{ fontSize: 12, color: '#4a7a4a', display: 'block', marginBottom: 6 }}>{label}</label><input className="input" value={form[k] || ''} onChange={fc(k)} /></div>
            ))}
            <div style={{ display: 'flex', gap: 12 }}>
              <div style={{ flex: 1 }}><label style={{ fontSize: 12, color: '#4a7a4a', display: 'block', marginBottom: 6 }}>Total Capacity (t)</label><input className="input" type="number" value={form.capacity_metric || ''} onChange={fc('capacity_metric')} /></div>
              <div style={{ flex: 1 }}><label style={{ fontSize: 12, color: '#4a7a4a', display: 'block', marginBottom: 6 }}>Price/Ton/Day ($)</label><input className="input" type="number" value={form.price_per_metric || ''} onChange={fc('price_per_metric')} /></div>
            </div>
            <div style={{ display: 'flex', gap: 12 }}>
              <div style={{ flex: 1 }}><label style={{ fontSize: 12, color: '#4a7a4a', display: 'block', marginBottom: 6 }}>Temp Min (°C)</label><input className="input" type="number" value={form.temp_range_min || ''} onChange={fc('temp_range_min')} /></div>
              <div style={{ flex: 1 }}><label style={{ fontSize: 12, color: '#4a7a4a', display: 'block', marginBottom: 6 }}>Temp Max (°C)</label><input className="input" type="number" value={form.temp_range_max || ''} onChange={fc('temp_range_max')} /></div>
            </div>
            <button className="btn-primary" onClick={saveHub} disabled={saving} style={{ marginTop: 8 }}>{saving ? 'Saving…' : 'Save Changes'}</button>
          </div>
        </Modal>
      )}
    </div>
  );
}
