// --- Mon_travel API клиент ---
// Backend хаяг relative болговол frontend, backend ижил origin-оос ажиллана.
export const API_BASE = "/api";

function getToken() {
  return localStorage.getItem("mt_token");
}

async function request(path, { method = "GET", body, auth = false } = {}) {
  const headers = { "Content-Type": "application/json" };
  if (auth) {
    const t = getToken();
    if (t) headers.Authorization = `Bearer ${t}`;
  }
  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Алдаа гарлаа");
  return data;
}

export const api = {
  // Auth
  register: (b) => request("/auth/register", { method: "POST", body: b }),
  login: (b) => request("/auth/login", { method: "POST", body: b }),
  me: () => request("/auth/me", { auth: true }),
  profile: () => request("/auth/profile", { auth: true }),
  updateProfile: (b) =>
    request("/auth/profile", { method: "PUT", body: b, auth: true }),

  // Destinations
  destinations: (params = {}) => {
    const q = new URLSearchParams(params).toString();
    return request(`/destinations${q ? "?" + q : ""}`);
  },
  destination: (id) => request(`/destinations/${id}`),

  // Tours
  tours: () => request("/tours"),
  tour: (id) => request(`/tours/${id}`),

  // Bookings
  book: (b) => request("/bookings", { method: "POST", body: b, auth: true }),
  myBookings: () => request("/bookings/mine", { auth: true }),
  cancelBooking: (id) =>
    request(`/bookings/${id}/cancel`, { method: "PATCH", auth: true }),

  // Chat
  chat: (message) =>
    request("/chat", { method: "POST", body: { message }, auth: true }),
  chatHistory: () => request("/chat/history", { auth: true }),

  // Guide (гид)
  guideTours: () => request("/tours/guide/mine", { auth: true }),
  guideBookings: () => request("/tours/guide/bookings", { auth: true }),
  createTour: (b) => request("/tours", { method: "POST", body: b, auth: true }),
  updateTour: (id, b) =>
    request(`/tours/${id}`, { method: "PUT", body: b, auth: true }),
  deleteTour: (id) => request(`/tours/${id}`, { method: "DELETE", auth: true }),

  // Admin (админ)
  adminStats: () => request("/admin/stats", { auth: true }),
  adminUsers: () => request("/admin/users", { auth: true }),
  adminSetRole: (id, role) =>
    request(`/admin/users/${id}/role`, {
      method: "PATCH",
      body: { role },
      auth: true,
    }),
  adminBookings: () => request("/admin/bookings", { auth: true }),
  adminSetBookingStatus: (id, status) =>
    request(`/admin/bookings/${id}/status`, {
      method: "PATCH",
      body: { status },
      auth: true,
    }),

  // Listings (аяллын зар)
  listings: () => request("/listings"),
  listing: (id) => request(`/listings/${id}`),
  myListings: () => request("/listings/owner/mine", { auth: true }),
  createListing: (b) =>
    request("/listings", { method: "POST", body: b, auth: true }),
  deleteListing: (id) =>
    request(`/listings/${id}`, { method: "DELETE", auth: true }),
  // Admin зар хяналт
  adminListings: () => request("/admin/listings", { auth: true }),
  adminSetListingStatus: (id, status) =>
    request(`/admin/listings/${id}/status`, {
      method: "PATCH",
      body: { status },
      auth: true,
    }),
  adminDeleteListing: (id) =>
    request(`/admin/listings/${id}`, { method: "DELETE", auth: true }),
};
