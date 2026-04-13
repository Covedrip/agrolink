import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api';

const STATUS_CONFIG = {
  NOT_SUBMITTED: {
    color: '#f59e0b', bg: '#fef3c7', border: '#fde68a',
    icon: '📋',
    title: 'KYC Verification Required',
    message: 'To unlock full platform access, please complete your identity verification.',
    action: 'Complete KYC Now',
  },
  PENDING: {
    color: '#3b82f6', bg: '#eff6ff', border: '#bfdbfe',
    icon: '⏳',
    title: 'KYC Under Review',
    message: 'Your identity documents have been submitted and are being reviewed by our team. This usually takes 1–2 business days.',
    action: 'View Submission',
  },
  REJECTED: {
    color: '#ef4444', bg: '#fee2e2', border: '#fca5a5',
    icon: '❌',
    title: 'KYC Rejected',
    message: 'Your verification was not approved. Please re-submit with accurate information and valid documents.',
    action: 'Re-submit KYC',
  },
};

export default function KYCBanner() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [status, setStatus] = useState(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (!user || user.role === 'ADMIN') return;
    api.getKycStatus()
      .then(d => setStatus(d.kycStatus))
      .catch(() => {}); // silently fail — banner is optional UI
  }, [user]);

  // Hide banner if approved, or admin, or dismissed
  if (!status || status === 'APPROVED' || user?.role === 'ADMIN' || dismissed) return null;

  const cfg = STATUS_CONFIG[status];
  if (!cfg) return null;

  return (
    <div style={{
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '14px 24px', marginBottom: 24, borderRadius: 12,
      background: cfg.bg, border: `1px solid ${cfg.border}`,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        <span style={{ fontSize: 24 }}>{cfg.icon}</span>
        <div>
          <div style={{ fontWeight: 700, color: cfg.color, fontSize: 14 }}>{cfg.title}</div>
          <div style={{ color: '#374151', fontSize: 13, marginTop: 2 }}>{cfg.message}</div>
        </div>
      </div>
      <div style={{ display: 'flex', gap: 10, flexShrink: 0, marginLeft: 16 }}>
        <button
          onClick={() => navigate('/dashboard/kyc')}
          style={{ padding: '8px 18px', borderRadius: 8, border: 'none', background: cfg.color, color: 'white', fontWeight: 600, fontSize: 13, cursor: 'pointer' }}
        >
          {cfg.action}
        </button>
        {status === 'PENDING' && (
          <button onClick={() => setDismissed(true)} style={{ padding: '8px 14px', borderRadius: 8, border: `1px solid ${cfg.border}`, background: 'transparent', color: cfg.color, fontWeight: 600, fontSize: 13, cursor: 'pointer' }}>
            Dismiss
          </button>
        )}
      </div>
    </div>
  );
}
