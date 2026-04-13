import { useState, useEffect } from 'react';
import api from '../../api';

const TABS = ['farmers', 'hubs'];

export default function AdminVerifications() {
  const [tab, setTab]           = useState('farmers');
  const [farmers, setFarmers]   = useState([]);
  const [hubs, setHubs]         = useState([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState(null);
  const [working, setWorking]   = useState(null);
  const [expanded, setExpanded] = useState(null);

  const load = async () => {
    setLoading(true); setError(null);
    try {
      const [f, h] = await Promise.all([api.getPendingFarmers(), api.getPendingHubs()]);
      setFarmers(Array.isArray(f) ? f : []);
      setHubs(Array.isArray(h) ? h : []);
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const verifyFarmer = async (id, approved) => {
    setWorking(id);
    try {
      await api.verifyFarmer(id, { approved });
      setExpanded(null);
      load();
    } catch (e) { alert(e.message); }
    finally { setWorking(null); }
  };

  const verifyHub = async (id, approved) => {
    setWorking(id);
    try {
      await api.verifyHub(id, { approved });
      setExpanded(null);
      load();
    } catch (e) { alert(e.message); }
    finally { setWorking(null); }
  };

  const farmerCount = farmers.length;
  const hubCount    = hubs.length;

  if (loading) return <div style={{ textAlign: 'center', padding: 64, color: 'var(--text-muted)' }}>Loading KYC queue…</div>;

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 24, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 4 }}>KYC Review Queue</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>Review and approve or reject identity verifications from farmers and hub operators.</p>
      </div>

      {/* Summary strip */}
      <div style={{ display: 'flex', gap: 16, marginBottom: 28 }}>
        {[
          { label: 'Pending Farmers', count: farmerCount, color: '#f59e0b', bg: '#fef3c7' },
          { label: 'Pending Hubs',    count: hubCount,    color: '#3b82f6', bg: '#eff6ff' },
          { label: 'Total Pending',   count: farmerCount + hubCount, color: '#8b5cf6', bg: '#f5f3ff' },
        ].map(s => (
          <div key={s.label} style={{ flex: 1, background: s.bg, border: `1px solid ${s.color}30`, borderRadius: 12, padding: '16px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ fontSize: 13, color: '#374151', fontWeight: 600 }}>{s.label}</div>
            <div style={{ fontSize: 28, fontWeight: 800, color: s.color }}>{s.count}</div>
          </div>
        ))}
      </div>

      {error && <div style={{ background: '#fee2e2', color: '#b91c1c', padding: '12px 20px', borderRadius: 8, marginBottom: 24 }}>{error}</div>}

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 24 }}>
        {TABS.map(t => (
          <button key={t} onClick={() => setTab(t)} style={{ padding: '8px 22px', borderRadius: 8, border: 'none', cursor: 'pointer', fontWeight: 600, fontSize: 13, background: tab === t ? 'var(--green-mid)' : 'var(--bg-light)', color: tab === t ? 'white' : 'var(--text-secondary)' }}>
            {t === 'farmers' ? `👨‍🌾 Farmers (${farmerCount})` : `❄️ Hubs (${hubCount})`}
          </button>
        ))}
      </div>

      {/* Farmer list */}
      {tab === 'farmers' && (
        <>
          {farmerCount === 0 ? (
            <div style={{ textAlign: 'center', padding: 64, color: 'var(--text-muted)', background: 'var(--bg-card)', borderRadius: 12, border: '1px solid var(--border)' }}>
              <div style={{ fontSize: 48, marginBottom: 12 }}>✅</div>
              <div style={{ fontWeight: 600 }}>No pending farmer verifications</div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {farmers.map(f => {
                const open = expanded === f.profile_id;
                return (
                  <div key={f.profile_id} className="card" style={{ padding: 0, overflow: 'hidden' }}>
                    {/* Collapsed row */}
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '18px 24px', cursor: 'pointer' }} onClick={() => setExpanded(open ? null : f.profile_id)}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                        <div style={{ width: 48, height: 48, borderRadius: 10, background: '#fef3c7', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, border: '1px solid #fde68a' }}>🚜</div>
                        <div>
                          <div style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: 15 }}>{f.full_name || 'Unknown'}</div>
                          <div style={{ color: 'var(--text-muted)', fontSize: 13 }}>{f.user?.email} · {f.user?.phone || 'No phone'}</div>
                        </div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <span style={{ fontSize: 11, padding: '4px 12px', borderRadius: 20, background: '#fef3c7', color: '#92400e', fontWeight: 700 }}>PENDING</span>
                        <span style={{ color: 'var(--text-muted)', fontSize: 18 }}>{open ? '▲' : '▼'}</span>
                      </div>
                    </div>

                    {/* Expanded detail */}
                    {open && (
                      <div style={{ borderTop: '1px solid var(--border)', padding: '20px 24px', background: 'var(--bg-base)' }}>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px 24px', marginBottom: 20 }}>
                          {[
                            ['National ID',  f.national_id     || '—'],
                            ['Farm Name',    f.farm_name       || '—'],
                            ['Farm Size',    f.farm_size_hectares ? `${f.farm_size_hectares} ha` : '—'],
                            ['Bank Account', f.bank_account_number || '—'],
                            ['Crops',        f.crops?.join(', ') || '—'],
                            ['District',     f.user?.district  || '—'],
                            ['Phone',        f.user?.phone     || '—'],
                            ['Email',        f.user?.email     || '—'],
                            ['Applied',      f.created_at?.slice(0,10) || '—'],
                          ].map(([label, value]) => (
                            <div key={label}>
                              <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', marginBottom: 4 }}>{label}</div>
                              <div style={{ fontSize: 13, color: 'var(--text-primary)', fontWeight: 500 }}>{value}</div>
                            </div>
                          ))}
                        </div>
                        <div style={{ display: 'flex', gap: 12 }}>
                          <button className="btn-primary" disabled={working === f.profile_id} onClick={() => verifyFarmer(f.profile_id, true)} style={{ minWidth: 120 }}>
                            {working === f.profile_id ? '…' : '✅ Approve'}
                          </button>
                          <button className="btn-outline" disabled={working === f.profile_id} onClick={() => verifyFarmer(f.profile_id, false)} style={{ border: '1px solid #fca5a5', color: '#ef4444', minWidth: 120 }}>
                            {working === f.profile_id ? '…' : '❌ Reject'}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* Hub list */}
      {tab === 'hubs' && (
        <>
          {hubCount === 0 ? (
            <div style={{ textAlign: 'center', padding: 64, color: 'var(--text-muted)', background: 'var(--bg-card)', borderRadius: 12, border: '1px solid var(--border)' }}>
              <div style={{ fontSize: 48, marginBottom: 12 }}>✅</div>
              <div style={{ fontWeight: 600 }}>No pending hub verifications</div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {hubs.map(h => {
                const open = expanded === h.hub_id;
                const operator = h.operator;
                return (
                  <div key={h.hub_id} className="card" style={{ padding: 0, overflow: 'hidden' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '18px 24px', cursor: 'pointer' }} onClick={() => setExpanded(open ? null : h.hub_id)}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                        <div style={{ width: 48, height: 48, borderRadius: 10, background: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, border: '1px solid #bfdbfe' }}>❄️</div>
                        <div>
                          <div style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: 15 }}>{h.name}</div>
                          <div style={{ color: 'var(--text-muted)', fontSize: 13 }}>{h.district} · {operator?.user?.email || 'No email'}</div>
                        </div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <span style={{ fontSize: 11, padding: '4px 12px', borderRadius: 20, background: '#eff6ff', color: '#1d4ed8', fontWeight: 700 }}>PENDING</span>
                        <span style={{ color: 'var(--text-muted)', fontSize: 18 }}>{open ? '▲' : '▼'}</span>
                      </div>
                    </div>

                    {open && (
                      <div style={{ borderTop: '1px solid var(--border)', padding: '20px 24px', background: 'var(--bg-base)' }}>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px 24px', marginBottom: 20 }}>
                          {[
                            ['Hub Name',    h.name],
                            ['Address',     h.address     || '—'],
                            ['District',    h.district    || '—'],
                            ['Capacity',    `${h.capacity_metric} Tons`],
                            ['Rate',        `$${h.price_per_metric}/Ton/Day`],
                            ['Temp Range',  `${h.temp_range_min}°C – ${h.temp_range_max}°C`],
                            ['Operator',    operator?.full_name || '—'],
                            ['Email',       operator?.user?.email || '—'],
                            ['Phone',       operator?.user?.phone || '—'],
                          ].map(([label, value]) => (
                            <div key={label}>
                              <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', marginBottom: 4 }}>{label}</div>
                              <div style={{ fontSize: 13, color: 'var(--text-primary)', fontWeight: 500 }}>{value}</div>
                            </div>
                          ))}
                        </div>
                        <div style={{ display: 'flex', gap: 12 }}>
                          <button className="btn-primary" disabled={working === h.hub_id} onClick={() => verifyHub(h.hub_id, true)} style={{ minWidth: 120 }}>
                            {working === h.hub_id ? '…' : '✅ Approve'}
                          </button>
                          <button className="btn-outline" disabled={working === h.hub_id} onClick={() => verifyHub(h.hub_id, false)} style={{ border: '1px solid #fca5a5', color: '#ef4444', minWidth: 120 }}>
                            {working === h.hub_id ? '…' : '❌ Reject'}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}
