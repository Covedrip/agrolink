import { Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import DashboardLayout from './pages/DashboardLayout';

import FarmerDashboard from './pages/farmer/FarmerDashboard';
import BuyerDashboard from './pages/buyer/BuyerDashboard';
import HubDashboard from './pages/hub/HubDashboard';
import AdminDashboard from './pages/admin/AdminDashboard';

import FarmerListings from './pages/farmer/FarmerListings';
import FarmerOrders from './pages/farmer/FarmerOrders';
import FarmerPrices from './pages/farmer/FarmerPrices';

import BuyerMarket from './pages/buyer/BuyerMarket';
import BuyerOrders from './pages/buyer/BuyerOrders';
import BuyerStorage from './pages/buyer/BuyerStorage';

import HubBookings from './pages/hub/HubBookings';
import HubCapacity from './pages/hub/HubCapacity';

import AdminUsers from './pages/admin/AdminUsers';
import AdminVerifications from './pages/admin/AdminVerifications';

import Profile from './pages/shared/Profile';
import Settings from './pages/shared/Settings';
import KYCPage from './pages/shared/KYCPage';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      
      <Route path="/dashboard" element={<DashboardLayout />}>
        {/* Shared Routes */}
        <Route path="profile"  element={<Profile />} />
        <Route path="settings" element={<Settings />} />
        <Route path="kyc"      element={<KYCPage />} />

        {/* Farmer Routes */}
        <Route path="farmer" element={<FarmerDashboard />} />
        <Route path="farmer/listings" element={<FarmerListings />} />
        <Route path="farmer/orders" element={<FarmerOrders />} />
        <Route path="farmer/prices" element={<FarmerPrices />} />

        {/* Buyer Routes */}
        <Route path="buyer" element={<BuyerDashboard />} />
        <Route path="buyer/market" element={<BuyerMarket />} />
        <Route path="buyer/orders" element={<BuyerOrders />} />
        <Route path="buyer/storage" element={<BuyerStorage />} />

        {/* Hub Routes */}
        <Route path="hub" element={<HubDashboard />} />
        <Route path="hub/bookings" element={<HubBookings />} />
        <Route path="hub/capacity" element={<HubCapacity />} />

        {/* Admin Routes */}
        <Route path="admin" element={<AdminDashboard />} />
        <Route path="admin/users" element={<AdminUsers />} />
        <Route path="admin/verifications" element={<AdminVerifications />} />
      </Route>

      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}
