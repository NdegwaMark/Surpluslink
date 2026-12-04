export type ListingStatus = 'available' | 'reserved' | 'collected';

export interface Listing {
  id: string;
  donor: string;
  title: string;
  category: string;
  quantityKg: number;
  pickupStart: string;
  pickupEnd: string;
  status: ListingStatus;
  recipient?: string;
  createdAt: string;
}

export interface NewListing {
  donor: string;
  title: string;
  category: string;
  quantityKg: number;
  pickupStart: string;
  pickupEnd: string;
}

export interface Impact {
  listingsRescued: number;
  listingsCompleted: number;
  totalKgRescued: number;
  co2eAvoidedKg: number;
}

const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000';

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...(init?.headers ?? {}) },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message = Array.isArray(data.message) ? data.message.join(', ') : data.message;
    throw new Error(message ?? `Request failed (${res.status})`);
  }
  return data as T;
}

export const api = {
  openListings: () => request<Listing[]>('/listings'),
  createListing: (body: NewListing) =>
    request<Listing>('/listings', { method: 'POST', body: JSON.stringify(body) }),
  reserve: (id: string, recipient: string) =>
    request<Listing>(`/listings/${id}/reserve`, {
      method: 'POST',
      body: JSON.stringify({ recipient }),
    }),
  impact: () => request<Impact>('/impact'),
};

export function formatWindow(start: string, end: string): string {
  const fmt = new Intl.DateTimeFormat(undefined, {
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
  return `${fmt.format(new Date(start))} – ${fmt.format(new Date(end))}`;
}
