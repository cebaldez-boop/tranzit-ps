const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

export async function fetchProducts(params?: Record<string, string>) {
  const url = new URL(`${API_URL}/api/products`);
  if (params) {
    Object.entries(params).forEach(([k, v]) => {
      if (v) url.searchParams.set(k, v);
    });
  }
  const res = await fetch(url.toString());
  return res.json();
}

export async function fetchProduct(id: number) {
  const res = await fetch(`${API_URL}/api/products/${id}`);
  return res.json();
}

export async function fetchExchangeRate() {
  const res = await fetch(`${API_URL}/api/exchange-rate`);
  return res.json();
}

export async function calculateCosts(data: { price_usd: number; weight_kg: number; cep: string }) {
  const res = await fetch(`${API_URL}/api/calculator`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function createOrder(data: Record<string, unknown>) {
  const res = await fetch(`${API_URL}/api/orders`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function fetchOrders(status?: string) {
  const url = new URL(`${API_URL}/api/orders`);
  if (status) url.searchParams.set("status", status);
  const res = await fetch(url.toString());
  return res.json();
}

export async function fetchOrder(trackingCode: string) {
  const res = await fetch(`${API_URL}/api/orders/${trackingCode}`);
  return res.json();
}

export async function updateOrderStatus(orderId: number, status: string) {
  const res = await fetch(`${API_URL}/api/orders/${orderId}/status`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status }),
  });
  return res.json();
}

export async function adminLogin(username: string, password: string) {
  const res = await fetch(`${API_URL}/api/admin/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });
  if (!res.ok) throw new Error("Invalid credentials");
  return res.json();
}

export async function fetchAdminStats(period: string = "all") {
  const res = await fetch(`${API_URL}/api/admin/stats?period=${period}`);
  return res.json();
}

export function getWhatsAppUrl(message: string) {
  return `https://wa.me/5521990156971?text=${encodeURIComponent(message)}`;
}
