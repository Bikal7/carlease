export type MarketAvailability = 'very common' | 'common' | 'rare' | 'very rare';

const BASE_URL = process.env.NEXT_PUBLIC_API_BASE || 'http://localhost:5000';

async function http<T>(path: string, options: RequestInit = {}): Promise<T> {
  const mergedHeaders = { 'Content-Type': 'application/json', ...(options.headers || {}) } as Record<string, string>;
  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: mergedHeaders,
  });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(text || `HTTP ${res.status}`);
  }
  return res.json() as Promise<T>;
}

// Auth
export async function loginApi(email: string, password: string) {
  type LoginRes = { id: string; email: string; name: string; token: string };
  return http<LoginRes>('/api/users/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export async function registerApi(name: string, email: string, password: string, phone?: string) {
  type RegisterRes = { id: string; email: string; name: string; token: string };
  const payload: Record<string, unknown> = { name, email, password };
  if (phone && phone.trim()) payload.phone = phone.trim();
  return http<RegisterRes>('/api/users/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

// Cars
export type BackendCar = {
  id: string;
  make: string;
  model: string;
  yearMade: number;
  yearBought: number;
  kmRun: number;
  purchasePrice: number;
  listingPrice: number;
  listingTitle: string;
  description: string;
  marketAvailability: MarketAvailability;
  images: string[];
  sold: boolean;
  ownerId: string;
};

export async function getCarsApi() {
  return http<BackendCar[]>('/api/cars');
}

export async function createCarApi(data: Omit<BackendCar, 'id' | 'ownerId' | 'sold' | 'images'> & { images?: string[] }, token: string) {
  type CreateRes = BackendCar;
  return http<CreateRes>('/api/cars', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify({
      ...data,
      images: data.images && data.images.length > 0 ? data.images : undefined,
    }),
  });
}
