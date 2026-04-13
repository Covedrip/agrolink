import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../api';

const STEPS_FARMER = [
  { key: 'personal', label: 'Personal Info' },
  { key: 'farm', label: 'Farm Details' },
  { key: 'review', label: 'Review & Submit' },
];
const STEPS_BUYER = [
  { key: 'personal', label: 'Personal Info' },
  { key: 'review', label: 'Review & Submit' },
];
const STEPS_HUB = [
  { key: 'personal', label: 'Personal Info' },
  { key: 'hub', label: 'Hub Details' },
  { key: 'review', label: 'Review & Submit' },
];

const STEP_MAP = { FARMER: STEPS_FARMER, BUYER: STEPS_BUYER, HUB_OPERATOR: STEPS_HUB };

const CROPS_OPTIONS = ['Maize', 'Wheat', 'Soya Beans', 'Sugar Beans', 'Tobacco', 'Cotton', 'Groundnuts', 'Sunflower', 'Sorghum', 'Vegetables', 'Fruits'];

export default function KYCPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [kycStatus, setKycStatus] = useState(null);
  const [statusLoading, setStatusLoading] = useState(true);
  const [stepIdx, setStepIdx] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [submitMsg, setSubmitMsg] = useState('');
  const [form, setForm] = useState({
    fullName: user?.fullName || '',
    nationalId: '',
    phone: user?.phone || '',
    district: user?.district || '',
    companyName: '',
    taxId: '',
    farmName: '',
    farmSizeHectares: '',
    bankAccountNumber: '',
    crops: [],
    hubName: '',
    address: '',
    capacityMetric: '',
    pricePerMetric: '',
    tempMin: '',
    tempMax: '',
  });

  useEffect(() => {
    if (!user) return;
    api.getKycStatus()
      .then(d => setKycStatus(d.kycStatus))
      .catch(() => setKycStatus('NOT_SUBMITTED'))
      .finally(() => setStatusLoading(false));
  }, [user]);

  const steps = STEP_MAP[user?.role] || STEPS_BUYER;
  const currentStep = steps[stepIdx];
  const fc = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));
  const toggleCrop = (crop) => setForm(f => ({ ...f, crops: f.crops.includes(crop) ? f.crops.filter(c => c !== crop) : [...f.crops, crop] }));

  const handleSubmit = async () => {
    setSubmitting(true); setSubmitMsg('');
    try {
      const res = await api.submitKyc(form);
      setSubmitMsg('success:' + res.message);
      setKycStatus(user?.role === 'BUYER' ? 'APPROVED' : 'PENDING');
    } catch (e) {
      setSubmitMsg('error:' + e.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (statusLoading) return <div style={{ textAlign: 'center', padding: 80, color: 'var(--text-muted)' }}>Loading verification status…</div>;

  // Show status for approved/pending
  if (kycStatus === 'APPROVED') {
    return (
      <div style={{ maxWidth: 600, margin: '60px auto', textAlign: 'center' }}>
        <div style={{ fontSize: 72, marginBottom: 16 }}>✅</div>
        <h2 style={{ fontSize: 28, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 8 }}>You're Verified!</h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: 32 }}>Your identity has been confirmed. You have full access to all platform features.</p>
        <button className="btn-primary" onClick={() => navigate(-1)}>Go Back</button>
      </div>
    );
  }

  if (kycStatus === 'PENDING' && !submitMsg.startsWith('success')) {
    return (
      <div style={{ maxWidth: 600, margin: '60px auto', textAlign: 'center' }}>
        <div style={{ fontSize: 72, marginBottom: 16 }}>⏳</div>
        <h2 style={{ fontSize: 28, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 8 }}>Verification Pending</h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: 24 }}>Your KYC has been submitted and is under review by our team. You'll be notified once a decision is made.</p>
        <div style={{ background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: 12, padding: 20, marginBottom: 32, textAlign: 'left' }}>
          <div style={{ fontWeight: 700, color: '#1d4ed8', marginBottom: 8 }}>What happens next?</div>
          <ul style={{ color: '#374151', fontSize: 14, paddingLeft: 20 }}>
            <li>Our team reviews your submitted documents</li>
            <li>Approval typically takes 1–2 business days</li>
            <li>You'll receive a notification upon approval or if more info is needed</li>
          </ul>
        </div>
        <button className="btn-outline" onClick={() => navigate(-1)}>Back to Dashboard</button>
      </div>
    );
  }

  // If submission was just completed successfully
  if (submitMsg.startsWith('success:')) {
    const msg = submitMsg.replace('success:', '');
    return (
      <div style={{ maxWidth: 600, margin: '60px auto', textAlign: 'center' }}>
        <div style={{ fontSize: 72, marginBottom: 16 }}>{user?.role === 'BUYER' ? '✅' : '⏳'}</div>
        <h2 style={{ fontSize: 26, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 8 }}>
          {user?.role === 'BUYER' ? 'Verified!' : 'Submitted!'}
        </h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: 32 }}>{msg}</p>
        <button className="btn-primary" onClick={() => navigate('/dashboard/' + user?.role?.toLowerCase().replace('_operator', ''))}>
          Go to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 680, margin: '0 auto' }}>
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontSize: 26, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 8 }}>Identity Verification</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>
          Complete this form to verify your identity and gain full access to the AgroLink platform.
        </p>
      </div>

      {/* Step indicator */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 0, marginBottom: 40 }}>
        {steps.map((s, i) => (
          <div key={s.key} style={{ display: 'flex', alignItems: 'center', flex: i < steps.length - 1 ? 1 : 'none' }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
              <div style={{ width: 36, height: 36, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 14, transition: 'all 0.3s', background: i < stepIdx ? 'var(--green-mid)' : i === stepIdx ? 'var(--green-mid)' : 'var(--border)', color: i <= stepIdx ? 'white' : 'var(--text-muted)' }}>
                {i < stepIdx ? '✓' : i + 1}
              </div>
              <div style={{ fontSize: 11, fontWeight: 600, color: i === stepIdx ? 'var(--green-mid)' : 'var(--text-muted)', whiteSpace: 'nowrap' }}>{s.label}</div>
            </div>
            {i < steps.length - 1 && <div style={{ flex: 1, height: 2, background: i < stepIdx ? 'var(--green-mid)' : 'var(--border)', margin: '0 8px', marginTop: -18 }} />}
          </div>
        ))}
      </div>

      {submitMsg.startsWith('error:') && (
        <div style={{ background: '#fee2e2', border: '1px solid #fca5a5', color: '#b91c1c', borderRadius: 10, padding: '12px 18px', marginBottom: 24, fontSize: 13 }}>
          {submitMsg.replace('error:', '')}
        </div>
      )}

      <div className="card" style={{ padding: 32 }}>
        {/* Personal Info Step */}
        {currentStep.key === 'personal' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <h3 style={{ fontSize: 18, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 4 }}>Personal Information</h3>
            <div style={{ display: 'flex', gap: 16 }}>
              <div style={{ flex: 1 }}>
                <label style={{ display: 'block', marginBottom: 6, fontSize: 13, color: 'var(--text-secondary)', fontWeight: 600 }}>Full Legal Name *</label>
                <input className="input" value={form.fullName} onChange={fc('fullName')} placeholder="As per your ID document" />
              </div>
            </div>
            {user?.role === 'FARMER' && (
              <div>
                <label style={{ display: 'block', marginBottom: 6, fontSize: 13, color: 'var(--text-secondary)', fontWeight: 600 }}>National ID Number *</label>
                <input className="input" value={form.nationalId} onChange={fc('nationalId')} placeholder="e.g. 63-1234567-T-12" />
              </div>
            )}
            {(user?.role === 'BUYER' || user?.role === 'HUB_OPERATOR') && (
              <>
                <div>
                  <label style={{ display: 'block', marginBottom: 6, fontSize: 13, color: 'var(--text-secondary)', fontWeight: 600 }}>Company / Business Name *</label>
                  <input className="input" value={form.companyName} onChange={fc('companyName')} placeholder="Your registered business name" />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: 6, fontSize: 13, color: 'var(--text-secondary)', fontWeight: 600 }}>Business Tax ID (Optional)</label>
                  <input className="input" value={form.taxId} onChange={fc('taxId')} placeholder="e.g. BP12345678" />
                </div>
              </>
            )}
            <div style={{ display: 'flex', gap: 16 }}>
              <div style={{ flex: 1 }}>
                <label style={{ display: 'block', marginBottom: 6, fontSize: 13, color: 'var(--text-secondary)', fontWeight: 600 }}>Phone Number *</label>
                <input className="input" value={form.phone} onChange={fc('phone')} placeholder="+263..." />
              </div>
              <div style={{ flex: 1 }}>
                <label style={{ display: 'block', marginBottom: 6, fontSize: 13, color: 'var(--text-secondary)', fontWeight: 600 }}>District *</label>
                <input className="input" value={form.district} onChange={fc('district')} placeholder="e.g. Harare" />
              </div>
            </div>
          </div>
        )}

        {/* Farm Details (Farmer only) */}
        {currentStep.key === 'farm' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <h3 style={{ fontSize: 18, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 4 }}>Farm Details</h3>
            <div>
              <label style={{ display: 'block', marginBottom: 6, fontSize: 13, color: 'var(--text-secondary)', fontWeight: 600 }}>Farm Name *</label>
              <input className="input" value={form.farmName} onChange={fc('farmName')} placeholder="e.g. Sunrise Farm" />
            </div>
            <div style={{ display: 'flex', gap: 16 }}>
              <div style={{ flex: 1 }}>
                <label style={{ display: 'block', marginBottom: 6, fontSize: 13, color: 'var(--text-secondary)', fontWeight: 600 }}>Farm Size (Hectares)</label>
                <input className="input" type="number" value={form.farmSizeHectares} onChange={fc('farmSizeHectares')} placeholder="e.g. 25" />
              </div>
              <div style={{ flex: 1 }}>
                <label style={{ display: 'block', marginBottom: 6, fontSize: 13, color: 'var(--text-secondary)', fontWeight: 600 }}>Bank Account Number</label>
                <input className="input" value={form.bankAccountNumber} onChange={fc('bankAccountNumber')} placeholder="For payment disbursement" />
              </div>
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: 10, fontSize: 13, color: 'var(--text-secondary)', fontWeight: 600 }}>
                Crops You Grow <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>({form.crops.length} selected)</span>
              </label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {CROPS_OPTIONS.map(crop => (
                  <button key={crop} type="button" onClick={() => toggleCrop(crop)}
                    style={{ padding: '6px 16px', borderRadius: 999, fontSize: 12, fontWeight: 600, cursor: 'pointer', border: `1px solid ${form.crops.includes(crop) ? 'var(--green-mid)' : 'var(--border)'}`, background: form.crops.includes(crop) ? 'var(--green-mid)' : 'transparent', color: form.crops.includes(crop) ? 'white' : 'var(--text-secondary)', transition: 'all 0.2s' }}>
                    {crop}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Hub Details (HUB_OPERATOR only) */}
        {currentStep.key === 'hub' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <h3 style={{ fontSize: 18, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 4 }}>Cold Hub Details</h3>
            <div>
              <label style={{ display: 'block', marginBottom: 6, fontSize: 13, color: 'var(--text-secondary)', fontWeight: 600 }}>Hub Name *</label>
              <input className="input" value={form.hubName} onChange={fc('hubName')} placeholder="e.g. Harare Fresh Storage" />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: 6, fontSize: 13, color: 'var(--text-secondary)', fontWeight: 600 }}>Physical Address *</label>
              <input className="input" value={form.address} onChange={fc('address')} placeholder="e.g. 14 Industrial Road, Workington" />
            </div>
            <div style={{ display: 'flex', gap: 16 }}>
              <div style={{ flex: 1 }}>
                <label style={{ display: 'block', marginBottom: 6, fontSize: 13, color: 'var(--text-secondary)', fontWeight: 600 }}>Total Capacity (Tons)</label>
                <input className="input" type="number" value={form.capacityMetric} onChange={fc('capacityMetric')} placeholder="e.g. 50" />
              </div>
              <div style={{ flex: 1 }}>
                <label style={{ display: 'block', marginBottom: 6, fontSize: 13, color: 'var(--text-secondary)', fontWeight: 600 }}>Price per Ton/Day ($)</label>
                <input className="input" type="number" value={form.pricePerMetric} onChange={fc('pricePerMetric')} placeholder="e.g. 2.50" />
              </div>
            </div>
            <div style={{ display: 'flex', gap: 16 }}>
              <div style={{ flex: 1 }}>
                <label style={{ display: 'block', marginBottom: 6, fontSize: 13, color: 'var(--text-secondary)', fontWeight: 600 }}>Min Temp (°C)</label>
                <input className="input" type="number" value={form.tempMin} onChange={fc('tempMin')} placeholder="e.g. -5" />
              </div>
              <div style={{ flex: 1 }}>
                <label style={{ display: 'block', marginBottom: 6, fontSize: 13, color: 'var(--text-secondary)', fontWeight: 600 }}>Max Temp (°C)</label>
                <input className="input" type="number" value={form.tempMax} onChange={fc('tempMax')} placeholder="e.g. 8" />
              </div>
            </div>
          </div>
        )}

        {/* Review */}
        {currentStep.key === 'review' && (
          <div>
            <h3 style={{ fontSize: 18, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 20 }}>Review & Confirm</h3>
            <div style={{ background: 'var(--bg-base)', borderRadius: 10, padding: 20, marginBottom: 20 }}>
              {[
                ['Full Name', form.fullName],
                form.nationalId && ['National ID', form.nationalId],
                form.companyName && ['Company', form.companyName],
                ['Phone', form.phone],
                ['District', form.district],
                form.farmName && ['Farm', form.farmName],
                form.farmSizeHectares && ['Farm Size', `${form.farmSizeHectares} ha`],
                form.crops.length > 0 && ['Crops', form.crops.join(', ')],
                form.hubName && ['Hub Name', form.hubName],
                form.address && ['Address', form.address],
                form.capacityMetric && ['Capacity', `${form.capacityMetric}t`],
              ].filter(Boolean).map(([label, value]) => (
                <div key={label} style={{ display: 'flex', justifyContent: 'space-between', padding: '9px 0', borderBottom: '1px solid var(--border)', fontSize: 13 }}>
                  <span style={{ color: 'var(--text-muted)', fontWeight: 600 }}>{label}</span>
                  <span style={{ color: 'var(--text-primary)' }}>{value}</span>
                </div>
              ))}
            </div>
            <div style={{ background: '#fef3c7', border: '1px solid #fde68a', borderRadius: 10, padding: 16, marginBottom: 24, fontSize: 13, color: '#92400e' }}>
              <strong>Declaration:</strong> By submitting this form, I confirm that all provided information is accurate and truthful. I understand that providing false information may result in account termination.
            </div>
          </div>
        )}

        {/* Navigation */}
        <div style={{ display: 'flex', gap: 12, marginTop: 32, justifyContent: 'space-between' }}>
          <button className="btn-outline" onClick={() => stepIdx > 0 ? setStepIdx(s => s - 1) : navigate(-1)} style={{ paddingLeft: 24, paddingRight: 24 }}>
            {stepIdx === 0 ? 'Cancel' : '← Back'}
          </button>
          {stepIdx < steps.length - 1 ? (
            <button className="btn-primary" onClick={() => setStepIdx(s => s + 1)} style={{ paddingLeft: 32, paddingRight: 32 }}>
              Continue →
            </button>
          ) : (
            <button className="btn-primary" onClick={handleSubmit} disabled={submitting} style={{ paddingLeft: 32, paddingRight: 32 }}>
              {submitting ? 'Submitting…' : 'Submit Verification'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
