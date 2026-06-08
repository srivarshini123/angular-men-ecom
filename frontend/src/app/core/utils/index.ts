export const TAX_RATE = 0.12;
export const SHIPPING_FLAT = 15;
export const FREE_SHIPPING_MIN = 150;

export function formatPrice(amount: number): string {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(amount);
}

export function colorCss(name: string): string {
  const map: Record<string, string> = {
    Navy: '#1e3a5f',
    Charcoal: '#36454f',
    Black: '#111',
    White: '#f5f5f0',
    Blue: '#3d5a80',
    Ivory: '#fffff0'
  };
  return map[name] || '#555';
}

export function parseJwt(token: string): Record<string, unknown> | null {
  try {
    const payload = token.split('.')[1];
    if (!payload) return null;
    const base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
    const json = decodeURIComponent(
      Array.from(atob(base64), (c) => `%${('00' + c.charCodeAt(0).toString(16)).slice(-2)}`).join('')
    );
    return JSON.parse(json);
  } catch {
    return null;
  }
}

export function getTokenRole(token: string): string | null {
  const payload = parseJwt(token);
  return (payload?.['role'] as string) || null;
}

export function generateIdempotencyKey(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    return (
      'idk-' +
      Array.from(crypto.getRandomValues(new Uint8Array(16)))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('')
    );
  }
  return 'idk-' + Math.random().toString(36).slice(2) + Date.now().toString(36);
}

export function formatOrderDate(iso: string | undefined): string {
  if (!iso) return '—';
  try {
    return new Date(iso).toLocaleString();
  } catch {
    return iso;
  }
}

export type MessageType = 'success' | 'error' | 'info' | 'warning';

export function normalizeMsgType(type: string): MessageType {
  if (type === 'ok') return 'success';
  if (type === 'err') return 'error';
  if (type === 'success' || type === 'error' || type === 'info' || type === 'warning') return type;
  return 'info';
}
