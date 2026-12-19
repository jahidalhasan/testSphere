import type { User, Product, Order, CartItem, ApiResponse } from '@/types';

const API_BASE = '/api';

function getToken(): string | null {
  if (typeof localStorage === 'undefined') return null;
  return localStorage.getItem('ts_token');
}

async function request<T>(
  input: RequestInfo | URL,
  init?: RequestInit
): Promise<ApiResponse<T>> {
  const res = await fetch(input, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers || {}),
      ...(getToken() ? { Authorization: `Bearer ${getToken()}` } : {}),
    },
  });
  let data: any = null;
  const text = await res.text();
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = { message: text };
    }
  }
  if (!res.ok) {
    const err: ApiResponse<T> = {
      success: false,
      error: data?.error || data?.message || `Request failed (${res.status})`,
    };
    throw err;
  }
  return data as ApiResponse<T>;
}

export const authService = {
  register: (body: { name: string; email: string; password: string }) =>
    request<{ token: string; user: User }>(`${API_BASE}/auth/register`, {
      method: 'POST',
      body: JSON.stringify(body),
    }),
  login: (body: { email: string; password: string }) =>
    request<{ token: string; user: User }>(`${API_BASE}/auth/login`, {
      method: 'POST',
      body: JSON.stringify(body),
    }),
  me: () => request<User>(`${API_BASE}/auth/me`, { method: 'GET' }),
  logout: () => request(`${API_BASE}/auth/logout`, { method: 'POST' }),
};

export const productService = {
  list: (params?: { search?: string; category?: string; sort?: string; page?: number; limit?: number }) => {
    const qs = new URLSearchParams();
    if (params?.search) qs.set('search', params.search);
    if (params?.category) qs.set('category', params.category);
    if (params?.sort) qs.set('sort', params.sort);
    if (params?.page) qs.set('page', String(params.page));
    if (params?.limit) qs.set('limit', String(params.limit));
    return request<Product[]>(`${API_BASE}/products?${qs.toString()}`);
  },
  get: (id: string) => request<Product>(`${API_BASE}/products/${id}`),
  create: (body: any) => request<Product>(`${API_BASE}/products`, { method: 'POST', body: JSON.stringify(body) }),
  update: (id: string, body: any) =>
    request<Product>(`${API_BASE}/products/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  remove: (id: string) => request(`${API_BASE}/products/${id}`, { method: 'DELETE' }),
};

export const cartService = {
  get: () => request<{ items: CartItem[]; subtotal: number; item_count: number }>(`${API_BASE}/cart`),
  add: (body: { product_id: string; quantity?: number }) =>
    request(`${API_BASE}/cart/items`, { method: 'POST', body: JSON.stringify(body) }),
  update: (id: string, body: { quantity: number }) =>
    request(`${API_BASE}/cart/items/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
  remove: (id: string) => request(`${API_BASE}/cart/items/${id}`, { method: 'DELETE' }),
};

export const orderService = {
  create: (body: { shipping_address: any; coupon_code?: string }) =>
    request<{ id: string; order_number: string; status: string; subtotal: number; discount: number; total: number }>(
      `${API_BASE}/orders`,
      { method: 'POST', body: JSON.stringify(body) }
    ),
  list: () => request<Order[]>(`${API_BASE}/orders`),
  get: (id: string) => request<Order>(`${API_BASE}/orders/${id}`),
};

export const adminService = {
  dashboard: () => request<any>(`${API_BASE}/admin/dashboard`),
  users: () => request<any[]>(`${API_BASE}/admin/users`),
  orders: () => request<any[]>(`${API_BASE}/admin/orders`),
  products: () => request<any[]>(`${API_BASE}/admin/products`),
  updateOrderStatus: (id: string, status: string) =>
    request(`${API_BASE}/orders/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
};

export function setToken(token: string | null): void {
  if (typeof localStorage !== 'undefined') {
    if (token) localStorage.setItem('ts_token', token);
    else localStorage.removeItem('ts_token');
  }
}
