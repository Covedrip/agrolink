import { useState, useEffect } from 'react';
import { SectionHeader, Badge, BarChart } from '../../components';
import api from '../../api';

export default function FarmerPrices() {
  const [prices, setPrices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setLoading(true);
    api.getLatestPrices()
      .then(data => setPrices(Array.isArray(data) ? data : []))
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div style={{ textAlign: 'center', padding: 64, color: 'var(--text-muted)' }}>Loading market prices…</div>;

  return (
    <div>
      <SectionHeader title="Market Price Trends" sub="Latest national pricing for key agricultural commodities" />
      {error && <div style={{ background: '#fee2e2', color: '#b91c1c', padding: '12px 20px', borderRadius: 8, marginBottom: 24 }}>{error}</div>}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 24 }}>
        {prices.map((p, i) => {
          const rising = p.weeklyChange >= 0;
          return (
            <div key={i} className="card" style={{ padding: 24 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
                <div>
                  <div style={{ color: '#4a7a4a', fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5 }}>{p.crop}</div>
                  <div style={{ fontSize: 26, fontWeight: 700, color: '#e8f0e8', marginTop: 4 }}>${p.price}<span style={{ fontSize: 13, color: '#4a7a4a' }}>/Ton</span></div>
                </div>
                <Badge color={rising ? 'green' : 'red'}>{rising ? '+' : ''}{p.weeklyChange}%</Badge>
              </div>
              <div style={{ color: '#6b8f6b', fontSize: 12, marginBottom: 12 }}>Last updated: {p.recorded_at?.slice(0,10) || 'Recently'}</div>
              {p.history && <BarChart data={p.history} labels={['','','','','','Now']} color={rising ? '#34d399' : '#ed5f5f'} />}
            </div>
          );
        })}
      </div>

      {prices.length === 0 && !error && (
        <div style={{ textAlign: 'center', padding: 64, color: 'var(--text-muted)' }}>No price data available yet.</div>
      )}
    </div>
  );
}
