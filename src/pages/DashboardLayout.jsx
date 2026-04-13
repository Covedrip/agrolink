import { Outlet, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Sprout, LogOut, LayoutDashboard, Store, Box, TrendingUp, Users, Bell, FileText, ClipboardList, User, Settings as SettingsIcon, ShieldCheck } from 'lucide-react';
import KYCBanner from '../components/KYCBanner';

const MENU_ITEMS = {
  FARMER: [
    { path: '/dashboard/farmer',          label: 'Overview',       icon: LayoutDashboard },
    { path: '/dashboard/farmer/listings', label: 'My Listings',    icon: Store },
    { path: '/dashboard/farmer/orders',   label: 'Orders',         icon: Box },
    { path: '/dashboard/farmer/prices',   label: 'Price Trends',   icon: TrendingUp },
    { path: '/dashboard/kyc',             label: 'Verify Profile',  icon: ShieldCheck, kyc: true },
  ],
  BUYER: [
    { path: '/dashboard/buyer',           label: 'Overview',       icon: LayoutDashboard },
    { path: '/dashboard/buyer/market',    label: 'Marketplace',    icon: Store },
    { path: '/dashboard/buyer/orders',    label: 'My Orders',      icon: Box },
    { path: '/dashboard/buyer/storage',   label: 'Cold Storage',   icon: Box },
    { path: '/dashboard/kyc',             label: 'Verify Profile',  icon: ShieldCheck, kyc: true },
  ],
  HUB_OPERATOR: [
    { path: '/dashboard/hub',             label: 'Hub Overview',           icon: LayoutDashboard },
    { path: '/dashboard/hub/bookings',    label: 'Bookings',               icon: ClipboardList },
    { path: '/dashboard/hub/capacity',    label: 'Capacity Management',    icon: Box },
    { path: '/dashboard/kyc',             label: 'Verify Profile',          icon: ShieldCheck, kyc: true },
  ],
  ADMIN: [
    { path: '/dashboard/admin',                label: 'System Overview', icon: LayoutDashboard },
    { path: '/dashboard/admin/users',          label: 'User Management', icon: Users },
    { path: '/dashboard/admin/verifications',  label: 'KYC Reviews',     icon: ShieldCheck },
  ]
};


export default function DashboardLayout() {
  const { user, loading, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  if (loading) return null;
  if (!user) return <Navigate to="/login" />;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = MENU_ITEMS[user.role] || [];

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg-base)' }}>
      {/* Sidebar */}
      <aside style={{ width: 260, background: 'white', borderRight: '1px solid var(--border)', display: 'flex', flexDirection: 'column' }}>
        <div style={{ padding: '24px', display: 'flex', alignItems: 'center', gap: 12, borderBottom: '1px solid var(--border)' }}>
          <div style={{ width: 32, height: 32, background: 'var(--green-mid)', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}>
            <Sprout size={20} />
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: 18, color: 'var(--text-primary)' }}>AgroLink</div>
            <div style={{ fontSize: 11, color: 'var(--green-mid)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5 }}>{user.role.replace('_', ' ')}</div>
          </div>
        </div>

        <nav style={{ flex: 1, padding: '24px 16px', display: 'flex', flexDirection: 'column', gap: 4 }}>
          {navItems.map(item => {
            const active = location.pathname === item.path;
            const Icon = item.icon;
            return (
              <button key={item.path} onClick={() => navigate(item.path)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px', borderRadius: 8, border: 'none',
                  background: active ? 'var(--green-mid)' : item.kyc && !active ? '#fffbeb' : 'transparent',
                  color: active ? 'white' : item.kyc ? '#b45309' : 'var(--text-secondary)',
                  fontWeight: active || item.kyc ? 600 : 500, fontSize: 14, cursor: 'pointer', textAlign: 'left', transition: 'all 0.2s',
                  position: 'relative',
                }}>
                <Icon size={18} />
                {item.label}
                {item.kyc && !active && (
                  <span style={{ marginLeft: 'auto', width: 8, height: 8, borderRadius: '50%', background: '#f59e0b', flexShrink: 0 }} />
                )}
              </button>
            );
          })}
        </nav>

        <div style={{ padding: '24px 16px', borderTop: '1px solid var(--border)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16, padding: '0 8px' }}>
            <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'var(--green-mid)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 600 }}>
              {user.fullName?.[0] || 'U'}
            </div>
            <div>
              <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>{user.fullName}</div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{user.email}</div>
            </div>
          </div>
          <button onClick={() => navigate('/dashboard/profile')} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 16px', width: '100%', borderRadius: 8, border: 'none', background: 'transparent', color: 'var(--text-secondary)', fontWeight: 600, fontSize: 14, cursor: 'pointer', textAlign: 'left', marginBottom: 4, transition: 'background 0.2s' }} onMouseEnter={e => e.target.style.background = 'var(--bg-light)'} onMouseLeave={e => e.target.style.background = 'transparent'}>
            <User size={18} />
            My Profile
          </button>
          <button onClick={() => navigate('/dashboard/settings')} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 16px', width: '100%', borderRadius: 8, border: 'none', background: 'transparent', color: 'var(--text-secondary)', fontWeight: 600, fontSize: 14, cursor: 'pointer', textAlign: 'left', marginBottom: 12, transition: 'background 0.2s' }} onMouseEnter={e => e.target.style.background = 'var(--bg-light)'} onMouseLeave={e => e.target.style.background = 'transparent'}>
            <SettingsIcon size={18} />
            Settings
          </button>
          <button onClick={handleLogout} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 16px', width: '100%', borderRadius: 8, border: 'none', background: '#fee2e2', color: '#b91c1c', fontWeight: 600, fontSize: 14, cursor: 'pointer' }}>
            <LogOut size={18} />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main style={{ flex: 1, display: 'flex', flexDirection: 'column', height: '100vh', overflow: 'hidden' }}>
        {/* Top Header */}
        <header style={{ height: 64, background: 'white', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', padding: '0 32px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <button style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', position: 'relative' }}>
              <Bell size={20} />
              <span style={{ position: 'absolute', top: -2, right: -2, width: 8, height: 8, borderRadius: '50%', background: 'var(--red)' }} />
            </button>
          </div>
        </header>

        {/* Page Content */}
        <div style={{ flex: 1, overflowY: 'auto', padding: 32 }}>
          <div style={{ maxWidth: 1200, margin: '0 auto' }}>
            <KYCBanner />
            <Outlet />
          </div>
        </div>
      </main>
    </div>
  );
}
