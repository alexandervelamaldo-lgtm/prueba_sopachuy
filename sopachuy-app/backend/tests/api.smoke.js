import 'dotenv/config';
import http from 'http';

const BASE = `http://localhost:${process.env.PORT || 3001}/api`;

async function request(path, { method = 'GET', headers = {}, body } = {}) {
  const url = `${BASE}${path}`;
  const res = await fetch(url, {
    method,
    headers: { 'Content-Type': 'application/json', ...headers },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  return { ok: res.ok, status: res.status, data };
}

async function main() {
  console.log('🧪 API Smoke Tests');

  // Health
  const health = await request('/health');
  console.log('Health:', health.status, health.data.status);

  // Login
  const login = await request('/auth/login', {
    method: 'POST',
    body: { username: 'admin', password: 'Admin123' }
  });
  if (!login.ok) throw new Error(`Login failed: ${login.status} ${JSON.stringify(login.data)}`);
  console.log('Login OK');

  const token = login.data.accessToken;

  // Products
  const products = await request('/menu');
  if (!products.ok || !Array.isArray(products.data) || products.data.length === 0) {
    throw new Error('Products fetch failed or empty');
  }
  console.log(`Products: ${products.data.length}`);

  // Create order (1 item)
  const first = products.data[0];
  const orderCreate = await request('/orders', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: {
      tableNumber: 1,
      orderType: 'table',
      items: [{ productId: first.id, quantity: 1 }],
      notes: 'Test order'
    }
  });
  if (!orderCreate.ok) throw new Error(`Create order failed: ${orderCreate.status} ${JSON.stringify(orderCreate.data)}`);
  console.log('Create order OK:', orderCreate.data.id);

  // Update status
  const orderId = orderCreate.data.id;
  const statusUpdate = await request(`/orders/${orderId}/status`, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${token}` },
    body: { status: 'preparing' }
  });
  if (!statusUpdate.ok) throw new Error(`Status update failed: ${statusUpdate.status} ${JSON.stringify(statusUpdate.data)}`);
  console.log('Update status OK:', statusUpdate.data.status);

  console.log('✅ Smoke tests passed');
}

main().catch(err => {
  console.error('❌ Smoke tests failed:', err.message);
  process.exit(1);
});
