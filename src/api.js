// Centralized API utility for AgroLink
// All methods read/write the JWT from localStorage and hit the backend.

const BASE = '/api';

function getToken() {
  return localStorage.getItem('agrolink_token');
}

async function request(path, options = {}) {
  const token = getToken();
  const res = await fetch(`${BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || `Request failed: ${res.status}`);
  return data;
}

// ── Auth ────────────────────────────────────────────────────────────────────
export const api = {
  // Auth
  login:    (payload) => request('/auth/login',    { method: 'POST', body: payload }),
  register: (payload) => request('/auth/register', { method: 'POST', body: payload }),

  // KYC
  getKycStatus: ()       => request('/kyc/status'),
  submitKyc:    (data)   => request('/kyc/submit', { method: 'POST', body: data }),

  // User
  getMe:           () => request('/users/me'),
  updateMe:        (data) => request('/users/me',          { method: 'PATCH', body: data }),
  changePassword:  (data) => request('/users/me/password', { method: 'PATCH', body: data }),

  // Listings
  getListings:      (params = {}) => request(`/listings?${new URLSearchParams(params)}`),
  getListingById:   (id)          => request(`/listings/${id}`),
  getListingsFarmer:(farmerId)    => request(`/listings/farmer/${farmerId}`),
  getMyListings:    ()            => request('/listings/me'),
  createListing:    (data)        => request('/listings',     { method: 'POST',  body: data }),
  updateListing:    (id, data)    => request(`/listings/${id}`,{ method: 'PATCH', body: data }),
  deleteListing:    (id)          => request(`/listings/${id}`,{ method: 'DELETE' }),

  // Orders
  getOrders:        (params = {}) => request(`/orders?${new URLSearchParams(params)}`),
  getOrderById:     (id)          => request(`/orders/${id}`),
  createOrder:      (data)        => request('/orders',           { method: 'POST',  body: data }),
  updateOrderStatus:(id, data)    => request(`/orders/${id}/status`,{ method: 'PATCH', body: data }),
  raiseDispute:     (id, data)    => request(`/orders/${id}/dispute`,{ method: 'POST', body: data }),

  // Storage
  getHubs:          (params = {}) => request(`/storage/hubs?${new URLSearchParams(params)}`),
  getHubById:       (id)          => request(`/storage/hubs/${id}`),
  createHub:        (data)        => request('/storage/hubs',     { method: 'POST',  body: data }),
  updateHub:        (id, data)    => request(`/storage/hubs/${id}`,{ method: 'PATCH', body: data }),
  getBookings:      ()            => request('/storage/bookings'),
  createBooking:    (data)        => request('/storage/bookings', { method: 'POST', body: data }),
  cancelBooking:    (id)          => request(`/storage/bookings/${id}/cancel`, { method: 'PATCH' }),
  updateBookingStatus:(id, data)  => request(`/storage/bookings/${id}/status`, { method: 'PATCH', body: data }),

  // Prices
  getPrices:        (params = {}) => request(`/prices?${new URLSearchParams(params)}`),
  getLatestPrices:  ()            => request('/prices/latest'),
  createPriceRecord:(data)        => request('/prices', { method: 'POST', body: data }),

  // Farmers
  getFarmers:           (params = {}) => request(`/farmers?${new URLSearchParams(params)}`),
  getFarmerById:        (id)          => request(`/farmers/${id}`),
  getFarmerDashboard:   ()            => request('/farmers/dashboard'),

  // Buyers
  getBuyerDashboard:    ()            => request('/buyers/dashboard'),

  // Hub
  getHubDashboard:      ()            => request('/hub/dashboard'),

  // Notifications
  getNotifications: ()    => request('/notifications'),
  markAllRead:      ()    => request('/notifications/read', { method: 'PATCH' }),
  markOneRead:      (id)  => request(`/notifications/${id}/read`, { method: 'PATCH' }),

  // Reviews
  getReviews:       (params = {}) => request(`/reviews?${new URLSearchParams(params)}`),
  createReview:     (data)        => request('/reviews', { method: 'POST', body: data }),

  // Admin
  getStats:             () => request('/admin/stats'),
  getPendingFarmers:    () => request('/admin/verifications/farmers'),
  verifyFarmer:         (id, data) => request(`/admin/verifications/farmers/${id}`, { method: 'PATCH', body: data }),
  getPendingHubs:       () => request('/admin/verifications/hubs'),
  verifyHub:            (id, data) => request(`/admin/verifications/hubs/${id}`, { method: 'PATCH', body: data }),
  getAllUsers:           () => request('/admin/users'),
  updateUserStatus:     (id, data) => request(`/admin/users/${id}/status`, { method: 'PATCH', body: data }),
};

export default api;
